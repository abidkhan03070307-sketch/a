import { useState, useEffect, useRef } from 'react';
import { 
  ShieldAlert, 
  Clock, 
  CheckSquare, 
  Bookmark, 
  ChevronRight, 
  ChevronLeft, 
  AlertTriangle, 
  RotateCcw,
  BookOpen,
  Lock,
  ListOrdered
} from 'lucide-react';
import { Exam, Question, ExamAttempt, Result } from '../types';

interface ExamWindowProps {
  exam: Exam;
  studentId: string;
  onFinished: (result: Result) => void;
  onExit: () => void;
}

export default function ExamWindow({ exam, studentId, onFinished, onExit }: ExamWindowProps) {
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [timerText, setTimerText] = useState<string>('00:00');
  const [warnings, setWarnings] = useState<number>(0);
  const [showExitConfirm, setShowExitConfirm] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [fullscreenActive, setFullscreenActive] = useState<boolean>(false);

  const countdownInterval = useRef<any>(null);

  // Initialize Exam attempt from Server API
  useEffect(() => {
    // 1. Fetch questions
    fetch(`/api/exams/${exam.id}/questions`)
      .then(res => res.json())
      .then(qList => {
        setQuestions(qList);
        
        // 2. Start/Resume Attempt
        return fetch(`/api/student/exams/${exam.id}/start`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ studentId })
        });
      })
      .then(res => res.json())
      .then(attData => {
        if (attData.error) {
          alert(attData.error);
          onExit();
          return;
        }
        setAttempt(attData);
        setWarnings(attData.warningsCount || 0);
        setLoading(false);
      })
      .catch(err => {
        console.error("Exam init crash", err);
        setLoading(false);
      });

    // Enforce anti-cheat security restrictions
    // A. Disable mouse right clicks
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      alert("Security Guard: Mouse right-click is fully disabled for active examination cycles.");
    };
    document.addEventListener('contextmenu', handleContextMenu);

    // B. Block copy, paste, cut actions
    const handleCopyPaste = (e: ClipboardEvent) => {
      e.preventDefault();
      alert("Security Guard: Copy/Paste clipboard transactions are prohibited inside active workspaces.");
    };
    document.addEventListener('copy', handleCopyPaste);
    document.addEventListener('paste', handleCopyPaste);
    document.addEventListener('cut', handleCopyPaste);

    // C. Detect Tab Switches / Visibility loss
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        registerViolation('tab_switch');
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleCopyPaste);
      document.removeEventListener('paste', handleCopyPaste);
      document.removeEventListener('cut', handleCopyPaste);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (countdownInterval.current) clearInterval(countdownInterval.current);
    };
  }, [exam, studentId]);

  // Sync Timer Countdown
  useEffect(() => {
    if (!attempt || attempt.timeLeft <= 0) return;

    let timeSecs = attempt.timeLeft;
    
    countdownInterval.current = setInterval(() => {
      timeSecs--;
      if (timeSecs <= 0) {
        clearInterval(countdownInterval.current);
        // Time ran out! Trigger instant auto-submit
        alert("Time is complete! Preserving assessment answers and autosubmitting now.");
        submitExam("Time quota expired");
      } else {
        // Display warnings on last 5 minutes
        if (timeSecs === 300) {
          alert("Time alert: Only 5 minutes remaining! Review open responses now.");
        }
        
        // Format stopwatch output
        const mins = Math.floor(timeSecs / 60);
        const secs = timeSecs % 60;
        setTimerText(`${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
      }
    }, 1000);

    return () => clearInterval(countdownInterval.current);
  }, [attempt]);

  // Request Fullscreen state
  const enterFullscreen = () => {
    const docEl = document.documentElement;
    if (docEl.requestFullscreen) {
      docEl.requestFullscreen().then(() => setFullscreenActive(true)).catch(() => {});
    }
  };

  const registerViolation = (type: string) => {
    fetch(`/api/student/exams/${exam.id}/violation`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, type })
    })
    .then(res => res.json())
    .then(data => {
      setWarnings(data.warningsCount);
      if (data.autoSubmit) {
        alert("SECURITY EXCLUSION: Excessive security violations detected. Your session has been locked and auto-submitted.");
        submitExam("Automated submission triggered by safety violations");
      } else {
        alert(`SECURITY WARNING: Integrity parameters infringed (Type: ${type}). Warning Count: ${data.warningsCount}/5. Exceeding 5 warnings triggers automatic score calculation and locked submissions!`);
      }
    })
    .catch(err => console.error("Violation tracking error", err));
  };

  const saveSelectedAnswer = (qId: string, answer: string) => {
    if (!attempt) return;
    
    const updatedAnswers = { ...attempt.answers, [qId]: answer };
    setAttempt({ ...attempt, answers: updatedAnswers });

    // Instantly sync with backend API (autosave)
    fetch(`/api/student/exams/${exam.id}/save-answers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        studentId, 
        answers: updatedAnswers,
        markedForReview: attempt.markedForReview
      })
    }).catch(err => console.error("Autosave response error", err));
  };

  const toggleReviewState = (qId: string) => {
    if (!attempt) return;

    let updatedReviews = [...attempt.markedForReview];
    if (updatedReviews.includes(qId)) {
      updatedReviews = updatedReviews.filter(id => id !== qId);
    } else {
      updatedReviews.push(qId);
    }

    setAttempt({ ...attempt, markedForReview: updatedReviews });

    fetch(`/api/student/exams/${exam.id}/save-answers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId,
        answers: attempt.answers,
        markedForReview: updatedReviews
      })
    }).catch(err => console.error("Autosave review state error", err));
  };

  const clearAnswer = (qId: string) => {
    if (!attempt) return;
    const updatedAnswers = { ...attempt.answers };
    delete updatedAnswers[qId];
    setAttempt({ ...attempt, answers: updatedAnswers });

    fetch(`/api/student/exams/${exam.id}/save-answers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId,
        answers: updatedAnswers,
        markedForReview: attempt.markedForReview
      })
    }).catch(err => console.error("Autosave clear error", err));
  };

  const submitExam = (reason: string = "Manual submit") => {
    if (!attempt || isSubmitting) return;

    setIsSubmitting(true);
    // Release fullscreen
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }

    fetch(`/api/student/exams/${exam.id}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId,
        answers: attempt.answers,
        reason
      })
    })
    .then(res => res.json())
    .then(data => {
      setIsSubmitting(false);
      onFinished(data.result);
    })
    .catch(err => {
      console.error("Submitting error", err);
      setIsSubmitting(false);
      alert("Submission error. Please verify network connections.");
    });
  };

  if (loading || !attempt) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-center bg-slate-900 text-white rounded-2xl border border-slate-800" id="exam-loading">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500 mb-4"></div>
        <p className="font-mono text-sm tracking-wide text-slate-400">Loading exam credentials and randomizing items...</p>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];
  const totalQuestions = questions.length;

  if (totalQuestions === 0) {
    return (
      <div className="p-12 text-center bg-slate-900 text-white rounded-2xl border border-slate-800" id="exam-no-q font-mono">
        <h4 className="font-bold text-lg mb-2">No Questions Seeded</h4>
        <p className="text-slate-400 text-sm mb-4">This exam has been published but contains zero questions currently.</p>
        <button onClick={onExit} className="px-5 py-2.5 rounded bg-indigo-600 text-white font-mono text-xs cursor-pointer">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 text-slate-100 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col select-none no-select" id="exam-workspace-ui">
      {/* Top Security Banner & stopwatch */}
      <div className="px-6 py-4 border-b border-rose-950/20 bg-rose-950/10 flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-xs">
        <div className="flex items-center gap-2 text-rose-400">
          <ShieldAlert className="h-5 w-5 animate-pulse" />
          <span>SHIELD ANTI-CHEAT MODE IS ENFORCED DIRECTLY</span>
          {warnings > 0 && (
            <span className="ml-2 px-2.5 py-1 bg-rose-500 text-slate-950 rounded-full font-bold">
              {warnings}/5 Violation Warnings
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-2 text-indigo-400 font-bold">
            <Clock className="h-4.5 w-4.5 text-cyan-400 shrink-0" />
            <span className="text-sm tracking-wider text-cyan-300 font-bold">{timerText}</span>
          </div>

          {!fullscreenActive && (
            <button
              onClick={enterFullscreen}
              className="px-3.5 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold font-sans hover:bg-indigo-700 cursor-pointer flex items-center gap-1 shrink-0"
              id="btn-fullscreen-trigger"
            >
              <Lock className="h-3.5 w-1.5 shrink-0" /> Enter Secure Fullscreen
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 min-h-[500px]">
        {/* Main assessment workbook */}
        <div className="lg:col-span-3 p-6 sm:p-8 flex flex-col h-full border-r border-slate-850">
          {/* Question Index header */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-850">
            <div>
              <span className="font-mono text-xs bg-indigo-500/10 text-indigo-400 px-3 py-1.5 rounded-lg border border-indigo-500/20 uppercase tracking-widest font-bold">
                Question {currentIdx + 1} of {totalQuestions}
              </span>
              <span className="ml-3 font-mono text-xs text-slate-400 font-bold">
                ({currentQuestion.marks} Marks)
              </span>
            </div>

            <button
              onClick={() => toggleReviewState(currentQuestion.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                attempt.markedForReview.includes(currentQuestion.id)
                  ? 'bg-purple-600 text-white border border-purple-500'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
              id="btn-mark-review"
            >
              <Bookmark className="h-4.5 w-4.5" />
              {attempt.markedForReview.includes(currentQuestion.id) ? 'Marked for Review' : 'Mark for Review'}
            </button>
          </div>

          {/* Question Text workspace */}
          <div className="flex-grow">
            <p className="text-base sm:text-lg font-sans font-medium leading-relaxed mb-8 select-none text-slate-200">
              {currentQuestion.questionText}
            </p>

            {/* Answer Selector Controls based on Question type */}
            <div className="space-y-4">
              {currentQuestion.type === 'MCQ' && currentQuestion.options && (
                <div className="grid grid-cols-1 gap-3.5">
                  {(['A', 'B', 'C', 'D'] as const).map((opt) => {
                    const isSelected = attempt.answers[currentQuestion.id] === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() => saveSelectedAnswer(currentQuestion.id, opt)}
                        className={`w-full p-4 rounded-2xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300'
                            : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span className={`w-6 h-6 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 border uppercase ${
                          isSelected ? 'bg-indigo-500 border-indigo-400 text-slate-950' : 'bg-slate-800 border-slate-700'
                        }`}>
                          {opt}
                        </span>
                        <span className="text-sm select-none">{currentQuestion.options![opt]}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQuestion.type === 'TF' && (
                <div className="flex flex-col sm:flex-row gap-4">
                  {(['True', 'False'] as const).map((opt) => {
                    const isSelected = attempt.answers[currentQuestion.id] === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() => saveSelectedAnswer(currentQuestion.id, opt)}
                        className={`flex-1 p-4 rounded-2xl border text-center font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300'
                            : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {(currentQuestion.type === 'SHORT' || currentQuestion.type === 'LONG') && (
                <div>
                  <textarea
                    rows={currentQuestion.type === 'LONG' ? 8 : 4}
                    value={attempt.answers[currentQuestion.id] || ''}
                    onChange={(e) => saveSelectedAnswer(currentQuestion.id, e.target.value)}
                    className="w-full p-4 rounded-2xl border border-slate-800 bg-slate-900 text-slate-200 text-sm outline-none focus:border-indigo-500 transition-colors placeholder-slate-600 font-sans"
                    placeholder="Provide your subjective professional response here. It auto-saves as you write..."
                  />
                  <span className="block text-[10px] font-mono text-slate-500 text-right mt-1.5 uppercase tracking-wider">
                    Auto-saving input state...
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Action Row Footer */}
          <div className="flex items-center justify-between mt-12 pt-6 border-t border-slate-850">
            <button
              onClick={() => clearAnswer(currentQuestion.id)}
              className="px-4 py-2 text-xs font-mono font-semibold text-rose-400 hover:text-rose-300 cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="h-4 w-4" /> Clear answer selection
            </button>

            <div className="flex items-center gap-3">
              <button
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx(currentIdx - 1)}
                className={`px-4 py-2.5 rounded-xl border border-slate-800 text-xs font-semibold flex items-center gap-1 transition-all ${
                  currentIdx === 0 ? 'opacity-30 cursor-not-allowed' : 'bg-slate-900 hover:bg-slate-800 cursor-pointer'
                }`}
              >
                <ChevronLeft className="h-4.5 w-4.5" /> Previous Item
              </button>

              {currentIdx < totalQuestions - 1 ? (
                <button
                  onClick={() => setCurrentIdx(currentIdx + 1)}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all"
                >
                  Next Item <ChevronRight className="h-4.5 w-4.5" />
                </button>
              ) : (
                <button
                  onClick={() => setShowExitConfirm(true)}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-600/20"
                  id="btn-trigger-exam-submit"
                >
                  <CheckSquare className="h-4.5 w-4.5" /> Submit Examination
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Dynamic Question Palette Sidebar */}
        <div className="lg:col-span-1 p-6 bg-slate-900/40">
          <h4 className="font-mono text-xs text-indigo-400 font-bold uppercase tracking-widest mb-4 flex items-center gap-1.5 border-b border-slate-800/60 pb-3">
            <ListOrdered className="h-4.5 w-4.5 text-cyan-400" /> Question Palette
          </h4>

          <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-4 gap-2">
            {questions.map((q, idx) => {
              const isCurrent = idx === currentIdx;
              const hasAnswer = (attempt.answers[q.id] || "").trim().length > 0;
              const isMarkedReview = attempt.markedForReview.includes(q.id);

              let btnStyle = 'bg-slate-900 text-slate-500 border border-slate-800'; // unanswered default

              if (isMarkedReview) {
                btnStyle = 'bg-purple-600/35 text-purple-300 border border-purple-500';
              } else if (hasAnswer) {
                btnStyle = 'bg-emerald-600/35 text-emerald-300 border border-emerald-500';
              }

              if (isCurrent) {
                btnStyle += ' ring-2 ring-indigo-500 font-black text-slate-100 scale-105';
              }

              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-11 rounded-xl text-xs font-mono font-bold flex flex-col items-center justify-center cursor-pointer transition-all ${btnStyle}`}
                >
                  <span>{idx + 1}</span>
                  <span className="text-[7px] tracking-tighter opacity-70">
                    {q.type}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Palette Status Keys Legend */}
          <div className="mt-8 pt-6 border-t border-slate-800 space-y-3 text-[11px] font-mono">
            <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">Legend</div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-slate-900 border border-slate-800"></span>
              <span className="text-slate-400">Not Attempted / Empty</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-emerald-600/30 border border-emerald-500"></span>
              <span className="text-emerald-400">Answer Saved / Complete</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-purple-600/30 border border-purple-500"></span>
              <span className="text-purple-400">Marked for Review</span>
            </div>
            <div className="p-4 rounded-xl border border-amber-500/10 bg-amber-500/5 text-amber-500 text-[10px] leading-relaxed mt-4 flex gap-2">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>Auto-save operates actively. Answers persist server-side even during network loss.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Submit Overlay dialogue modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm select-none" id="submit-confirm-modal">
          <div className="w-full max-w-md p-6 bg-slate-900 border border-slate-800 rounded-3xl text-center shadow-2xl">
            <CheckSquare className="h-10 w-10 text-emerald-500 mx-auto mb-3.5 animate-bounce" />
            <h3 className="text-lg font-bold text-slate-200">Submit Answers?</h3>
            <p className="text-slate-400 text-xs mt-1 leading-relaxed">
              Are you confident inside concluding this evaluation exam?
            </p>

            <div className="p-4 rounded-xl border border-slate-800 my-4 text-xs font-mono bg-slate-950 text-left space-y-1 text-slate-400">
              <div className="flex items-center justify-between">
                <span>Attempted Items:</span>
                <span className="font-bold text-indigo-400">
                  {Object.keys(attempt.answers).length} / {totalQuestions}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Marked for Reviews:</span>
                <span className="font-bold text-purple-400">
                  {attempt.markedForReview.length}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-850 pt-1">
                <span>Integrity Warnings registered:</span>
                <span className={`font-bold ${warnings > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {warnings} / 5
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-bold cursor-pointer"
              >
                No, Keep reviewing
              </button>
              <button
                onClick={() => {
                  setShowExitConfirm(false);
                  submitExam();
                }}
                disabled={isSubmitting}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5"
                id="btn-final-confirm-assessment"
              >
                {isSubmitting ? 'Evaluating...' : 'Yes, Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
