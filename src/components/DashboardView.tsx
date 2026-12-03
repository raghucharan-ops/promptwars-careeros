import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Award,
  Bot,
  Compass,
  Hammer,
  Lock,
  Play,
  Radar,
  Sparkles,
} from 'lucide-react';
import { InstantDemoPresetId } from '../data/careerCatalog';
import {
  ActiveView,
  CareerPathOption,
  ProactiveAlert,
  ReadinessBreakdown,
  StudentProfile,
} from '../types/careeros';
import { InstantDemoBar } from './InstantDemoBar';

interface DashboardViewProps {
  profile: StudentProfile;
  lockedPath: CareerPathOption | null;
  readiness: ReadinessBreakdown;
  topAlert: ProactiveAlert | null;
  completedChecklistCount: number;
  totalChecklistCount: number;
  shippedProjectCount: number;
  readyOppCount: number;
  topOppMatch: number;
  alertCount: number;
  hasGeminiKey: boolean;
  onNavigate: (view: ActiveView) => void;
  onOpenSkillTests: () => void;
  onApplyInstantPreset: (presetId: InstantDemoPresetId) => void;
}

type ModuleAccent = 'blue' | 'emerald' | 'violet' | 'amber';

const MODULE_STYLES: Record<
  ModuleAccent,
  {
    topBar: string;
    iconBox: string;
    pill: string;
    button: string;
  }
> = {
  blue: {
    topBar: 'border-t-2 border-t-blue-500',
    iconBox: 'border-sky-400/30 bg-blue-500/15 text-sky-300',
    pill: 'border-sky-400/30 bg-sky-500/15 text-sky-200',
    button:
      'bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white shadow-md shadow-blue-600/20',
  },
  emerald: {
    topBar: 'border-t-2 border-t-emerald-500',
    iconBox: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
    pill: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200',
    button:
      'bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-md shadow-emerald-600/20',
  },
  violet: {
    topBar: 'border-t-2 border-t-violet-500',
    iconBox: 'border-violet-400/30 bg-violet-500/15 text-violet-300',
    pill: 'border-violet-400/30 bg-violet-500/15 text-violet-200',
    button:
      'bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-500 hover:to-indigo-400 text-white shadow-md shadow-violet-600/20',
  },
  amber: {
    topBar: 'border-t-2 border-t-amber-500',
    iconBox: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
    pill: 'border-amber-400/30 bg-amber-500/15 text-amber-200',
    button:
      'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white shadow-md shadow-amber-600/20',
  },
};

