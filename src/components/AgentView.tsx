import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  Send,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  ActiveView,
  AgentActionButton,
  AgentIntentMode,
  AgentMessage,
  CareerPathOption,
  ProactiveAlert,
  RankedOpportunity,
  ReadinessBreakdown,
  StudentProfile,
} from '../types/careeros';
import { FormattedText } from './FormattedText';
import { SubViewNavBar } from './SubViewNavBar';

interface AgentViewProps {
  profile: StudentProfile;
  lockedPath: CareerPathOption | null;
  topOpportunity?: RankedOpportunity | null;
  readiness: ReadinessBreakdown;
  completedChecklistCount: number;
  totalChecklistCount: number;
  shippedProjectCount: number;
  totalProjectCount: number;
  alerts: ProactiveAlert[];
  messages: AgentMessage[];
  hasGeminiKey: boolean;
  isReplying: boolean;
  onSendMessage: (prompt: string, intentMode?: AgentIntentMode) => void;
  onExecuteAction: (action: AgentActionButton) => void;
  onClearChat: () => void;
  onNavigate: (view: ActiveView) => void;
  previousView: ActiveView;
  onGoBack: () => void;
  onBackToDashboard: () => void;
}

const QUICK_ACTIONS: Array<{
  label: string;
  intentMode: AgentIntentMode;
  prompt: string;
}> = [
  {
    label: 'Weekly Action Plan',
    intentMode: 'weekly-plan',
    prompt: 'Generate my Weekly Action Plan sized to my weekly hours, branch, and missing skills.',
  },
  {
    label: 'Opportunity Radar & Alerts',
    intentMode: 'opportunity-alerts',
    prompt: 'Show my Opportunity Radar & Alerts digest with top matches, deadlines, and next prep steps.',
  },
  {
    label: 'Progress & Ecosystem Sync',
    intentMode: 'ecosystem-sync',
    prompt: 'Run a Progress & Ecosystem Sync across sprints, skill tests, projects, and identify my top bottleneck.',
  },
  {
    label: 'Career & Identity Coach',
    intentMode: 'career-coach',
    prompt: 'Act as my Career & Identity Coach to refine my direction, project pitch/resume bullets, and interview readiness.',
  },
];

