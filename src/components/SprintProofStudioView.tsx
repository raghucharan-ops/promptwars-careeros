import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  Flame,
  Hammer,
  Lock,
  Rocket,
  Sparkles,
} from 'lucide-react';
import { getResourcesForSkillTag } from '../data/skillTestsCatalog';
import {
  ActiveView,
  CareerPathOption,
  ReadinessBreakdown,
  StudentProfile,
  VerifiedTestRecord,
} from '../types/careeros';
import { SkillTestsPanel } from './SkillTestsPanel';
import { SubViewNavBar } from './SubViewNavBar';

export type StudioTab = 'sprint' | 'tests';

interface SprintProofStudioViewProps {
  profile: StudentProfile;
  lockedPath: CareerPathOption | null;
  topSuggestedPath: CareerPathOption | null;
  readiness: ReadinessBreakdown;
  completedChecklistIds: string[];
  shippedProjectIds: string[];
  completedProjectSteps: string[];
  verifiedSkillTests: Record<string, VerifiedTestRecord>;
  activeTab: StudioTab;
  onSelectTab: (tab: StudioTab) => void;
  onToggleChecklistItem: (id: string) => void;
  onToggleProjectStep: (stepKey: string) => void;
  onToggleShippedProject: (projectId: string) => void;
  onVerifySkillTest: (record: VerifiedTestRecord) => void;
  onLockPath: (pathId: string) => void;
  onNavigate: (view: ActiveView) => void;
  previousView: ActiveView;
  onGoBack: () => void;
  onBackToDashboard: () => void;
  onEditProfile?: () => void;
}

