import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  HelpCircle,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { getSkillTestsForPath } from '../data/skillTestsCatalog';
import { CareerPathOption, VerifiedTestRecord } from '../types/careeros';

interface SkillTestsPanelProps {
  lockedPath: CareerPathOption;
  verifiedSkillTests: Record<string, VerifiedTestRecord>;
  onVerifySkillTest: (record: VerifiedTestRecord) => void;
}

export const SkillTestsPanel: React.FC<SkillTestsPanelProps> = ({
  lockedPath,
  verifiedSkillTests,
  onVerifySkillTest,
}) => {
  const tests = useMemo(
    () => getSkillTestsForPath(lockedPath.requiredSkills),
    [lockedPath.requiredSkills],
  );

  // Selected answers per questionId
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIdx,
    }));
  };

  const handleResetTest = (questionIds: string[]) => {
    setAnswers((prev) => {
      const next = { ...prev };
      for (const qId of questionIds) {
        delete next[qId];
      }
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-emerald-400/25 bg-[#070c18]/72 p-5 sm:p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Award className="h-4 w-4" />
              Interactive Skill Readiness Tests
            </div>
            <h2 className="mt-1 text-lg font-bold text-slate-50">
              Test Your Understanding in 3 Minutes
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Pick an answer for each question to see instant explanations. Score 2/3 or higher and click{' '}
              <strong className="text-slate-200">Verify Skill & Boost Readiness</strong> to update your Readiness %.
            </p>
          </div>
          <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300">
            {Object.keys(verifiedSkillTests).length} / {tests.length} Tests Verified
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {tests.map((test) => {
          const verified = verifiedSkillTests[test.id];
          const answeredCount = test.questions.filter(
            (q) => answers[q.id] !== undefined,
          ).length;
          const allAnswered = answeredCount === test.questions.length;
          const liveScore = test.questions.reduce(
            (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
            0,
          );
          const passedLive = allAnswered && liveScore >= 2;

          return (
            <article
              key={test.id}
              className={`flex min-w-0 flex-col justify-between rounded-2xl border bg-[#070c18]/70 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px] transition-all duration-200 ${
                verified
                  ? 'border-emerald-400/60 border-t-2 border-t-emerald-400'
                  : 'border-emerald-400/25 border-t-2 border-t-teal-400'
              }`}
            >
              <div className="space-y-4">
                {/* Test Header */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-teal-400/35 bg-teal-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-teal-200">
                        {test.skillTag}
                      </span>
                      <span className="rounded-md border border-sky-400/20 bg-slate-950/70 px-2 py-0.5 text-[11px] text-slate-300">
                        {test.difficulty}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                        <Clock className="h-3 w-3" /> ~{test.estimatedMinutes} min
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-slate-50">{test.title}</h3>
                  </div>

                  {verified ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verified ({verified.score}/{verified.total})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/20 bg-slate-950/70 px-3 py-1 font-mono text-xs text-slate-300">
                      {answeredCount}/{test.questions.length} answered
                    </span>
                  )}
                </div>

                {/* Questions */}
                <div className="space-y-4">
                  {test.questions.map((q, qIdx) => {
                    const selected = answers[q.id];
                    const hasPicked = selected !== undefined;
                    const isCorrect = selected === q.correctIndex;

                    return (
                      <div
                        key={q.id}
                        className="rounded-xl border border-sky-400/15 bg-slate-950/65 p-4"
                      >
                        <div className="flex items-start gap-2 text-xs font-semibold text-slate-100">
                          <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                          <span className="break-words">
                            Q{qIdx + 1}. {q.question}
                          </span>
                        </div>

                        <div className="mt-3 space-y-2">
                          {q.options.map((opt, oIdx) => {
                            const isChosen = selected === oIdx;
                            const showCorrect = hasPicked && oIdx === q.correctIndex;
                            const showWrong = isChosen && oIdx !== q.correctIndex;

                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() => handleSelectOption(q.id, oIdx)}
                                className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition cursor-pointer ${
                                  showCorrect
                                    ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
                                    : showWrong
                                      ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
                                      : 'border-sky-400/15 bg-slate-900/70 text-slate-300 hover:border-cyan-400/40 hover:text-white'
                                }`}
                              >
                                <span className="break-words">{opt}</span>
                                {showCorrect && (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                                )}
                                {showWrong && (
                                  <XCircle className="h-4 w-4 shrink-0 text-amber-400" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {hasPicked && (
                          <div
                            className={`mt-3 rounded-lg border px-3 py-2 text-[11px] leading-relaxed ${
                              isCorrect
                                ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                                : 'border-amber-400/30 bg-amber-500/10 text-amber-200'
                            }`}
                          >
                            <strong>{isCorrect ? 'Correct: ' : 'Why: '}</strong>
                            {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Footer Action */}
              <div className="mt-5 space-y-3 border-t border-sky-400/15 pt-4">
                {verified && (
                  <div className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200">
                    Verified! Real progress comes from building, not just browsing.
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  {allAnswered ? (
                    <span
                      className={`font-mono font-bold ${
                        passedLive ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      Score: {liveScore}/{test.questions.length}{' '}
                      {passedLive ? '• Ready to Verify!' : '• Need 2/3 to pass'}
                    </span>
                  ) : (
                    <span className="text-slate-400">
                      Answer all {test.questions.length} questions to verify
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {answeredCount > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        handleResetTest(test.questions.map((q) => q.id))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-sky-400/20 bg-slate-950/70 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Retry
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={!passedLive}
                    onClick={() =>
                      onVerifySkillTest({
                        testId: test.id,
                        skillTag: test.skillTag,
                        score: liveScore,
                        total: test.questions.length,
                        verifiedAt: new Date().toISOString(),
                      })
                    }
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                      passedLive
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold shadow-md shadow-emerald-500/25 hover:from-emerald-400 hover:to-teal-300'
                        : 'border border-emerald-400/15 bg-slate-950/50 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {verified ? 'Update Verified Score' : 'Verify Skill & Boost Readiness'}
                  </button>
                </div>
              </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

