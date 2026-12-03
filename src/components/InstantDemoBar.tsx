import React from 'react';
import { Sparkles, UserCheck } from 'lucide-react';
import {
  INSTANT_DEMO_PRESETS,
  InstantDemoPresetId,
} from '../data/careerCatalog';
import { StudentProfile } from '../types/careeros';

interface InstantDemoBarProps {
  currentProfile: StudentProfile;
  onSelectPreset: (presetId: InstantDemoPresetId) => void;
}

export const InstantDemoBar: React.FC<InstantDemoBarProps> = ({
  currentProfile,
  onSelectPreset,
}) => {
  return (
    <section
      aria-label="Try Instant Demo Profile"
      className="no-print print:hidden rounded-2xl border border-cyan-400/25 bg-[#070c18]/70 px-5 py-3.5 shadow-[0_8px_32px_rgba(2,6,23,0.55)] backdrop-blur-[10px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-400/35 bg-cyan-500/15 text-cyan-300">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-100">
              Try Instant Demo Profile
            </div>
            <div className="text-[11px] text-slate-400">
              Load realistic student answers &amp; view live matches, readiness, and sprint in 1 click
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {INSTANT_DEMO_PRESETS.map((preset) => {
            const isActive =
              currentProfile.name === preset.profile.name &&
              currentProfile.stage === preset.profile.stage &&
              currentProfile.branch === preset.profile.branch;

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                    : 'border-sky-400/25 bg-slate-950/75 text-sky-200 hover:border-cyan-400/55 hover:bg-slate-900'
                }`}
              >
                <UserCheck className="h-3.5 w-3.5 shrink-0" />
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
