import React, { useState } from 'react';
import { Activity, ArrowLeft, ArrowRight, Compass, Moon, Sun, Target } from 'lucide-react';
import { InstantDemoPresetId } from '../data/careerCatalog';
import { StudentProfile } from '../types/careeros';
import { CosmicMotionLevel, MOTION_LEVEL_LABELS } from './CosmicBackdrop';
import { InstantDemoBar } from './InstantDemoBar';
import { UniversalProfileForm } from './UniversalProfileForm';

interface ProfileIntakeViewProps {
  initialProfile: StudentProfile;
  onCompleteIntake: (profile: StudentProfile) => void;
  onApplyInstantPreset: (presetId: InstantDemoPresetId) => void;
  onBackToLanding: () => void;
  motionLevel?: CosmicMotionLevel;
  onCycleMotionLevel?: () => void;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
}

export const ProfileIntakeView: React.FC<ProfileIntakeViewProps> = ({
  initialProfile,
  onCompleteIntake,
  onApplyInstantPreset,
  onBackToLanding,
  motionLevel = 'full',
  onCycleMotionLevel,
  theme = 'dark',
  onToggleTheme,
}) => {
  const [draft, setDraft] = useState<StudentProfile>(initialProfile);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCompleteIntake({
      ...draft,
      name: draft.name.trim() || 'Student',
      branch: draft.branch.trim() || 'General Studies',
      weeklyHours: Math.min(35, Math.max(3, Number(draft.weeklyHours) || 10)),
    });
  };

  return (
    <div className="relative z-10 mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-cyan-500 to-emerald-400 text-white shadow-lg shadow-blue-600/30">
            <Target className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-50">CareerSort Setup</div>
            <div className="text-[11px] text-slate-400">
              Step 1 of 1 • Personalize Your 8-Block Career Ecosystem
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onCycleMotionLevel && (
            <button
              type="button"
              onClick={onCycleMotionLevel}
              title="Cycle background motion (Full / Subtle / Off)"
              aria-label={`Motion: ${MOTION_LEVEL_LABELS[motionLevel]}. Click to change background motion level.`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/20 bg-slate-900/75 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-sky-400/45 hover:text-white cursor-pointer"
            >
              <Activity className="h-3.5 w-3.5 text-sky-400" />
              <span>Motion: {MOTION_LEVEL_LABELS[motionLevel]}</span>
            </button>
          )}

          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
              aria-label={`Theme: ${theme === 'dark' ? 'Dark' : 'Light'}. Click to switch theme.`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/20 bg-slate-900/75 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-sky-400/45 hover:text-white cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Moon className="h-3.5 w-3.5 text-sky-400" />
                  <span>Dark</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span>Light</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/20 bg-slate-900/75 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-sky-400/45 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
        </div>
      </div>

      <InstantDemoBar
        currentProfile={draft}
        onSelectPreset={onApplyInstantPreset}
      />

      <section className="rounded-2xl border border-sky-400/30 border-t-2 border-t-blue-500 bg-[#070c18]/72 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.65)] backdrop-blur-[10px] sm:p-8">
        <div className="border-b border-sky-400/15 pb-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-300">
            <Compass className="h-4 w-4" />
            Student Profile Intake
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-50 sm:text-2xl">
            Tell CareerSort Where You Are Right Now
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Works for Class 10, Inter/11–12, Diploma, B.Tech/B.E. (all branches), UG, PG, and skill switchers. You can edit any field anytime.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <UniversalProfileForm draft={draft} onChange={setDraft} />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sky-400/15 pt-5">
            <span className="text-xs text-slate-400">
              Saved locally in your browser. Zero account required.
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-blue-600/25 transition hover:from-blue-500 hover:to-cyan-400 cursor-pointer"
            >
              Save &amp; Enter CareerSort Hub
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
