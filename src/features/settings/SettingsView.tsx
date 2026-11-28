import React, { useState, useRef } from 'react';
import { useData } from '../../hooks/useData';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  exportDatabaseToJSON,
  importDatabaseFromJSON
} from '../../database/db';
import {
  Settings,
  Download,
  Upload,
  RotateCcw,
  Smartphone,
  Share2,
  PlusSquare,
  AlertTriangle,
  FileSpreadsheet,
  CheckCircle2,
  Moon,
  Sun,
  ShieldCheck
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { settings, updateSettings, resetAllData, dsaProblems, studySessions } = useData();

  const [startDate, setStartDate] = useState(settings.startDate);
  const [isMinEffort, setIsMinEffort] = useState(settings.isMinEffortMode);
  const [dsaHours, setDsaHours] = useState(settings.dailyHours.dsa);
  const [aptHours, setAptHours] = useState(settings.dailyHours.aptitude);
  const [aiHours, setAiHours] = useState(settings.dailyHours.ai);
  const [gateHours, setGateHours] = useState(settings.dailyHours.gate);
  const [engHours, setEngHours] = useState(settings.dailyHours.english);

  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveHours = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      startDate,
      isMinEffortMode: isMinEffort,
      dailyHours: {
        dsa: Number(dsaHours),
        aptitude: Number(aptHours),
        ai: Number(aiHours),
        gate: Number(gateHours),
        english: Number(engHours)
      }
    });
    showToast('Preparation schedule settings saved successfully.');
  };

  const handleExportJSON = async () => {
    const jsonStr = await exportDatabaseToJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `preppilot-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('JSON backup exported successfully.');
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async event => {
      const content = event.target?.result as string;
      if (content) {
        const success = await importDatabaseFromJSON(content);
        if (success) {
          showToast('Backup restored successfully!');
          window.location.reload();
        } else {
          alert('Failed to import backup. Please ensure the file is valid JSON from PrepPilot.');
        }
      }
    };
    reader.readAsText(file);
  };

  const handleExportCSV = () => {
    // Export DSA problems as CSV
    const headers = ['Name', 'Topic', 'Difficulty', 'Platform', 'Status', 'SolvedIndependently', 'TimeComplexity', 'SpaceComplexity', 'URL'];
    const rows = dsaProblems.map(p => [
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.topic.replace(/"/g, '""')}"`,
      p.difficulty,
      p.platform,
      p.status,
      p.solvedIndependently ? 'Yes' : 'No',
      `"${p.timeComplexity}"`,
      `"${p.spaceComplexity}"`,
      `"${p.url}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `preppilot-dsa-problems-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('DSA Problems CSV exported.');
  };

  const confirmReset = async () => {
    await resetAllData();
    setIsResetModalOpen(false);
    showToast('Database reset to fresh 30-day curriculum default.');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 p-3 rounded-2xl bg-emerald-600 text-white text-xs font-semibold shadow-xl flex items-center gap-2 animate-in slide-in-from-top-2">
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-1">
          <span>Preferences & Data Management</span>
          <span>•</span>
          <span>PWA Installation</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          Settings & Data Backup
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Manage preparation duration, minimum effort schedule, persistent IndexedDB backups, and iPhone install instructions.
        </p>
      </div>

      {/* iPhone PWA Installation Callout Guide */}
      <Card className="p-5 bg-gradient-to-r from-slate-900 via-slate-900 to-blue-950/40 border-blue-500/30">
        <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">
          <Smartphone size={16} />
          <span>iPhone Safari Installation (Add to Home Screen)</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed mb-4">
          PrepPilot is engineered as a standalone Progressive Web App (PWA) with native mobile transitions, bottom navigation, and zero horizontal scrolling. Install it on your iPhone in 4 easy steps:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-blue-400 font-bold block mb-1">STEP 1</span>
            <p className="text-xs font-semibold text-white">Open in Safari</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Launch this URL directly inside Apple Safari on your iPhone.</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-blue-400 font-bold block mb-1">STEP 2</span>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <Share2 size={13} className="text-blue-400" />
              <span>Tap Share Button</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Tap the Safari Share icon at the bottom toolbar of your iPhone screen.</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-blue-400 font-bold block mb-1">STEP 3</span>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <PlusSquare size={13} className="text-emerald-400" />
              <span>Add to Home Screen</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Scroll down in the share sheet and tap "Add to Home Screen".</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-blue-400 font-bold block mb-1">STEP 4</span>
            <p className="text-xs font-semibold text-white">Launch PrepPilot</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Tap "Add". PrepPilot will now open in fullscreen standalone app mode!</p>
          </div>
        </div>
      </Card>

      {/* Preparation Schedule Configuration */}
      <Card className="p-5">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 pb-3 border-b border-slate-800">
          Daily Study Timing & Target Configuration
        </h3>

        <form onSubmit={handleSaveHours} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Preparation Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
              />
              <span className="text-[10px] text-slate-500 mt-0.5 block">
                Calculates your Day X of 30 preparation day.
              </span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Minimum Effort Mode</label>
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setIsMinEffort(!isMinEffort)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    isMinEffort
                      ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  {isMinEffort ? 'Enabled (3h Target)' : 'Disabled (6h Standard)'}
                </button>
                <span className="text-[11px] text-slate-400">
                  Protects your streak on exhausted days.
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2">
              Daily Target Hours per Track (Total: {(Number(dsaHours) + Number(aptHours) + Number(aiHours) + Number(gateHours) + Number(engHours)).toFixed(1)} Hours)
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] text-blue-400 font-semibold mb-1">DSA & Coding</label>
                <input
                  type="number"
                  step={0.5}
                  min={0.5}
                  value={dsaHours}
                  onChange={e => setDsaHours(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-emerald-400 font-semibold mb-1">Aptitude</label>
                <input
                  type="number"
                  step={0.5}
                  min={0.25}
                  value={aptHours}
                  onChange={e => setAptHours(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-purple-400 font-semibold mb-1">AI & GenAI</label>
                <input
                  type="number"
                  step={0.5}
                  min={0.5}
                  value={aiHours}
                  onChange={e => setAiHours(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-orange-400 font-semibold mb-1">GATE CS</label>
                <input
                  type="number"
                  step={0.5}
                  min={0.5}
                  value={gateHours}
                  onChange={e => setGateHours(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-cyan-400 font-semibold mb-1">English</label>
                <input
                  type="number"
                  step={0.25}
                  min={0.25}
                  value={engHours}
                  onChange={e => setEngHours(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition-all"
          >
            Save Target Schedule
          </button>
        </form>
      </Card>

      {/* Persistent Storage & Data Backup */}
      <Card className="p-5">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2 pb-3 border-b border-slate-800">
          Persistent Storage & Data Portability
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed mb-4">
          Your preparation data is stored in browser-backed <b className="text-slate-200">IndexedDB</b>. It survives tab closes, reboots, and browser restarts. You can export a snapshot backup at any time.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={handleExportJSON}
            className="p-3.5 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left transition-colors flex items-center justify-between"
          >
            <div>
              <span className="text-xs font-bold text-white block">Export JSON Backup</span>
              <span className="text-[10px] text-slate-400">All tasks, problems, notes</span>
            </div>
            <Download size={18} className="text-blue-400" />
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-3.5 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left transition-colors flex items-center justify-between"
          >
            <div>
              <span className="text-xs font-bold text-white block">Restore from JSON</span>
              <span className="text-[10px] text-slate-400">Import saved backup file</span>
            </div>
            <Upload size={18} className="text-purple-400" />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileImport}
            accept=".json"
            className="hidden"
          />

          <button
            onClick={handleExportCSV}
            className="p-3.5 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left transition-colors flex items-center justify-between"
          >
            <div>
              <span className="text-xs font-bold text-white block">Export DSA CSV</span>
              <span className="text-[10px] text-slate-400">Spreadsheet table of problems</span>
            </div>
            <FileSpreadsheet size={18} className="text-emerald-400" />
          </button>
        </div>

        {/* Factory Reset */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider">
              Reset Application Data
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Reset all tasks, problems, and notes back to the original 30-day curriculum seed.
            </p>
          </div>
          <button
            onClick={() => setIsResetModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-colors"
          >
            Reset Database
          </button>
        </div>
      </Card>

      {/* Confirmation Reset Modal */}
      {isResetModalOpen && (
        <Modal isOpen={true} onClose={() => setIsResetModalOpen(false)} title="Confirm Database Reset" maxWidth="sm">
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-start gap-2">
              <AlertTriangle size={18} className="shrink-0 mt-0.5" />
              <span>
                This action will erase your current study records and restore the initial 30-day curriculum template. We recommend exporting a JSON backup first.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setIsResetModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={confirmReset}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/20"
              >
                Yes, Reset Everything
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
