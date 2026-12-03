import { describe, expect, it } from 'vitest';
import { getSubjectsForStageAndBranch } from '../data/academicCatalog';
import {
  FIRST_YEAR_CSE_PRESET,
  INITIAL_BLANK_PROFILE,
  INSTANT_DEMO_PRESETS,
} from '../data/careerCatalog';
import {
  buildAgentSuggestedActions,
  buildPathComparisonDetails,
  computeReadiness,
  detectAgentIntent,
  detectProactiveAlerts,
  generateLocalAgentReply,
  generateLocalCareerPaths,
  rankOpportunities,
} from '../engine/localReasoning';
import { CareerOSState, StudentProfile } from '../types/careeros';

function makeState(overrides: Partial<CareerOSState> = {}): CareerOSState {
  const profile = overrides.profile ?? FIRST_YEAR_CSE_PRESET;
  const paths = overrides.paths ?? generateLocalCareerPaths(profile);
  const lockedPathId =
    overrides.lockedPathId !== undefined ? overrides.lockedPathId : paths[0]?.id ?? null;

  return {
    profile,
    paths,
    lockedPathId,
    completedChecklistIds: [],
    completedDeliverableKeys: [],
    shippedProjectIds: [],
    completedProjectSteps: [],
    verifiedSkillTests: {},
    agentMessages: [],
    activeView: 'dashboard',
    viewHistory: [],
    lastUpdated: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('localReasoningEngine', () => {
  it('starts new blank students at 0% readiness and grows dynamically with progress', () => {
    const paths = generateLocalCareerPaths(INITIAL_BLANK_PROFILE);
    const lockedPath = paths[0];

    const zeroReadiness = computeReadiness(
      INITIAL_BLANK_PROFILE,
      lockedPath,
      [],
      [],
      [],
      [],
      {},
    );
    expect(zeroReadiness.total).toBe(0);
    expect(zeroReadiness.matchedSkills).toEqual([]);
    expect(zeroReadiness.missingSkills.length).toBe(lockedPath.requiredSkills.length);

    const progressedReadiness = computeReadiness(
      {
        ...INITIAL_BLANK_PROFILE,
        currentSkills: lockedPath.requiredSkills.slice(0, 3),
      },
      lockedPath,
      lockedPath.checklist.slice(0, 2).map((c) => c.id),
      [`${lockedPath.id}::1::0`],
      [lockedPath.miniProjects[0].id],
      [`${lockedPath.miniProjects[0].id}::0`],
      {
        'test-1': {
          testId: 'test-1',
          skillTag: lockedPath.requiredSkills[0],
          score: 3,
          total: 3,
          verifiedAt: '2026-01-01T00:00:00.000Z',
        },
      },
    );

    expect(progressedReadiness.total).toBeGreaterThan(zeroReadiness.total);
    expect(progressedReadiness.verifiedTestsCount).toBe(1);
    expect(progressedReadiness.verifiedTestScoreAvg).toBe(100);
    expect(progressedReadiness.proofScore).toBeGreaterThan(0);
    expect(progressedReadiness.checklistScore).toBeGreaterThan(0);
  });

  it('adapts roadmap phase durations and reality warnings to weekly free hours', () => {
    const lowHourProfile: StudentProfile = {
      ...FIRST_YEAR_CSE_PRESET,
      weeklyHours: 5,
    };
    const highHourProfile: StudentProfile = {
      ...FIRST_YEAR_CSE_PRESET,
      weeklyHours: 20,
    };

    const lowPaths = generateLocalCareerPaths(lowHourProfile);
    const highPaths = generateLocalCareerPaths(highHourProfile);

    expect(lowPaths[0].whyItFits).toContain('5 hrs/week');
    expect(highPaths[0].whyItFits).toContain('20 hrs/week');
    // Lower weekly hours produce longer duration estimates than 20 hrs/week
    expect(lowPaths[0].roadmapPhases[0].durationLabel).not.toBe(
      highPaths[0].roadmapPhases[0].durationLabel,
    );

    // Overambitious alert triggers for early B.Tech with >= 24 hrs/week
    const alerts = detectProactiveAlerts(
      { ...FIRST_YEAR_CSE_PRESET, weeklyHours: 26 },
      lowPaths[0],
      computeReadiness(FIRST_YEAR_CSE_PRESET, lowPaths[0], [], [], [], [], {}),
      [],
      [],
    );
    expect(alerts.some((a) => a.id === 'alert-overambitious-hours')).toBe(true);
  });

  it('filters subjects/skills and opportunities cleanly by academic stage & branch', () => {
    const eceSubjects = getSubjectsForStageAndBranch(
      'B.Tech 2nd Year',
      'Electronics & Communication Engineering (ECE)',
    );
    const civilSubjects = getSubjectsForStageAndBranch(
      'B.Tech 2nd Year',
      'Civil Engineering (CE)',
    );

    expect(eceSubjects).toContain('Embedded C');
    expect(eceSubjects).not.toContain('STAAD.Pro / ETABS');
    expect(civilSubjects).toContain('STAAD.Pro / ETABS');

    const schoolProfile: StudentProfile = {
      ...INITIAL_BLANK_PROFILE,
      stage: 'Class 10 (Stream & Career Discovery)',
      branch: 'General / Foundation (Math, Science, Computers, Social)',
      weeklyHours: 6,
    };
    const schoolPaths = generateLocalCareerPaths(schoolProfile);
    const schoolReadiness = computeReadiness(schoolProfile, schoolPaths[0], [], [], [], [], {});
    const schoolOpps = rankOpportunities(schoolProfile, schoolPaths[0], schoolReadiness, []);

    expect(schoolOpps.length).toBeGreaterThan(0);
    expect(schoolOpps.some((o) => o.stageBand === 'school')).toBe(true);
  });

  it('produces distinct, stateful AI agent fallback replies, intent classification, and HITL actions', () => {
    const state = makeState();
    const lockedPath = state.paths[0];
    const readiness = computeReadiness(
      state.profile,
      lockedPath,
      state.completedChecklistIds,
      state.completedDeliverableKeys,
      state.shippedProjectIds,
      state.completedProjectSteps,
      state.verifiedSkillTests,
    );
    const alerts = detectProactiveAlerts(
      state.profile,
      lockedPath,
      readiness,
      state.completedChecklistIds,
      state.shippedProjectIds,
    );

    expect(detectAgentIntent('Generate my Weekly Action Plan')).toBe('weekly-plan');
    expect(detectAgentIntent('Show Opportunity Radar & Alerts')).toBe('opportunity-alerts');
    expect(detectAgentIntent('Run Progress & Ecosystem Sync')).toBe('ecosystem-sync');
    expect(detectAgentIntent('Act as Career & Identity Coach for resume')).toBe('career-coach');

    const week1Reply = generateLocalAgentReply(
      'Generate my Weekly Action Plan',
      state,
      readiness,
      alerts,
      'weekly-plan',
    );
    expect(week1Reply).toContain('10-Hour Weekly Action Plan');

    // Follow-up turn shifts into Week 2 progression instead of repeating Week 1 verbatim
    const stateWithHistory = makeState({
      agentMessages: [
        {
          id: 'm1',
          role: 'assistant',
          content: week1Reply,
          timestamp: '2026-01-01T00:01:00.000Z',
          mode: 'local',
          intentMode: 'weekly-plan',
        },
      ],
    });
    const week2Reply = generateLocalAgentReply(
      'Generate my Weekly Action Plan',
      stateWithHistory,
      readiness,
      alerts,
      'weekly-plan',
    );
    expect(week2Reply).toContain('Week 2 Progression Plan');
    expect(week2Reply).not.toBe(week1Reply);

    // Ecosystem sync identifies bottleneck and HITL suggests concrete action button
    const syncReply = generateLocalAgentReply(
      'Run Progress & Ecosystem Sync',
      state,
      readiness,
      alerts,
      'ecosystem-sync',
    );
    expect(syncReply).toContain('Single Highest-Leverage Bottleneck');

    const syncActions = buildAgentSuggestedActions(
      'Run Progress & Ecosystem Sync',
      state,
      readiness,
      'ecosystem-sync',
      false,
    );
    expect(syncActions.length).toBeGreaterThan(0);
    expect(syncActions.some((a) => a.kind === 'navigate')).toBe(true);

    // Unlocked state offers confirm & lock HITL button
    const unlockedState = makeState({ lockedPathId: null });
    const unlockedActions = buildAgentSuggestedActions(
      'Help me choose',
      unlockedState,
      readiness,
      'general',
      false,
    );
    expect(unlockedActions.some((a) => a.kind === 'lock-path')).toBe(true);
  });

  it('builds structured side-by-side comparison details for instant demo presets', () => {
    expect(INSTANT_DEMO_PRESETS).toHaveLength(3);

    for (const preset of INSTANT_DEMO_PRESETS) {
      const paths = generateLocalCareerPaths(preset.profile);
      expect(paths.length).toBeGreaterThanOrEqual(2);

      const left = buildPathComparisonDetails(paths[0], preset.profile);
      const right = buildPathComparisonDetails(paths[1], preset.profile);

      expect(left.entranceExams.length).toBeGreaterThan(5);
      expect(left.effortDifficulty).toContain(`${preset.profile.weeklyHours}h/wk`);
      expect(left.coreSkillsNeeded.length).toBeGreaterThanOrEqual(3);
      expect(left.careerOutcomes.length).toBeGreaterThan(10);
      expect(left.firstStepActions.length).toBe(2);

      expect(right.entranceExams.length).toBeGreaterThan(5);
      expect(right.firstStepActions.length).toBe(2);
    }
  });

  it('supports Diploma, UG, PG, and Custom/Career Switcher profiles seamlessly', () => {
    const customStages: Array<[StudentProfile['stage'], string]> = [
      ['Diploma / Polytechnic', 'Diploma in Electronics & Communication (ECE)'],
      ['Undergraduate (B.Sc. / B.Com / BBA / BA / BCA)', 'BCA / B.Sc. Computer Science & IT'],
      ['Postgraduate (M.Tech / MCA / MBA / M.Sc.)', 'MBA / PGDM Product, Analytics & Management'],
      ['Skill / Career Switcher / Non-Traditional', 'Custom Quantum & Data Engineering'],
    ];

    for (const [stage, branch] of customStages) {
      const profile: StudentProfile = {
        ...INITIAL_BLANK_PROFILE,
        stage,
        branch,
        customDetails: ['Targeting remote fellowships', 'Free resources only'],
      };
      const paths = generateLocalCareerPaths(profile);
      expect(paths).toHaveLength(3);
      expect(paths[0].checklist.length).toBeGreaterThanOrEqual(3);
    }
  });
});

