import React from 'react';
import { ArrowLeft, Home, SlidersHorizontal } from 'lucide-react';
import { ActiveView } from '../types/careeros';

export const VIEW_LABELS: Record<ActiveView, string> = {
  dashboard: '8 Blocks',
  clarity: 'Discover Your Career',
  roadmap: 'Build Your Career Roadmap',
  studio: 'Learn & Upskill',
  showcase: 'Build & Showcase',
  radar: 'Discover Opportunities',
  identity: 'Build Professional Identity',
  jobs: 'Get Internships & Jobs',
  agent: 'AI Career Agent',
};

interface SubViewNavBarProps {
  previousView: ActiveView;
  badgeLabel: string;
  badgeClassName: string;
  onGoBack: () => void;
  onGoDashboard: () => void;
  onEditProfile?: () => void;
}

export const SubViewNavBar: React.FC<SubViewNavBarProps> = ({
  previousView,
  badgeLabel,
  badgeClassName,
  onGoBack,
  onGoDashboard,
  onEditProfile,
}) => {
  const prevLabel = VIEW_LABELS[previousView] ?? '8 Blocks';

  return (
    <div className="no-print print:hidden flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#070c18]/68 px-4 py-2.5 backdrop-blur-[10px]">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onGoBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-slate-950/75 px-3 py-1.5 text-xs font-semibold text-slate-100 transition hover:border-white/35 hover:bg-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {prevLabel}
        </button>

        {previousView !== 'dashboard' && (
          <button
            type="button"
            onClick={onGoDashboard}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-950/50 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-white/30 hover:text-white cursor-pointer"
          >
            <Home className="h-3.5 w-3.5" />
            8 Blocks
          </button>
        )}

        {onEditProfile && (
          <button
            type="button"
            onClick={onEditProfile}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/20 bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-sky-200 transition hover:border-sky-400/45 cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Edit Profile
          </button>
        )}
      </div>

      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badgeClassName}`}
      >
        {badgeLabel}
      </span>
    </div>
  );
};
