import React from 'react';
import { ArrowRight, Target } from 'lucide-react';

interface LandingViewProps {
  hasSavedProfile?: boolean;
  onGetStarted: () => void;
  onResumeHub?: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  hasSavedProfile = false,
  onGetStarted,
  onResumeHub,
}) => {
  return (
    <main className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="max-w-2xl space-y-6 rounded-3xl border border-sky-400/25 bg-[#070c18]/55 px-8 py-12 shadow-[0_8px_40px_rgba(2,6,23,0.65)] backdrop-blur-[10px] sm:px-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-cyan-500 to-emerald-400 text-white shadow-lg shadow-blue-600/35">
          <Target className="h-7 w-7" />
        </div>

        <h1 className="text-4xl font-extrabold tracking-tight text-slate-50 sm:text-5xl">
          CareerSort
        </h1>

        <p className="mx-auto max-w-lg text-base font-medium leading-relaxed text-sky-200 sm:text-lg">
          Clarity before you commit—turn every stage, skill, and opportunity into proof.
        </p>

        <div className="flex flex-col items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onGetStarted}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/35 transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-500 hover:to-cyan-400 cursor-pointer"
          >
            Get Started
            <ArrowRight className="h-4 w-4" />
          </button>

          {hasSavedProfile && onResumeHub && (
            <button
              type="button"
              onClick={onResumeHub}
              className="text-xs font-medium text-sky-300/90 underline-offset-4 transition hover:text-cyan-200 hover:underline cursor-pointer"
            >
              Resume Hub
            </button>
          )}
        </div>
      </div>
    </main>
  );
};
