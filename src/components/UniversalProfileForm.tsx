import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import {
  BUDGET_OPTIONS,
  getBranchOptionsForStage,
  getInterestsForStageAndBranch,
  getSubjectsForStageAndBranch,
  STAGE_OPTIONS,
  TARGET_MODE_OPTIONS,
  TIMELINE_OPTIONS,
  YEAR_SEMESTER_OPTIONS,
} from '../data/academicCatalog';
import {
  RISK_OPTIONS,
  SUGGESTED_STRENGTHS,
} from '../data/careerCatalog';
import { RiskPacePreference, StudentProfile, StudentStage } from '../types/careeros';

interface UniversalProfileFormProps {
  draft: StudentProfile;
  onChange: React.Dispatch<React.SetStateAction<StudentProfile>>;
}

export const UniversalProfileForm: React.FC<UniversalProfileFormProps> = ({
  draft,
  onChange,
}) => {
  const [customInterest, setCustomInterest] = useState('');
  const [customStrength, setCustomStrength] = useState('');
  const [customSkill, setCustomSkill] = useState('');
  const [customDetailInput, setCustomDetailInput] = useState('');

  const branchOptions = getBranchOptionsForStage(draft.stage);
  const isCustomBranch = !branchOptions.includes(draft.branch);
  const dynamicInterests = getInterestsForStageAndBranch(draft.stage, draft.branch);
  const dynamicSubjects = getSubjectsForStageAndBranch(draft.stage, draft.branch);

  const handleStageChange = (nextStage: StudentStage) => {
    const allowedBranches = getBranchOptionsForStage(nextStage);
    const nextBranch = allowedBranches.includes(draft.branch)
      ? draft.branch
      : allowedBranches[0];
    onChange((prev) => ({ ...prev, stage: nextStage, branch: nextBranch }));
  };

  const toggleItem = (
    field: 'interests' | 'strengths' | 'currentSkills',
    value: string,
  ) => {
    onChange((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists
          ? prev[field].filter((v) => v !== value)
          : [...prev[field], value],
      };
    });
  };

  const addCustomChip = (
    field: 'interests' | 'strengths' | 'currentSkills' | 'customDetails',
    raw: string,
    clearFn: (v: string) => void,
  ) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    onChange((prev) => {
      const existing = prev[field] ?? [];
      return {
        ...prev,
        [field]: existing.includes(trimmed) ? existing : [...existing, trimmed],
      };
    });
    clearFn('');
  };

  const removeCustomDetail = (detail: string) => {
    onChange((prev) => ({
      ...prev,
      customDetails: (prev.customDetails ?? []).filter((d) => d !== detail),
    }));
  };

  return (
    <div className="space-y-5">
      {/* Row 1: Identity & Academic Stage */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Your Name
          </label>
          <input
            type="text"
            aria-label="Student Name"
            value={draft.name}
            onChange={(e) => onChange((prev) => ({ ...prev, name: e.target.value }))}
            className="w-full rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-2 text-sm text-slate-50 focus:border-cyan-400 focus:outline-none"
            placeholder="e.g., Aarav Sharma"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Education Stage / Track
          </label>
          <select
            aria-label="Education Stage"
            value={draft.stage}
            onChange={(e) => handleStageChange(e.target.value as StudentStage)}
            className="w-full rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-2 text-sm text-slate-50 focus:border-cyan-400 focus:outline-none"
          >
            {STAGE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Stream / Branch / Degree Specialization
          </label>
          <select
            aria-label="Branch or Stream"
            value={isCustomBranch ? '__custom__' : draft.branch}
            onChange={(e) => {
              const val = e.target.value;
              if (val === '__custom__') {
                onChange((prev) => ({ ...prev, branch: 'Custom / Interdisciplinary Track' }));
              } else {
                onChange((prev) => ({ ...prev, branch: val }));
              }
            }}
            className="w-full rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-2 text-sm text-slate-50 focus:border-cyan-400 focus:outline-none"
          >
            {branchOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
            <option value="__custom__">Other / Custom Branch or Track...</option>
          </select>
          {isCustomBranch && (
            <input
              type="text"
              aria-label="Custom Branch Name"
              value={draft.branch}
              onChange={(e) => onChange((prev) => ({ ...prev, branch: e.target.value }))}
              placeholder="Enter custom degree, stream, or branch..."
              className="mt-2 w-full rounded-lg border border-cyan-400/35 bg-slate-950/90 px-3 py-1.5 text-xs text-slate-50 focus:border-cyan-400 focus:outline-none"
            />
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Year / Semester Detail
          </label>
          <select
            aria-label="Year or Semester"
            value={draft.yearOrSemester ?? YEAR_SEMESTER_OPTIONS[1]}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, yearOrSemester: e.target.value }))
            }
            className="w-full rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-2 text-sm text-slate-50 focus:border-cyan-400 focus:outline-none"
          >
            {YEAR_SEMESTER_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 2: Weekly Hours, Pace, Budget, Mode & Timeline */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-300">
              Weekly Free Hours (outside classes)
            </label>
            <span className="font-mono text-xs font-bold text-cyan-300">
              {draft.weeklyHours} hrs/week
            </span>
          </div>
          <input
            type="range"
            min={3}
            max={35}
            value={draft.weeklyHours}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, weeklyHours: Number(e.target.value) }))
            }
            className="mt-1.5 w-full accent-cyan-400"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Learning Pace
          </label>
          <select
            aria-label="Learning Pace"
            value={draft.riskPreference}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                riskPreference: e.target.value as RiskPacePreference,
              }))
            }
            className="w-full rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-2 text-sm text-slate-50 focus:border-cyan-400 focus:outline-none"
          >
            {RISK_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Budget / Resource Constraints
          </label>
          <select
            aria-label="Budget Constraints"
            value={draft.budgetConstraint ?? BUDGET_OPTIONS[0]}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, budgetConstraint: e.target.value }))
            }
            className="w-full rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-2 text-xs text-slate-50 focus:border-cyan-400 focus:outline-none"
          >
            {BUDGET_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Target Location / Mode &amp; Timeline
          </label>
          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="Target Mode"
              value={draft.targetMode ?? TARGET_MODE_OPTIONS[0]}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, targetMode: e.target.value }))
              }
              className="w-full rounded-lg border border-sky-400/20 bg-slate-950/80 px-2.5 py-2 text-xs text-slate-50 focus:border-cyan-400 focus:outline-none"
            >
              {TARGET_MODE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <select
              aria-label="Target Timeline"
              value={draft.targetTimeline ?? TIMELINE_OPTIONS[1]}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, targetTimeline: e.target.value }))
              }
              className="w-full rounded-lg border border-sky-400/20 bg-slate-950/80 px-2.5 py-2 text-xs text-slate-50 focus:border-cyan-400 focus:outline-none"
            >
              {TIMELINE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Interests */}
      <div>
        <label className="mb-2 block text-xs font-semibold text-slate-300">
          Core Interests &amp; Domains
        </label>
        <div className="flex flex-wrap gap-1.5">
          {Array.from(new Set([...dynamicInterests, ...draft.interests])).map((item) => {
            const active = draft.interests.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleItem('interests', item)}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'border-cyan-400 bg-gradient-to-r from-blue-600 to-cyan-500 text-white'
                    : 'border-sky-400/20 bg-slate-950/70 text-slate-300 hover:border-sky-400/40'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            value={customInterest}
            onChange={(e) => setCustomInterest(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomChip('interests', customInterest, setCustomInterest);
              }
            }}
            placeholder="Add another interest..."
            className="flex-1 rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-1.5 text-xs text-slate-50 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => addCustomChip('interests', customInterest, setCustomInterest)}
            className="inline-flex items-center gap-1 rounded-lg border border-sky-400/20 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      </div>

      {/* Strengths */}
      <div>
        <label className="mb-2 block text-xs font-semibold text-slate-300">
          Strengths
        </label>
        <div className="flex flex-wrap gap-1.5">
          {Array.from(new Set([...SUGGESTED_STRENGTHS, ...draft.strengths])).map((item) => {
            const active = draft.strengths.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleItem('strengths', item)}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                    : 'border-sky-400/20 bg-slate-950/70 text-slate-300 hover:border-sky-400/40'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            value={customStrength}
            onChange={(e) => setCustomStrength(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomChip('strengths', customStrength, setCustomStrength);
              }
            }}
            placeholder="Add another strength..."
            className="flex-1 rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-1.5 text-xs text-slate-50 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => addCustomChip('strengths', customStrength, setCustomStrength)}
            className="inline-flex items-center gap-1 rounded-lg border border-sky-400/20 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      </div>

      {/* Current Skills & Subjects */}
      <div>
        <label className="mb-2 block text-xs font-semibold text-slate-300">
          Skills &amp; Core Subjects You Already Know
        </label>
        <div className="flex flex-wrap gap-1.5">
          {Array.from(new Set([...dynamicSubjects, ...draft.currentSkills])).map((item) => {
            const active = draft.currentSkills.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleItem('currentSkills', item)}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                    : 'border-sky-400/20 bg-slate-950/70 text-slate-300 hover:border-sky-400/40'
                }`}
              >
                {active ? '✓ ' : ''}
                {item}
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            value={customSkill}
            onChange={(e) => setCustomSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomChip('currentSkills', customSkill, setCustomSkill);
              }
            }}
            placeholder="Add another skill or subject (e.g., Rust, Flutter, AutoCAD)..."
            className="flex-1 rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-1.5 text-xs text-slate-50 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => addCustomChip('currentSkills', customSkill, setCustomSkill)}
            className="inline-flex items-center gap-1 rounded-lg border border-sky-400/20 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      </div>

      {/* Add Your Own Details / Skill / Goal */}
      <div className="rounded-xl border border-sky-400/20 bg-slate-950/60 p-4">
        <label className="mb-1.5 block text-xs font-semibold text-cyan-300">
          Add Custom Detail / Skill / Goal
        </label>
        <p className="mb-2.5 text-[11px] text-slate-400">
          Add custom tags such as target exams (&ldquo;GATE 2027&rdquo;, &ldquo;NEET&rdquo;), existing projects, or personal constraints.
        </p>

        {(draft.customDetails ?? []).length > 0 && (
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {(draft.customDetails ?? []).map((detail) => (
              <span
                key={detail}
                className="inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-1 text-xs font-medium text-cyan-200"
              >
                {detail}
                <button
                  type="button"
                  onClick={() => removeCustomDetail(detail)}
                  aria-label={`Remove ${detail}`}
                  className="rounded-full p-0.5 text-cyan-300 hover:bg-cyan-500/25 hover:text-white cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            aria-label="Add Custom Detail / Skill / Goal"
            value={customDetailInput}
            onChange={(e) => setCustomDetailInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomChip('customDetails', customDetailInput, setCustomDetailInput);
              }
            }}
            placeholder="e.g., Targeting GSoC 2027, Need free resources only, Built CLI todo app..."
            className="flex-1 rounded-lg border border-sky-400/20 bg-slate-900/90 px-3 py-1.5 text-xs text-slate-50 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() =>
              addCustomChip('customDetails', customDetailInput, setCustomDetailInput)
            }
            className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/35 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Detail
          </button>
        </div>
      </div>

      {/* Main Goal Note */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-300">
          Your Main Goal or Schedule Note
        </label>
        <textarea
          rows={2}
          aria-label="Main Goal Note"
          value={draft.goalNote}
          onChange={(e) => onChange((prev) => ({ ...prev, goalNote: e.target.value }))}
          className="w-full rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-2 text-xs text-slate-50 focus:border-cyan-400 focus:outline-none"
          placeholder="What do you want to achieve in your target timeline?"
        />
      </div>
    </div>
  );
};
