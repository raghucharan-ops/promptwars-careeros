import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, ShieldCheck, X } from 'lucide-react';
import { StudentProfile } from '../types/careeros';
import { UniversalProfileForm } from './UniversalProfileForm';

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

  useEffect(() => {
    if (isOpen) {
      setDraft(profile);
    }
  }, [isOpen, profile]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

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
              Updates your career matches, 8 ecosystem blocks, skill gaps, and AI Agent advice right away.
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
          <UniversalProfileForm draft={draft} onChange={setDraft} />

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
              Save &amp; Update CareerSort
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
                <strong>Safe &amp; Private:</strong> Your optional{' '}
                <code className="rounded bg-black/40 px-1 py-0.5">AQ.</code> or{' '}
                <code className="rounded bg-black/40 px-1 py-0.5">AIza</code> key is saved only in browser{' '}
                <code className="rounded bg-black/40 px-1 py-0.5">localStorage</code> and sent via{' '}
                <code className="rounded bg-black/40 px-1 py-0.5">x-gemini-api-key</code> /{' '}
                <code className="rounded bg-black/40 px-1 py-0.5">x-goog-api-key</code> to{' '}
                <code className="rounded bg-black/40 px-1 py-0.5">gemini-3.5-flash-lite</code>. Leave blank to use server env{' '}
                <code className="rounded bg-black/40 px-1 py-0.5">GEMINI_API_KEY</code>, local{' '}
                <code className="rounded bg-black/40 px-1 py-0.5">VITE_GEMINI_API_KEY</code>, or our built-in streaming mentor.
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
                placeholder="AQ.... or AIza... (optional)"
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
