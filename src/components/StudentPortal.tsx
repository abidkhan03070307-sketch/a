import React, { useState, useEffect } from 'react';
import { 
  User, 
  BookOpen, 
  Award, 
  Bell, 
  Settings, 
  LogOut, 
  CheckCircle, 
  Play, 
  MapPin, 
  Mail, 
  Phone, 
  Calendar, 
  BookOpenCheck,
  ShieldCheck,
  ChevronRight,
  ClipboardList,
  Sparkles,
  Info
} from 'lucide-react';
import { Student, Exam, Result, SystemNotification } from '../types';

interface StudentPortalProps {
  student: Student;
  onLogout: () => void;
  onLaunchExam: (exam: Exam) => void;
  darkMode: boolean;
}

export default function StudentPortal({ student, onLogout, onLaunchExam, darkMode }: StudentPortalProps) {
  const [activeTab, setActiveTab] = useState<'dash' | 'exams' | 'results' | 'alerts' | 'profile'>('dash');
  const [activeExams, setActiveExams] = useState<Exam[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [alerts, setAlerts] = useState<SystemNotification[]>([]);
  const [profile, setProfile] = useState<Student>(student);
  const [loading, setLoading] = useState<boolean>(true);
  const [avatarInput, setAvatarInput] = useState<string>('');
  const [passForm, setPassForm] = useState({ oldPass: '', newPass: '', confirmPass: '' });
  const [updatedConfirm, setUpdatedConfirm] = useState<string>('');

  useEffect(() => {
    loadStudentData();
  }, [student, activeTab]);

  const loadStudentData = () => {
    setLoading(true);
    // API Parallel queries
    Promise.all([
      // A. Available exams
      fetch(`/api/student/exams?studentId=${student.id}`).then(res => res.json()),
      // B. Results lists
      fetch(`/api/results?studentId=${student.id}`).then(res => res.json()),
      // C. Alerts lists
      fetch(`/api/notifications?studentId=${student.id}`).then(res => res.json())
    ])
    .then(([examsData, resultsData, alertsData]) => {
      setActiveExams(examsData);
      setResults(resultsData);
      setAlerts(alertsData);
      setLoading(false);
    })
    .catch(err => {
      console.error("Student portal load error", err);
      setLoading(false);
    });
  };

  const handleProfileUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatedConfirm('');
    fetch(`/api/students/${student.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile)
    })
    .then(res => res.json())
    .then(updated => {
      setProfile(updated);
      setUpdatedConfirm('Profile parameters successfully updated on the server!');
      setTimeout(() => setUpdatedConfirm(''), 3000);
    })
    .catch(err => alert("Error saving profile: " + err.message));
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (passForm.newPass !== passForm.confirmPass) {
      alert("New Password entries do not match.");
      return;
    }
    // Simulate updating password on Express
    fetch(`/api/students/${student.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: passForm.newPass })
    })
    .then(() => {
      setUpdatedConfirm("Your portal password has been changed securely!");
      setPassForm({ oldPass: '', newPass: '', confirmPass: '' });
      setTimeout(() => setUpdatedConfirm(''), 3000);
    });
  };

  const handleAvatarSelect = () => {
    // Allows typing a raw URL or using pre-loaded avatars
    const defaultAvatars = [
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80"
    ];
    // pick random
    const rAvatar = defaultAvatars[Math.floor(Math.random() * defaultAvatars.length)];
    
    fetch(`/api/students/${student.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileImage: rAvatar })
    })
    .then(res => res.json())
    .then(data => {
      setProfile(data);
      alert("Custom profile picture synchronized!");
    });
  };

  const getUnreadNotificationCount = () => {
    return alerts.filter(a => !a.isRead).length;
  };

  const handleMarkNotificationsRead = () => {
    fetch('/api/notifications/mark-read', { method: 'POST' })
      .then(() => loadStudentData())
      .catch(err => console.error("Could not mark notifications read", err));
  };


  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8" id="student-portal-scaffolder">
      {/* Sidebar Controls */}
      <div className="lg:col-span-1 rounded-3xl p-6 border border-slate-800 bg-slate-900/40 flex flex-col justify-between min-h-[500px]">
        <div>
          {/* Student details top section */}
          <div className="text-center pb-6 border-b border-slate-850">
            <div className="relative inline-block">
              {profile.profileImage ? (
                <img 
                  src={profile.profileImage} 
                  alt="Avatar" 
                  className="w-20 h-20 rounded-2xl object-cover mx-auto ring-2 ring-indigo-500/50"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-indigo-600/10 text-indigo-400 border border-indigo-500/30 flex items-center justify-center mx-auto text-3xl font-sans uppercase font-black">
                  {profile.name.slice(0, 2)}
                </div>
              )}
              <button 
                onClick={handleAvatarSelect}
                className="absolute bottom-0 right-0 p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-md text-[10px] cursor-pointer"
                title="Change Image"
              >
                Change pic
              </button>
            </div>
            <h3 className="font-bold text-slate-200 mt-3 truncate">{profile.name}</h3>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{profile.regNumber}</span>
          </div>

          {/* Tab lists */}
          <div className="space-y-1.5 mt-6">
            {[
              { id: 'dash', label: 'Dashboard Hub', icon: <BookOpen className="h-4.5 w-4.5" /> },
              { id: 'exams', label: 'Available Exams', icon: <ClipboardList className="h-4.5 w-4.5" />, badge: activeExams.filter(e => e.status === 'Published').length },
              { id: 'results', label: 'My Results', icon: <Award className="h-4.5 w-4.5" /> },
              { id: 'alerts', label: 'Portal Alerts', icon: <Bell className="h-4.5 w-4.5" />, badge: getUnreadNotificationCount() },
              { id: 'profile', label: 'Account Profile', icon: <Settings className="h-4.5 w-4.5" /> },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setActiveTab(t.id as any);
                  if (t.id === 'alerts') handleMarkNotificationsRead();
                }}
                className={`w-full px-4 py-3 rounded-xl font-medium text-xs flex items-center justify-between transition-all cursor-pointer ${
                  activeTab === t.id 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 font-semibold' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {t.icon}
                  {t.label}
                </span>
                {t.badge && t.badge > 0 ? (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500 text-slate-950 font-mono text-[9px] font-bold">
                    {t.badge}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </div>

        {/* Logout bottom */}
        <button
          onClick={onLogout}
          className="w-full px-4 py-3 rounded-xl font-semibold font-mono text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/5 border border-dashed border-rose-500/20 flex items-center justify-center gap-2 cursor-pointer mt-8 transition-colors"
        >
          <LogOut className="h-4.5 w-4.5" /> Stop Session
        </button>
      </div>

      {/* Main dashboard hub workspace */}
      <div className="lg:col-span-3 min-h-[500px]" id="student-workspace-tab-host">
        {loading ? (
          <div className="p-20 text-center" id="st-loading">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mx-auto mb-4"></div>
            <p className="text-slate-400 font-mono text-xs tracking-wide">Syncing records...</p>
          </div>
        ) : (
          <div>
            {/* Dashboard tab */}
            {activeTab === 'dash' && (
              <div className="space-y-6" id="student-tab-dashboard">
                {/* Greeting banner */}
                <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-900 to-slate-900 border border-indigo-500/20 text-white relative overflow-hidden">
                  <div className="relative z-10">
                    <span className="flex items-center gap-1.5 font-mono text-[10px] text-indigo-300 uppercase tracking-widest font-bold">
                      <Sparkles className="h-4 w-4 text-amber-400" /> Academic Dashboard Account
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-sans font-bold tracking-tight mt-1">
                      Welcome, {profile.name}!
                    </h2>
                    <p className="text-sm text-indigo-200/80 mt-1.5 font-sans">
                      Complete your assignments and midterm review checks. Check the scheduled panels to start examinations.
                    </p>
                  </div>
                </div>

                {/* Stat cards row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/50 flex items-center justify-between">
                    <div>
                      <span className="text-slate-500 text-[10px] font-mono tracking-wider font-semibold uppercase">Published Exams</span>
                      <h3 className="text-2xl font-bold font-sans mt-1 text-slate-100">
                        {activeExams.filter(e => e.status === 'Published').length} Exams
                      </h3>
                    </div>
                    <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-xl text-indigo-400">
                      <BookOpenCheck className="w-5.5 h-5.5" />
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/50 flex items-center justify-between">
                    <div>
                      <span className="text-slate-500 text-[10px] font-mono tracking-wider font-semibold uppercase">Pending results</span>
                      <h3 className="text-2xl font-bold font-sans mt-1 text-slate-100">
                        {results.length} Completed
                      </h3>
                    </div>
                    <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-emerald-400">
                      <CheckCircle className="w-5.5 h-5.5" />
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/50 flex items-center justify-between">
                    <div>
                      <span className="text-slate-500 text-[10px] font-mono tracking-wider font-semibold uppercase">Assigned Class</span>
                      <h3 className="text-lg font-bold font-sans mt-1 text-indigo-400 tracking-tight">
                        {profile.class} ({profile.department})
                      </h3>
                    </div>
                    <div className="p-3 bg-cyan-500/5 border border-cyan-500/10 rounded-xl text-cyan-400">
                      <User className="w-5.5 h-5.5" />
                    </div>
                  </div>
                </div>

                {/* Important notices & available schedules snippet */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Next exams lists */}
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-5">
                    <h4 className="font-mono text-xs uppercase tracking-wider text-slate-400 font-bold mb-4 flex items-center justify-between">
                      <span>Recent Scheduled Assessments</span>
                      <button onClick={() => setActiveTab('exams')} className="text-xs text-indigo-400 font-bold normal-case">See all</button>
                    </h4>
                    {activeExams.length === 0 ? (
                      <p className="text-slate-500 text-xs font-mono py-4">No published schedules at this hour.</p>
                    ) : (
                      <div className="space-y-3">
                        {activeExams.filter(e => e.status === "Published").slice(0, 3).map(ex => (
                          <div key={ex.id} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-850 flex items-center justify-between gap-4">
                            <div className="truncate">
                              <h5 className="font-bold text-xs text-slate-200 truncate">{ex.title}</h5>
                              <span className="block text-[10px] text-slate-500 font-mono mt-0.5">{ex.subject} • {ex.duration} Mins</span>
                            </div>
                            <button 
                              onClick={() => setActiveTab('exams')}
                              className="p-1 px-2 text-[10px] font-semibold bg-indigo-600/15 border border-indigo-500/20 text-indigo-400 rounded-lg flex items-center gap-1 cursor-pointer"
                            >
                              Check <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Notifications feed */}
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-5">
                    <h4 className="font-mono text-xs uppercase tracking-wider text-slate-400 font-bold mb-4 flex items-center justify-between">
                      <span>Latest System Alerts</span>
                      <button onClick={() => setActiveTab('alerts')} className="text-xs text-indigo-400 font-bold normal-case">Alert Center</button>
                    </h4>

                    {alerts.length === 0 ? (
                      <p className="text-slate-500 text-xs font-mono py-4">All quiet. No pending announcements.</p>
                    ) : (
                      <div className="space-y-3">
                        {alerts.slice(0, 3).map(not => (
                          <div key={not.id} className="p-3 bg-slate-900/40 rounded-xl border border-slate-850 text-slate-300">
                            <span className="block text-[9px] font-mono uppercase tracking-wider font-bold text-indigo-400">{not.type}</span>
                            <p className="text-xs font-medium  mt-0.5 text-slate-200">{not.title}</p>
                            <p className="text-[10px] text-slate-400 truncate mt-0.5">{not.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Exams Tab */}
            {activeTab === 'exams' && (
              <div id="student-tab-exams">
                <h3 className="text-lg font-bold font-sans text-slate-200 mb-1">Assigned Examinations</h3>
                <p className="text-slate-400 text-xs mb-6">Review published test templates associated with your BSCS syllabus block.</p>

                {activeExams.length === 0 ? (
                  <div className="p-20 text-center font-mono border border-solid border-slate-800 bg-slate-900/10 rounded-2xl">
                    <Info className="h-8 w-8 text-slate-500 mx-auto mb-2" />
                    No active published test blocks listed on database.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {activeExams.map((ex: any) => {
                      const completed = ex.result !== null;
                      return (
                        <div key={ex.id} className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 hover:border-slate-700 transition-all flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <span className="px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/10 text-indigo-400 font-mono text-[9px] font-bold uppercase tracking-widest leading-none">
                                {ex.subject}
                              </span>
                              
                              {completed ? (
                                <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[9px] font-bold uppercase">
                                  Completed Grade: {ex.result.grade}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-mono text-[9px] font-bold uppercase">
                                  Eligible to Start
                                </span>
                              )}
                            </div>

                            <h4 className="font-sans font-bold text-slate-200 text-sm mb-1.5">{ex.title}</h4>
                            <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-3 mb-4">
                              {ex.description}
                            </p>
                          </div>

                          <div className="pt-4 border-t border-slate-850 flex items-center justify-between font-mono text-[10px] text-slate-400">
                            <div>
                              <span className="block">Duration: <strong className="text-slate-300">{ex.duration} Mins</strong></span>
                              <span className="block mt-0.5">Total Marks: <strong className="text-slate-300">{ex.totalMarks} Pt</strong></span>
                            </div>

                            {completed ? (
                              <button 
                                onClick={() => setActiveTab('results')}
                                className="px-3.5 py-2 text-[10px] font-sans font-semibold rounded-lg bg-slate-800 text-indigo-400 hover:text-indigo-300 border border-slate-705 cursor-pointer"
                              >
                                View Results details
                              </button>
                            ) : (
                              <button
                                onClick={() => onLaunchExam(ex)}
                                className="px-4 py-2 text-[10px] font-sans font-bold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer shadow-lg shadow-indigo-600/20 flex items-center gap-1"
                              >
                                <Play className="h-3.5 w-3.5 shrink-0 fill-current" /> Start Exam
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Results Tab */}
            {activeTab === 'results' && (
              <div id="student-tab-results">
                <h3 className="text-lg font-bold font-sans text-slate-200 mb-1">Academic transcripts & Scorecards</h3>
                <p className="text-slate-400 text-xs mb-6 font-sans">Official grading and scorecard outputs for concluded examination cycles.</p>

                {results.length === 0 ? (
                  <p className="text-slate-500 text-xs font-mono py-8 text-center border border-slate-800 bg-slate-900/10 rounded-2xl">
                    No scorecard indexes generated. Please conclude your assessments to produce grading cards.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {results.map((resItem) => (
                      <div key={resItem.id} className="p-6 rounded-2xl border border-slate-800 bg-slate-900/30 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex-grow">
                          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 font-mono text-[9px] uppercase tracking-wider font-bold">
                            {resItem.subjectName}
                          </span>
                          <h4 className="font-sans font-bold text-slate-200 text-sm mt-2">{resItem.examTitle}</h4>
                          <span className="block text-[10px] text-slate-500 font-mono mt-1">Concluded timeline: {resItem.examDate}</span>
                        </div>

                        {/* Grading metrics bento cards */}
                        <div className="flex items-center gap-4 text-center">
                          <div className="p-3 px-4.5 rounded-xl bg-slate-900 border border-slate-850">
                            <span className="block text-[8px] font-mono tracking-wider uppercase text-slate-500 mb-0.5">Scored</span>
                            <span className="font-serif font-bold text-sm text-indigo-400">{resItem.obtainedMarks} / {resItem.totalMarks}</span>
                          </div>

                          <div className="p-3 px-4 rounded-xl bg-slate-900 border border-slate-850">
                            <span className="block text-[8px] font-mono tracking-wider uppercase text-slate-500 mb-0.5">Percentage</span>
                            <span className="font-mono font-bold text-sm text-cyan-400">{resItem.percentage}%</span>
                          </div>

                          <div className="p-3 px-5 rounded-xl bg-slate-900 border border-slate-850 whitespace-nowrap">
                            <span className="block text-[8px] font-mono tracking-wider uppercase text-slate-500 mb-0.5">Grade</span>
                            <span className="font-serif font-black text-sm text-indigo-400">{resItem.grade}</span>
                          </div>

                          <span className={`px-3 py-1.5 rounded-full font-mono text-[10px] font-bold uppercase ${
                            resItem.status === 'Pass' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                          }`}>
                            {resItem.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Alerts Center Tab */}
            {activeTab === 'alerts' && (
              <div id="student-tab-alerts">
                <h3 className="text-lg font-bold font-sans text-slate-200 mb-1">Portal Alerts & notifications</h3>
                <p className="text-slate-400 text-xs mb-6 font-sans">Announcements and results published notifications from university system operators.</p>

                {alerts.length === 0 ? (
                  <p className="text-slate-500 text-xs font-mono py-8 text-center border border-slate-800 bg-slate-900/10 rounded-2xl">
                    Clear workspace. You are fully up to date!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {alerts.map((al) => (
                      <div key={al.id} className="p-4 rounded-xl border border-slate-800 bg-slate-900/20 text-slate-300">
                        <div className="flex items-center justify-between text-[10px] font-mono uppercase mb-1">
                          <span className="text-indigo-400 font-bold">{al.type}</span>
                          <span className="text-slate-500">{new Date(al.timestamp).toLocaleDateString()}</span>
                        </div>
                        <h4 className="font-bold text-xs text-slate-200 mb-0.5">{al.title}</h4>
                        <p className="text-xs text-slate-400 leading-relaxed font-sans">{al.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Account Settings Profile Tab */}
            {activeTab === 'profile' && (
              <div id="student-tab-profile">
                <h3 className="text-lg font-bold font-sans text-slate-200 mb-1">Profile management</h3>
                <p className="text-slate-400 text-xs mb-6">Review static ID records, update contacts details, and configure secondary password codes.</p>

                {updatedConfirm && (
                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-mono mb-4 text-center">
                    {updatedConfirm}
                  </div>
                )}

                <div className="space-y-6">
                  {/* Basic specifications */}
                  <form onSubmit={handleProfileUpdate} className="p-6 rounded-2xl bg-slate-900/30 border border-slate-800 space-y-4">
                    <h4 className="font-mono text-xs text-indigo-400 uppercase tracking-widest font-bold border-b border-slate-850 pb-2 mb-3">
                      Contact details updates
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-wider mb-2 text-slate-500">FullName</label>
                        <input 
                          type="text" 
                          required 
                          value={profile.name}
                          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs font-sans outline-none focus:border-indigo-500 transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-wider mb-2 text-slate-500">Father Name</label>
                        <input 
                          type="text" 
                          required 
                          value={profile.fatherName}
                          onChange={(e) => setProfile({ ...profile, fatherName: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs font-sans outline-none focus:border-indigo-500 transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-wider mb-2 text-slate-500">CNIC number</label>
                        <input 
                          type="text" 
                          required 
                          value={profile.cnic}
                          onChange={(e) => setProfile({ ...profile, cnic: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono outline-none focus:border-indigo-500 transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-wider mb-2 text-slate-500">Phone</label>
                        <input 
                          type="text" 
                          required 
                          value={profile.phone}
                          onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs font-sans outline-none focus:border-indigo-500 transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-wider mb-2 text-slate-500">Residential Address</label>
                      <textarea 
                        rows={2}
                        required 
                        value={profile.address}
                        onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs font-sans outline-none focus:border-indigo-500 transition-colors"
                      />
                    </div>

                    <button 
                      type="submit"
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-sans font-semibold text-xs rounded-lg cursor-pointer"
                    >
                      Save Profile Updates
                    </button>
                  </form>

                  {/* Password modifier */}
                  <form onSubmit={handlePasswordChange} className="p-6 rounded-2xl bg-slate-900/30 border border-slate-800 space-y-4">
                    <h4 className="font-mono text-xs text-indigo-400 uppercase tracking-widest font-bold border-b border-slate-850 pb-2 mb-3">
                      Modify Security Password code
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-wider mb-2 text-slate-500">Current Code</label>
                        <input 
                          type="password" 
                          required 
                          value={passForm.oldPass}
                          onChange={(e) => setPassForm({ ...passForm, oldPass: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500 transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-wider mb-2 text-slate-500">New Password</label>
                        <input 
                          type="password" 
                          required 
                          value={passForm.newPass}
                          onChange={(e) => setPassForm({ ...passForm, newPass: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500 transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-wider mb-2 text-slate-500">Confirm Code</label>
                        <input 
                          type="password" 
                          required 
                          value={passForm.confirmPass}
                          onChange={(e) => setPassForm({ ...passForm, confirmPass: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs outline-none focus:border-indigo-500 transition-colors"
                        />
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-sans font-semibold text-xs rounded-lg cursor-pointer"
                    >
                      Update Password
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
