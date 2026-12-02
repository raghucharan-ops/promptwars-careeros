import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, Sparkles, X } from 'lucide-react';
import {
  INTEREST_QUIZ_QUESTIONS,
  InterestQuizResult,
  scoreInterestQuiz,
} from '../engine/interestQuizEngine';
import { CareerPathOption, StudentProfile } from '../types/careeros';

interface CareerInterestQuizModalProps {
  isOpen: boolean;
  profile: StudentProfile;
  candidatePaths: CareerPathOption[];
  onClose: () => void;
  onApplyAndLock: (result: InterestQuizResult) => void;
}

export const CareerInterestQuizModal: React.FC<CareerInterestQuizModalProps> = ({
  isOpen,
  profile,
  candidatePaths,
  onClose,
  onApplyAndLock,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalQuestions = INTEREST_QUIZ_QUESTIONS.length;
  const currentQuestion = INTEREST_QUIZ_QUESTIONS[stepIndex];
  const selectedOptionId = answers[currentQuestion.id];
  const allAnswered = INTEREST_QUIZ_QUESTIONS.every((q) => Boolean(answers[q.id]));

  const result = showResult
    ? scoreInterestQuiz(answers, profile, candidatePaths)
    : null;

  const handleSelect = (optionId: string) => {
    const nextAnswers = { ...answers, [currentQuestion.id]: optionId };
    setAnswers(nextAnswers);
    if (stepIndex < totalQuestions - 1) {
      setStepIndex(stepIndex + 1);
    } else {
      setShowResult(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-sky-400/30 bg-slate-900/95 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-sky-400/15 pb-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-300">
              <Sparkles className="h-4 w-4" />
              Career Interest & Aptitude Quiz
            </div>
            <h2 className="mt-0.5 text-lg font-bold text-slate-50">
              {showResult
                ? 'Your Quiz Match Breakdown'
                : `Question ${stepIndex + 1} of ${totalQuestions}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!showResult ? (
          <div className="mt-5 space-y-5">
            {/* Progress bar */}
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all duration-200"
                style={{
                  width: `${Math.round(((stepIndex + 1) / totalQuestions) * 100)}%`,
                }}
              />
            </div>

            <p className="text-sm font-semibold text-slate-100">{currentQuestion.prompt}</p>

            <div className="space-y-2.5">
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelect(opt.id)}
                    className={`w-full rounded-xl border p-3.5 text-left transition cursor-pointer ${
                      isSelected
                        ? 'border-sky-400 bg-sky-500/15 text-slate-50'
                        : 'border-sky-400/20 bg-slate-950/70 text-slate-200 hover:border-sky-400/45 hover:bg-slate-900'
                    }`}
                  >
                    <div className="text-xs font-semibold sm:text-sm">{opt.label}</div>
                    <div className="mt-0.5 text-[11px] text-slate-400">{opt.hint}</div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t border-sky-400/15 pt-4">
              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-sky-400/20 bg-slate-950/70 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous
              </button>

              {allAnswered && (
                <button
                  type="button"
                  onClick={() => setShowResult(true)}
                  className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  See Quiz Result <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          result && (
            <div className="mt-5 space-y-5">
              <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Top Matched Career Path
                </div>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-50">
                    {result.topPath.title}
                  </h3>
                  <span className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-0.5 font-mono text-xs font-bold text-emerald-200">
                    {result.topPath.quizScorePercent}% Match
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {result.summary}
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Score Across Your {profile.branch} Paths
                </div>
                {result.rankedPaths.map((rp) => (
                  <div
                    key={rp.pathId}
                    className="flex items-center justify-between gap-3 rounded-xl border border-sky-400/20 bg-slate-950/65 px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-semibold text-slate-100">{rp.title}</span>
                    <span className="font-mono font-bold text-sky-300">
                      {rp.quizScorePercent}%
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-sky-400/20 bg-slate-950/65 p-3.5 text-xs text-slate-300">
                <div>
                  <strong className="text-slate-100">Detected Interests:</strong>{' '}
                  {result.recommendedInterests.join(', ')}
                </div>
                <div className="mt-1">
                  <strong className="text-slate-100">Detected Strengths:</strong>{' '}
                  {result.recommendedStrengths.join(', ')}
                </div>
                <div className="mt-1">
                  <strong className="text-slate-100">Recommended Pace:</strong>{' '}
                  {result.recommendedPace}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sky-400/15 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowResult(false);
                    setStepIndex(0);
                  }}
                  className="rounded-lg border border-sky-400/20 bg-slate-950/70 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                >
                  Retake Quiz
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onApplyAndLock(result);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-600/25 hover:from-blue-500 hover:to-sky-400 cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Apply Quiz & Lock Top Path
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

