import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  KeyRound,
  MessageSquarePlus,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Zap,
} from 'lucide-react';
import { buildMentorQuickStarters } from '../engine/localReasoning';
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
  isGeminiLive?: boolean;
  geminiError?: string | null;
  isReplying: boolean;
  onSendMessage: (prompt: string, intentMode?: AgentIntentMode) => void;
  onStopGenerating: () => void;
  onExecuteAction: (action: AgentActionButton) => void;
  onClearChat: () => void;
  onSaveGeminiKey?: (key: string) => void;
  onNavigate: (view: ActiveView) => void;
  previousView: ActiveView;
  onGoBack: () => void;
  onBackToDashboard: () => void;
  onEditProfile?: () => void;
  onOpenGeminiModal?: () => void;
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
  isGeminiLive = false,
  geminiError = null,
  isReplying,
  onSendMessage,
  onStopGenerating,
  onExecuteAction,
  onClearChat,
  onSaveGeminiKey,
  onNavigate,
  previousView,
  onGoBack,
  onBackToDashboard,
  onEditProfile,
  onOpenGeminiModal,
}) => {
  const [input, setInput] = useState('');
  const [inlineKeyInput, setInlineKeyInput] = useState('');
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const chatListRef = useRef<HTMLDivElement | null>(null);

  const quickStarters = buildMentorQuickStarters(profile, lockedPath, readiness);
  const isNewChat = !messages.some((m) => m.role === 'user');
  const liveGeminiConnected =
    isGeminiLive || hasGeminiKey || messages.some((m) => m.mode === 'gemini');
  const latestMessageContent = messages[messages.length - 1]?.content ?? '';

  useEffect(() => {
    const el = chatListRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length, latestMessageContent, isReplying]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isReplying) return;
    setInput('');
    onSendMessage(trimmed);
  };

  const handleCopyMessage = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // ignore clipboard restriction in headless/test environments
    }
    setCopiedMsgId(id);
    window.setTimeout(() => {
      setCopiedMsgId((prev) => (prev === id ? null : prev));
    }, 1800);
  };

  return (
    <div className="space-y-6">
      <SubViewNavBar
        previousView={previousView}
        badgeLabel="Block 8 • AI Career Agent"
        badgeClassName="border-amber-400/35 bg-amber-500/15 text-amber-200"
        onGoBack={onGoBack}
        onGoDashboard={onBackToDashboard}
        onEditProfile={onEditProfile}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Rail: Live Agent Memory & Proactive Alerts */}
        <aside className="min-w-0 space-y-5 lg:col-span-4">
          {/* Live State Memory Card */}
          <section className="rounded-2xl border border-amber-400/30 border-t-2 border-t-amber-500 bg-[#070c18]/70 p-5 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
                <Cpu className="h-4 w-4" />
                What the Agent Knows
              </div>
              <button
                type="button"
                onClick={onOpenGeminiModal}
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                  liveGeminiConnected
                    ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                    : 'border-cyan-400/30 bg-cyan-500/15 text-cyan-200 hover:border-cyan-400/60'
                }`}
                title="Configure optional Gemini API Key (AQ. or AIza)"
              >
                {liveGeminiConnected ? 'GEMINI 3.5 FLASH-LITE • LIVE' : 'BUILT-IN MENTOR'}
              </button>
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
              {profile.customDetails && profile.customDetails.length > 0 && (
                <div className="rounded-lg border border-cyan-400/20 bg-slate-950/65 px-3 py-2">
                  <div className="text-[11px] text-slate-400">Your Added Details</div>
                  <div className="mt-1 text-[11px] font-medium text-cyan-200 break-words">
                    {profile.customDetails.join(' • ')}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Proactive Next-Best-Move Alerts */}
          <section className="rounded-2xl border border-amber-400/25 bg-[#070c18]/70 p-5 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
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
        <section className="flex h-[560px] min-w-0 flex-col rounded-2xl border border-amber-400/30 border-t-2 border-t-amber-500 bg-[#070c18]/68 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px] xl:h-[620px] lg:col-span-8">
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

            <div className="flex items-center gap-2">
              {isReplying && (
                <button
                  type="button"
                  onClick={onStopGenerating}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 cursor-pointer"
                >
                  <Square className="h-3 w-3 fill-current" /> Stop generating
                </button>
              )}
              <button
                type="button"
                onClick={onClearChat}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-sky-400/20 bg-slate-950/70 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> New Chat
              </button>
            </div>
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

          {/* Always-visible Compact Gemini Key Bar */}
          {onSaveGeminiKey && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const clean = inlineKeyInput.trim();
                if (!clean) return;
                onSaveGeminiKey(clean);
                setInlineKeyInput('');
              }}
              className="flex flex-wrap items-center gap-2 border-b border-sky-400/15 bg-slate-950/60 px-5 py-2.5"
            >
              <label
                htmlFor="agent-inline-gemini-key"
                className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-cyan-200"
              >
                <KeyRound className="h-3.5 w-3.5 text-cyan-400" />
                Gemini Key
              </label>
              <input
                id="agent-inline-gemini-key"
                type="password"
                value={inlineKeyInput}
                onChange={(e) => setInlineKeyInput(e.target.value)}
                placeholder={
                  hasGeminiKey
                    ? 'Key saved in localStorage — paste new AQ. or AIza key to update'
                    : 'Paste Gemini API Key (AQ... or AIza...)'
                }
                aria-label="Gemini Key"
                className="min-w-[190px] flex-1 rounded-lg border border-sky-400/25 bg-slate-900/80 px-2.5 py-1 font-mono text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-[11px] font-semibold text-cyan-200 transition hover:bg-cyan-500/25 cursor-pointer"
              >
                Save
              </button>
              {hasGeminiKey && (
                <button
                  type="button"
                  onClick={() => onSaveGeminiKey('')}
                  className="rounded-lg border border-slate-600/40 bg-slate-900/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-rose-400/40 hover:text-rose-200 cursor-pointer"
                >
                  Clear
                </button>
              )}
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                  liveGeminiConnected
                    ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-600/40 bg-slate-900/70 text-slate-400'
                }`}
              >
                {hasGeminiKey
                  ? 'Saved & Active'
                  : isGeminiLive
                    ? 'Server Env Active'
                    : 'Not Set'}
              </span>
            </form>
          )}

          {geminiError && (
            <div className="border-b border-amber-400/30 bg-amber-500/10 px-5 py-2 text-[11px] text-amber-200">
              Live Gemini error: {geminiError}
            </div>
          )}

          {/* Messages */}
          <div
            ref={chatListRef}
            className="flex-1 space-y-4 overflow-y-auto p-5"
          >
            {isNewChat && (
              <div className="rounded-xl border border-amber-400/25 bg-slate-950/60 p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  Mentor Quick-Start ({profile.stage})
                </div>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {quickStarters.map((starter) => (
                    <button
                      key={starter.label}
                      type="button"
                      disabled={isReplying}
                      onClick={() => onSendMessage(starter.prompt, starter.intentMode)}
                      className="rounded-xl border border-sky-400/20 bg-slate-900/75 px-3 py-2 text-left text-xs font-medium text-slate-200 transition hover:border-amber-400/50 hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                    >
                      {starter.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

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
                      <div className="mb-1.5 flex items-center justify-between gap-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        <div className="flex items-center gap-2">
                          <Bot className="h-3.5 w-3.5 text-amber-400" />
                          <span>CareerSort AI Mentor</span>
                          <span>•</span>
                          <span className={msg.mode === 'gemini' ? 'text-emerald-400' : 'text-cyan-300'}>
                            {msg.mode === 'gemini' ? 'GEMINI 3.5 FLASH-LITE • LIVE' : 'BUILT-IN MENTOR'}
                          </span>
                          {msg.isStreaming && (
                            <span className="inline-flex items-center gap-1 text-amber-300">
                              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
                              Streaming
                            </span>
                          )}
                        </div>
                        {!msg.isStreaming && msg.content.trim().length > 0 && (
                          <button
                            type="button"
                            onClick={() => void handleCopyMessage(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 rounded border border-sky-400/20 bg-slate-900/80 px-2 py-0.5 text-[10px] font-medium normal-case text-slate-300 hover:border-cyan-400/50 hover:text-white cursor-pointer"
                          >
                            {copiedMsgId === msg.id ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-400" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                Copy response
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    )}

                    {isUser ? (
                      <p className="text-sm">{msg.content}</p>
                    ) : (
                      <>
                        {msg.content ? (
                          <FormattedText content={msg.content} />
                        ) : (
                          <p className="text-xs text-cyan-300">Thinking through your profile...</p>
                        )}
                        {msg.isStreaming && msg.content && (
                          <span
                            aria-hidden="true"
                            className="mt-1 inline-block h-3.5 w-1.5 animate-pulse rounded-sm bg-cyan-400"
                          />
                        )}
                        {!msg.isStreaming && msg.actions && msg.actions.length > 0 && (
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
                        {!msg.isStreaming && msg.followUps && msg.followUps.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              Follow-ups:
                            </span>
                            {msg.followUps.map((followUpPrompt) => (
                              <button
                                key={followUpPrompt}
                                type="button"
                                disabled={isReplying}
                                onClick={() => onSendMessage(followUpPrompt)}
                                className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-200 transition hover:border-amber-400/60 hover:bg-amber-500/20 disabled:opacity-50 cursor-pointer"
                              >
                                {followUpPrompt}
                              </button>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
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
              placeholder="Ask your mentor about roadmaps, trade-offs, weak spots, or interview prep..."
              className="flex-1 rounded-xl border border-amber-400/25 bg-slate-900/90 px-4 py-2.5 text-sm text-slate-50 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
            />
            {isReplying ? (
              <button
                type="button"
                onClick={onStopGenerating}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/20 px-4 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/30 cursor-pointer"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                Stop generating
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-amber-600/25 transition hover:from-amber-500 hover:to-orange-500 disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                Send
              </button>
            )}
          </form>
        </section>
      </div>
    </div>
  );
};
