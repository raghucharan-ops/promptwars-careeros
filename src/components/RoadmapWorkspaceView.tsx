import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  Compass,
  FileDown,
  GitBranch,
  Lock,
  Printer,
  Route,
} from 'lucide-react';
import {
  ActiveView,
  CareerPathOption,
  ReadinessBreakdown,
  StudentProfile,
} from '../types/careeros';
import { SubViewNavBar } from './SubViewNavBar';

interface RoadmapWorkspaceViewProps {
  profile: StudentProfile;
  paths: CareerPathOption[];
  lockedPath: CareerPathOption | null;
  readiness: ReadinessBreakdown;
  completedDeliverableKeys: string[];
  onToggleDeliverable: (key: string) => void;
  onLockPath: (pathId: string) => void;
  onDownloadPaperPdf: () => Promise<void> | void;
  onNavigate: (view: ActiveView) => void;
  previousView: ActiveView;
  onGoBack: () => void;
  onBackToDashboard: () => void;
  onEditProfile: () => void;
}

export const RoadmapWorkspaceView: React.FC<RoadmapWorkspaceViewProps> = ({
  profile,
  paths,
  lockedPath,
  readiness,
  completedDeliverableKeys,
  onToggleDeliverable,
  onLockPath,
  onDownloadPaperPdf,
  onNavigate,
  previousView,
  onGoBack,
  onBackToDashboard,
  onEditProfile,
}) => {
  const activePath = lockedPath ?? paths[0] ?? null;
  const alternatives = activePath ? paths.filter((p) => p.id !== activePath.id) : [];

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      <SubViewNavBar
        previousView={previousView}
        badgeLabel="Block 2 • Build Your Career Roadmap"
        badgeClassName="border-cyan-400/35 bg-cyan-500/15 text-cyan-200"
        onGoBack={onGoBack}
        onGoDashboard={onBackToDashboard}
        onEditProfile={onEditProfile}
      />

      {/* Roadmap Summary & Export Bar */}
      <section className="no-print print:hidden rounded-2xl border border-cyan-400/30 border-t-2 border-t-cyan-400 bg-[#070c18]/72 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Route className="h-4 w-4" />
              What&apos;s Next? • Step-by-Step Progression
            </div>
            <h1 className="mt-1 text-xl font-bold text-slate-50">
              {activePath ? activePath.title : 'Select a Path First'}
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Timed for <strong className="text-slate-200">{profile.weeklyHours} hrs/wk</strong> ({profile.stage} • {profile.branch})
              {profile.budgetConstraint ? ` • ${profile.budgetConstraint}` : ''}
              {profile.targetTimeline ? ` • ${profile.targetTimeline}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void onDownloadPaperPdf()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" />
              Download Paper Roadmap (PDF)
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-slate-950/75 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:border-cyan-400/60 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Roadmap PDF
            </button>
            {!lockedPath && activePath && (
              <button
                type="button"
                onClick={() => onLockPath(activePath.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5" />
                Lock This Path
              </button>
            )}
          </div>
        </div>

        {/* Recommended Qualifications, Certifications & Skills */}
        {activePath && (
          <div className="mt-5 grid gap-4 border-t border-sky-400/15 pt-4 md:grid-cols-2">
            <div className="rounded-xl border border-sky-400/15 bg-slate-950/65 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                <Award className="h-4 w-4" />
                Recommended Skills &amp; Verified Milestones
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {activePath.requiredSkills.map((skill) => {
                  const matched = readiness.matchedSkills.includes(skill);
                  return (
                    <span
                      key={skill}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                        matched
                          ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                          : 'border-sky-400/20 bg-slate-900/75 text-slate-300'
                      }`}
                    >
                      {matched ? '✓ ' : ''}
                      {skill}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-sky-400/15 bg-slate-950/65 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                <Compass className="h-4 w-4" />
                Short-Term vs. Long-Term Targets
              </div>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                <li>
                  <strong className="text-slate-100">Short-Term (Phases 1–2):</strong>{' '}
                  {activePath.roadmapPhases.slice(0, 2).map((p) => p.title).join(' -> ')}
                </li>
                <li>
                  <strong className="text-slate-100">Long-Term (Phases 3–4):</strong>{' '}
                  {activePath.roadmapPhases.slice(2, 4).map((p) => p.title).join(' -> ')}
                </li>
              </ul>
            </div>
          </div>
        )}
      </section>

      {/* 4-Step Milestone Tracker */}
      {activePath && (
        <section className="rounded-2xl border border-sky-400/20 bg-[#070c18]/72 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-400/15 pb-3">
            <h2 className="text-base font-bold text-slate-50">
              Milestone Tracker ({activePath.title})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200 cursor-pointer"
            >
              Start Learning Tasks in Block 3
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {activePath.roadmapPhases.map((phase) => {
              const doneCount = phase.deliverables.filter((_, idx) =>
                completedDeliverableKeys.includes(
                  `${activePath.id}::${phase.phaseNumber}::${idx}`,
                ),
              ).length;
              return (
                <div
                  key={phase.phaseNumber}
                  className="flex flex-col justify-between rounded-xl border border-sky-400/15 bg-slate-950/65 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md border border-cyan-400/35 bg-cyan-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-cyan-300">
                        Phase {phase.phaseNumber}
                      </span>
                      <span className="text-[11px] text-slate-400">{phase.durationLabel}</span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-bold text-slate-50">{phase.title}</h3>
                    <p className="mt-1 text-xs text-slate-400">{phase.focus}</p>
                    <div className="mt-3 space-y-2 border-t border-sky-400/15 pt-3">
                      <div className="flex justify-between text-[11px] font-semibold uppercase text-slate-400">
                        <span>Milestones</span>
                        <span className="font-mono text-emerald-400">
                          {doneCount}/{phase.deliverables.length}
                        </span>
                      </div>
                      {phase.deliverables.map((deliv, idx) => {
                        const key = `${activePath.id}::${phase.phaseNumber}::${idx}`;
                        const checked = completedDeliverableKeys.includes(key);
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => onToggleDeliverable(key)}
                            className={`flex w-full items-start gap-2 rounded-lg border p-2 text-left text-xs transition cursor-pointer ${
                              checked
                                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                                : 'border-sky-400/15 bg-slate-900/70 text-slate-300 hover:border-sky-400/35'
                            }`}
                          >
                            {checked ? (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                            ) : (
                              <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                            )}
                            <span className={checked ? 'line-through opacity-75' : ''}>
                              {deliv}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Alternative Pathways */}
      {alternatives.length > 0 && (
        <section className="no-print print:hidden rounded-2xl border border-sky-400/20 bg-[#070c18]/72 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-300">
            <GitBranch className="h-4 w-4" />
            Alternative Career Pathways &amp; Pivots
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {alternatives.map((alt) => (
              <div
                key={alt.id}
                className="flex flex-col justify-between rounded-xl border border-sky-400/15 bg-slate-950/65 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-100">{alt.title}</h3>
                    <span className="font-mono text-xs font-bold text-emerald-300">
                      {alt.fitScore}% Fit
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{alt.tagline}</p>
                  <p className="mt-2 text-[11px] text-slate-300">
                    <strong>Key Skills:</strong> {alt.requiredSkills.slice(0, 4).join(', ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onLockPath(alt.id)}
                  className="mt-3 inline-flex items-center gap-1.5 self-start rounded-lg border border-sky-400/30 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:border-cyan-400/60 cursor-pointer"
                >
                  <Lock className="h-3 w-3" />
                  Switch to {alt.title}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
