import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  Lock,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Unlock,
} from 'lucide-react';
import {
  getBranchOptionsForStage,
  getInterestsForStageAndBranch,
  STAGE_OPTIONS,
} from '../data/academicCatalog';
import {
  RISK_OPTIONS,
  SUGGESTED_STRENGTHS,
} from '../data/careerCatalog';
import {
  ActiveView,
  CareerPathOption,
  RiskPacePreference,
  StudentProfile,
  StudentStage,
} from '../types/careeros';
import { SubViewNavBar } from './SubViewNavBar';

interface ClarityRoadmapViewProps {
  profile: StudentProfile;
  paths: CareerPathOption[];
  lockedPathId: string | null;
  completedDeliverableKeys: string[];
  hasGeminiKey: boolean;
  isEnriching: boolean;
  geminiError: string | null;
  onUpdateProfile: (updated: StudentProfile) => void;
  onOpenFullProfileModal: () => void;
  onOpenInterestQuiz: () => void;
  onLockPath: (pathId: string) => void;
  onUnlockPath: () => void;
  onToggleDeliverable: (key: string) => void;
  onEnrichWithGemini: () => void;
  onNavigate: (view: ActiveView) => void;
  previousView: ActiveView;
  onGoBack: () => void;
  onBackToDashboard: () => void;
}

