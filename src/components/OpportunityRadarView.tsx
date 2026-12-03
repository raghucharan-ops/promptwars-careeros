import React, { useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Bookmark,
  Briefcase,
  Calendar,
  Clock,
  Hammer,
  Radar,
  Sparkles,
  Trophy,
  Wrench,
} from 'lucide-react';
import {
  ActiveView,
  CareerPathOption,
  OpportunityType,
  RankedOpportunity,
  ReadinessBreakdown,
} from '../types/careeros';
import { SubViewNavBar } from './SubViewNavBar';

interface OpportunityRadarViewProps {
  opportunities: RankedOpportunity[];
  lockedPath: CareerPathOption | null;
  readiness: ReadinessBreakdown;
  shippedCount: number;
  trackedOpportunityIds?: string[];
  onToggleTrackOpportunity?: (oppId: string) => void;
  onNavigate: (view: ActiveView) => void;
  previousView: ActiveView;
  onGoBack: () => void;
  onBackToDashboard: () => void;
  onAskAgentAboutOpp: (oppTitle: string) => void;
  onEditProfile?: () => void;
}

const FILTER_OPTIONS: Array<'All' | 'Saved' | OpportunityType> = [
  'All',
  'Hackathon',
  'Buildathon',
  'Ideathon',
  'Internship',
  'Fellowship',
  'Workshop',
  'Skill Challenge',
  'Saved',
];

function getTypeIcon(type: OpportunityType) {
  switch (type) {
    case 'Hackathon':
      return <Trophy className="h-3.5 w-3.5 text-amber-400" />;
    case 'Buildathon':
      return <Hammer className="h-3.5 w-3.5 text-cyan-400" />;
    case 'Ideathon':
      return <Sparkles className="h-3.5 w-3.5 text-violet-400" />;
    case 'Internship':
      return <Briefcase className="h-3.5 w-3.5 text-emerald-400" />;
    case 'Fellowship':
      return <Award className="h-3.5 w-3.5 text-cyan-400" />;
    case 'Workshop':
      return <Wrench className="h-3.5 w-3.5 text-sky-400" />;
    case 'Skill Challenge':
      return <Sparkles className="h-3.5 w-3.5 text-blue-400" />;
  }
}

function getEligibilitySummary(opp: RankedOpportunity): string {
  if (opp.eligibilityNote) return opp.eligibilityNote;
  const stageLabel =
    opp.stageBand === 'school'
      ? 'Class 10 & Inter (11–12) students'
      : opp.stageBand === 'btech-early'
        ? '1st–2nd Year UG / Diploma students'
        : opp.stageBand === 'btech-senior'
          ? '3rd–4th Year B.Tech & Final-Year PG candidates'
          : 'Open across school, diploma, UG & PG stages';
  const proofLabel = opp.requiresProjectProof
    ? '1+ shipped project recommended'
    : 'Beginner-friendly (no shipped project required)';
  return `${stageLabel} • Target ≥${opp.minReadiness}% readiness • ${proofLabel}`;
}