function getMotivationalLine(readinessTotal: number): string {
  if (readinessTotal <= 25) {
    return 'Every strong engineer starts with one clear decision. Lock your path and take step one.';
  }
  if (readinessTotal <= 60) {
    return 'Momentum builds fast when you turn study hours into visible proof. Keep shipping.';
  }
  if (readinessTotal <= 85) {
    return "You're ahead of the crowd—finish one more proof project to turn skill into leverage.";
  }
  return "Proof beats guesswork. You're ready to apply with confidence and back up every claim.";
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  lockedPath,
  readiness,
  topAlert,
  completedChecklistCount,
  totalChecklistCount,
  shippedProjectCount,
  readyOppCount,
  topOppMatch,
  alertCount,
  hasGeminiKey,
  onNavigate,
  onOpenSkillTests,
  onApplyInstantPreset,
}) => {
  const isWarning = topAlert?.severity === 'warning';

  const cards: Array<{
    id: ActiveView;
    accent: ModuleAccent;
    title: string;
    description: string;
    statusPill: string;
    icon: React.ReactNode;
    extraAction?: { label: string; onClick: () => void };
  }> = [
    {
      id: 'clarity',
      accent: 'blue',
      title: 'Clarity & Roadmap',
      description:
        'Explore career paths, read 12-month reality checks, and lock your step-by-step plan.',
      statusPill: lockedPath ? `Locked: ${lockedPath.title}` : '3 Paths Ready',
      icon: <Compass className="h-5 w-5" />,
    },
    {
      id: 'studio',
      accent: 'emerald',
      title: 'Sprint & Proof Studio',
      description:
        'Use curated study guides, pass 3-question skill tests, and build portfolio mini-projects.',
      statusPill: lockedPath
        ? `${completedChecklistCount}/${totalChecklistCount} Tasks • ${readiness.verifiedTestsCount} Tests`
        : 'Pick a path first',
      icon: <Hammer className="h-5 w-5" />,
      extraAction: lockedPath
        ? { label: 'Take Skill Test', onClick: onOpenSkillTests }
        : undefined,
    },
    {
      id: 'radar',
      accent: 'violet',
      title: 'Opportunity Radar',
      description:
        'See hackathons, internships, and challenges matched to your current readiness.',
      statusPill:
        readyOppCount > 0
          ? `${readyOppCount} Ready Now`
          : `Top Match ${topOppMatch}%`,
      icon: <Radar className="h-5 w-5" />,
    },
    {
      id: 'agent',
      accent: 'amber',
      title: 'AI Career Agent',
      description:
        'Get clear advice, 7-day study plans, and readiness checks synced to your progress.',
      statusPill:
        alertCount > 0
          ? `${alertCount} Tip${alertCount > 1 ? 's' : ''} Waiting`
          : hasGeminiKey
            ? 'Gemini 2.5 Active'
            : 'Ready to Chat',
      icon: <Bot className="h-5 w-5" />,
    },
  ];

  return (
    <div className="space-y-6">
      <InstantDemoBar
        currentProfile={profile}
        onSelectPreset={onApplyInstantPreset}
      />

      {/* Live Telemetry Command Hero */}
      <section className="rounded-2xl border border-sky-400/25 bg-slate-900/70 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.65)] backdrop-blur-md">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          {/* Left: Live Telemetry + Primary CTA */}
          <div className="min-w-0 space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-sky-300">
                <Activity className="h-3 w-3" />
                CAREERSORT • LIVE TELEMETRY
              </span>
              <span className="text-slate-300 break-words">
                AI Career Sorting & Proof-of-Work System
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-xl font-bold tracking-tight text-slate-50 sm:text-2xl">
                  {lockedPath ? lockedPath.title : 'Choose Your Career Direction'}
                </h1>
                {lockedPath ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                    <Lock className="h-3 w-3" /> Locked Path
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                    Needs Path Lock
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 break-words">
                {profile.name} • {profile.stage} • {profile.branch} • {profile.weeklyHours} hrs/wk
              </p>
              <p className="border-l-2 border-sky-400/75 pl-3 text-xs font-medium leading-relaxed text-sky-200 break-words sm:text-sm">
                {getMotivationalLine(readiness.total)}
              </p>
            </div>

            {/* Telemetry Metrics Row */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-sky-400/20 bg-slate-950/60 p-3">
                <div className="text-[11px] font-medium text-slate-400">Readiness Score</div>
                <div className="mt-1 font-mono text-xl font-extrabold text-slate-50">
                  {readiness.total}%
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 via-sky-400 to-emerald-400 transition-all duration-300"
                    style={{ width: `${readiness.total}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-sky-400/20 bg-slate-950/60 p-3">
                <div className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
                  <Award className="h-3.5 w-3.5 text-emerald-400" />
                  Verified Skill Tests
                </div>
                <div className="mt-1 font-mono text-xl font-extrabold text-emerald-300">
                  {readiness.verifiedTestsCount > 0
                    ? `${readiness.verifiedTestsCount} Passed`
                    : '0 Passed'}
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  {readiness.verifiedTestsCount > 0
                    ? `Avg score: ${readiness.verifiedTestScoreAvg}%`
                    : 'Take a 3-question check'}
                </div>
              </div>

              <div className="rounded-xl border border-sky-400/20 bg-slate-950/60 p-3">
                <div className="text-[11px] font-medium text-slate-400">Sprint & Projects</div>
                <div className="mt-1 font-mono text-xl font-extrabold text-sky-300">
                  {completedChecklistCount}/{totalChecklistCount}
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  {shippedProjectCount} mini-project(s) finished
                </div>
              </div>
            </div>

            {/* Primary Sprint CTA */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate(lockedPath ? 'studio' : 'clarity')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 transition-all duration-200 hover:from-blue-500 hover:to-sky-400 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {lockedPath
                  ? completedChecklistCount > 0
                    ? 'Continue Sprint'
                    : 'Start Sprint'
                  : 'Pick & Lock a Path'}
              </button>

              {lockedPath && (
                <button
                  type="button"
                  onClick={onOpenSkillTests}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 cursor-pointer"
                >
                  <Award className="h-3.5 w-3.5" />
                  Skill Tests & Practice
                </button>
              )}
            </div>
          </div>

          {/* Right: Concise Next Best Move Callout */}
          <div className="min-w-0 lg:col-span-5">
            {topAlert && (
              <div
                className={`rounded-2xl border p-5 ${
                  isWarning
                    ? 'border-amber-400/35 bg-amber-500/10'
                    : 'border-sky-400/35 bg-sky-500/10'
                }`}
              >
                <div className="flex items-start gap-3">
                  {isWarning ? (
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                  ) : (
                    <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-sky-300" />
                  )}
                  <div className="min-w-0">
                    <div
                      className={`text-[11px] font-bold uppercase tracking-wider ${
                        isWarning ? 'text-amber-300' : 'text-sky-300'
                      }`}
                    >
                      Next Best Move
                    </div>
                    <h2 className="mt-1 text-sm font-bold text-slate-50 break-words">
                      {topAlert.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300 break-words">
                      {topAlert.message}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate(topAlert.targetView)}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-sky-400/25 bg-slate-950/75 px-3 py-1.5 text-xs font-semibold text-slate-100 transition hover:border-sky-400/55 cursor-pointer"
                    >
                      {topAlert.recommendedActionLabel}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Spacious 2x2 Glassmorphic Feature Cards */}
      <section className="grid gap-6 md:grid-cols-2">
        {cards.map((card) => {
          const s = MODULE_STYLES[card.accent];

          return (
            <article
              key={card.id}
              className={`flex min-w-0 flex-col justify-between rounded-2xl border border-sky-400/25 ${s.topBar} bg-slate-900/70 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.65)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-400/45`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${s.iconBox}`}
                  >
                    {card.icon}
                  </div>
                  <span
                    className={`max-w-full truncate rounded-full border px-3 py-1 text-xs font-semibold ${s.pill}`}
                  >
                    {card.statusPill}
                  </span>
                </div>

                <h2 className="mt-4 text-lg font-bold text-slate-50">{card.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300 break-words">
                  {card.description}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate(card.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-200 cursor-pointer ${s.button}`}
                >
                  Open <ArrowRight className="h-3.5 w-3.5" />
                </button>

                {card.extraAction && (
                  <button
                    type="button"
                    onClick={card.extraAction.onClick}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 cursor-pointer"
                  >
                    {card.extraAction.label}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
