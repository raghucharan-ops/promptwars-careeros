import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Code2,
  Copy,
  FileCode2,
  GitPullRequest,
  Hammer,
  Lock,
  Rocket,
} from 'lucide-react';
import {
  ActiveView,
  CareerPathOption,
  StudentProfile,
} from '../types/careeros';
import { SubViewNavBar } from './SubViewNavBar';

interface ShowcaseWorkspaceViewProps {
  profile: StudentProfile;
  lockedPath: CareerPathOption | null;
  topSuggestedPath: CareerPathOption | null;
  shippedProjectIds: string[];
  completedProjectSteps: string[];
  onToggleProjectStep: (stepKey: string) => void;
  onToggleShippedProject: (projectId: string) => void;
  onLockPath: (pathId: string) => void;
  onNavigate: (view: ActiveView) => void;
  previousView: ActiveView;
  onGoBack: () => void;
  onBackToDashboard: () => void;
  onEditProfile: () => void;
}

const PORTFOLIO_CHECKLIST_ITEMS = [
  'Pin top 2 repositories with screenshots or live demo GIFs in README.md',
  'Include Architecture, Setup Steps, and Test Verification commands in every repo',
  'Make 2 beginner-friendly documentation or issue PRs in campus/open-source repos',
  'Record a crisp 60-second Loom or screen walkthrough showing the working build',
];

export const ShowcaseWorkspaceView: React.FC<ShowcaseWorkspaceViewProps> = ({
  profile,
  lockedPath,
  topSuggestedPath,
  shippedProjectIds,
  completedProjectSteps,
  onToggleProjectStep,
  onToggleShippedProject,
  onLockPath,
  onNavigate,
  previousView,
  onGoBack,
  onBackToDashboard,
  onEditProfile,
}) => {
  const activePath = lockedPath ?? topSuggestedPath;
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [portfolioChecks, setPortfolioChecks] = useState<string[]>([]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    }
  };

  const togglePortfolioCheck = (item: string) => {
    setPortfolioChecks((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  return (
    <div className="space-y-6">
      <SubViewNavBar
        previousView={previousView}
        badgeLabel="Block 4 • Build & Showcase"
        badgeClassName="border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
        onGoBack={onGoBack}
        onGoDashboard={onBackToDashboard}
        onEditProfile={onEditProfile}
      />

      {/* Header */}
      <section className="rounded-2xl border border-emerald-400/30 border-t-2 border-t-emerald-500 bg-[#070c18]/72 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <Hammer className="h-4 w-4" />
              What Can I Create? • Proof-of-Work Studio
            </div>
            <h1 className="mt-1 text-xl font-bold text-slate-50">
              Tailored Projects &amp; Portfolio Showcase ({profile.branch})
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Turn theory into real artifacts. Track step-by-step builds, export README case studies, and prep open-source contributions.
            </p>
          </div>

          {!lockedPath && activePath && (
            <button
              type="button"
              onClick={() => onLockPath(activePath.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              Lock {activePath.title}
            </button>
          )}
        </div>
      </section>

      {/* Project Planner Cards */}
      {activePath && (
        <section className="grid gap-6 md:grid-cols-2">
          {activePath.miniProjects.map((proj, idx) => {
            const isShipped = shippedProjectIds.includes(proj.id);
            const readmeTemplate = [
              `# ${proj.title}`,
              ``,
              `## Problem Solved`,
              `${proj.problemSolved}`,
              ``,
              `## Tech Stack & Tools`,
              proj.techStack.map((t) => `- ${t}`).join('\n'),
              ``,
              `## Architecture & Key Build Steps`,
              proj.buildSteps.map((s, i) => `${i + 1}. ${s}`).join('\n'),
              ``,
              `## Outcome / Pitch`,
              `${proj.pitchBlurb}`,
            ].join('\n');

            return (
              <article
                key={proj.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px] ${
                  isShipped
                    ? 'border-emerald-400/50 bg-emerald-950/25'
                    : 'border-sky-400/20 bg-[#070c18]/70'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/20 bg-slate-950/70 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                      <Code2 className="h-3.5 w-3.5 text-emerald-400" />
                      Project #{idx + 1} • {proj.difficulty} • ~{proj.estimatedHours}h
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleShippedProject(proj.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        isShipped
                          ? 'bg-emerald-500 text-slate-950'
                          : 'border border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                      }`}
                    >
                      <Rocket className="h-3.5 w-3.5" />
                      {isShipped ? 'Shipped ✓' : 'Mark Shipped'}
                    </button>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-slate-50">{proj.title}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {proj.problemSolved}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {proj.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-sky-400/20 bg-slate-950/70 px-2 py-0.5 text-[11px] font-medium text-cyan-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-2 border-t border-sky-400/15 pt-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Build Planner Checklist
                    </div>
                    {proj.buildSteps.map((step, sIdx) => {
                      const key = `${proj.id}::${sIdx}`;
                      const checked = completedProjectSteps.includes(key);
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => onToggleProjectStep(key)}
                          className={`flex w-full items-start gap-2 rounded-lg border p-2.5 text-left text-xs transition cursor-pointer ${
                            checked
                              ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                              : 'border-sky-400/15 bg-slate-950/60 text-slate-300 hover:border-sky-400/35'
                          }`}
                        >
                          {checked ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                          )}
                          <span className={checked ? 'line-through opacity-75' : ''}>
                            {step}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-sky-400/15 pt-3">
                  <button
                    type="button"
                    onClick={() => void handleCopy(`${proj.id}-readme`, readmeTemplate)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-slate-950/80 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:border-cyan-400/60 cursor-pointer"
                  >
                    {copiedId === `${proj.id}-readme` ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        Copied README Template
                      </>
                    ) : (
                      <>
                        <FileCode2 className="h-3.5 w-3.5" />
                        Copy README Case Study
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopy(`${proj.id}-pitch`, proj.pitchBlurb)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/20 bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-sky-400/45 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedId === `${proj.id}-pitch` ? 'Copied Pitch!' : 'Copy Resume Line'}
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* GitHub & Open Source Showcase */}
      <section className="rounded-2xl border border-sky-400/20 bg-[#070c18]/72 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            <GitPullRequest className="h-4 w-4" />
            GitHub Profile &amp; Open-Source Showcase Checklist
          </div>
          <button
            type="button"
            onClick={() => onNavigate('identity')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 hover:text-indigo-200 cursor-pointer"
          >
            Next: Block 6 Professional Identity
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {PORTFOLIO_CHECKLIST_ITEMS.map((item) => {
            const done = portfolioChecks.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => togglePortfolioCheck(item)}
                className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-left text-xs transition cursor-pointer ${
                  done
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                    : 'border-sky-400/15 bg-slate-950/65 text-slate-300 hover:border-sky-400/35'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                )}
                <span>{item}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
