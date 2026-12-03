import React from 'react';
import {
  Bell,
  Bot,
  Briefcase,
  Building2,
  Calendar,
  Gauge,
  Hammer,
} from 'lucide-react';
import {
  ActiveView,
  ApplicationStatus,
  CareerPathOption,
  RankedOpportunity,
  ReadinessBreakdown,
  StudentProfile,
} from '../types/careeros';
import { SubViewNavBar } from './SubViewNavBar';

interface JobsWorkspaceViewProps {
  profile: StudentProfile;
  lockedPath: CareerPathOption | null;
  opportunities: RankedOpportunity[];
  readiness: ReadinessBreakdown;
  appliedJobIds: string[];
  jobStatuses?: Record<string, ApplicationStatus>;
  jobReminders?: string[];
  onToggleAppliedJob?: (jobId: string) => void;
  onSetJobStatus?: (jobId: string, status: ApplicationStatus) => void;
  onToggleJobReminder?: (jobId: string) => void;
  onAskAgentAboutRole: (roleTitle: string) => void;
  onNavigate: (view: ActiveView) => void;
  previousView: ActiveView;
  onGoBack: () => void;
  onBackToDashboard: () => void;
  onEditProfile: () => void;
}

const APPLICATION_STAGES: Exclude<ApplicationStatus, 'None'>[] = [
  'Saved',
  'Applied',
  'Interview',
  'Offer',
];

const STATUS_BADGE_STYLE: Record<ApplicationStatus, string> = {
  None: 'border-slate-600/40 bg-slate-950/70 text-slate-400',
  Saved: 'border-sky-400/35 bg-sky-500/15 text-sky-200',
  Applied: 'border-cyan-400/45 bg-cyan-500/20 text-cyan-200',
  Interview: 'border-amber-400/45 bg-amber-500/20 text-amber-200',
  Offer: 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200',
};

