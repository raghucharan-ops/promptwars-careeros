import React from 'react';
import { Columns2, Lock } from 'lucide-react';
import { buildPathComparisonDetails } from '../engine/localReasoning';
import { CareerPathOption, StudentProfile } from '../types/careeros';

interface PathComparisonCardProps {
  paths: CareerPathOption[];
  profile: StudentProfile;
  selectedIds: [string, string];
  lockedPathId: string | null;
  onChangePair: (nextPair: [string, string]) => void;
  onLockPath: (pathId: string) => void;
}

export const PathComparisonCard: React.FC<PathComparisonCardProps> = ({
  paths,
  profile,
  selectedIds,
  lockedPathId,
  onChangePair,
  onLockPath,
}) => {
  if (paths.length < 2) return null;

  const leftPath = paths.find((p) => p.id === selectedIds[0]) ?? paths[0];
  const rightPath =
    paths.find((p) => p.id === selectedIds[1] && p.id !== leftPath.id) ??
    paths.find((p) => p.id !== leftPath.id) ??
    paths[1];

  const leftDetails = buildPathComparisonDetails(leftPath, profile);
  const rightDetails = buildPathComparisonDetails(rightPath, profile);

  const comparisonRows: Array<{
    label: string;
    leftContent: React.ReactNode;
    rightContent: React.ReactNode;
  }> = [
    {
      label: 'Entrance Exams',
      leftContent: leftDetails.entranceExams,
      rightContent: rightDetails.entranceExams,
    },
    {
      label: 'Effort / Difficulty',
      leftContent: leftDetails.effortDifficulty,
      rightContent: rightDetails.effortDifficulty,
    },
    {
      label: 'Core Skills Needed',
      leftContent: leftDetails.coreSkillsNeeded.join(', '),
      rightContent: rightDetails.coreSkillsNeeded.join(', '),
    },
    {
      label: 'Career Outcomes',
      leftContent: leftDetails.careerOutcomes,
      rightContent: rightDetails.careerOutcomes,
    },
    {
      label: 'First-Step Actions',
      leftContent: (
        <ul className="list-disc space-y-1 pl-4">
          {leftDetails.firstStepActions.map((act) => (
            <li key={act}>{act}</li>
          ))}
        </ul>
      ),
      rightContent: (
        <ul className="list-disc space-y-1 pl-4">
          {rightDetails.firstStepActions.map((act) => (
            <li key={act}>{act}</li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <section
      aria-label="Compare 2 Paths Side-by-Side"
      className="rounded-2xl border border-sky-400/25 bg-[#070c18]/72 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.65)] backdrop-blur-[10px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-400/15 pb-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            <Columns2 className="h-4 w-4" />
            Compare 2 Paths Side-by-Side
          </div>
          <h3 className="mt-0.5 text-base font-bold text-slate-50">
            Decision Matrix: {leftPath.title} vs. {rightPath.title}
          </h3>
        </div>

        <div className="no-print print:hidden flex flex-wrap items-center gap-2">
          <select
            aria-label="Compare Path A"
            value={leftPath.id}
            onChange={(e) => {
              const nextLeft = e.target.value;
              const fallbackRight =
                rightPath.id !== nextLeft
                  ? rightPath.id
                  : paths.find((p) => p.id !== nextLeft)?.id ?? rightPath.id;
              onChangePair([nextLeft, fallbackRight]);
            }}
            className="rounded-lg border border-sky-400/25 bg-slate-950/85 px-3 py-1.5 text-xs font-medium text-slate-100 focus:border-cyan-400 focus:outline-none"
          >
            {paths.map((p) => (
              <option key={p.id} value={p.id}>
                Path A: {p.title} ({p.fitScore}%)
              </option>
            ))}
          </select>

          <select
            aria-label="Compare Path B"
            value={rightPath.id}
            onChange={(e) => {
              const nextRight = e.target.value;
              const fallbackLeft =
                leftPath.id !== nextRight
                  ? leftPath.id
                  : paths.find((p) => p.id !== nextRight)?.id ?? leftPath.id;
              onChangePair([fallbackLeft, nextRight]);
            }}
            className="rounded-lg border border-sky-400/25 bg-slate-950/85 px-3 py-1.5 text-xs font-medium text-slate-100 focus:border-cyan-400 focus:outline-none"
          >
            {paths.map((p) => (
              <option key={p.id} value={p.id}>
                Path B: {p.title} ({p.fitScore}%)
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <div className="min-w-[600px] space-y-2.5">
          {/* Column Headings */}
          <div className="grid grid-cols-12 gap-3 px-3 text-xs font-bold">
            <div className="col-span-3 uppercase tracking-wider text-slate-400">
              Factor
            </div>
            <div className="col-span-4 flex items-center justify-between gap-2 text-sky-300">
              <span>{leftPath.title}</span>
              <span className="font-mono text-emerald-300">{leftPath.fitScore}% Fit</span>
            </div>
            <div className="col-span-5 flex items-center justify-between gap-2 text-cyan-300">
              <span>{rightPath.title}</span>
              <span className="font-mono text-emerald-300">{rightPath.fitScore}% Fit</span>
            </div>
          </div>

          {comparisonRows.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-12 gap-3 rounded-xl border border-sky-400/15 bg-slate-950/65 p-3 text-xs"
            >
              <div className="col-span-3 font-semibold text-slate-200">{row.label}</div>
              <div className="col-span-4 leading-relaxed text-slate-300 break-words">
                {row.leftContent}
              </div>
              <div className="col-span-5 leading-relaxed text-slate-300 break-words">
                {row.rightContent}
              </div>
            </div>
          ))}

          {/* Quick Lock Row */}
          <div className="no-print print:hidden grid grid-cols-12 gap-3 pt-1">
            <div className="col-span-3" />
            <div className="col-span-4">
              <button
                type="button"
                onClick={() => onLockPath(leftPath.id)}
                disabled={lockedPathId === leftPath.id}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  lockedPathId === leftPath.id
                    ? 'border border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                    : 'border border-sky-400/30 bg-blue-600/20 text-sky-200 hover:bg-blue-600/35'
                }`}
              >
                <Lock className="h-3 w-3" />
                {lockedPathId === leftPath.id ? `Locked: ${leftPath.title}` : `Lock ${leftPath.title}`}
              </button>
            </div>
            <div className="col-span-5">
              <button
                type="button"
                onClick={() => onLockPath(rightPath.id)}
                disabled={lockedPathId === rightPath.id}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  lockedPathId === rightPath.id
                    ? 'border border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                    : 'border border-cyan-400/30 bg-cyan-600/20 text-cyan-200 hover:bg-cyan-600/35'
                }`}
              >
                <Lock className="h-3 w-3" />
                {lockedPathId === rightPath.id ? `Locked: ${rightPath.title}` : `Lock ${rightPath.title}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
