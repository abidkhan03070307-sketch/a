import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldAlert, 
  Award, 
  Cpu, 
  ChevronDown, 
  FileCheck, 
  Users, 
  Sparkles, 
  CheckCircle,
  HelpCircle,
  Sun,
  Moon,
  Github,
  Mail,
  GraduationCap
} from 'lucide-react';

interface LandingPageProps {
  onLoginClick: (role: 'admin' | 'student') => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

export default function LandingPage({ onLoginClick, darkMode, setDarkMode }: LandingPageProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [submittedContact, setSubmittedContact] = useState(false);

  const features = [
    {
      icon: <ShieldAlert className="w-8 h-8 text-rose-500" id="feat-icon-1" />,
      title: "Anti-Cheat Protection shield",
      desc: "Advanced active-session integrity scanner including lock verification, tab switch detection, copy-paste block, and auto-submit trigger."
    },
    {
      icon: <Cpu className="w-8 h-8 text-cyan-500" id="feat-icon-2" />,
      title: "Hybrid Auto-Evaluator",
      desc: "Instant automated grading workflow for MCQs & True/False prompts, alongside fractional keywords assessment algorithms for elaborate answers."
    },
    {
      icon: <Award className="w-8 h-8 text-emerald-500" id="feat-icon-3" />,
      title: "Visual Report Engine",
      desc: "Generate academic distribution metrics, pass/fail ratios, and print-ready result transcripts to download or export as Excel spreadsheets."
    },
    {
      icon: <Users className="w-8 h-8 text-indigo-500" id="feat-icon-4" />,
      title: "Consolidated User Vaults",
      desc: "Roles management for department coordinates, custom class divisions, candidate directories, and system audit logs."
    },
    {
      icon: <FileCheck className="w-8 h-8 text-amber-500" id="feat-icon-5" />,
      title: "Flexible Question drafting",
      desc: "Draft exams carrying MCQ options with index randomizers, true/false, and long answers with robust custom score multipliers."
    },
    {
      icon: <Sparkles className="w-8 h-8 text-purple-500" id="feat-icon-6" />,
      title: "Gemini AI Question Drafting",
      desc: "Utilize built-in Gemini AI prompt engines to instantly frame complete exam question banks about specialized topics."
    }
  ];

  const faqs = [
    {
      q: "How does the anti-cheating system protect exam integrity?",
      a: "It monitors student browser states. If a student tries to switch tabs, resize screens, copy questions, or exit full-screen mode, warning alerts are recorded. Exceeding 5 warnings triggers an automatic submission of their evaluation."
    },
    {
      q: "Can this system run offline or local on university servers?",
      a: "Yes! By downloading our compiled PHP & MySQL XAMPP package (located in the PHP Exporter panel), institutions can instantly deploy the entire SQL schema and PHP code locally on XAMPP or custom Apache systems."
    },
    {
      q: "Does the platform support short-answer question evaluations?",
      a: "Absolutely. The portal features a partial-evaluation keyword dictionary. If the student answers match specific key terms, fractional scores are auto-granted, allowing rapid test flows."
    },
    {
      q: "How can I access the administrative or student panel?",
      a: "Click 'Student Workspace' or 'Admin Control Console' on the Hero banner. Use pre-seeded credentials like admin@exam.com/admin123 to login and instantly explore the active dashboards."
    }
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedContact(true);
    setTimeout(() => {
      setSubmittedContact(false);
      setContactForm({ name: '', email: '', message: '' });
    }, 3000);
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} transition-colors duration-300`}>
      {/* Navbar segment */}
      <header className={`sticky top-0 z-50 backdrop-blur-md border-b ${darkMode ? 'border-slate-800 bg-slate-950/80' : 'border-slate-200 bg-white/80'} transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <span className="font-sans font-bold text-xl tracking-tight bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                Apex Exam Suite
              </span>
              <span className="block text-[10px] font-mono tracking-wider text-slate-400">ENTERPRISE EDITION</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm font-medium hover:text-indigo-500 transition-colors">Features</a>
            <a href="#faq" className="text-sm font-medium hover:text-indigo-500 transition-colors">FAQ</a>
            <a href="#contact" className="text-sm font-medium hover:text-indigo-500 transition-colors">Contact</a>
          </nav>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-lg cursor-pointer ${darkMode ? 'bg-slate-900 hover:bg-slate-800 text-amber-400' : 'bg-slate-100 hover:bg-slate-200 text-indigo-600'}`}
              title="Toggle theme"
              id="theme-toggler"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button 
              onClick={() => onLoginClick('student')}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer shadow-lg shadow-indigo-600/20"
              id="btn-login-student-nav"
            >
              Portal Login
            </button>
          </div>
        </div>
      </header>

      {/* Hero section */}
      <section className="relative pt-20 pb-24 overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl rounded-full"></div>
        <div className="absolute bottom-10 left-10 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl rounded-full"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/5 text-xs font-mono text-indigo-400 mb-6"
          >
            <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            Empowering Modern Academic Assessment
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl font-sans font-bold tracking-tight mb-6 max-w-4xl mx-auto line-clamp-3 leading-tight"
          >
            Secure, Reliable & Smart <br />
            <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
              Online Examination System
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-slate-400 max-w-2xl mx-auto mb-10"
          >
            A full-featured exam suite with advanced anti-cheat modules, custom questions banks, dynamic live-timer synchronization, auto-scoring, and immediate analytics report structures.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto"
          >
            <button 
              onClick={() => onLoginClick('student')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-base flex items-center justify-center gap-2 cursor-pointer shadow-xl shadow-indigo-600/30 transition-transform active:scale-95"
              id="hero-student-action"
            >
              Student Portal Access
            </button>
            <button 
              onClick={() => onLoginClick('admin')}
              className={`w-full sm:w-auto px-8 py-4 rounded-xl font-semibold text-base flex items-center justify-center gap-2 cursor-pointer border transition-transform active:scale-95 ${darkMode ? 'bg-slate-900 border-slate-700 hover:bg-slate-800' : 'bg-white border-slate-200 hover:bg-slate-50'}`}
              id="hero-admin-action"
            >
              Admin Control Console
            </button>
          </motion.div>

          {/* Seed accounts notice cards */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className={`mt-12 max-w-2xl mx-auto p-4 rounded-2xl border ${darkMode ? 'border-indigo-500/15 bg-indigo-950/20 text-slate-300' : 'border-indigo-100 bg-indigo-50/50 text-slate-700'} text-xs font-mono`}
          >
            <div className="font-semibold text-indigo-400 mb-1 flex items-center justify-center gap-1.5 uppercase tracking-wider text-[11px]">
              <CheckCircle className="h-3.5 w-3.5" /> Demo Accounts Pre-Seeded
            </div>
            <div className="flex flex-col sm:flex-row justify-around gap-2 mt-2">
              <div>
                <span className="font-bold opacity-75">Admin Account:</span> <code className="text-pink-400">admin@exam.com</code> <span className="opacity-50">/</span> <code className="text-pink-400">admin123</code>
              </div>
              <div>
                <span className="font-bold opacity-75">Student Account:</span> <code className="text-emerald-400">student@exam.com</code> <span className="opacity-50">/</span> <code className="text-emerald-400">student123</code>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className={`py-24 border-t ${darkMode ? 'border-slate-900 bg-slate-900/20' : 'border-slate-100 bg-slate-50/30'}`} id="features">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-sans font-bold tracking-tight mb-4">
              Designed For Institutional Excellence
            </h2>
            <p className="text-slate-400 text-base">
              A comprehensive toolset developed to address modern academic assessment constraints, assuring rigorous grading security and smooth administrative setups.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat, index) => (
              <motion.div 
                key={index}
                whileHover={{ y: -5 }}
                className={`p-6 rounded-2xl border ${darkMode ? 'border-slate-800 bg-slate-900/50 hover:border-slate-700' : 'border-slate-200 bg-white hover:border-slate-300'} transition-all`}
              >
                <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-xl w-14 h-14 flex items-center justify-center mb-5">
                  {feat.icon}
                </div>
                <h3 className="text-lg font-semibold mb-2">{feat.title}</h3>
                <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Accordion FAQ Section */}
      <section className="py-24 border-t border-b border-solid border-slate-900" id="faq">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4 text-center">Frequently Asked Questions</h2>
            <p className="text-slate-400 text-sm max-w-lg mx-auto">Get answers to critical inquiries regarding platform workflows, deployment steps, and integrity guardrails.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div 
                key={index} 
                className={`border rounded-xl overflow-hidden ${darkMode ? 'border-slate-800 bg-slate-900/30' : 'border-slate-200 bg-white'}`}
              >
                <button 
                  onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                  className="w-full px-6 py-4 flex items-center justify-between font-semibold text-left focus:outline-none transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <HelpCircle className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
                    {faq.q}
                  </span>
                  <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${activeFaq === index ? 'rotate-180' : ''}`} />
                </button>
                {activeFaq === index && (
                  <div className={`px-6 pb-5 pt-1 text-sm leading-relaxed ${darkMode ? 'text-slate-400 border-t border-slate-800' : 'text-slate-600 border-t border-slate-200'}`}>
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Contact Form */}
      <section className="py-24" id="contact">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`p-8 sm:p-12 rounded-3xl border ${darkMode ? 'border-slate-800 bg-slate-900/50' : 'border-slate-200 bg-white'} relative overflow-hidden shadow-xl`}>
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2 text-center">Get in Touch</h2>
              <p className="text-slate-400 text-sm">Have integration requirements or feedback? Email our university support coordinator framework directly.</p>
            </div>