export const JobsWorkspaceView: React.FC<JobsWorkspaceViewProps> = ({
  profile,
  lockedPath,
  opportunities,
  readiness,
  appliedJobIds,
  jobStatuses = {},
  jobReminders = [],
  onToggleAppliedJob,
  onSetJobStatus,
  onToggleJobReminder,
  onAskAgentAboutRole,
  onNavigate,
  previousView,
  onGoBack,
  onBackToDashboard,
  onEditProfile,
}) => {
  const internshipAndFellowshipRoles = opportunities.filter(
    (o) => o.type === 'Internship' || o.type === 'Fellowship',
  );
  const roles =
    internshipAndFellowshipRoles.length > 0
      ? internshipAndFellowshipRoles
      : opportunities.slice(0, 4);

  const trackedCount = roles.filter((r) => {
    const status = jobStatuses[r.id] ?? (appliedJobIds.includes(r.id) ? 'Applied' : 'None');
    return status !== 'None';
  }).length;

  return (
    <div className="space-y-6">
      <SubViewNavBar
        previousView={previousView}
        badgeLabel="Block 7 • Get Internships & Jobs"
        badgeClassName="border-indigo-400/35 bg-indigo-500/15 text-indigo-200"
        onGoBack={onGoBack}
        onGoDashboard={onBackToDashboard}
        onEditProfile={onEditProfile}
      />

      {/* Readiness & Placement Calibration */}
      <section className="rounded-2xl border border-indigo-400/30 border-t-2 border-t-blue-500 bg-[#070c18]/72 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-300">
              <Briefcase className="h-4 w-4" />
              How Do I Get Selected? • Role Matching &amp; Application Tracker
            </div>
            <h1 className="mt-1 text-xl font-bold text-slate-50">
              Internships, Apprenticeships &amp; Placement Readiness
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Matched to {profile.stage} • {profile.branch}
              {profile.targetMode ? ` • ${profile.targetMode}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 font-semibold text-emerald-300">
              <Gauge className="h-4 w-4" />
              Placement Readiness: <span className="font-mono">{readiness.total}%</span>
            </div>
            <div className="rounded-xl border border-sky-400/25 bg-slate-950/75 px-3 py-2 font-semibold text-slate-200">
              Tracked Applications:{' '}
              <span className="font-mono text-cyan-300">
                {Math.max(trackedCount, appliedJobIds.length)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Role Cards with Eligibility Gap & 4-Stage Status Tracker */}
      <section className="grid gap-6 md:grid-cols-2">
        {roles.map((role) => {
          const currentStatus: ApplicationStatus =
            jobStatuses[role.id] ?? (appliedJobIds.includes(role.id) ? 'Applied' : 'None');
          const hasReminder = jobReminders.includes(role.id);
          const missingSkills = role.focusSkills.filter(
            (fs) => !readiness.matchedSkills.some((m) => m.toLowerCase() === fs.toLowerCase()),
          );

          return (
            <article
              key={role.id}
              className="flex flex-col justify-between rounded-2xl border border-sky-400/20 bg-[#070c18]/70 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]"
            >
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-sky-400/20 bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold text-cyan-200">
                    <Building2 className="h-3.5 w-3.5" />
                    {role.organizer}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {currentStatus !== 'None' && (
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_STYLE[currentStatus]}`}
                      >
                        {currentStatus}
                      </span>
                    )}
                    <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                      {role.matchScore}% Fit • {role.readinessStatus}
                    </span>
                  </div>
                </div>

                <div>
                  <h2 className="text-base font-bold text-slate-50">{role.title}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    {role.deadlineLabel} • {role.effortTimeline}
                  </p>
                </div>

                <div className="rounded-xl border border-sky-400/15 bg-slate-950/65 p-3.5 text-xs">
                  <div className="font-semibold uppercase tracking-wide text-amber-300">
                    Eligibility &amp; Skill Gap Analysis
                  </div>
                  <p className="mt-1 text-slate-300">
                    {missingSkills.length > 0
                      ? `Missing skills to close first: ${missingSkills.join(', ')}.`
                      : 'Core skill prerequisites satisfied—focus on interview mock rounds & project demo polish.'}
                  </p>
                </div>

                {/* 4-Stage Application Status Tracker */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Application Status Tracker
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {APPLICATION_STAGES.map((stage) => {
                      const active = currentStatus === stage;
                      return (
                        <button
                          key={stage}
                          type="button"
                          onClick={() => {
                            if (onSetJobStatus) {
                              onSetJobStatus(role.id, active ? 'None' : stage);
                            } else if (onToggleAppliedJob) {
                              onToggleAppliedJob(role.id);
                            }
                          }}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                            active
                              ? STATUS_BADGE_STYLE[stage]
                              : 'border-sky-400/20 bg-slate-950/70 text-slate-400 hover:border-sky-400/45 hover:text-slate-200'
                          }`}
                        >
                          {stage}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-sky-400/15 pt-4">
                {onToggleJobReminder && (
                  <button
                    type="button"
                    onClick={() => onToggleJobReminder(role.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                      hasReminder
                        ? 'border-amber-400/45 bg-amber-500/15 text-amber-200'
                        : 'border-sky-400/25 bg-slate-950/75 text-slate-300 hover:border-amber-400/40'
                    }`}
                  >
                    <Bell className="h-3.5 w-3.5" />
                    {hasReminder ? 'Reminder Set' : 'Deadline Alert'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onAskAgentAboutRole(role.title)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:from-blue-500 hover:to-indigo-500 cursor-pointer"
                >
                  <Bot className="h-3.5 w-3.5" />
                  Prep Interview &amp; Strategy
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Company & Hiring Insights + Assessment Link */}
      <section className="rounded-2xl border border-sky-400/20 bg-[#070c18]/72 p-6 shadow-[0_8px_32px_rgba(2,6,23,0.62)] backdrop-blur-[10px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-100">
              Hiring &amp; Assessment Insights ({lockedPath?.title ?? profile.branch})
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Screening teams prioritize 1–2 verifiable projects with clean documentation alongside core fundamentals over generic certificates.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
          >
            <Hammer className="h-3.5 w-3.5" />
            Take Skill Assessments in Block 3
          </button>
        </div>
      </section>
    </div>
  );
};