export const ClarityRoadmapView: React.FC<ClarityRoadmapViewProps> = ({
  profile,
  paths,
  lockedPathId,
  completedDeliverableKeys,
  hasGeminiKey,
  isEnriching,
  geminiError,
  onUpdateProfile,
  onOpenFullProfileModal,
  onOpenInterestQuiz,
  onLockPath,
  onUnlockPath,
  onToggleDeliverable,
  onEnrichWithGemini,
  onNavigate,
  previousView,
  onGoBack,
  onBackToDashboard,
}) => {
  const lockedPath = paths.find((p) => p.id === lockedPathId) ?? null;
  const branchOptions = getBranchOptionsForStage(profile.stage);
  const dynamicInterests = getInterestsForStageAndBranch(profile.stage, profile.branch);

  const handleStageChange = (nextStage: StudentStage) => {
    const allowedBranches = getBranchOptionsForStage(nextStage);
    const nextBranch = allowedBranches.includes(profile.branch)
      ? profile.branch
      : allowedBranches[0];
    onUpdateProfile({ ...profile, stage: nextStage, branch: nextBranch });
  };

  const toggleProfileChip = (field: 'interests' | 'strengths', item: string) => {
    const current = profile[field];
    const next = current.includes(item)
      ? current.filter((v) => v !== item)
      : [...current, item];
    onUpdateProfile({ ...profile, [field]: next });
  };

  return (
    <div className="space-y-6">
      <SubViewNavBar
        previousView={previousView}
        badgeLabel="Clarity & Roadmap • Sapphire"
        badgeClassName="border-sky-400/35 bg-sky-500/15 text-sky-200"
        onGoBack={onGoBack}
        onGoDashboard={onBackToDashboard}
      />

      {/* 1. Quick Diagnostic Intake */}
      <section className="rounded-2xl border border-sky-400/30 border-t-2 border-t-blue-500 bg-slate-900/75 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.65)] backdrop-blur-xl">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sky-400/20 pb-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-300">
              <Compass className="h-4 w-4" />
              Step 1 • About You
            </div>
            <h2 className="mt-1 text-lg font-bold text-slate-50">
              Your Year, Weekly Time & Interests
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Change any detail below to update your top 3 career matches and reality checks right away.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenInterestQuiz}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-sky-300" />
              Take Interest Quiz (7 Qs)
            </button>
            <button
              type="button"
              onClick={onOpenFullProfileModal}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/20 bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-sky-400/40 cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
              Edit Skills ({profile.currentSkills.length})
            </button>
            {hasGeminiKey && (
              <button
                type="button"
                disabled={isEnriching}
                onClick={onEnrichWithGemini}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-sky-500 px-3 py-1.5 text-xs font-semibold text-white hover:from-blue-500 hover:to-sky-400 disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isEnriching ? 'animate-spin' : ''}`} />
                {isEnriching ? 'Enriching...' : 'Refresh Gemini'}
              </button>
            )}
          </div>
        </div>

        {geminiError && (
          <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
            Gemini fallback active ({geminiError}). Local reasoning is keeping all matches live.
          </div>
        )}

        <div className="mt-4 grid gap-4 md:grid-cols-4">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Stage / Year
            </label>
            <select
              value={profile.stage}
              onChange={(e) => handleStageChange(e.target.value as StudentStage)}
              className="w-full rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-2 text-xs font-medium text-slate-100 focus:border-cyan-400 focus:outline-none"
            >
              {STAGE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Branch / Stream
            </label>
            <select
              value={branchOptions.includes(profile.branch) ? profile.branch : branchOptions[0]}
              onChange={(e) => onUpdateProfile({ ...profile, branch: e.target.value })}
              className="w-full rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-2 text-xs font-medium text-slate-100 focus:border-cyan-400 focus:outline-none"
            >
              {branchOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Learning Pace
            </label>
            <select
              value={profile.riskPreference}
              onChange={(e) =>
                onUpdateProfile({
                  ...profile,
                  riskPreference: e.target.value as RiskPacePreference,
                })
              }
              className="w-full rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-2 text-xs font-medium text-slate-100 focus:border-cyan-400 focus:outline-none"
            >
              {RISK_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              <span>Weekly Hours</span>
              <span className="font-mono font-bold text-cyan-300">{profile.weeklyHours} hrs/wk</span>
            </div>
            <input
              type="range"
              min={3}
              max={35}
              value={profile.weeklyHours}
              onChange={(e) =>
                onUpdateProfile({ ...profile, weeklyHours: Number(e.target.value) })
              }
              className="mt-2.5 w-full accent-cyan-400"
            />
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div>
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Interests
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Array.from(new Set([...dynamicInterests, ...profile.interests])).map(
                (item) => {
                  const active = profile.interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleProfileChip('interests', item)}
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                        active
                          ? 'border-sky-400 bg-gradient-to-r from-blue-600 to-sky-500 text-white'
                          : 'border-sky-400/20 bg-slate-950/70 text-slate-300 hover:border-sky-400/45'
                      }`}
                    >
                      {item}
                    </button>
                  );
                },
              )}
            </div>
          </div>

          <div>
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Strengths
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Array.from(new Set([...SUGGESTED_STRENGTHS.slice(0, 6), ...profile.strengths])).map(
                (item) => {
                  const active = profile.strengths.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleProfileChip('strengths', item)}
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                        active
                          ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                          : 'border-sky-400/20 bg-slate-950/70 text-slate-300 hover:border-sky-400/45'
                      }`}
                    >
                      {item}
                    </button>
                  );
                },
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. 3 Personalized Career Paths */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-50">
              Your Top 3 Career Matches
            </h2>
            <p className="text-xs text-slate-400">
              Compare how well each path fits you, read the reality check, and lock one path to get started.
            </p>
          </div>
          {lockedPath && (
            <button
              type="button"
              onClick={onUnlockPath}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/20 bg-slate-900/75 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/40 cursor-pointer"
            >
              <Unlock className="h-3.5 w-3.5" />
              Unlock & Re-compare
            </button>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {paths.map((path, idx) => {
            const isLocked = path.id === lockedPathId;
            return (
              <article
                key={path.id}
                className={`flex min-w-0 flex-col justify-between rounded-2xl border bg-slate-900/75 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.65)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 ${
                  isLocked
                    ? 'border-emerald-400/60 border-t-2 border-t-emerald-400'
                    : 'border-sky-400/20 border-t-2 border-t-blue-500 hover:border-sky-400/40'
                }`}
              >
                <div className="min-w-0 space-y-4">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-sky-400/20 bg-slate-950/70 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                      #{idx + 1} Match
                    </span>
                    <div className="flex items-center gap-1.5">
                      {path.source === 'gemini' && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                          <Sparkles className="h-3 w-3" /> Gemini 2.5
                        </span>
                      )}
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                        {path.fitScore}% Fit
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-50">{path.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{path.tagline}</p>
                  </div>

                  {/* Why It Fits */}
                  <div className="rounded-xl border border-sky-400/15 bg-slate-950/65 p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
                      Why It Fits You
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300 break-words">
                      {path.whyItFits}
                    </p>
                  </div>

                  {/* 12-Month Reality Check */}
                  <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3.5">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold text-amber-200 break-words">
                          {path.antiFitWarningTitle}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-amber-100/80 break-words">
                          {path.antiFitWarning}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Required Skills Preview */}
                  <div>
                    <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Core Skills
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {path.requiredSkills.map((skill) => {
                        const known = profile.currentSkills.some(
                          (s) =>
                            s.toLowerCase() === skill.toLowerCase() ||
                            s.toLowerCase().includes(skill.toLowerCase()),
                        );
                        return (
                          <span
                            key={skill}
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                              known
                                ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                                : 'border-sky-400/20 bg-slate-950/70 text-slate-300'
                            }`}
                          >
                            {known ? '✓ ' : ''}
                            {skill}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-5 border-t border-sky-400/15 pt-4">
                  {isLocked ? (
                    <button
                      type="button"
                      onClick={() => onNavigate('studio')}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 cursor-pointer"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      Locked • Open Sprint Studio
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                      <button
                        type="button"
                        onClick={() => onLockPath(path.id)}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-500 hover:to-sky-400 cursor-pointer"
                      >
                      <Lock className="h-3.5 w-3.5" />
                      Lock This Path
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. 4-Step Milestone Roadmap */}
      <section className="rounded-2xl border border-sky-400/20 bg-slate-900/75 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.65)] backdrop-blur-xl">
        {lockedPath ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/15 pb-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  4-Step Roadmap
                </div>
                <h2 className="mt-0.5 text-lg font-bold text-slate-50">{lockedPath.title}</h2>
                <p className="text-xs text-slate-400">
                  Timed for {profile.weeklyHours} hrs/week. Check off each goal as you finish it.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-600/20 hover:from-blue-500 hover:to-sky-400 cursor-pointer"
              >
                Open Study Resources & Sprint
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {lockedPath.roadmapPhases.map((phase) => {
                const doneInPhase = phase.deliverables.filter((_, dIdx) =>
                  completedDeliverableKeys.includes(
                    `${lockedPath.id}::${phase.phaseNumber}::${dIdx}`,
                  ),
                ).length;

                return (
                  <div
                    key={phase.phaseNumber}
                    className="flex min-w-0 flex-col justify-between rounded-xl border border-sky-400/15 bg-slate-950/65 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-400/35"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md border border-sky-400/35 bg-sky-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-300">
                          Phase {phase.phaseNumber}
                        </span>
                        <span className="text-[11px] font-medium text-slate-400">
                          {phase.durationLabel}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-sm font-bold text-slate-50">{phase.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">{phase.focus}</p>

                      <div className="mt-4 space-y-2 border-t border-sky-400/15 pt-3">
                        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          <span>Deliverables</span>
                          <span className="font-mono text-emerald-400">
                            {doneInPhase}/{phase.deliverables.length}
                          </span>
                        </div>

                        {phase.deliverables.map((deliv, dIdx) => {
                          const key = `${lockedPath.id}::${phase.phaseNumber}::${dIdx}`;
                          const checked = completedDeliverableKeys.includes(key);
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => onToggleDeliverable(key)}
                              className={`flex w-full items-start gap-2 rounded-lg border p-2.5 text-left text-xs transition cursor-pointer ${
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
                              <span
                                className={`min-w-0 break-words ${checked ? 'line-through opacity-75' : ''}`}
                              >
                                {deliv}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate('studio')}
                      className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Study Resources in Sprint Studio →
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-base font-bold text-slate-50">
              Lock One Path Above to See Your 4-Step Roadmap
            </h3>
            <p className="mt-1 max-w-md text-xs text-slate-400">
              Picking one path gives you clear step-by-step goals and unlocks your study guides, skill tests, and projects.
            </p>
            {paths[0] && (
              <button
                type="button"
                onClick={() => onLockPath(paths[0].id)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white hover:from-blue-500 hover:to-cyan-400 cursor-pointer"
              >
                Lock Top Match: {paths[0].title}
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