export const SprintProofStudioView: React.FC<SprintProofStudioViewProps> = ({
  profile,
  lockedPath,
  topSuggestedPath,
  readiness,
  completedChecklistIds,
  shippedProjectIds,
  completedProjectSteps,
  verifiedSkillTests,
  activeTab,
  onSelectTab,
  onToggleChecklistItem,
  onToggleProjectStep,
  onToggleShippedProject,
  onVerifySkillTest,
  onLockPath,
  onNavigate,
  previousView,
  onGoBack,
  onBackToDashboard,
  onEditProfile,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedResourcesId, setExpandedResourcesId] = useState<string | null>(
    lockedPath?.checklist[0]?.id ?? null,
  );

  const handleCopyPitch = async (projectId: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(projectId);
      setTimeout(() => setCopiedId((prev) => (prev === projectId ? null : prev)), 1800);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedId(projectId);
      setTimeout(() => setCopiedId((prev) => (prev === projectId ? null : prev)), 1800);
    }
  };

  if (!lockedPath) {
    return (
      <div className="space-y-6">
        <SubViewNavBar
          previousView={previousView}
          badgeLabel="Block 3 • Learn & Upskill"
          badgeClassName="border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
          onGoBack={onGoBack}
          onGoDashboard={onBackToDashboard}
          onEditProfile={onEditProfile}
        />
        <div className="rounded-2xl border border-emerald-400/30 bg-[#070c18]/72 p-10 text-center shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-500/15 text-emerald-300">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-50">
            Lock a Career Path to Activate Sprint & Proof Studio
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-400">
            Skill gaps, curated study guides, 3-question skill tests, and portfolio mini-projects match your locked path.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {topSuggestedPath && (
              <button
                type="button"
                onClick={() => onLockPath(topSuggestedPath.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 px-4 py-2.5 text-xs font-semibold text-white hover:from-emerald-500 hover:to-teal-400 cursor-pointer"
              >
                Lock Top Match: {topSuggestedPath.title}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('clarity')}
              className="inline-flex items-center gap-2 rounded-xl border border-sky-400/20 bg-slate-950/70 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-sky-400/40 cursor-pointer"
            >
              Compare All 3 Paths
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalChecklistHours = lockedPath.checklist.reduce(
    (sum, item) => sum + item.estimatedHours,
    0,
  );
  const completedChecklistCount = lockedPath.checklist.filter((c) =>
    completedChecklistIds.includes(c.id),
  ).length;
  const completedChecklistHours = lockedPath.checklist
    .filter((c) => completedChecklistIds.includes(c.id))
    .reduce((sum, item) => sum + item.estimatedHours, 0);

  return (
    <div className="space-y-6">
      <SubViewNavBar
        previousView={previousView}
        badgeLabel="Block 3 • Learn & Upskill"
        badgeClassName="border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
        onGoBack={onGoBack}
        onGoDashboard={onBackToDashboard}
        onEditProfile={onEditProfile}
      />

      {/* Top Readiness & Skill Gap Card */}
      <section className="rounded-2xl border border-emerald-400/30 border-t-2 border-t-emerald-500 bg-[#070c18]/72 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-3 lg:col-span-5">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Flame className="h-4 w-4" />
              Your Career Readiness • {lockedPath.title}
            </div>
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-mono text-4xl font-extrabold text-slate-50">
                {readiness.total}%
              </span>
              <span className="text-xs text-slate-400">
                Rises as you finish tasks, pass tests & build projects
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 transition-all duration-300"
                style={{ width: `${readiness.total}%` }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1 text-[11px] sm:grid-cols-4">
              <div className="rounded-lg border border-sky-400/15 bg-slate-950/60 p-2.5">
                <div className="text-slate-400">Skills & Tests</div>
                <div className="font-mono font-bold text-emerald-400">
                  {readiness.skillsMatchScore}/30
                </div>
              </div>
              <div className="rounded-lg border border-sky-400/15 bg-slate-950/60 p-2.5">
                <div className="text-slate-400">Weekly Tasks</div>
                <div className="font-mono font-bold text-cyan-300">
                  {readiness.checklistScore}/35
                </div>
              </div>
              <div className="rounded-lg border border-sky-400/15 bg-slate-950/60 p-2.5">
                <div className="text-slate-400">Projects</div>
                <div className="font-mono font-bold text-emerald-400">
                  {readiness.proofScore}/20
                </div>
              </div>
              <div className="rounded-lg border border-sky-400/15 bg-slate-950/60 p-2.5">
                <div className="text-slate-400">Roadmap</div>
                <div className="font-mono font-bold text-slate-200">
                  {readiness.roadmapScore}/15
                </div>
              </div>
            </div>
          </div>

          {/* Skill Gaps */}
          <div className="grid gap-5 border-t border-sky-400/15 pt-4 sm:grid-cols-2 lg:col-span-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <div>
              <div className="mb-2 text-xs font-semibold text-amber-300">
                Skills to Learn Next ({readiness.missingSkills.length})
              </div>
              {readiness.missingSkills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {readiness.missingSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-amber-400/30 bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-200"
                    >
                      Learn: {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 p-3 text-xs text-emerald-200">
                  All core skills covered! Pass the Skill Tests and finish your mini-projects.
                </div>
              )}
            </div>

            <div>
              <div className="mb-2 text-xs font-semibold text-emerald-300">
                Verified & Active Skills ({readiness.matchedSkills.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {readiness.matchedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-200"
                  >
                    ✓ {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Studio Sub-Tabs */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-sky-400/15 pt-4">
          <button
            type="button"
            onClick={() => onSelectTab('sprint')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === 'sprint'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-600/20'
                : 'border border-emerald-400/20 bg-slate-950/60 text-slate-300 hover:border-emerald-400/40 hover:text-white'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Weekly Sprint, Resources & Projects
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('tests')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === 'tests'
                ? 'bg-gradient-to-r from-teal-500 to-emerald-400 text-slate-950 font-bold shadow-md shadow-teal-500/20'
                : 'border border-emerald-400/20 bg-slate-950/60 text-slate-300 hover:border-emerald-400/40 hover:text-white'
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            Skill Tests & Practice
            {readiness.verifiedTestsCount > 0 && (
              <span className="rounded-full bg-black/20 px-2 py-0.5 font-mono text-[10px]">
                {readiness.verifiedTestsCount} Verified
              </span>
            )}
          </button>
        </div>
      </section>

      {activeTab === 'tests' ? (
        <SkillTestsPanel
          lockedPath={lockedPath}
          verifiedSkillTests={verifiedSkillTests}
          onVerifySkillTest={onVerifySkillTest}
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-12">
          {/* Left: Weekly Learning Checklist + Curated Study Resources */}
          <section className="min-w-0 rounded-2xl border border-emerald-400/25 bg-[#070c18]/70 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px] xl:col-span-5">
            <div className="flex items-start justify-between gap-2 border-b border-sky-400/15 pb-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Learn & Practice
                </div>
                <h2 className="mt-0.5 text-base font-bold text-slate-50">
                  Weekly Checklist & Study Guides
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Includes curated docs & practice labs for {profile.weeklyHours} hrs/week.
                </p>
              </div>
              <div className="text-right font-mono text-xs">
                <div className="font-bold text-emerald-400">
                  {completedChecklistCount}/{lockedPath.checklist.length} done
                </div>
                <div className="text-[11px] text-slate-400">
                  {completedChecklistHours}/{totalChecklistHours}h
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {lockedPath.checklist.map((item) => {
                const checked = completedChecklistIds.includes(item.id);
                const isGapSkill = readiness.missingSkills.some(
                  (ms) => ms.toLowerCase() === item.skillTag.toLowerCase(),
                );
                const resources =
                  item.resources && item.resources.length > 0
                    ? item.resources
                    : getResourcesForSkillTag(item.skillTag);
                const showResources = expandedResourcesId === item.id;

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border transition ${
                      checked
                        ? 'border-emerald-400/40 bg-emerald-500/10'
                        : 'border-sky-400/15 bg-slate-950/65 hover:border-sky-400/35'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleChecklistItem(item.id)}
                      className="flex w-full items-start gap-3 p-3.5 text-left cursor-pointer"
                    >
                      {checked ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                      ) : (
                        <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-300">
                            {item.weekLabel}
                          </span>
                          <span className="rounded border border-emerald-400/30 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                            {item.skillTag}
                          </span>
                          {!checked && isGapSkill && (
                            <span className="rounded border border-amber-400/30 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                              Needed
                            </span>
                          )}
                          <span className="ml-auto inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                            <Clock className="h-3 w-3" /> {item.estimatedHours}h
                          </span>
                        </div>

                        <div
                          className={`mt-1.5 break-words text-xs font-semibold ${
                            checked ? 'text-emerald-200 line-through opacity-75' : 'text-slate-100'
                          }`}
                        >
                          {item.title}
                        </div>
                        <p className="mt-0.5 break-words text-[11px] text-slate-400">
                          {item.whyItMatters}
                        </p>
                      </div>
                    </button>

                    {/* Curated Study Resources Drawer Toggle */}
                    <div className="border-t border-sky-400/10 px-3.5 py-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedResourcesId((curr) =>
                            curr === item.id ? null : item.id,
                          )
                        }
                        className="flex w-full items-center justify-between text-[11px] font-semibold text-teal-300 hover:text-teal-200 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <BookOpen className="h-3.5 w-3.5" />
                          Study Resources ({resources.length})
                        </span>
                        {showResources ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>

                      {showResources && (
                        <div className="mt-2.5 space-y-2 pb-1">
                          {resources.map((res) => (
                            <a
                              key={res.id}
                              href={res.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block rounded-lg border border-sky-400/15 bg-slate-900/80 p-2.5 transition hover:border-cyan-400/40 hover:bg-slate-900"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-semibold text-slate-100 break-words">
                                  {res.title}
                                </span>
                                <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                                <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-semibold text-cyan-300">
                                  {res.kind}
                                </span>
                                <span>{res.provider}</span>
                                <span>•</span>
                                <span className="font-mono">{res.estimatedMinutes} min</span>
                                <span>•</span>
                                <span>{res.difficulty}</span>
                              </div>
                              <p className="mt-1 text-[11px] text-slate-400 break-words">
                                {res.summary}
                              </p>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Right: 2 Tailored Mini-Projects & Proof-of-Work Cards */}
          <section className="min-w-0 space-y-5 xl:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/25 bg-[#070c18]/70 p-5 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  <Hammer className="h-4 w-4" />
                  Build & Show
                </div>
                <h2 className="mt-0.5 text-base font-bold text-slate-50">
                  2 Mini-Projects for Your Portfolio
                </h2>
                <p className="text-xs text-slate-400">
                  Finishing 1 project unlocks stronger matches in Opportunity Radar.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('radar')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 px-3.5 py-2 text-xs font-semibold text-white hover:from-emerald-500 hover:to-teal-400 cursor-pointer"
              >
                View Opportunity Radar
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {lockedPath.miniProjects.map((project, pIdx) => {
              const isShipped = shippedProjectIds.includes(project.id);
              const stepsDone = project.buildSteps.filter((_, sIdx) =>
                completedProjectSteps.includes(`${project.id}::${sIdx}`),
              ).length;

              return (
                <article
                  key={project.id}
                  className={`min-w-0 rounded-2xl border bg-[#070c18]/70 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px] transition-all duration-200 hover:-translate-y-0.5 ${
                    isShipped
                      ? 'border-emerald-400/60 border-t-2 border-t-emerald-400'
                      : 'border-sky-400/20 border-t-2 border-t-emerald-500'
                  }`}
                >
                  {/* Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                          Project #{pIdx + 1}
                        </span>
                        <span className="rounded-md border border-sky-400/20 bg-slate-950/70 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                          {project.difficulty}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                          <Clock className="h-3 w-3" /> ~{project.estimatedHours}h
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-bold text-slate-50">
                        {project.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleShippedProject(project.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                        isShipped
                          ? 'bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400'
                          : 'border border-sky-400/25 bg-slate-950/70 text-slate-200 hover:border-emerald-400/50 hover:text-emerald-200'
                      }`}
                    >
                      <Rocket className="h-3.5 w-3.5" />
                      {isShipped ? 'Project Finished ✓' : 'Mark as Finished'}
                    </button>
                  </div>

                  {/* Problem Solved */}
                  {isShipped && (
                    <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-200">
                      Shipped! One finished project says more than ten watched tutorials.
                    </div>
                  )}

                  <div className="mt-4 rounded-xl border border-sky-400/15 bg-slate-950/65 p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-cyan-300">
                      What This Solves
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300 break-words">
                      {project.problemSolved}
                    </p>
                  </div>

                  {/* Tech Stack */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                      <Code2 className="h-3.5 w-3.5" /> Stack:
                    </span>
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-sky-400/20 bg-slate-950/70 px-2 py-0.5 font-mono text-[11px] font-medium text-cyan-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Build Steps */}
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      <span>Build Steps</span>
                      <span className="font-mono text-emerald-400">
                        {stepsDone}/{project.buildSteps.length} steps
                      </span>
                    </div>
                    {project.buildSteps.map((step, sIdx) => {
                      const stepKey = `${project.id}::${sIdx}`;
                      const done = completedProjectSteps.includes(stepKey);
                      return (
                        <button
                          key={stepKey}
                          type="button"
                          onClick={() => onToggleProjectStep(stepKey)}
                          className={`flex w-full items-start gap-2.5 rounded-lg border p-2.5 text-left text-xs transition cursor-pointer ${
                            done
                              ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-100'
                              : 'border-sky-400/15 bg-slate-950/65 text-slate-300 hover:border-sky-400/35'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                          )}
                          <span className={`min-w-0 break-words ${done ? 'line-through opacity-75' : ''}`}>
                            {step}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Copyable Portfolio Summary */}
                  <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        Copyable Portfolio Summary
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyPitch(project.id, project.pitchBlurb)}
                        className="inline-flex items-center gap-1 rounded-md border border-emerald-400/30 bg-slate-950/70 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-slate-900 cursor-pointer"
                      >
                        {copiedId === project.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-400" /> Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" /> Copy Summary
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-2 break-words font-mono text-xs leading-relaxed text-slate-200">
                      "{project.pitchBlurb}"
                    </p>
                  </div>
                </article>
              );
            })}
          </section>
        </div>
      )}
    </div>
  );
};
