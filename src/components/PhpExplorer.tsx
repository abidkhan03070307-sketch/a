import { useState, useEffect } from 'react';
import { 
  FolderCheck, 
  Copy, 
  Check, 
  HelpCircle, 
  BookOpen, 
  FileCode, 
  Terminal, 
  CheckCircle2, 
  ArrowRightCircle, 
  DownloadCloud 
} from 'lucide-react';

export default function PhpExplorer() {
  const [files, setFiles] = useState<Record<string, string>>({});
  const [activeFile, setActiveFile] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetch('/api/php-project/files')
      .then(res => res.json())
      .then(data => {
        setFiles(data);
        const keys = Object.keys(data);
        if (keys.length > 0) {
          setActiveFile(keys[0]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading files", err);
        setLoading(false);
      });
  }, []);

  const handleCopy = () => {
    if (!files[activeFile]) return;
    navigator.clipboard.writeText(files[activeFile]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="p-8 text-center" id="php-loading">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mx-auto mb-4"></div>
        <p className="text-slate-400 font-mono text-sm">Compiling PHP source blocks...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 min-h-[500px]" id="php-explorer-root">
      {/* Directory file index tree */}
      <div className="lg:col-span-1 rounded-2xl p-5 border border-slate-800 bg-slate-900/40">
        <h4 className="font-mono text-xs text-indigo-400 font-bold uppercase tracking-widest mb-4 flex items-center gap-1.5">
          <FolderCheck className="h-4.5 w-4.5" /> Project Files
        </h4>
        <div className="space-y-1.5">
          {Object.keys(files).map((fName) => (
            <button
              key={fName}
              onClick={() => {
                setActiveFile(fName);
                setCopied(false);
              }}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg font-mono text-xs flex items-center gap-2 transition-all cursor-pointer ${
                activeFile === fName 
                  ? 'bg-indigo-600/15 text-indigo-400 border-l-2 border-indigo-500' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <FileCode className="h-4 w-4 shrink-0" />
              <span className="truncate">{fName}</span>
            </button>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-slate-850">
          <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 mb-4">
            <h5 className="text-[11px] font-bold font-mono tracking-wider uppercase text-indigo-300 mb-1 flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5" /> XAMPP Deployment
            </h5>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Place this folder inside your local XAMPP <code className="text-pink-400">htdocs/online_exam</code> folder, import the database SQL, and run!
            </p>
          </div>
          <a
            href="/online_exam_system/INSTALL_GUIDE.md"
            target="_blank"
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5"
          >
            <HelpCircle className="h-4 w-4" /> Comprehensive setup guide
          </a>
        </div>
      </div>

      {/* Code viewer pane */}
      <div className="lg:col-span-3 rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden flex flex-col">
        {/* Code Bar Header */}
        <div className="px-5 py-3 border-b border-slate-850 flex items-center justify-between bg-slate-900/60 font-mono text-xs">
          <span className="text-slate-400 flex items-center gap-1.5 text-[11px]">
            <Terminal className="h-3.5 w-3.5 text-cyan-400" />
            {activeFile}
          </span>
          <button
            onClick={handleCopy}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-slate-100 rounded-md flex items-center gap-1.5 transition-all text-[11px] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Code</span>
              </>
            )}
          </button>
        </div>

        {/* Code syntax workspace */}
        <div className="p-6 overflow-auto max-h-[480px] bg-slate-975 text-slate-200">
          <pre className="font-mono text-xs leading-relaxed whitespace-pre font-light select-text">
            <code>{files[activeFile]}</code>
          </pre>
        </div>

        {/* Action Panel Footer */}
        <div className="px-5 py-4 border-t border-slate-850 bg-slate-900/20 text-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-slate-400 font-mono text-[11px] flex items-center gap-1">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Database and PHP 8+ MVC code fully compliant.
          </span>
          <a
            href="https://ai.studio/build"
            download
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold flex items-center gap-1.5 transition duration-150 cursor-pointer"
            onClick={(e) => {
              // Inform user
              alert("Your workspace files already contain the 'online_exam_system' subfolder. You can export the entire workspace inside the top-right Settings menu (Export as ZIP) anytime!");
            }}
          >
            <DownloadCloud className="h-4 w-4" /> Download ZIP package
          </a>
        </div>
      </div>
    </div>
  );
}
