import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  Code2,
  Compass,
  Radar,
  Route,
  UserCheck,
} from 'lucide-react';
import {
  ActiveView,
  CareerPathOption,
  ReadinessBreakdown,
  StudentProfile,
} from '../types/careeros';

interface DashboardViewProps {
  profile: StudentProfile;
  lockedPath: CareerPathOption | null;
  readiness: ReadinessBreakdown;
  completedChecklistCount: number;
  totalChecklistCount: number;
  shippedProjectCount: number;
  readyOppCount: number;
  topOppMatch: number;
  alertCount: number;
  hasGeminiKey: boolean;
  trackedOpportunityCount?: number;
  appliedJobCount?: number;
  onNavigate: (view: ActiveView) => void;
  onOpenSkillTests: () => void;
}

type ModuleAccent = 'blue' | 'cyan' | 'emerald' | 'teal' | 'violet' | 'indigo' | 'rose' | 'amber';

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
  cyan: {
    topBar: 'border-t-2 border-t-cyan-400',
    iconBox: 'border-cyan-400/30 bg-cyan-500/15 text-cyan-300',
    pill: 'border-cyan-400/30 bg-cyan-500/15 text-cyan-200',
    button:
      'bg-gradient-to-r from-cyan-600 to-sky-500 hover:from-cyan-500 hover:to-sky-400 text-white shadow-md shadow-cyan-600/20',
  },
  emerald: {
    topBar: 'border-t-2 border-t-emerald-500',
    iconBox: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
    pill: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200',
    button:
      'bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-md shadow-emerald-600/20',
  },
  teal: {
    topBar: 'border-t-2 border-t-teal-400',
    iconBox: 'border-teal-400/30 bg-teal-500/15 text-teal-300',
    pill: 'border-teal-400/30 bg-teal-500/15 text-teal-200',
    button:
      'bg-gradient-to-r from-teal-600 to-emerald-500 hover:from-teal-500 hover:to-emerald-400 text-white shadow-md shadow-teal-600/20',
  },
  violet: {
    topBar: 'border-t-2 border-t-violet-500',
    iconBox: 'border-violet-400/30 bg-violet-500/15 text-violet-300',
    pill: 'border-violet-400/30 bg-violet-500/15 text-violet-200',
    button:
      'bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-500 hover:to-indigo-400 text-white shadow-md shadow-violet-600/20',
  },
  indigo: {
    topBar: 'border-t-2 border-t-indigo-500',
    iconBox: 'border-indigo-400/30 bg-indigo-500/15 text-indigo-300',
    pill: 'border-indigo-400/30 bg-indigo-500/15 text-indigo-200',
    button:
      'bg-gradient-to-r from-indigo-600 to-violet-500 hover:from-indigo-500 hover:to-violet-400 text-white shadow-md shadow-indigo-600/20',
  },
  rose: {
    topBar: 'border-t-2 border-t-sky-400',
    iconBox: 'border-sky-400/30 bg-blue-500/15 text-cyan-300',
    pill: 'border-sky-400/30 bg-sky-500/15 text-cyan-200',
    button:
      'bg-gradient-to-r from-blue-600 to-indigo-500 hover:from-blue-500 hover:to-indigo-400 text-white shadow-md shadow-blue-600/20',
  },
  amber: {
    topBar: 'border-t-2 border-t-amber-500',
    iconBox: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
    pill: 'border-amber-400/30 bg-amber-500/15 text-amber-200',
    button:
      'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white shadow-md shadow-amber-600/20',
  },
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  lockedPath,
  readiness,
  completedChecklistCount,
  totalChecklistCount,
  shippedProjectCount,
  readyOppCount,
  topOppMatch,
  alertCount,
  hasGeminiKey,
  trackedOpportunityCount = 0,
  appliedJobCount = 0,
  onNavigate,
  onOpenSkillTests,
}) => {
  const blocks: Array<{
    id: ActiveView;
    number: number;
    accent: ModuleAccent;
    title: string;
    subtitle: string;
    description: string;
    statusPill: string;
    icon: React.ReactNode;
    extraAction?: { label: string; onClick: () => void };
  }> = [
    {
      id: 'clarity',
      number: 1,
      accent: 'blue',
      title: 'Discover your career',
      subtitle: 'Where should I start?',
      description:
        'Explore streams, take the 7-question quiz, compare 2 paths side-by-side, and read reality checks.',
      statusPill: lockedPath ? `Locked: ${lockedPath.title}` : '3 Paths Matched',
      icon: <Compass className="h-5 w-5" />,
    },
    {
      id: 'roadmap',
      number: 2,
      accent: 'cyan',
      title: 'Build your career roadmap',
      subtitle: "What's next?",
      description:
        'Step-by-step milestones, recommended certifications & skills, pivots, and Offline Paper Roadmap PDF.',
      statusPill: lockedPath ? '4-Step Plan + PDF' : 'Ready to Lock',
      icon: <Route className="h-5 w-5" />,
    },
    {
      id: 'studio',
      number: 3,
      accent: 'emerald',
      title: 'Learn and upskill',
      subtitle: 'What should I learn?',
      description:
        'Skill-gap tracker, curated study guides, weekly learning sprints, and 3-question skill assessments.',
      statusPill: lockedPath
        ? `${completedChecklistCount}/${totalChecklistCount} Tasks • ${readiness.verifiedTestsCount} Tests`
        : 'Sprint Ready',
      icon: <BookOpen className="h-5 w-5" />,
      extraAction: lockedPath
        ? { label: 'Skill Tests', onClick: onOpenSkillTests }
        : undefined,
    },
    {
      id: 'showcase',
      number: 4,
      accent: 'teal',
      title: 'Build and showcase',
      subtitle: 'What can I create?',
      description:
        'Branch-tailored project ideas, step-by-step build planner, README templates & GitHub portfolio.',
      statusPill: `${shippedProjectCount} Shipped Proof`,
      icon: <Code2 className="h-5 w-5" />,
    },
    {
      id: 'radar',
      number: 5,
      accent: 'violet',
      title: 'Discover opportunities',
      subtitle: 'Where can I participate?',
      description:
        'Hackathons, buildathons, challenges, fellowships, and workshops ranked by live readiness & deadlines.',
      statusPill:
        trackedOpportunityCount > 0
          ? `${trackedOpportunityCount} Saved`
          : readyOppCount > 0
            ? `${readyOppCount} Ready Now`
            : `Top Match ${topOppMatch}%`,
      icon: <Radar className="h-5 w-5" />,
    },
    {
      id: 'identity',
      number: 6,
      accent: 'indigo',
      title: 'Build your professional identity',
      subtitle: 'How do I present myself?',
      description:
        'Role-tailored CV/resume optimizer, LinkedIn enhancement checklist, portfolio site plan & mock prompts.',
      statusPill: 'CV & LinkedIn Studio',
      icon: <UserCheck className="h-5 w-5" />,
    },
    {
      id: 'jobs',
      number: 7,
      accent: 'rose',
      title: 'Get internships and jobs',
      subtitle: 'How do I get selected?',
      description:
        'Role matching, eligibility gap analysis, application tracker, hiring insights & assessment prep.',
      statusPill:
        appliedJobCount > 0
          ? `${appliedJobCount} Tracked`
          : `${readiness.total}% Placement Fit`,
      icon: <Briefcase className="h-5 w-5" />,
    },
    {
      id: 'agent',
      number: 8,
      accent: 'amber',
      title: 'Your personal AI career agent',
      subtitle: 'Make everything connected.',
      description:
        'Streaming Gemini career mentor connected to all 7 blocks with weekly action plans and follow-ups.',
      statusPill:
        alertCount > 0
          ? `${alertCount} Tip${alertCount > 1 ? 's' : ''}`
          : hasGeminiKey
            ? 'Gemini 3.8 Active'
            : 'Mentor Ready',
      icon: <Bot className="h-5 w-5" />,
    },
  ];

  return (
    <section aria-label="8-Block Career Ecosystem Hub" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold text-slate-50 sm:text-xl">
            8 Interactive Career Blocks
          </h1>
          <p className="text-xs text-slate-400">
            Select any block below to explore tailored guidance for{' '}
            <span className="font-medium text-slate-200">{profile.name}</span>.
          </p>
        </div>

        {profile.customDetails && profile.customDetails.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {profile.customDetails.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-200"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {blocks.map((block) => {
          const s = MODULE_STYLES[block.accent];

          return (
            <article
              key={block.id}
              className={`flex min-w-0 flex-col justify-between rounded-2xl border border-sky-400/25 ${s.topBar} bg-[#070c18]/68 p-5 shadow-[0_8px_32px_rgba(2,6,23,0.60)] backdrop-blur-[10px] transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-400/45`}
            >
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${s.iconBox}`}
                  >
                    {block.icon}
                  </div>
                  <span
                    className={`max-w-[155px] truncate rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${s.pill}`}
                  >
                    {block.statusPill}
                  </span>
                </div>

                <div className="mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Block {block.number} • {block.subtitle}
                </div>
                <h2 className="mt-0.5 text-base font-bold text-slate-50">{block.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300 break-words">
                  {block.description}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate(block.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer ${s.button}`}
                >
                  Open <ArrowRight className="h-3.5 w-3.5" />
                </button>

                {block.extraAction && (
                  <button
                    type="button"
                    onClick={block.extraAction.onClick}
                    className="inline-flex items-center gap-1 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 cursor-pointer"
                  >
                    {block.extraAction.label}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