export const AgentView: React.FC<AgentViewProps> = ({
  profile,
  lockedPath,
  topOpportunity = null,
  readiness,
  completedChecklistCount,
  totalChecklistCount,
  shippedProjectCount,
  totalProjectCount,
  alerts,
  messages,
  hasGeminiKey,
  isReplying,
  onSendMessage,
  onExecuteAction,
  onClearChat,
  onNavigate,
  previousView,
  onGoBack,
  onBackToDashboard,
}) => {
  const [input, setInput] = useState('');
  const chatListRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = chatListRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length, isReplying]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isReplying) return;
    setInput('');
    onSendMessage(trimmed);
  };

  return (
    <div className="space-y-6">
      <SubViewNavBar
        previousView={previousView}
        badgeLabel="AI Career Agent • Warm Amber"
        badgeClassName="border-amber-400/35 bg-amber-500/15 text-amber-200"
        onGoBack={onGoBack}
        onGoDashboard={onBackToDashboard}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Rail: Live Agent Memory & Proactive Alerts */}
        <aside className="min-w-0 space-y-5 lg:col-span-4">
          {/* Live State Memory Card */}
          <section className="rounded-2xl border border-amber-400/30 border-t-2 border-t-amber-500 bg-slate-900/75 p-5 shadow-[0_8px_32px_rgba(2,6,23,0.65)] backdrop-blur-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
                <Cpu className="h-4 w-4" />
                What the Agent Knows
              </div>
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                  hasGeminiKey
                    ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                    : 'border-cyan-400/30 bg-cyan-500/15 text-cyan-200'
                }`}
              >
                {hasGeminiKey ? 'Gemini 2.5 Flash' : 'Local Engine'}
              </span>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-sky-400/15 bg-slate-950/65 px-3 py-2">
                <span className="shrink-0 text-slate-400">Student</span>
                <span className="min-w-0 truncate font-semibold text-slate-100">
                  {profile.name} ({profile.stage})
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-sky-400/15 bg-slate-950/65 px-3 py-2">
                <span className="shrink-0 text-slate-400">Branch</span>
                <span className="min-w-0 truncate text-right font-medium text-slate-200">
                  {profile.branch}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-sky-400/15 bg-slate-950/65 px-3 py-2">
                <span className="shrink-0 text-slate-400">Locked Path</span>
                <span className="min-w-0 truncate text-right font-semibold text-cyan-300">
                  {lockedPath ? lockedPath.title : 'None Locked'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-sky-400/15 bg-slate-950/65 px-3 py-2">
                <span className="shrink-0 text-slate-400">Known Skills</span>
                <span className="min-w-0 truncate text-right font-medium text-slate-200">
                  {profile.currentSkills.length > 0
                    ? `${profile.currentSkills.length} selected`
                    : '0 selected yet'}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-sky-400/15 bg-slate-950/65 px-3 py-2">
                <span className="text-slate-400">Readiness</span>
                <span className="font-mono font-bold text-emerald-400">
                  {readiness.total}%
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-sky-400/15 bg-slate-950/65 px-3 py-2">
                <span className="text-slate-400">Verified Tests</span>
                <span className="font-mono font-medium text-emerald-300">
                  {readiness.verifiedTestsCount} passed
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-sky-400/15 bg-slate-950/65 px-3 py-2">
                <span className="text-slate-400">Weekly Tasks</span>
                <span className="font-mono font-medium text-slate-200">
                  {completedChecklistCount}/{totalChecklistCount} done
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-sky-400/15 bg-slate-950/65 px-3 py-2">
                <span className="text-slate-400">Projects Built</span>
                <span className="font-mono font-medium text-slate-200">
                  {shippedProjectCount}/{totalProjectCount} finished
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-sky-400/15 bg-slate-950/65 px-3 py-2">
                <span className="text-slate-400">Weekly Time</span>
                <span className="font-mono font-medium text-slate-200">
                  {profile.weeklyHours} hrs/week
                </span>
              </div>
              {topOpportunity && (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-sky-400/15 bg-slate-950/65 px-3 py-2">
                  <span className="shrink-0 text-slate-400">Top Match</span>
                  <span className="min-w-0 truncate text-right font-medium text-violet-300">
                    {topOpportunity.title} ({topOpportunity.matchScore}%)
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Proactive Next-Best-Move Alerts */}
          <section className="rounded-2xl border border-amber-400/25 bg-slate-900/75 p-5 shadow-[0_8px_32px_rgba(2,6,23,0.65)] backdrop-blur-xl">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <Zap className="h-4 w-4" />
              Next Best Moves
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Updates automatically when you change hours, pass tests, or finish tasks.
            </p>

            <div className="mt-3 space-y-3">
              {alerts.length > 0 ? (
                alerts.map((alert) => {
                  const isWarning = alert.severity === 'warning';
                  const isOpp = alert.severity === 'opportunity';
                  return (
                    <div
                      key={alert.id}
                      className={`rounded-xl border p-3.5 text-xs ${
                        isWarning
                          ? 'border-amber-400/30 bg-amber-500/10'
                          : isOpp
                            ? 'border-emerald-400/30 bg-emerald-500/10'
                            : 'border-cyan-400/30 bg-cyan-500/10'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {isWarning ? (
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                        ) : (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-slate-50">{alert.title}</div>
                          <p className="mt-1 leading-relaxed text-slate-300 break-words">
                            {alert.message}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              if (alert.targetView === 'agent' && alert.suggestedPrompt) {
                                onSendMessage(alert.suggestedPrompt);
                              } else {
                                onNavigate(alert.targetView);
                              }
                            }}
                            className="mt-2.5 inline-flex items-center gap-1 rounded-lg border border-sky-400/20 bg-slate-950/70 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 hover:border-cyan-400/40 cursor-pointer"
                          >
                            {alert.recommendedActionLabel}
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  Everything looks balanced—your weekly pace and project work are right on track.
                </div>
              )}
            </div>
          </section>
        </aside>

        {/* Right Main Panel: Co-Pilot Chat */}
        <section className="flex h-[560px] min-w-0 flex-col rounded-2xl border border-amber-400/30 border-t-2 border-t-amber-500 bg-slate-900/75 shadow-[0_8px_32px_rgba(2,6,23,0.65)] backdrop-blur-xl xl:h-[620px] lg:col-span-8">
          {/* Chat Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-400/15 px-5 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
                <Bot className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-slate-50">
                  CareerSort AI Career Agent
                </h2>
                <p className="truncate text-xs text-slate-400">
                  Synced with your profile, chosen path, tests & {readiness.total}% readiness
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClearChat}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-sky-400/20 bg-slate-950/70 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Reset Chat
            </button>
          </div>

          {/* Quick-Action Triggers */}
          <div className="flex flex-wrap items-center gap-2 border-b border-sky-400/15 bg-slate-950/40 px-5 py-3">
            <span className="mr-1 text-[11px] font-semibold text-slate-400">Quick Actions:</span>
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action.intentMode}
                type="button"
                disabled={isReplying}
                onClick={() => onSendMessage(action.prompt, action.intentMode)}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-slate-900/80 px-3 py-1 text-xs font-medium text-amber-200 transition hover:border-orange-400/60 hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="h-3 w-3 text-amber-400" />
                {action.label}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div
            ref={chatListRef}
            className="flex-1 space-y-4 overflow-y-auto p-5"
          >
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] min-w-0 break-words rounded-2xl px-4 py-3 ${
                      isUser
                        ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md shadow-amber-600/20'
                        : 'border border-amber-400/20 bg-slate-950/75 text-slate-200'
                    }`}
                  >
                    {!isUser && (
                      <div className="mb-1.5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        <Bot className="h-3.5 w-3.5 text-amber-400" />
                        <span>CareerSort Agent</span>
                        <span>•</span>
                        <span className={msg.mode === 'gemini' ? 'text-emerald-400' : 'text-cyan-300'}>
                          {msg.mode === 'gemini' ? 'Gemini 2.5 Flash' : 'Local Reasoning'}
                        </span>
                      </div>
                    )}

                    {isUser ? (
                      <p className="text-sm">{msg.content}</p>
                    ) : (
                      <>
                        <FormattedText content={msg.content} />
                        {msg.actions && msg.actions.length > 0 && (
                          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-sky-400/15 pt-2.5">
                            {msg.actions.map((action) => {
                              const isAlreadyLocked =
                                action.kind === 'lock-path' && lockedPath?.id === action.pathId;
                              return (
                                <button
                                  key={action.id}
                                  type="button"
                                  disabled={isReplying || isAlreadyLocked}
                                  onClick={() => onExecuteAction(action)}
                                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer disabled:cursor-default ${
                                    isAlreadyLocked
                                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                                      : action.kind === 'lock-path'
                                        ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400/60 hover:bg-emerald-500/20'
                                        : 'border-cyan-400/30 bg-slate-900/90 text-cyan-200 hover:border-cyan-400/60 hover:bg-slate-800'
                                  }`}
                                >
                                  {isAlreadyLocked ? (
                                    <>
                                      <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                                      Locked: {action.pathTitle}
                                    </>
                                  ) : (
                                    <>
                                      {action.label}
                                      <ArrowRight className="h-3 w-3" />
                                    </>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}

            {isReplying && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-sky-400/20 bg-slate-950/75 px-4 py-3 text-xs font-medium text-cyan-300">
                  Writing your personalized advice...
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 rounded-b-2xl border-t border-sky-400/15 bg-slate-950/50 p-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your path, weekly plan, project summary, or how to apply..."
              className="flex-1 rounded-xl border border-amber-400/25 bg-slate-900/90 px-4 py-2.5 text-sm text-slate-50 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isReplying}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-amber-600/25 transition hover:from-amber-500 hover:to-orange-500 disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              Send
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
