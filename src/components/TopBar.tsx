import React from 'react';
import {
  KeyRound,
  LayoutDashboard,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Target,
} from 'lucide-react';
import { ActiveView, StudentProfile } from '../types/careeros';

interface TopBarProps {
  activeView: ActiveView;
  onSelectDashboard: () => void;
  profile: StudentProfile;
  readinessTotal: number;
  hasGeminiKey: boolean;
  isEnriching: boolean;
  onResetNewStudent: () => void;
  onApplyDemoPreset: () => void;
  onOpenProfileModal: () => void;
  onOpenGeminiModal: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onSelectDashboard,
  profile,
  readinessTotal,
  hasGeminiKey,
  isEnriching,
  onResetNewStudent,
  onApplyDemoPreset,
  onOpenProfileModal,
  onOpenGeminiModal,
}) => {
  const isDashboard = activeView === 'dashboard';

  return (
    <header className="no-print print:hidden sticky top-0 z-30 border-b border-sky-400/20 bg-[#050814]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: CareerSort Logo + Dashboard Button + Compact Student Telemetry */}
        <div className="flex min-w-0 flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onSelectDashboard}
            className="flex shrink-0 items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-cyan-500 to-emerald-400 text-white shadow-lg shadow-blue-600/30">
              <Target className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-base font-bold leading-tight tracking-tight text-slate-50">
                CareerSort
              </div>
              <div className="hidden text-[10px] font-medium leading-tight text-slate-400 sm:block">
                AI Career Sorting & Proof-of-Work System
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onSelectDashboard}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 cursor-pointer ${
              isDashboard
                ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-600/25'
                : 'border border-sky-400/20 bg-slate-900/75 text-slate-300 hover:border-sky-400/40 hover:text-white'
            }`}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            Dashboard
          </button>

          <div className="hidden h-5 w-px bg-sky-400/20 md:block" />

          <div className="flex min-w-0 items-center gap-2 rounded-full border border-sky-400/20 bg-slate-900/75 px-3 py-1 text-xs">
            <span className="max-w-[180px] truncate font-medium text-slate-300">
              {profile.stage} • {profile.weeklyHours}h/wk
            </span>
            <span className="text-slate-600">|</span>
            <span className="shrink-0 font-mono font-bold text-emerald-400">
              {readinessTotal}% Ready
            </span>
          </div>
        </div>

        {/* Right: Utility Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onResetNewStudent}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/20 bg-slate-900/75 px-3 py-1.5 text-xs font-medium text-slate-300 transition-all duration-200 hover:border-sky-400/40 hover:text-white cursor-pointer"
            title="Start fresh with a blank 0% student slate"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
            Reset / New Student
          </button>

          <button
            type="button"
            onClick={onApplyDemoPreset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition-all duration-200 hover:border-cyan-400/60 hover:bg-cyan-500/20 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            Try 1st-Year CSE Demo Student
          </button>

          <button
            type="button"
            onClick={onOpenProfileModal}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/20 bg-slate-900/75 px-3 py-1.5 text-xs font-medium text-slate-200 transition-all duration-200 hover:border-sky-400/40 hover:text-white cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
            Edit Profile
          </button>

          <button
            type="button"
            onClick={onOpenGeminiModal}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer ${
              hasGeminiKey
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                : 'border-sky-400/20 bg-slate-900/75 text-slate-200 hover:border-sky-400/40 hover:text-white'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            {isEnriching
              ? 'Gemini Syncing...'
              : hasGeminiKey
                ? 'Gemini 2.5 Active'
                : 'Gemini API Key'}
          </button>
        </div>
      </div>
    </header>
  );
};