export const OpportunityRadarView: React.FC<OpportunityRadarViewProps> = ({
  opportunities,
  lockedPath,
  readiness,
  shippedCount,
  trackedOpportunityIds = [],
  onToggleTrackOpportunity,
  onNavigate,
  previousView,
  onGoBack,
  onBackToDashboard,
  onAskAgentAboutOpp,
  onEditProfile,
}) => {
  const [filter, setFilter] = useState<'All' | 'Saved' | OpportunityType>('All');

  const filtered =
    filter === 'All'
      ? opportunities
      : filter === 'Saved'
        ? opportunities.filter((o) => trackedOpportunityIds.includes(o.id))
        : opportunities.filter((o) => o.type === filter);

  const readyCount = opportunities.filter((o) => o.readinessStatus === 'Ready Now').length;

  return (
    <div className="space-y-6">
      <SubViewNavBar
        previousView={previousView}
        badgeLabel="Block 5 • Discover Opportunities"
        badgeClassName="border-violet-400/35 bg-violet-500/15 text-violet-200"
        onGoBack={onGoBack}
        onGoDashboard={onBackToDashboard}
        onEditProfile={onEditProfile}
      />

      {/* Header Calibration Card */}
      <section className="rounded-2xl border border-violet-400/30 border-t-2 border-t-violet-500 bg-[#070c18]/72 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-300">
              <Radar className="h-4 w-4" />
              Matched Opportunities
            </div>
            <h2 className="mt-1 text-lg font-bold text-slate-50">
              Apply With a Plan, Not Random Guessing
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Ranked for{' '}
              <span className="font-semibold text-slate-200">
                {lockedPath ? lockedPath.title : 'your profile'}
              </span>{' '}
              at <span className="font-mono font-semibold text-emerald-400">{readiness.total}% readiness</span>{' '}
              and <span className="font-mono font-semibold text-slate-200">{shippedCount} finished project(s)</span>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 font-semibold text-emerald-300">
              <span className="font-mono font-bold">{readyCount}</span> Ready Now
            </div>
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/30 bg-slate-950/70 px-3 py-2 font-semibold text-violet-200 hover:border-violet-400/55 cursor-pointer"
            >
              <Hammer className="h-3.5 w-3.5 text-violet-300" />
              Boost Readiness
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-sky-400/15 pt-4">
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt;
            const count =
              opt === 'All'
                ? opportunities.length
                : opt === 'Saved'
                  ? trackedOpportunityIds.length
                  : opportunities.filter((o) => o.type === opt).length;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setFilter(opt)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'border-violet-400 bg-gradient-to-r from-violet-600 to-indigo-500 text-white'
                    : 'border-violet-400/20 bg-slate-950/70 text-slate-300 hover:border-violet-400/45'
                }`}
              >
                {opt}
                <span className="font-mono text-[10px] opacity-80">({count})</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Opportunity Cards Grid */}
      <section className="grid gap-6 md:grid-cols-2">
        {filtered.map((opp) => {
          const statusStyle =
            opp.readinessStatus === 'Ready Now'
              ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
              : opp.readinessStatus === 'Stretch — Polish First'
                ? 'border-amber-400/30 bg-amber-500/15 text-amber-300'
                : 'border-sky-400/20 bg-slate-950/70 text-slate-300';

          return (
            <article
              key={opp.id}
              className="flex min-w-0 flex-col justify-between rounded-2xl border border-violet-400/25 border-t-2 border-t-violet-500 bg-[#070c18]/70 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px] transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400/45"
            >
              <div className="min-w-0 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-sky-400/20 bg-slate-950/70 px-2.5 py-1 text-[11px] font-semibold text-slate-200">
                      {getTypeIcon(opp.type)}
                      {opp.type}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusStyle}`}
                    >
                      {opp.readinessStatus}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 rounded-xl border border-indigo-400/35 bg-indigo-500/15 px-3 py-1">
                    <span className="text-[11px] font-medium text-indigo-200">Match</span>
                    <span className="font-mono text-sm font-extrabold text-indigo-300">
                      {opp.matchScore}%
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-50">{opp.title}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-slate-400">
                    <span className="font-medium text-slate-300">{opp.organizer}</span>
                    <span className="text-slate-600">•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-500" />
                      {opp.effortTimeline}
                    </span>
                    <span className="text-slate-600">•</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-500" />
                      {opp.deadlineLabel}
                    </span>
                  </div>
                </div>

                {/* Eligibility Note */}
                <div className="rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-3 py-2 text-[11px] text-indigo-100">
                  <strong className="text-indigo-300">Eligibility:</strong>{' '}
                  {getEligibilitySummary(opp)}
                </div>

                {/* Why Apply Now */}
                <div className="rounded-xl border border-sky-400/15 bg-slate-950/65 p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
                    Why Apply Now
                  </div>
                  <p className="mt-1 break-words text-xs leading-relaxed text-slate-300">
                    {opp.whyApplyNow}
                  </p>
                </div>

                {/* What to Polish Before Applying */}
                <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-amber-300">
                    <Wrench className="h-3.5 w-3.5" />
                    What to Polish Before Applying
                  </div>
                  <p className="mt-1 break-words text-xs leading-relaxed text-amber-100/85">
                    {opp.whatToPolish}
                  </p>
                </div>

                {/* Focus Skills */}
                <div className="flex flex-wrap gap-1.5">
                  {opp.focusSkills.map((skill) => {
                    const matched = readiness.matchedSkills.some(
                      (ms) => ms.toLowerCase() === skill.toLowerCase(),
                    );
                    return (
                      <span
                        key={skill}
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                          matched
                            ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                            : 'border-sky-400/20 bg-slate-950/70 text-slate-300'
                        }`}
                      >
                        {matched ? '✓ ' : ''}
                        {skill}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-violet-400/15 pt-4">
                {onToggleTrackOpportunity && (
                  <button
                    type="button"
                    onClick={() => onToggleTrackOpportunity(opp.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                      trackedOpportunityIds.includes(opp.id)
                        ? 'border-amber-400/45 bg-amber-500/15 text-amber-200'
                        : 'border-violet-400/25 bg-slate-950/75 text-slate-300 hover:border-violet-400/50'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    {trackedOpportunityIds.includes(opp.id) ? 'Saved Reminder' : 'Save Deadline'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onAskAgentAboutOpp(opp.title)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-violet-600/25 transition-all duration-200 hover:from-violet-500 hover:to-indigo-400 cursor-pointer"
                >
                  Prep Application Strategy with AI Agent
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
