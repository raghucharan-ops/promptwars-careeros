import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, Plus, ShieldCheck, X } from 'lucide-react';
import {
  getBranchOptionsForStage,
  getInterestsForStageAndBranch,
  getSubjectsForStageAndBranch,
  STAGE_OPTIONS,
} from '../data/academicCatalog';
import {
  RISK_OPTIONS,
  SUGGESTED_STRENGTHS,
} from '../data/careerCatalog';
import { RiskPacePreference, StudentProfile, StudentStage } from '../types/careeros';

interface ProfileEditorModalProps {
  isOpen: boolean;
  profile: StudentProfile;
  onClose: () => void;
  onSave: (updated: StudentProfile) => void;
}

export const ProfileEditorModal: React.FC<ProfileEditorModalProps> = ({
  isOpen,
  profile,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<StudentProfile>(profile);
  const [customInterest, setCustomInterest] = useState('');
  const [customStrength, setCustomStrength] = useState('');
  const [customSkill, setCustomSkill] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const branchOptions = getBranchOptionsForStage(draft.stage);
  const dynamicInterests = getInterestsForStageAndBranch(draft.stage, draft.branch);
  const dynamicSubjects = getSubjectsForStageAndBranch(draft.stage, draft.branch);

  const handleStageChange = (nextStage: StudentStage) => {
    const allowedBranches = getBranchOptionsForStage(nextStage);
    const nextBranch = allowedBranches.includes(draft.branch)
      ? draft.branch
      : allowedBranches[0];
    setDraft({ ...draft, stage: nextStage, branch: nextBranch });
  };

  const toggleItem = (
    field: 'interests' | 'strengths' | 'currentSkills',
    value: string,
  ) => {
    setDraft((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists
          ? prev[field].filter((v) => v !== value)
          : [...prev[field], value],
      };
    });
  };

  const addCustom = (
    field: 'interests' | 'strengths' | 'currentSkills',
    raw: string,
    clearFn: (v: string) => void,
  ) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setDraft((prev) => ({
      ...prev,
      [field]: prev[field].includes(trimmed) ? prev[field] : [...prev[field], trimmed],
    }));
    clearFn('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...draft,
      name: draft.name.trim() || 'Student',
      branch: draft.branch.trim() || 'General Studies',
      weeklyHours: Math.min(35, Math.max(3, Number(draft.weeklyHours) || 10)),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-sky-400/25 bg-slate-900/95 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-sky-400/15 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-50">Edit Student Profile</h2>
            <p className="text-xs text-slate-400">
              Updates your career matches, skill gaps, study resources, and AI Agent advice right away.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Your Name
              </label>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-2 text-sm text-slate-50 focus:border-cyan-400 focus:outline-none"
                placeholder="e.g., Aarav Sharma"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Stage / Year
              </label>
              <select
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
                Branch / Stream
              </label>
              <select
                value={branchOptions.includes(draft.branch) ? draft.branch : branchOptions[0]}
                onChange={(e) => setDraft({ ...draft, branch: e.target.value })}
                className="w-full rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-2 text-sm text-slate-50 focus:border-cyan-400 focus:outline-none"
              >
                {branchOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Learning Pace
              </label>
              <select
                value={draft.riskPreference}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    riskPreference: e.target.value as RiskPacePreference,
                  })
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
          </div>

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
                setDraft({ ...draft, weeklyHours: Number(e.target.value) })
              }
              className="w-full accent-cyan-400"
            />
          </div>

          {/* Interests */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-300">
              Interests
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
                    addCustom('interests', customInterest, setCustomInterest);
                  }
                }}
                placeholder="Add another interest..."
                className="flex-1 rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-1.5 text-xs text-slate-50 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addCustom('interests', customInterest, setCustomInterest)}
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
                    addCustom('strengths', customStrength, setCustomStrength);
                  }
                }}
                placeholder="Add another strength..."
                className="flex-1 rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-1.5 text-xs text-slate-50 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addCustom('strengths', customStrength, setCustomStrength)}
                className="inline-flex items-center gap-1 rounded-lg border border-sky-400/20 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </div>

          {/* Current Skills & Core Subjects */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-300">
              Skills & Core Subjects You Already Know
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
                    addCustom('currentSkills', customSkill, setCustomSkill);
                  }
                }}
                placeholder="Add another skill (e.g., Rust, Flutter, Figma)..."
                className="flex-1 rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-1.5 text-xs text-slate-50 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addCustom('currentSkills', customSkill, setCustomSkill)}
                className="inline-flex items-center gap-1 rounded-lg border border-sky-400/20 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Your Main Goal or Schedule Note
            </label>
            <textarea
              rows={2}
              value={draft.goalNote}
              onChange={(e) => setDraft({ ...draft, goalNote: e.target.value })}
              className="w-full rounded-lg border border-sky-400/20 bg-slate-950/80 px-3 py-2 text-xs text-slate-50 focus:border-cyan-400 focus:outline-none"
              placeholder="What do you want to achieve in the next 12 months?"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-sky-400/15 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-sky-400/20 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white hover:from-blue-500 hover:to-cyan-400 cursor-pointer"
            >
              Save & Update CareerSort
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface GeminiKeyModalProps {
  isOpen: boolean;
  currentKey: string;
  onClose: () => void;
  onSaveKey: (key: string) => void;
}

export const GeminiKeyModal: React.FC<GeminiKeyModalProps> = ({
  isOpen,
  currentKey,
  onClose,
  onSaveKey,
}) => {
  const [keyInput, setKeyInput] = useState(currentKey);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-sky-400/25 bg-slate-900/95 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-sky-400/15 pb-3">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-cyan-400" />
            <h2 className="text-base font-bold text-slate-50">Optional Gemini API Key</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <p>
                <strong>Safe & Private:</strong> Your key is saved only in browser{' '}
                <code className="rounded bg-black/40 px-1 py-0.5">localStorage</code> and sent
                directly to <code className="rounded bg-black/40 px-1 py-0.5">gemini-2.5-flash</code>.
                Leave blank to use our built-in local engine.
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Google AI Studio Gemini API Key
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="AIzaSy... (optional)"
                className="w-full rounded-lg border border-sky-400/20 bg-slate-950/80 py-2 pr-10 pl-3 font-mono text-xs text-slate-50 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                className="absolute inset-y-0 right-2 flex items-center text-slate-400 hover:text-white cursor-pointer"
                title={showKey ? 'Hide key' : 'Show key'}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                setKeyInput('');
                onSaveKey('');
                onClose();
              }}
              className="rounded-lg border border-sky-400/20 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              Use Built-In Engine
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-3 py-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onSaveKey(keyInput.trim());
                  onClose();
                }}
                className="rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-1.5 text-xs font-semibold text-white hover:from-blue-500 hover:to-cyan-400 cursor-pointer"
              >
                Save & Enable
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
