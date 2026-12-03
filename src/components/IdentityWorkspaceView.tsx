import React, { useState } from 'react';
import {
  Bot,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  FileText,
  Globe,
  MessageSquare,
  Share2,
  UserCheck,
} from 'lucide-react';
import {
  ActiveView,
  CareerPathOption,
  ReadinessBreakdown,
  StudentProfile,
} from '../types/careeros';
import { SubViewNavBar } from './SubViewNavBar';

interface IdentityWorkspaceViewProps {
  profile: StudentProfile;
  lockedPath: CareerPathOption | null;
  topSuggestedPath: CareerPathOption | null;
  readiness: ReadinessBreakdown;
  shippedProjectIds: string[];
  identityChecklistIds: string[];
  onToggleIdentityItem: (id: string) => void;
  onAskAgentPrompt: (prompt: string) => void;
  onNavigate: (view: ActiveView) => void;
  previousView: ActiveView;
  onGoBack: () => void;
  onBackToDashboard: () => void;
  onEditProfile: () => void;
}

const IDENTITY_CHECKLIST: Array<{ id: string; group: 'Resume' | 'LinkedIn' | 'Portfolio'; label: string }> = [
  { id: 'id-res-1', group: 'Resume', label: '1-page clean layout with Action Verb + Tool + Quantified Result bullets' },
  { id: 'id-res-2', group: 'Resume', label: 'Tailor top 6 skills directly to target job/internship descriptions' },
  { id: 'id-li-1', group: 'LinkedIn', label: 'Clear headline: "<Stage> <Branch> | Building <Path> & <Top 2 Skills>"' },
  { id: 'id-li-2', group: 'LinkedIn', label: 'Pin 2 featured project posts or GitHub links in the Featured section' },
  { id: 'id-web-1', group: 'Portfolio', label: 'Personal landing page with bio, 2 project case studies, and contact link' },
  { id: 'id-web-2', group: 'Portfolio', label: 'Include verified skill badges, hackathon participations, and PDF resume link' },
];

