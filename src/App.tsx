import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  X, 
  Lock, 
  Mail, 
  Sparkles, 
  ArrowLeftCircle,
  HelpCircle,
  CheckCircle2,
  Info
} from 'lucide-react';
import LandingPage from './components/LandingPage';
import StudentPortal from './components/StudentPortal';
import AdminPortal from './components/AdminPortal';
import ExamWindow from './components/ExamWindow';
import { Exam, Result } from './types';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [session, setSession] = useState<{ role: 'admin' | 'student'; user: any; token: string } | null>(null);
  const [showLoginRole, setShowLoginRole] = useState<'admin' | 'student' | null>(null);
  
  // Active exam session
  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [examResultCard, setExamResultCard] = useState<Result | null>(null);

  // Authentication states
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');
  const [loginLoading, setLoginLoading] = useState<boolean>(false);

  // Load session from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('apex_session');
    if (saved) {
      try {
        setSession(JSON.parse(saved));
      } catch (e) {
        localStorage.removeItem('apex_session');
      }
    }
    const savedTheme = localStorage.getItem('apex_theme');
    if (savedTheme) {
      setDarkMode(savedTheme === 'dark');
    }
  }, []);

  const handleToggleTheme = (dark: boolean) => {
    setDarkMode(dark);
    localStorage.setItem('apex_theme', dark ? 'dark' : 'light');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    fetch('/api/auth/login', {
      method: "POST",
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role: showLoginRole })
    })
    .then(res => res.json())
    .then(data => {
      setLoginLoading(false);
      if (data.error) {
        setLoginError(data.error);
        return;
      }
      const newSession = { role: showLoginRole!, user: data.user, token: data.token };
      setSession(newSession);
      localStorage.setItem('apex_session', JSON.stringify(newSession));
      setShowLoginRole(null);
      setEmail('');
      setPassword('');
    })
    .catch(err => {
      setLoginLoading(false);
      setLoginError("Failed to communicate with authentication servers.");
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('apex_session');
    setSession(null);
    setActiveExam(null);
    setExamResultCard(null);
  };

  const handleLaunchExam = (ex: Exam) => {
    setActiveExam(ex);
    setExamResultCard(null);
  };

  const handleExamFinished = (result: Result) => {
    setActiveExam(null);
    setExamResultCard(result);
  };


  return (
    <div className={`${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} min-h-screen transition-colors duration-300 font-sans antialiased`}>
      
      {/* 1. SECURE EXAM WORKSPACE VIEW (Hidden margins, absolute focus on exam) */}
      {activeExam ? (
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded bg-rose-600 text-white font-mono text-xs font-bold uppercase tracking-widest leading-none">
                Exam Mode Active
              </div>
              <h2 className="text-sm font-semibold text-slate-400 font-mono truncate max-w-md">Paper: {activeExam.title}</h2>
            </div>
            
            <button
              onClick={() => {
                if (confirm("DANGER: Abandoning this workspace forfeits progress and automatically logs partial/null submissions! Proceed?")) {
                  setActiveExam(null);
                }
              }}
              className="px-3.5 py-1.5 text-xs font-semibold text-rose-400 hover:text-rose-300 bg-rose-500/5 hover:bg-rose-500/10 rounded-lg cursor-pointer transition-all"
            >
              Forfeit Attempt
            </button>
          </div>

          <ExamWindow 
            exam={activeExam}
            studentId={session?.user.id}
            onFinished={handleExamFinished}
            onExit={() => setActiveExam(null)}
          />
        </div>
      ) : (
        /* 2. AUTHENTICATED PORTALS AND PUBLIC LANDING SITES */
        <div>
          {session ? (
            /* Auth Header top segment */
            <div className="min-h-screen flex flex-col">
              <header className={`border-b ${darkMode ? 'border-slate-800 bg-slate-950/80' : 'border-slate-200 bg-white/80'} py-4 px-4 sm:px-6 lg:px-8 sticky top-0 z-40 backdrop-blur-md`}>
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 rounded-lg bg-indigo-600 text-white">
                      <GraduationCap className="h-5.5 w-5.5" />
                    </div>
                    <div>
                      <span className="font-bold text-base tracking-tight bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                        Apex Exam Hub
                      </span>
                      <span className="block text-[8px] font-mono tracking-wider text-slate-500 uppercase">
                        University Connected State
                      </span>
                    </div>
                  </div>

                  {/* Right Header utilities */}
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => handleToggleTheme(!darkMode)}
                      className={`p-2 rounded-lg cursor-pointer ${darkMode ? 'bg-slate-900 hover:bg-slate-800 text-amber-400' : 'bg-slate-100 hover:bg-slate-200 text-indigo-600'}`}
                      title="Toggle theme"
                    >
                      {darkMode ? '☀️' : '🌙'}
                    </button>
                    
                    <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-dashed border-slate-800 bg-slate-900/10 text-[10.5px] font-mono text-slate-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      <span>Verified: {session.user.name} ({session.role.toUpperCase()})</span>
                    </div>
                  </div>
                </div>
              </header>

              {/* Portal Workspace Body */}
              <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                {/* Result dialog modal displayed right after completing exam */}
                {examResultCard && (
                  <div className="mb-8 p-6 rounded-3xl bg-emerald-500/1s border border-emerald-500/20 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6 bg-slate-900" id="submission-scorecard">
                    <div className="text-left">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                        <span className="font-mono text-xs uppercase tracking-wider text-emerald-400 font-bold">Session score Calculated successfully</span>
                      </div>
                      <h3 className="font-bold text-lg text-slate-200 leading-tight">Assessment Grade published for {examResultCard.examTitle}</h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Your performance is saved dynamically inside university databases.
                      </p>
                    </div>

                    <div className="flex items-center gap-3.5">
                      <div className="p-3 px-4 rounded-xl bg-slate-950 font-mono text-center">
                        <span className="block text-[8px] text-slate-500">Obtained marks</span>
                        <span className="font-bold text-indigo-400 text-sm">{examResultCard.obtainedMarks}/{examResultCard.totalMarks}</span>
                      </div>
                      <div className="p-3 px-4 rounded-xl bg-slate-950 font-mono text-center">
                        <span className="block text-[8px] text-slate-500">Grade status</span>
                        <span className="font-extrabold text-sm text-emerald-400 uppercase">{examResultCard.grade} ({examResultCard.status})</span>
                      </div>
                      <button 
                        onClick={() => setExamResultCard(null)}
                        className="px-4.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs cursor-pointer"
                      >
                        Acknowledge
                      </button>
                    </div>
                  </div>
                )}

                {session.role === 'admin' ? (
                  <AdminPortal onLogout={handleLogout} darkMode={darkMode} />
                ) : (
                  <StudentPortal 
                    student={session.user} 
                    onLogout={handleLogout} 
                    onLaunchExam={handleLaunchExam}
                    darkMode={darkMode}
                  />
                )}
              </main>
            </div>
          ) : (
            /* 3. PUBLIC FRONT-FACING LANDING SYSTEM */
            <LandingPage 
              onLoginClick={(role) => {
                setShowLoginRole(role);
                setLoginError('');
              }}
              darkMode={darkMode}
              setDarkMode={handleToggleTheme}
            />
          )}
        </div>
      )}

      {/* SECURE OVERLAY LOGIN DIALOG */}
      {showLoginRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md select-none" id="login-modal">
          <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl border border-slate-800 bg-slate-900 text-slate-100 shadow-2xl relative">
            <button 
              onClick={() => setShowLoginRole(null)}
              className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-slate-150 rounded-lg cursor-pointer"
              title="Close Portal login"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-center mb-6">
              <div className="inline-flex p-3 rounded-2xl bg-indigo-600 text-white mb-3 shadow-lg shadow-indigo-600/20">
                <GraduationCap className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold font-sans">
                {showLoginRole === 'admin' ? 'Coordinator administrative Login' : 'Candidate student Portal'}
              </h3>
              <p className="text-xs text-slate-400 mt-1 font-sans">Provide registered university email codes to initiate access.</p>
            </div>

            {/* Hint boxes showing SEED credentials */}
            <div className="p-3 rounded-xl border border-dashed border-indigo-500/20 bg-indigo-500/5 text-[11px] font-mono text-slate-400 mb-5 leading-normal">
              <span className="font-bold text-indigo-400 flex items-center gap-1 uppercase tracking-wider text-[9px] mb-1">
                <Info className="h-3.5 w-3.5 shrink-0" /> Seed credentials for testing:
              </span>
              <div>
                Email: <code className="text-pink-400">
                  {showLoginRole === 'admin' ? 'admin@exam.com' : 'student@exam.com'}
                </code>
              </div>
              <div>
                Password: <code className="text-pink-400">
                  {showLoginRole === 'admin' ? 'admin123' : 'student123'}
                </code>
              </div>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-400 text-xs font-mono mb-4 text-center">
                {loginError}
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4 font-sans">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-2 text-slate-500">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input 
                    type="email" 
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-805 bg-slate-950 text-slate-200 text-xs outline-none focus:border-indigo-500 transition-colors"
                    placeholder={showLoginRole === 'admin' ? 'admin@exam.com' : 'student@exam.com'}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-2 text-slate-500">Password code</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input 
                    type="password" 
                    required 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-805 bg-slate-950 text-slate-200 text-xs outline-none focus:border-indigo-500 transition-colors"
                    placeholder="Enter security password..."
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={loginLoading}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs cursor-pointer shadow-lg shadow-indigo-600/25 transition-transform active:scale-95 text-center"
              >
                {loginLoading ? 'authorizing Hub...' : 'Authorize Login'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