            {submittedContact ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-center"
              >
                <CheckCircle className="h-8 w-8 mx-auto mb-3" />
                <h4 className="font-bold mb-1">Message Dispatched Successfully!</h4>
                <p className="text-xs opacity-75">Thank you for writing. Our engineering supervisors will get back to you within 24 hours.</p>
              </motion.div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider mb-2 opacity-75">Full Name</label>
                    <input 
                      type="text" 
                      required 
                      value={contactForm.name}
                      onChange={e => setContactForm({...contactForm, name: e.target.value})}
                      className={`w-full px-4 py-3 rounded-xl border outline-none transition-colors ${darkMode ? 'bg-slate-950 border-slate-800 focus:border-indigo-500' : 'bg-slate-50 border-slate-200 focus:border-indigo-600'}`}
                      placeholder="Dr. Abid Khan"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider mb-2 opacity-75">Email address</label>
                    <input 
                      type="email" 
                      required 
                      value={contactForm.email}
                      onChange={e => setContactForm({...contactForm, email: e.target.value})}
                      className={`w-full px-4 py-3 rounded-xl border outline-none transition-colors ${darkMode ? 'bg-slate-950 border-slate-800 focus:border-indigo-500' : 'bg-slate-50 border-slate-200 focus:border-indigo-600'}`}
                      placeholder="abid@university.edu"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider mb-2 opacity-75">Your Message</label>
                  <textarea 
                    required 
                    rows={4}
                    value={contactForm.message}
                    onChange={e => setContactForm({...contactForm, message: e.target.value})}
                    className={`w-full px-4 py-3 rounded-xl border outline-none transition-colors ${darkMode ? 'bg-slate-950 border-slate-800 focus:border-indigo-500' : 'bg-slate-50 border-slate-200 focus:border-indigo-600'}`}
                    placeholder="Describe your inquiry about academic portals..."
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold cursor-pointer shadow-lg shadow-indigo-600/25 transition-transform active:scale-95 text-center"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={`py-12 border-t ${darkMode ? 'border-slate-900 bg-slate-950' : 'border-slate-100 bg-slate-50'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-slate-400">
          <div className="flex h-10 items-center justify-center gap-4 mb-4">
            <Mail className="h-4 w-4" /> <span>support@apexexams.edu</span>
          </div>
          <p>© 2026 Apex Examination Suite. All Rights Reserved. Designed for schools, colleges and universities.</p>
          <p className="text-[11px] font-mono opacity-50 mt-1">Version 8.2 Enterprise Standard (PHP & MySQL Connection Enabled)</p>
        </div>
      </footer>
    </div>
  );
}
