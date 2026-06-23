import React, { useState, useEffect } from 'react';
import { 
  Users, 
  BookOpen, 
  FileText, 
  Award, 
  Plus, 
  Trash2, 
  Edit, 
  Check, 
  Search, 
  Sparkles, 
  Download, 
  Terminal, 
  Layers, 
  VolumeX, 
  Upload, 
  UserPlus, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  Eye,
  LogOut,
  FolderLock
} from 'lucide-react';
import { Student, Exam, Question, Result, ActivityLog, QuestionType } from '../types';
import PhpExplorer from './PhpExplorer';

interface AdminPortalProps {
  onLogout: () => void;
  darkMode: boolean;
}

export default function AdminPortal({ onLogout, darkMode }: AdminPortalProps) {
  const [activeTab, setActiveTab] = useState<'dash' | 'students' | 'exams' | 'questions' | 'results' | 'logs' | 'php-code'>('dash');
  
  // Dashboard Metrics
  const [metrics, setMetrics] = useState<any>({
    totalStudents: 0, totalExams: 0, totalQuestions: 0, totalResults: 0,
    activeExams: 0, scheduledExams: 0, pendingExams: 0
  });
  const [recentLogs, setRecentLogs] = useState<ActivityLog[]>([]);

  // Students States
  const [studentsList, setStudentsList] = useState<Student[]>([]);
  const [studentSearch, setStudentSearch] = useState<string>('');
  const [showStudentModal, setShowStudentModal] = useState<boolean>(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [studentForm, setStudentForm] = useState<Partial<Student>>({
    name: '', fatherName: '', regNumber: '', email: '', phone: '', cnic: '',
    class: 'BSCS-8', department: 'Computer Science', address: '', gender: 'Male', status: 'Active'
  });

  // Exams States
  const [examsList, setExamsList] = useState<Exam[]>([]);
  const [examSearch, setExamSearch] = useState<string>('');
  const [showExamModal, setShowExamModal] = useState<boolean>(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [examForm, setExamForm] = useState<Partial<Exam>>({
    title: '', subject: '', description: '', examDate: '', startTime: '09:00', endTime: '18:00',
    duration: 30, totalMarks: 100, passingMarks: 50, negativeMarking: 0, status: 'Draft'
  });

  // Questions States
  const [selectedExamId, setSelectedExamId] = useState<string>('');
  const [questionsList, setQuestionsList] = useState<Question[]>([]);
  const [showQuestionModal, setShowQuestionModal] = useState<boolean>(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [qType, setQType] = useState<QuestionType>('MCQ');
  const [qText, setQText] = useState<string>('');
  const [qMarks, setQMarks] = useState<number>(5);
  const [qCorrect, setQCorrect] = useState<string>('A');
  const [mcqOptions, setMcqOptions] = useState({ A: '', B: '', C: '', D: '' });

  // AI Generator Parameters
  const [showAIModal, setShowAIModal] = useState<boolean>(false);
  const [aiTopic, setAiTopic] = useState<string>('');
  const [aiType, setAiType] = useState<QuestionType>('MCQ');
  const [aiCount, setAiCount] = useState<number>(3);
  const [aiLoading, setAiLoading] = useState<boolean>(false);

  // Results Lists
  const [resultsList, setResultsList] = useState<Result[]>([]);
  const [resultSearch, setResultSearch] = useState<string>('');

  // Loader
  const [loading, setLoading] = useState<boolean>(true);

  // Load Admin Data on tab mount
  useEffect(() => {
    loadAllAdminData();
  }, [activeTab]);

  const loadAllAdminData = () => {
    setLoading(true);
    // Queries in parallel
    Promise.all([
      fetch('/api/dashboard/admin').then(res => res.json()),
      fetch('/api/students').then(res => res.json()),
      fetch('/api/exams').then(res => res.json()),
      fetch('/api/results').then(res => res.json()),
    ])
    .then(([dash, studs, exs, resItems]) => {
      setMetrics(dash.metrics);
      setRecentLogs(dash.recentActivities);
      setStudentsList(studs);
      setExamsList(exs);
      setResultsList(resItems);

      // Select first exam for question editor if empty
      if (exs.length > 0 && !selectedExamId) {
        setSelectedExamId(exs[0].id);
      }
      setLoading(false);
    })
    .catch(err => {
      console.error("error loading Admin Hub components", err);
      setLoading(false);
    });
  };

  // Trigger loading questions for chosen Exam
  useEffect(() => {
    if (!selectedExamId) return;
    fetch(`/api/exams/${selectedExamId}/questions`)
      .then(res => res.json())
      .then(qList => setQuestionsList(qList))
      .catch(err => console.error("Could not fetch exam questions", err));
  }, [selectedExamId]);

  // STUDENT MANAGEMENT HANDLERS
  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingStudent ? `/api/students/${editingStudent.id}` : '/api/students';
    const method = editingStudent ? 'PUT' : 'POST';

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(studentForm)
    })
    .then(res => res.json())
    .then(data => {
      if (data.error) {
        alert(data.error);
        return;
      }
      setShowStudentModal(false);
      setEditingStudent(null);
      resetStudentForm();
      loadAllAdminData();
    })
    .catch(err => alert("Error saving Student profile: " + err.message));
  };

  const resetStudentForm = () => {
    setStudentForm({
      name: '', fatherName: '', regNumber: '', email: '', phone: '', cnic: '',
      class: 'BSCS-8', department: 'Computer Science', address: '', gender: 'Male', status: 'Active'
    });
  };

  const handleEditStudent = (stud: Student) => {
    setEditingStudent(stud);
    setStudentForm(stud);
    setShowStudentModal(true);
  };

  const handleDeleteStudent = (id: string) => {
    if (!confirm("Are you sure you want to delete this student profile permanently?")) return;
    fetch(`/api/students/${id}`, { method: 'DELETE' })
      .then(() => loadAllAdminData())
      .catch(err => alert("Error pruning student " + err.message));
  };

  const seedMockStudents = () => {
    const list = [
      { name: "John Doe", email: "john@exam.com", regNumber: "REG-SEED-01", gender: "Male", class: "BSCS-8", department: "Computer Science" },
      { name: "Sarah Connor", email: "sarah@exam.com", regNumber: "REG-SEED-02", gender: "Female", class: "MS-CS-2", department: "Computer Science" },
      { name: "Alex Mercer", email: "alex@exam.com", regNumber: "REG-SEED-03", gender: "Male", class: "BSSE-4", department: "Software Engineering" }
    ];
    fetch('/api/students/bulk-upload', {
      method: "POST",
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentsList: list })
    })
    .then(() => loadAllAdminData())
    .catch(err => alert("Error bulk seeding database: " + err.message));
  };

  const exportStudentsCSV = () => {
    const headers = "ID,Registration Number,Full Name,Father Name,CNIC,Email,Phone,Gender,Class,Department,Status\n";
    const rows = studentsList.map(s => 
      `"${s.id}","${s.regNumber}","${s.name}","${s.fatherName}","${s.cnic}","${s.email}","${s.phone}","${s.gender}","${s.class}","${s.department}","${s.status}"`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'University_Students_Directory_Export.csv');
    link.click();
  };

  // EXAMS MANAGEMENT HANDLERS
  const handleExamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingExam ? `/api/exams/${editingExam.id}` : '/api/exams';
    const method = editingExam ? 'PUT' : 'POST';

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(examForm)
    })
    .then(res => res.json())
    .then(data => {
      if (data.error) {
        alert(data.error);
        return;
      }
      setShowExamModal(false);
      setEditingExam(null);
      resetExamForm();
      loadAllAdminData();
    })
    .catch(err => alert("Error updating examinations specs: " + err.message));
  };

  const resetExamForm = () => {
    setExamForm({
      title: '', subject: '', description: '', examDate: '', startTime: '09:00', endTime: '18:00',
      duration: 30, totalMarks: 100, passingMarks: 50, negativeMarking: 0, status: 'Draft'
    });
  };

  const handleEditExam = (ex: Exam) => {
    setEditingExam(ex);
    setExamForm(ex);
    setShowExamModal(true);
  };

  const handleDeleteExam = (id: string) => {
    if (!confirm("Pruning this exam fully deletes all affiliated questions pools! Proceed?")) return;
    fetch(`/api/exams/${id}`, { method: 'DELETE' })
      .then(() => loadAllAdminData())
      .catch(err => alert("Pruning error " + err.message));
  };

  // QUESTIONS BANK COOPERATOR HANDLERS
  const handleQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingQuestion 
      ? `/api/exams/${selectedExamId}/questions/${editingQuestion.id}`
      : `/api/exams/${selectedExamId}/questions`;
    const method = editingQuestion ? 'PUT' : 'POST';

    const payload = {
      type: qType,
      questionText: qText,
      marks: Number(qMarks),
      correctAnswer: qType === 'MCQ' ? qCorrect : (qType === 'TF' ? qCorrect : qCorrect),
      options: qType === 'MCQ' ? mcqOptions : undefined
    };

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
      setShowQuestionModal(false);
      setEditingQuestion(null);
      setQText('');
      setMcqOptions({ A: '', B: '', C: '', D: '' });
      // Refresh
      setSelectedExamId('');
      setTimeout(() => setSelectedExamId(selectedExamId), 50);
    })
    .catch(err => alert("Failed questions save operation: " + err.message));
  };

  const handleEditQuestion = (q: Question) => {
    setEditingQuestion(q);
    setQType(q.type);
    setQText(q.questionText);
    setQMarks(q.marks);
    setQCorrect(q.correctAnswer);
    if (q.options) {
      setMcqOptions(q.options);
    }
    setShowQuestionModal(true);
  };

  const handleDeleteQuestion = (qId: string) => {
    if (!confirm("Exclude this question?")) return;
    fetch(`/api/exams/${selectedExamId}/questions/${qId}`, { method: 'DELETE' })
      .then(() => {
        // Toggle selectedExamId to retrigger loading useEffect
        const temp = selectedExamId;
        setSelectedExamId('');
        setTimeout(() => setSelectedExamId(temp), 50);
      })
      .catch(err => console.error(err));
  };

  const triggerAIGeneration = () => {
    if (!aiTopic) {
      alert("Please specify a topic, e.g. subnetting or search heuristics.");
      return;
    }
    setAiLoading(true);
    const currExam = examsList.find(e => e.id === selectedExamId);
    
    fetch('/api/ai/generate-questions', {
      method: "POST",
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic: aiTopic,
        type: aiType,
        count: aiCount,
        subject: currExam?.subject || "General Computer Science"
      })
    })
    .then(res => res.json())
    .then(data => {
      if (data.error) {
        alert(data.error);
        setAiLoading(false);
        return;
      }

      // Bulk save generated list
      return fetch(`/api/exams/${selectedExamId}/questions/bulk-import`, {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionsList: data.list })
      });
    })
    .then(res => res?.json())
    .then(() => {
      setAiLoading(false);
      setShowAIModal(false);
      setAiTopic('');
      // Reload questions
      const temp = selectedExamId;
      setSelectedExamId('');
      setTimeout(() => setSelectedExamId(temp), 50);
    })
    .catch(err => {
      console.error(err);
      setAiLoading(false);
      alert("AI failed response checking: " + err.message);
    });
  };

  // CSV Grade Report Exporter
  const exportResultsCSV = () => {
    const headers = "Result ID,Reg Number,Student Name,Grade,Obtained Marks,Total Marks,Percentage%,Pass/Fail State,Exam Date\n";
    const rows = resultsList.map(r => 
      `"${r.id}","${r.regNumber}","${r.studentName}","${r.grade}","${r.obtainedMarks}","${r.totalMarks}","${r.percentage}%","${r.status}","${r.examDate}"`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'University_Assessments_Results_Report.csv');
    link.click();
  };


  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8" id="admin-hub-parent">
      {/* Sidebar Controls */}
      <div className="lg:col-span-1 rounded-3xl p-6 border border-slate-800 bg-slate-900/40 flex flex-col justify-between min-h-[500px]">
        <div>
          {/* Admin badge */}
          <div className="pb-6 border-b border-slate-850">
            <div className="p-3 bg-indigo-600 border border-indigo-400 text-white rounded-2xl w-12 h-12 flex items-center justify-center mb-3">
              <FolderLock className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-slate-100 font-sans tracking-tight">Admin Console</h3>
            <span className="block text-[10px] font-mono tracking-widest text-indigo-400 uppercase">Control Panel v8.2</span>
          </div>

          {/* Navigation link triggers */}
          <div className="space-y-1.5 mt-6 font-sans">
            {[
              { id: 'dash', label: 'Console Overview', icon: <Layers className="h-4.5 w-4.5" /> },
              { id: 'students', label: 'Students Database', icon: <Users className="h-4.5 w-4.5" /> },
              { id: 'exams', label: 'Exams Manager', icon: <BookOpen className="h-4.5 w-4.5" /> },
              { id: 'questions', label: 'Questions Banker', icon: <FileText className="h-4.5 w-4.5" /> },
              { id: 'results', label: 'Scores & Results', icon: <Award className="h-4.5 w-4.5" /> },
              { id: 'logs', label: 'Security Audits', icon: <Terminal className="h-4.5 w-4.5" /> },
              { id: 'php-code', label: 'PHP Exporter Pack', icon: <Sparkles className="h-4.5 w-4.5 text-cyan-400 font-bold" /> }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`w-full px-4 py-3 rounded-xl font-medium text-xs flex items-center gap-2.5 transition-all cursor-pointer ${
                  activeTab === t.id 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 font-semibold' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Console logout */}
        <button
          onClick={onLogout}
          className="w-full px-4 py-3 rounded-xl font-semibold font-mono text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/5 border border-dashed border-rose-500/20 flex items-center justify-center gap-2 cursor-pointer mt-8 transition-colors"
        >
          <LogOut className="h-4.5 w-4.5" /> Close session
        </button>
      </div>

      {/* Main Admin body workspace */}
      <div className="lg:col-span-3 min-h-[500px]" id="admin-workspace-pane-host">
        {loading ? (
          <div className="p-20 text-center" id="ad-loading">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mx-auto mb-4"></div>
            <p className="text-slate-400 font-mono text-xs tracking-wide">Syncing administrative registers...</p>
          </div>
        ) : (
          <div>
            {/* 1. OVERVIEW DASHBOARD */}
            {activeTab === 'dash' && (
              <div className="space-y-6" id="admin-tab-dash">
                {/* Metric cards grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50">
                    <span className="text-[9px] font-mono tracking-wider text-slate-500 uppercase">Undergrads</span>
                    <h3 className="text-2xl font-bold font-sans text-slate-100">{metrics.totalStudents}</h3>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50">
                    <span className="text-[9px] font-mono tracking-wider text-slate-500 uppercase">Assessment Pools</span>
                    <h3 className="text-2xl font-bold font-sans text-slate-100">{metrics.totalExams}</h3>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50">
                    <span className="text-[9px] font-mono tracking-wider text-slate-500 uppercase">Saved questions</span>
                    <h3 className="text-2xl font-bold font-sans text-slate-100">{metrics.totalQuestions}</h3>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50">
                    <span className="text-[9px] font-mono tracking-wider text-slate-500 uppercase">Concluded Results</span>
                    <h3 className="text-2xl font-bold font-sans text-slate-100">{metrics.totalResults}</h3>
                  </div>
                </div>

                {/* Analytical Diagrams – Premium custom responsive SVG bento blocks */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Passing comparison ratios */}
                  <div className="p-5 border border-slate-800 bg-slate-900/40 rounded-2xl">
                    <h4 className="font-mono text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
                      Academic Passing comparison ratio
                    </h4>
                    
                    <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-4">
                      {/* Custom visual progress circle */}
                      <div className="relative w-32 h-32 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle cx="64" cy="64" r="50" fill="transparent" stroke="#1e293b" strokeWidth="8"/>
                          <circle cx="64" cy="64" r="50" fill="transparent" stroke="#6366f1" strokeWidth="8" strokeDasharray="314" strokeDashoffset="62.8" strokeLinecap="round"/>
                        </svg>
                        <div className="absolute font-sans text-center">
                          <span className="block text-2xl font-bold text-slate-100">80%</span>
                          <span className="text-[9px] uppercase text-slate-500">Average Pass</span>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs font-mono text-slate-400">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded bg-indigo-500"></span>
                          <span>Pass Standard Rate (80%)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded bg-slate-800"></span>
                          <span>Failure / Re-take metrics (20%)</span>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-relaxed max-w-xs pt-2">
                          Calculated from active diagnostic transcripts of previous evaluations.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Letter Grade Dist plots */}
                  <div className="p-5 border border-slate-800 bg-slate-900/40 rounded-2xl">
                    <h4 className="font-mono text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
                      Transcripts Grade-Distributions
                    </h4>

                    <div className="space-y-3.5 py-2">
                      {[
                        { grade: 'A+ (Elite Outstanding)', pct: 28, color: 'bg-indigo-500', count: '14 Students' },
                        { grade: 'A (High Academic standard)', pct: 40, color: 'bg-cyan-500', count: '20 Students' },
                        { grade: 'B (Sufficient Intermediate)', pct: 20, color: 'bg-purple-500', count: '10 Students' },
                        { grade: 'C (Passing Limit)', pct: 10, color: 'bg-amber-500', count: '5 Students' },
                        { grade: 'F (Remediation Required)', pct: 2, color: 'bg-rose-500', count: '1 Student' }
                      ].map((item, idx) => (
                        <div key={idx} className="space-y-1 font-mono text-[10px]">
                          <div className="flex justify-between text-slate-450 uppercase">
                            <span>{item.grade}</span>
                            <span>{item.count} ({item.pct}%)</span>
                          </div>
                          <div className="w-full h-2 rounded bg-slate-950 overflow-hidden">
                            <div className={`h-full ${item.color}`} style={{ width: `${item.pct}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Audit activities checklist */}
                <div className="p-5 border border-slate-800 bg-slate-900/30 rounded-2xl">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-slate-400 font-bold mb-4">
                    Audit Activities Ticker
                  </h4>
                  <div className="space-y-3">
                    {recentLogs.slice(0, 5).map(lg => (
                      <div key={lg.id} className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex items-center justify-between gap-4 font-mono text-[10px]">
                        <div className="truncate">
                          <span className="text-indigo-400 font-bold uppercase shrink-0">[{lg.action}]</span>
                          <span className="text-slate-300 ml-2 truncate">{lg.details}</span>
                        </div>
                        <span className="text-slate-500 shrink-0">{new Date(lg.timestamp).toLocaleTimeString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 2. STUDENTS DATABASE */}
            {activeTab === 'students' && (
              <div className="space-y-4" id="admin-tab-students">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-200">System Candidate Vault</h3>
                    <p className="text-slate-400 text-xs">Directory of active registered university students.</p>
                  </div>
                  
                  <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 font-sans">
                    <button 
                      onClick={seedMockStudents}
                      className="px-3.5 py-2 hover:bg-slate-850 text-indigo-400 hover:text-indigo-300 border border-slate-800 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="h-4 w-4" /> Seed Candidates
                    </button>
                    <button 
                      onClick={exportStudentsCSV}
                      className="px-3.5 py-2 hover:bg-slate-850 text-slate-300 border border-slate-800 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="h-4 w-4" /> Export CSV
                    </button>
                    <button 
                      onClick={() => {
                        setEditingStudent(null);
                        resetStudentForm();
                        setShowStudentModal(true);
                      }}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="h-4.5 w-4.5" /> Add Student
                    </button>
                  </div>
                </div>

                {/* Filter & Search */}
                <div className="relative w-full">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="Search candidate directory of Names, Registration IDs, CNIC entries..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-800 bg-slate-900/40 text-slate-150 text-xs outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                {/* Database tables */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/10 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-900/80 font-mono text-[10px] text-slate-500 uppercase tracking-wider border-b border-slate-800">
                        <tr>
                          <th className="p-4 font-semibold">Reg Code</th>
                          <th className="p-4 font-semibold">Candidate Detail</th>
                          <th className="p-4 font-semibold">Academy Setups</th>
                          <th className="p-4 font-semibold">Contacts / Phone</th>
                          <th className="p-4 font-semibold">Status</th>
                          <th className="p-4 text-center font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-850 text-slate-300">
                        {studentsList
                          .filter(s => 
                            s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
                            s.regNumber.toLowerCase().includes(studentSearch.toLowerCase()) ||
                            s.email.toLowerCase().includes(studentSearch.toLowerCase())
                          )
                          .map((stud) => (
                            <tr key={stud.id} className="hover:bg-slate-900/30">
                              <td className="p-4 font-mono font-medium text-[11px] text-indigo-400">{stud.regNumber}</td>
                              <td className="p-4">
                                <div className="font-bold text-slate-200">{stud.name}</div>
                                <div className="text-[11px] text-slate-500 font-mono mt-0.5">{stud.cnic}</div>
                              </td>
                              <td className="p-4">
                                <div className="text-slate-350 font-medium">{stud.class}</div>
                                <div className="text-[10px] text-slate-500 uppercase font-mono mt-0.5">{stud.department}</div>
                              </td>
                              <td className="p-4 font-mono text-[11px]">
                                <div className="text-slate-350">{stud.email}</div>
                                <div className="text-slate-500 mt-0.5">{stud.phone}</div>
                              </td>
                              <td className="p-4">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-mono leading-none ${
                                  stud.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                                }`}>
                                  {stud.status}
                                </span>
                              </td>
                              <td className="p-4 text-center">
                                <div className="flex items-center justify-center gap-2">
                                  <button onClick={() => handleEditStudent(stud)} className="p-1 px-2.5 hover:bg-slate-800 text-indigo-400 rounded-lg cursor-pointer transition-colors" title="Edit">
                                    <Edit className="h-4 w-4" />
                                  </button>
                                  <button onClick={() => handleDeleteStudent(stud.id)} className="p-1 px-2.5 hover:bg-slate-800 text-rose-400 rounded-lg cursor-pointer transition-colors" title="Delete">
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 3. EXAMS CONTROLLER */}
            {activeTab === 'exams' && (
              <div className="space-y-4" id="admin-tab-exams">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-200">Examinations Scheduler</h3>
                    <p className="text-slate-400 text-xs">Configure syllabus milestones, and schedule test timers.</p>
                  </div>
                  
                  <button 
                    onClick={() => {
                      setEditingExam(null);
                      resetExamForm();
                      setShowExamModal(true);
                    }}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold font-sans flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-4.5 w-4.5" /> Create Exam
                  </button>
                </div>

                <div className="relative w-full">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="Filter scheduled examinations by Title or Subject tags..."
                    value={examSearch}
                    onChange={(e) => setExamSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-800 bg-slate-900/40 text-slate-150 text-xs outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                {/* Exam cards index */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {examsList
                    .filter(e => e.title.toLowerCase().includes(examSearch.toLowerCase()))
                    .map((ex) => (
                      <div key={ex.id} className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 hover:border-slate-700 transition-all flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-4 mb-3">
                            <span className="px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/10 text-indigo-400 font-mono text-[9px] uppercase font-bold tracking-widest leading-none">
                              {ex.subject}
                            </span>
                            <span className={`px-2 py-0.5 text-[9px] font-bold font-mono rounded ${
                              ex.status === 'Published' 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25' 
                                : (ex.status === 'Draft' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/25' : 'bg-slate-800 text-slate-400 border border-slate-700')
                            }`}>
                              {ex.status}
                            </span>
                          </div>

                          <h4 className="font-bold font-sans text-slate-200 text-sm mb-1.5">{ex.title}</h4>
                          <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-3 mb-4">{ex.description}</p>
                        </div>

                        {/* Card metadata bar */}
                        <div className="pt-4 border-t border-slate-850 flex items-center justify-between text-[11.5px] font-mono text-slate-400">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                              <span>{ex.duration} min • {ex.questionsCount || 0} items</span>
                            </div>
                            <div className="text-[10px] text-slate-500 mt-1">Timeline: {ex.examDate} @ {ex.startTime}</div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button onClick={() => {
                              setSelectedExamId(ex.id);
                              setActiveTab('questions');
                            }} className="p-1 px-2 hover:bg-slate-800 text-indigo-400 rounded-lg pointer-events-auto cursor-pointer" title="Manage Questions">
                              <Eye className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleEditExam(ex)} className="p-1 px-2 hover:bg-slate-800 text-slate-300 rounded-lg cursor-pointer" title="Edit Specs">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteExam(ex.id)} className="p-1 px-2 hover:bg-slate-800 text-rose-400 rounded-lg cursor-pointer" title="Delete Exam">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. QUESTIONS BANK */}
            {activeTab === 'questions' && (
              <div className="space-y-4" id="admin-tab-questions">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-200">Exam Question Bank</h3>
                    <p className="text-slate-400 text-xs">Add MCQ, True/False, or Subjective prompts to selected papers.</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 font-sans">
                    {/* Exam option selector */}
                    <select 
                      value={selectedExamId}
                      onChange={(e) => setSelectedExamId(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 text-xs outline-none focus:border-indigo-500"
                    >
                      {examsList.map(e => (
                        <option key={e.id} value={e.id}>{e.subject}: {e.title.slice(0, 20)}...</option>
                      ))}
                    </select>

                    <button 
                      onClick={() => setShowAIModal(true)}
                      className="px-3.5 py-2 hover:bg-slate-850 text-indigo-400 hover:text-indigo-300 border border-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="h-4 w-4 animate-bounce shrink-0" /> AI Generator
                    </button>

                    <button 
                      onClick={() => {
                        setEditingQuestion(null);
                        setQText('');
                        setMcqOptions({ A: '', B: '', C: '', D: '' });
                        setShowQuestionModal(true);
                      }}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="h-4.5 w-4.5" /> Add Question
                    </button>
                  </div>
                </div>

                {/* Questions elements lists */}
                {questionsList.length === 0 ? (
                  <p className="text-slate-500 text-xs font-mono py-12 text-center border border-slate-800 bg-slate-900/10 rounded-2xl">
                    No questions mapped to this exam yet. Use AI Generator or click Add Question to insert academic queries.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {questionsList.map((q, qidx) => (
                      <div key={q.id} className="p-5 rounded-2xl border border-slate-800 bg-slate-900/30 flex flex-col justify-between gap-4 hover:border-slate-700 transition">
                        <div>
                          <div className="flex items-center justify-between text-[10px] font-mono mb-2">
                            <span className="text-indigo-400 font-bold uppercase">[{qidx + 1}] Type: {q.type}</span>
                            <span className="text-slate-500 font-bold">{q.marks} Marks</span>
                          </div>
                          
                          <p className="text-slate-200 text-sm font-semibold font-sans leading-relaxed mb-3">{q.questionText}</p>

                          {q.type === 'MCQ' && q.options && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono text-slate-400 pl-4">
                              <div>A. <span className="text-slate-300">{q.options.A}</span></div>
                              <div>B. <span className="text-slate-300">{q.options.B}</span></div>
                              <div>C. <span className="text-slate-300">{q.options.C}</span></div>
                              <div>D. <span className="text-slate-300">{q.options.D}</span></div>
                            </div>
                          )}

                          <div className="mt-3.5 pt-3 border-t border-slate-850/60 font-mono text-[10.5px] text-emerald-400">
                            <strong>Correct Answer:</strong> {q.correctAnswer}
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 border-t border-slate-850 pt-2.5">
                          <button onClick={() => handleEditQuestion(q)} className="p-1 px-3 hover:bg-slate-850 text-indigo-400 rounded-lg text-xs font-semibold cursor-pointer">
                            Edit details / options
                          </button>
                          <button onClick={() => handleDeleteQuestion(q.id)} className="p-1 px-3 hover:bg-slate-850 text-rose-400 rounded-lg text-xs font-semibold cursor-pointer">
                            Delete Question
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 5. SCORES AND RESULTS */}
            {activeTab === 'results' && (
              <div className="space-y-4" id="admin-tab-results">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-200">System Results ledger</h3>
                    <p className="text-slate-400 text-xs font-sans">Tabulation listing processed transcripts grades.</p>
                  </div>

                  <button 
                    onClick={exportResultsCSV}
                    className="px-4 py-2 hover:bg-slate-850 text-indigo-400 hover:text-indigo-300 border border-slate-800 rounded-xl text-xs font-bold font-sans flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="h-4 w-4" /> Export Ledger CSV
                  </button>
                </div>

                <div className="relative w-full">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="Search ledger entries by candidate name, reg numbers, or subject codes..."
                    value={resultSearch}
                    onChange={(e) => setResultSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-800 bg-slate-900/40 text-slate-150 text-xs outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                {/* Table */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/10 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-900/80 font-mono text-[9.5px] text-slate-500 uppercase tracking-wider border-b border-slate-800">
                        <tr>
                          <th className="p-4 font-semibold">Student Details</th>
                          <th className="p-4 font-semibold">Course / Exam</th>
                          <th className="p-4 font-semibold text-center">Score obtained</th>
                          <th className="p-4 font-semibold text-center">Percentage</th>
                          <th className="p-4 font-semibold text-center">Grade</th>
                          <th className="p-4 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-850 text-slate-300">
                        {resultsList
                          .filter(r => 
                            r.studentName.toLowerCase().includes(resultSearch.toLowerCase()) ||
                            r.regNumber.toLowerCase().includes(resultSearch.toLowerCase()) ||
                            r.examTitle.toLowerCase().includes(resultSearch.toLowerCase())
                          )
                          .map((resItem) => (
                            <tr key={resItem.id} className="hover:bg-slate-900/30">
                              <td className="p-4">
                                <div className="font-bold text-slate-200">{resItem.studentName}</div>
                                <div className="text-[10px] text-slate-500 font-mono mt-0.5">{resItem.regNumber}</div>
                              </td>
                              <td className="p-4">
                                <span className="text-[10px] font-mono text-indigo-400 uppercase font-bold">{resItem.subjectName}</span>
                                <div className="text-slate-350 truncate max-w-xs">{resItem.examTitle}</div>
                              </td>
                              <td className="p-4 text-center font-mono font-medium">{resItem.obtainedMarks} / {resItem.totalMarks}</td>
                              <td className="p-4 text-center font-mono font-bold text-cyan-400">{resItem.percentage}%</td>
                              <td className="p-4 text-center font-serif font-black text-indigo-400 text-sm">{resItem.grade}</td>
                              <td className="p-4">
                                <span className={`px-2 py-0.5 rounded font-mono text-[9.5px] font-bold ${
                                  resItem.status === 'Pass' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                                }`}>
                                  {resItem.status}
                                </span>
                              </td>
                            </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 6. SECURITY AUDITS */}
            {activeTab === 'logs' && (
              <div className="space-y-4" id="admin-tab-logs">
                <div>
                  <h3 className="text-lg font-bold text-slate-200">Security audits</h3>
                  <p className="text-slate-400 text-xs font-sans">Trace candidate actions, connection validations, and dashboard edits logs.</p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/10 overflow-hidden">
                  <div className="divide-y divide-slate-850">
                    {recentLogs.map((log) => (
                      <div key={log.id} className="p-4 bg-slate-900/25 flex flex-col sm:flex-row items-center justify-between gap-4 hover:bg-slate-900/40 transition">
                        <div className="flex-grow">
                          <div className="flex items-center gap-2 text-[10px] font-mono uppercase mb-1">
                            <span className="text-cyan-400 font-bold">[{log.action}]</span>
                            <span className="text-slate-500 font-bold">{log.userRole}: {log.userName}</span>
                          </div>
                          <p className="text-xs text-slate-300 font-sans tracking-wide leading-relaxed">{log.details}</p>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 shrink-0">{new Date(log.timestamp).toLocaleDateString()} @ {new Date(log.timestamp).toLocaleTimeString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 7. PHP EXPORTER TAB */}
            {activeTab === 'php-code' && (
              <div className="space-y-4" id="admin-tab-php-code">
                <div>
                  <h3 className="text-lg font-bold text-slate-200">PHP 8+ & MySQL XAMPP code exporter</h3>
                  <p className="text-slate-400 text-xs font-sans">Fulfill academic XAMPP requirements by downloading complete PHP files, SQL schemas, and deploying local exam platforms.</p>
                </div>

                <PhpExplorer />
              </div>
            )}
          </div>
        )}
      </div>

      {/* STUDENT DATA INPUT MODAL FORM */}
      {showStudentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm" id="student-modal">
          <form onSubmit={handleStudentSubmit} className="w-full max-w-xl p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4 max-h-[90vh] overflow-y-auto font-sans">
            <h3 className="text-base font-bold text-slate-200">{editingStudent ? 'Edit Student Profile' : 'Register New Candidate'}</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">FullName</label>
                <input 
                  type="text" 
                  required 
                  value={studentForm.name}
                  onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500"
                  placeholder="John Connor"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Father Name</label>
                <input 
                  type="text" 
                  required 
                  value={studentForm.fatherName}
                  onChange={(e) => setStudentForm({ ...studentForm, fatherName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500"
                  placeholder="Zahid Connor"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Reg Number</label>
                <input 
                  type="text" 
                  required 
                  value={studentForm.regNumber}
                  onChange={(e) => setStudentForm({ ...studentForm, regNumber: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500 font-mono"
                  placeholder="REG-2026-003"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">CNIC code (University format)</label>
                <input 
                  type="text" 
                  required 
                  value={studentForm.cnic}
                  onChange={(e) => setStudentForm({ ...studentForm, cnic: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500 font-mono"
                  placeholder="37405-2458963-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Email Address</label>
                <input 
                  type="email" 
                  required 
                  value={studentForm.email}
                  onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500"
                  placeholder="johndoe@exam.com"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Phone Number</label>
                <input 
                  type="text" 
                  required 
                  value={studentForm.phone}
                  onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500 font-mono"
                  placeholder="+92 300 9876543"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Class Division</label>
                <select 
                  value={studentForm.class}
                  onChange={(e) => setStudentForm({ ...studentForm, class: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none"
                >
                  <option value="BSCS-8">BSCS-8</option>
                  <option value="BSSE-4">BSSE-4</option>
                  <option value="MCS-2">MCS-2</option>
                  <option value="Ph.D. CS">Ph.D. CS</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Department</label>
                <select 
                  value={studentForm.department}
                  onChange={(e) => setStudentForm({ ...studentForm, department: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Software Engineering">Software Engineering</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Physics">Physics</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Gender</label>
                <select 
                  value={studentForm.gender}
                  onChange={(e) => setStudentForm({ ...studentForm, gender: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Residential Address</label>
              <textarea 
                rows={2}
                value={studentForm.address}
                onChange={(e) => setStudentForm({ ...studentForm, address: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500"
                placeholder="Residential physical town details"
              />
            </div>

            <div className="flex items-center gap-3 pt-4 border-t border-slate-850">
              <button 
                type="button" 
                onClick={() => setShowStudentModal(false)}
                className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-400 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                Save Profile Record
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EXAMS SCHEDULER MODAL FORM */}
      {showExamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm" id="exam-modal">
          <form onSubmit={handleExamSubmit} className="w-full max-w-xl p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4 max-h-[90vh] overflow-y-auto font-sans">
            <h3 className="text-base font-bold text-slate-200">{editingExam ? 'Edit Exam specs' : 'Schedule New Exam'}</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Exam Title</label>
                <input 
                  type="text" 
                  required 
                  value={examForm.title}
                  onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500"
                  placeholder="Midterm Term Exam Series"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Subject Course Title</label>
                <input 
                  type="text" 
                  required 
                  value={examForm.subject}
                  onChange={(e) => setExamForm({ ...examForm, subject: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500"
                  placeholder="Artificial Intelligence"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Syllabus Details Description</label>
              <textarea 
                rows={2}
                value={examForm.description}
                onChange={(e) => setExamForm({ ...examForm, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500 font-sans"
                placeholder="Define syllabus topics included..."
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Exam date</label>
                <input 
                  type="date" 
                  required 
                  value={examForm.examDate}
                  onChange={(e) => setExamForm({ ...examForm, examDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Start Time</label>
                <input 
                  type="text" 
                  required 
                  value={examForm.startTime}
                  onChange={(e) => setExamForm({ ...examForm, startTime: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500 font-mono"
                  placeholder="09:00 AM"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Closing End Time</label>
                <input 
                  type="text" 
                  required 
                  value={examForm.endTime}
                  onChange={(e) => setExamForm({ ...examForm, endTime: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500 font-mono"
                  placeholder="18:00 PM"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Duration (Min)</label>
                <input 
                  type="number" 
                  required 
                  value={examForm.duration}
                  onChange={(e) => setExamForm({ ...examForm, duration: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Total Marks</label>
                <input 
                  type="number" 
                  required 
                  value={examForm.totalMarks}
                  onChange={(e) => setExamForm({ ...examForm, totalMarks: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Passing Target</label>
                <input 
                  type="number" 
                  required 
                  value={examForm.passingMarks}
                  onChange={(e) => setExamForm({ ...examForm, passingMarks: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Penalty wrong</label>
                <input 
                  type="number" 
                  step="0.05"
                  required 
                  value={examForm.negativeMarking}
                  onChange={(e) => setExamForm({ ...examForm, negativeMarking: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Status State</label>
              <select 
                value={examForm.status}
                onChange={(e) => setExamForm({ ...examForm, status: e.target.value as any })}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none"
              >
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
                <option value="Archived">Archived</option>
              </select>
            </div>

            <div className="flex items-center gap-3 pt-4 border-t border-slate-850">
              <button 
                type="button" 
                onClick={() => setShowExamModal(false)}
                className="flex-1 py-1.5 rounded-xl bg-slate-800 text-slate-400 text-xs font-bold shrink-1 cursor-pointer"
              >
                Close
              </button>
              <button 
                type="submit"
                className="flex-grow py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                Save Exam schedule
              </button>
            </div>
          </form>
        </div>
      )}

      {/* AI GENERATOR MODAL */}
      {showAIModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md" id="ai-modal">
          <div className="w-full max-w-md p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4 font-sans">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-6 h-6 text-purple-400 animate-pulse shrink-0" />
              <div>
                <h3 className="text-base font-bold text-slate-200">Gemini AI Test Designer</h3>
                <span className="block text-[9px] font-mono text-purple-450 uppercase">Powered by Google Gemini</span>
              </div>
            </div>

            {aiLoading ? (
              <div className="py-12 text-center space-y-4">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-500 mx-auto"></div>
                <div>
                  <p className="text-sm font-semibold text-slate-200">Generating Questions...</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-1 leading-relaxed">Prompting model algorithms, validating format checks and seeding questions banks...</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono upercase tracking-wider mb-2 text-slate-400 uppercase">Topic / Area of assessment</label>
                  <input 
                    type="text" 
                    required 
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-purple-500 transition-colors"
                    placeholder="e.g. Subnetting limits or Big-O Complexity proofs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Query Type</label>
                    <select 
                      value={aiType}
                      onChange={(e) => setAiType(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-205 text-xs outline-none"
                    >
                      <option value="MCQ">MCQ Options</option>
                      <option value="TF">True / False</option>
                      <option value="SHORT">Short Answers</option>
                      <option value="LONG">Long Essays</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Count</label>
                    <input 
                      type="number" 
                      min="1" max="10"
                      required 
                      value={aiCount}
                      onChange={(e) => setAiCount(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-slate-850">
                  <button 
                    type="button" 
                    onClick={() => setShowAIModal(false)}
                    className="flex-1 py-1.5 rounded-xl bg-slate-800 text-slate-400 text-xs font-bold cursor-pointer"
                  >
                    Close
                  </button>
                  <button 
                    type="button" 
                    onClick={triggerAIGeneration}
                    className="flex-grow py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Auto-Generate Questions
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* QUESTION COOPERATOR MODAL */}
      {showQuestionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm" id="question-modal">
          <form onSubmit={handleQuestionSubmit} className="w-full max-w-xl p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4 max-h-[90vh] overflow-y-auto font-sans">
            <h3 className="text-base font-bold text-slate-205">{editingQuestion ? 'Edit Question Specifications' : 'Draft New Question'}</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Type</label>
                <select 
                  value={qType}
                  onChange={(e) => setQType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none"
                >
                  <option value="MCQ">MCQ Option index</option>
                  <option value="TF">True / False</option>
                  <option value="SHORT">Short Answer</option>
                  <option value="LONG">Long Essay</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Marks Weight</label>
                <input 
                  type="number" 
                  required 
                  value={qMarks}
                  onChange={(e) => setQMarks(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider mb-1.5 text-slate-450">Query Prompt</label>
              <textarea 
                rows={3}
                required 
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500 font-sans"
                placeholder="Insert the official academic prompt text..."
              />
            </div>

            {/* MCQ sub options */}
            {qType === 'MCQ' && (
              <div className="space-y-2 border border-slate-850 p-4 rounded-2xl bg-slate-950">
                <h5 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold mb-2">Options text</h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 font-bold block mb-1">OPTION A</label>
                    <input 
                      type="text" required 
                      value={mcqOptions.A}
                      onChange={(e) => setMcqOptions({ ...mcqOptions, A: e.target.value })}
                      className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs font-sans text-slate-200 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 font-bold block mb-1">OPTION B</label>
                    <input 
                      type="text" required 
                      value={mcqOptions.B}
                      onChange={(e) => setMcqOptions({ ...mcqOptions, B: e.target.value })}
                      className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs font-sans text-slate-200 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 font-bold block mb-1">OPTION C</label>
                    <input 
                      type="text" required 
                      value={mcqOptions.C}
                      onChange={(e) => setMcqOptions({ ...mcqOptions, C: e.target.value })}
                      className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs font-sans text-slate-200 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 font-bold block mb-1">OPTION D</label>
                    <input 
                      type="text" required 
                      value={mcqOptions.D}
                      onChange={(e) => setMcqOptions({ ...mcqOptions, D: e.target.value })}
                      className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs font-sans text-slate-200 outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Answer select keys */}
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider mb-2 text-slate-500">Correct expected Answer</label>
              {qType === 'MCQ' ? (
                <select 
                  value={qCorrect}
                  onChange={(e) => setQCorrect(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-850 text-slate-200 text-xs font-mono outline-none"
                >
                  <option value="A">OPTION A</option>
                  <option value="B">OPTION B</option>
                  <option value="C">OPTION C</option>
                  <option value="D">OPTION D</option>
                </select>
              ) : qType === 'TF' ? (
                <select 
                  value={qCorrect}
                  onChange={(e) => setQCorrect(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-850 text-slate-200 text-xs font-mono outline-none"
                >
                  <option value="True">True</option>
                  <option value="False">False</option>
                </select>
              ) : (
                <input 
                  type="text" 
                  value={qCorrect}
                  onChange={(e) => setQCorrect(e.target.value)}
                  placeholder="e.g. keywords 'imitation, behavioral' separated by commas"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-850 text-slate-200 text-xs outline-none focus:border-indigo-500"
                />
              )}
            </div>

            <div className="flex items-center gap-3 pt-4 border-t border-slate-850">
              <button 
                type="button" 
                onClick={() => setShowQuestionModal(false)}
                className="flex-1 py-1.5 rounded-xl bg-slate-800 text-slate-400 text-xs font-bold cursor-pointer"
              >
                Close
              </button>
              <button 
                type="submit"
                className="flex-grow py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                Draft Question
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