export const IdentityWorkspaceView: React.FC<IdentityWorkspaceViewProps> = ({
  profile,
  lockedPath,
  topSuggestedPath,
  readiness,
  shippedProjectIds,
  identityChecklistIds,
  onToggleIdentityItem,
  onAskAgentPrompt,
  onNavigate,
  previousView,
  onGoBack,
  onBackToDashboard,
  onEditProfile,
}) => {
  const activePath = lockedPath ?? topSuggestedPath;
  const [targetRole, setTargetRole] = useState(activePath?.title ?? 'Software / Engineering Intern');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedPromptIdx, setSelectedPromptIdx] = useState(0);
  const [mockDraft, setMockDraft] = useState('');
  const [mockFeedback, setMockFeedback] = useState<{ score: number; tips: string[] } | null>(null);

  const skillsSummary =
    readiness.matchedSkills.slice(0, 5).join(', ') ||
    profile.currentSkills.slice(0, 5).join(', ') ||
    profile.branch;
  const leadProject =
    activePath?.miniProjects.find((p) => shippedProjectIds.includes(p.id)) ??
    activePath?.miniProjects[0];

  const resumeSummary = `${profile.stage} (${profile.branch}) candidate targeting ${targetRole}. Skilled in ${skillsSummary}.${
    profile.customDetails && profile.customDetails.length > 0
      ? ` Highlights: ${profile.customDetails.slice(0, 2).join(', ')}.`
      : ''
  }`;

  const tailoredBullet = leadProject
    ? `• Built ${leadProject.title} using ${leadProject.techStack.join(', ')}: ${leadProject.pitchBlurb}`
    : `• Completed ${readiness.verifiedTestsCount} verified skill assessments and hands-on branch labs (${profile.branch}).`;

  const identityScore = Math.min(
    100,
    Math.round(
      (identityChecklistIds.length / IDENTITY_CHECKLIST.length) * 60 +
        (readiness.total * 0.4),
    ),
  );

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // ignore clipboard errors in jsdom
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
  };

  const evaluateMockResponse = () => {
    const text = mockDraft.trim();
    const words = text ? text.split(/\s+/).length : 0;
    const hasMetrics = /\d|%|ms|sec|hr|users|projects/i.test(text);
    const hasActionVerb = /(built|designed|implemented|debugged|led|improved|created|solved)/i.test(
      text,
    );
    const score = Math.min(
      100,
      Math.max(25, (words >= 15 ? 45 : words * 2) + (hasMetrics ? 30 : 0) + (hasActionVerb ? 25 : 10)),
    );
    const tips: string[] = [];
    if (words < 18) tips.push('Expand with the problem context + how you verified the result (aim for ~25–45 words).');
    if (!hasActionVerb) tips.push('Start with a clear ownership verb like "Built", "Designed", "Debugged", or "Improved".');
    if (!hasMetrics) tips.push('Add one concrete number (e.g., latency reduced, tests passed, users served, or hours saved).');
    if (tips.length === 0) tips.push('Strong STAR clarity—crisp ownership, concrete tech context, and measurable outcome.');
    setMockFeedback({ score, tips });
  };

  const mockPrompts = [
    `Introduce your ${profile.stage} (${profile.branch}) journey in 45 seconds focused on ${targetRole}.`,
    `Walk through one architecture or debugging trade-off inside ${leadProject?.title ?? 'your main project'}.`,
    `How are you closing your next skill gap (${readiness.missingSkills[0] ?? 'system reliability'})?`,
  ];

  return (
    <div className="space-y-6">
      <SubViewNavBar
        previousView={previousView}
        badgeLabel="Block 6 • Build Professional Identity"
        badgeClassName="border-indigo-400/35 bg-indigo-500/15 text-indigo-200"
        onGoBack={onGoBack}
        onGoDashboard={onBackToDashboard}
        onEditProfile={onEditProfile}
      />

      {/* Header */}
      <section className="rounded-2xl border border-indigo-400/30 border-t-2 border-t-indigo-500 bg-[#070c18]/72 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
              <UserCheck className="h-4 w-4" />
              How Do I Present Myself? • Professional Readiness
            </div>
            <h1 className="mt-1 text-xl font-bold text-slate-50">
              Resume Optimizer, LinkedIn &amp; Interview Readiness
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Turn your completed skills and projects into recruiter-ready messaging tailored to specific roles.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-indigo-400/35 bg-indigo-500/15 px-4 py-2 text-center">
              <div className="text-[10px] font-semibold uppercase text-indigo-200">
                Identity Readiness
              </div>
              <div className="font-mono text-lg font-extrabold text-indigo-300">
                {identityScore}%
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onAskAgentPrompt(
                  `Give me role-tailored resume bullets and mock interview questions for ${targetRole}`,
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:from-indigo-500 hover:to-violet-500 cursor-pointer"
            >
              <Bot className="h-4 w-4" />
              Coach Identity with AI
            </button>
          </div>
        </div>
      </section>

      {/* Role-Tailored Resume / Pitch Builder */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-sky-400/20 bg-[#070c18]/70 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            <FileText className="h-4 w-4" />
            ATS Resume &amp; Role Optimizer
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Target Role / Internship Title
            </label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-lg border border-sky-400/25 bg-slate-950/80 px-3 py-2 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-sky-400/15 bg-slate-950/65 p-3.5">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-400">
                <span>Tailored Resume Objective</span>
                <button
                  type="button"
                  onClick={() => void handleCopy('obj', resumeSummary)}
                  className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 cursor-pointer"
                >
                  {copiedKey === 'obj' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedKey === 'obj' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{resumeSummary}</p>
            </div>

            <div className="rounded-xl border border-sky-400/15 bg-slate-950/65 p-3.5">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-400">
                <span>Proof-of-Work Bullet</span>
                <button
                  type="button"
                  onClick={() => void handleCopy('bul', tailoredBullet)}
                  className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 cursor-pointer"
                >
                  {copiedKey === 'bul' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedKey === 'bul' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{tailoredBullet}</p>
            </div>
          </div>
        </div>

        {/* Mock Interview & Portfolio Planner */}
        <div className="rounded-2xl border border-sky-400/20 bg-[#070c18]/70 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
              <MessageSquare className="h-4 w-4" />
              Interview Prompts &amp; Website Planner
            </div>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="text-xs font-semibold text-emerald-300 hover:text-emerald-200 cursor-pointer"
            >
              Go to Block 7: Jobs -&gt;
            </button>
          </div>

          <div className="mt-4 space-y-2.5 text-xs text-slate-300">
            <div className="rounded-xl border border-indigo-400/20 bg-indigo-500/10 p-3.5">
              <div className="font-bold text-indigo-200">Mock Interview Prompts &amp; Readiness Feedback</div>
              <ol className="mt-1.5 list-decimal space-y-1 pl-4">
                {mockPrompts.map((promptText, idx) => (
                  <li key={promptText}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPromptIdx(idx);
                        setMockFeedback(null);
                      }}
                      className={`text-left transition cursor-pointer ${
                        selectedPromptIdx === idx
                          ? 'font-semibold text-white underline decoration-cyan-400/70 underline-offset-2'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {promptText}
                    </button>
                  </li>
                ))}
              </ol>

              <div className="mt-3 space-y-2 border-t border-indigo-400/20 pt-2.5">
                <label className="block text-[11px] font-semibold text-indigo-200">
                  Practice Prompt #{selectedPromptIdx + 1}:
                </label>
                <textarea
                  rows={2}
                  value={mockDraft}
                  onChange={(e) => setMockDraft(e.target.value)}
                  placeholder="Draft 2–3 sentences using Action + Tool + Outcome..."
                  className="w-full rounded-lg border border-indigo-400/25 bg-slate-950/75 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={evaluateMockResponse}
                    className="rounded-lg border border-cyan-400/35 bg-cyan-500/15 px-3 py-1.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
                  >
                    Check Interview Readiness
                  </button>
                  {mockFeedback && (
                    <span className="font-mono text-[11px] font-bold text-emerald-300">
                      Answer Score: {mockFeedback.score}%
                    </span>
                  )}
                </div>
                {mockFeedback && (
                  <ul className="space-y-1 rounded-lg border border-emerald-400/25 bg-slate-950/65 p-2.5 text-[11px] text-slate-200">
                    {mockFeedback.tips.map((tip) => (
                      <li key={tip}>• {tip}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-sky-400/15 bg-slate-950/65 p-3.5">
              <div className="flex items-center gap-1.5 font-bold text-cyan-200">
                <Globe className="h-3.5 w-3.5" />
                Personal Portfolio Site Structure
              </div>
              <p className="mt-1 text-slate-400">
                Hero ({profile.name} • {targetRole}) -&gt; 2 Interactive Project Cards -&gt; Verified Skills &amp; Coursework -&gt; Downloadable CV + GitHub/LinkedIn.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Checklist */}
      <section className="rounded-2xl border border-sky-400/20 bg-[#070c18]/72 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
          <Share2 className="h-4 w-4" />
          Resume, LinkedIn &amp; Portfolio Enhancement Checklist
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {IDENTITY_CHECKLIST.map((item) => {
            const done = identityChecklistIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onToggleIdentityItem(item.id)}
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
                <span>
                  <strong className="text-slate-100">[{item.group}]</strong> {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
