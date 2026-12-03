import React, { useState } from 'react';
import { AlertTriangle, Bot, ChevronUp, Sparkles, X } from 'lucide-react';
import { ActiveView, ProactiveAlert } from '../types/careeros';

interface PersistentCoPilotBarProps {
  activeView: ActiveView;
  topAlert: ProactiveAlert | null;
  readinessTotal: number;
  onOpenAgentWithPrompt: (prompt?: string) => void;
}

export const PersistentCoPilotBar: React.FC<PersistentCoPilotBarProps> = ({
  activeView,
  topAlert,
  readinessTotal,
  onOpenAgentWithPrompt,
}) => {
  const [expanded, setExpanded] = useState(false);

  if (activeView === 'agent' || activeView === 'dashboard' || !topAlert) return null;

  const isWarning = topAlert.severity === 'warning';

  return (
    <div className="no-print print:hidden fixed right-5 bottom-5 z-40 max-w-sm">
      {expanded ? (
        <div className="rounded-2xl border border-sky-400/25 border-t-4 border-t-amber-500 bg-slate-900/90 p-4 shadow-[0_8px_32px_rgba(2,6,23,0.75)] backdrop-blur-xl">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                  isWarning
                    ? 'bg-amber-500/15 text-amber-400'
                    : 'bg-cyan-500/15 text-cyan-300'
                }`}
              >
                {isWarning ? (
                  <AlertTriangle className="h-4 w-4" />
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  AI Career Agent • Next Move
                </div>
                <div className="text-xs font-bold text-slate-50 break-words">
                  {topAlert.title}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              aria-label="Minimize Co-Pilot"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-slate-300 break-words">
            {topAlert.message}
          </p>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenAgentWithPrompt('Audit my current readiness')}
              className="inline-flex items-center gap-1 rounded-lg border border-sky-400/20 bg-slate-950/70 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-sky-400/40 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              Check Readiness
            </button>
            <button
              type="button"
              onClick={() => onOpenAgentWithPrompt('Give me a 7-day focus plan')}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:from-blue-500 hover:to-cyan-400 cursor-pointer"
            >
              <Bot className="h-3.5 w-3.5" />
              Ask AI Agent
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="inline-flex items-center gap-2.5 rounded-full border border-sky-400/25 bg-slate-900/85 px-4 py-2.5 text-xs font-semibold text-slate-100 shadow-[0_8px_32px_rgba(2,6,23,0.65)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/50 cursor-pointer"
        >
          <span
            className={`flex h-2.5 w-2.5 rounded-full ${
              isWarning ? 'bg-amber-400' : 'bg-emerald-400'
            }`}
          />
          <Bot className="h-4 w-4 text-cyan-400" />
          <span className="max-w-[190px] truncate">{topAlert.title}</span>
          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
            {readinessTotal}%
          </span>
          <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
        </button>
      )}
    </div>
  );
};
