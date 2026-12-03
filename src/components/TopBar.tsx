import React from 'react';
import {
  Activity,
  ArrowLeft,
  FileDown,
  Moon,
  SlidersHorizontal,
  Sun,
  Target,
} from 'lucide-react';
import { StudentProfile } from '../types/careeros';
import { CosmicMotionLevel, MOTION_LEVEL_LABELS } from './CosmicBackdrop';

interface TopBarProps {
  onSelectDashboard: () => void;
  onBackToLanding: () => void;
  profile: StudentProfile;
  readinessTotal: number;
  onOpenProfileModal: () => void;
  onDownloadPaperPdf: () => Promise<void> | void;
  motionLevel?: CosmicMotionLevel;
  onCycleMotionLevel?: () => void;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  onSelectDashboard,
  onBackToLanding,
  profile,
  readinessTotal,
  onOpenProfileModal,
  onDownloadPaperPdf,
  motionLevel = 'full',
  onCycleMotionLevel,
  theme = 'dark',
  onToggleTheme,
}) => {
  return (
    <header className="no-print print:hidden sticky top-0 z-30 border-b border-sky-400/20 bg-[#070c18]/72 backdrop-blur-[10px]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: CareerSort Logo + Active Student Summary Badge */}
        <div className="flex min-w-0 flex-wrap items-center gap-3">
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
                AI Career Sorting &amp; Proof-of-Work System
              </div>
            </div>
          </button>

          <div className="hidden h-5 w-px bg-sky-400/20 md:block" />

          <div className="flex min-w-0 items-center gap-2 rounded-full border border-sky-400/20 bg-slate-900/75 px-3 py-1 text-xs">
            <span className="max-w-[260px] truncate font-medium text-slate-200">
              {profile.name} • {profile.stage} • {profile.branch} • {profile.weeklyHours}h/wk
            </span>
            <span className="text-slate-600">|</span>
            <span className="shrink-0 font-mono font-bold text-emerald-400">
              {readinessTotal}% Ready
            </span>
          </div>
        </div>

        {/* Right: Compact Utility Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {onCycleMotionLevel && (
            <button
              type="button"
              onClick={onCycleMotionLevel}
              title="Cycle background motion (Full / Subtle / Off)"
              aria-label={`Motion: ${MOTION_LEVEL_LABELS[motionLevel]}. Click to change background motion level.`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/20 bg-slate-900/75 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-all duration-200 hover:border-sky-400/45 hover:text-white cursor-pointer"
            >
              <Activity className="h-3.5 w-3.5 text-sky-400" />
              <span>Motion: {MOTION_LEVEL_LABELS[motionLevel]}</span>
            </button>
          )}

          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
              aria-label={`Theme: ${theme === 'dark' ? 'Dark' : 'Light'}. Click to switch to ${
                theme === 'dark' ? 'Light' : 'Dark'
              } mode.`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/20 bg-slate-900/75 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-all duration-200 hover:border-sky-400/45 hover:text-white cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Moon className="h-3.5 w-3.5 text-sky-400" />
                  <span>Dark</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span>Light</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onOpenProfileModal}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/25 bg-slate-900/75 px-3 py-1.5 text-xs font-semibold text-sky-200 transition-all duration-200 hover:border-cyan-400/50 hover:text-white cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-300" />
            Edit Profile
          </button>

          <button
            type="button"
            onClick={() => void onDownloadPaperPdf()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition-all duration-200 hover:bg-emerald-500/25 cursor-pointer"
          >
            <FileDown className="h-3.5 w-3.5" />
            Offline Paper PDF
          </button>

          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/20 bg-slate-950/75 px-3 py-1.5 text-xs font-medium text-slate-300 transition-all duration-200 hover:border-sky-400/45 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Landing
          </button>
        </div>
      </div>
    </header>
  );
};
