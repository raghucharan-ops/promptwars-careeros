/**
 * Deterministic local reasoning engine for generating personalized career paths,
 * weighted Career Readiness % metrics, opportunity rankings, proactive alerts,
 * and dynamic stateful AI Career Agent fallback replies.
 *
 * @module engine/localReasoning
 */
import {
  isSchoolStage,
  isSeniorBTechStage,
} from '../data/academicCatalog';
import {
  OPPORTUNITY_TEMPLATES,
  PATH_BLUEPRINTS,
} from '../data/careerCatalog';
import { getResourcesForSkillTag } from '../data/skillTestsCatalog';
import {
  AgentActionButton,
  AgentIntentMode,
  CareerOSState,
  CareerPathOption,
  PathBlueprint,
  ProactiveAlert,
  RankedOpportunity,
  ReadinessBreakdown,
  RoadmapPhase,
  StudentProfile,
  VerifiedTestRecord,
} from '../types/careeros';

function resolveTargetGroup(profile: StudentProfile): PathBlueprint['targetGroup'] {
  const b = normalizeToken(profile.branch);
  if (profile.stage === 'Class 10 (Stream & Career Discovery)') {
    return 'class10';
  }
  if (profile.stage === 'Class 11–12 / Intermediate (MPC / BiPC / MEC)') {
    if (b.includes('bipc')) return 'inter-bipc';
    if (b.includes('mec') || b.includes('commerce') || b.includes('arts')) return 'inter-mec';
    return 'inter-mpc';
  }
  if (b.includes('ece') || b.includes('electronics & communication') || b.includes('electronics (')) {
    return 'btech-ece';
  }
  if (b.includes('eee') || b.includes('electrical')) return 'btech-eee';
  if (b.includes('mechanical') || b.includes('(me)') || b.includes('automobile') || b.includes('aerospace') || b.includes('chemical')) {
    return 'btech-me';
  }
  if (b.includes('civil') || b.includes('(ce)')) return 'btech-ce';
  if (b.includes('bipc') || b.includes('biotech') || b.includes('biomedical') || b.includes('life science')) {
    return 'inter-bipc';
  }
  if (b.includes('commerce') || b.includes('bba') || b.includes('mba') || b.includes('finance') || b.includes('economics') || b.includes('arts')) {
    return 'inter-mec';
  }
  return 'btech-cse';
}

function normalizeToken(value: string): string {
  return value.trim().toLowerCase();
}

function hasKeywordOverlap(userItems: string[], keywords: string[]): string[] {
  const matched: string[] = [];
  for (const item of userItems) {
    const low = normalizeToken(item);
    if (keywords.some((kw) => low.includes(kw) || kw.includes(low))) {
      matched.push(item);
    }
  }
  return matched;
}

function formatWeeksRange(baseWeeks: number, weeklyHours: number): string {
  // Reference baseline is 10 hrs/week
  const safeHours = Math.max(4, weeklyHours);
  const scale = 10 / safeHours;
  const adjusted = Math.max(2, Math.round(baseWeeks * scale));
  const upper = adjusted + 1;
  return `${adjusted}–${upper} weeks (~${safeHours} hrs/wk)`;
}

function scoreBlueprint(bp: PathBlueprint, profile: StudentProfile): {
  score: number;
  matchedInterests: string[];
  matchedStrengths: string[];
  matchedSkills: string[];
} {
  const extraContext = [
    ...(profile.customDetails ?? []),
    profile.goalNote,
    profile.branch,
  ]
    .filter(Boolean)
    .map((s) => s.toLowerCase());
  const matchedInterests = hasKeywordOverlap(
    [...profile.interests, ...extraContext],
    bp.interestKeywords,
  );
  const matchedStrengths = hasKeywordOverlap(profile.strengths, bp.strengthKeywords);

  const normalizedUserSkills = profile.currentSkills.map(normalizeToken);
  const matchedSkills = bp.requiredSkills.filter((req) =>
    normalizedUserSkills.some(
      (us) => us === normalizeToken(req) || us.includes(normalizeToken(req)) || normalizeToken(req).includes(us),
    ),
  );

  const branchLower = normalizeToken(profile.branch);
  const branchMatch = bp.branchKeywords.some((kw) => branchLower.includes(kw)) ? 8 : 0;

  const isEarlyStage =
    isSchoolStage(profile.stage) ||
    profile.stage === 'Diploma / Polytechnic' ||
    profile.stage === 'B.Tech 1st Year' ||
    profile.stage === 'B.Tech 2nd Year';
  const stageAdj = isEarlyStage ? bp.earlyStageBoost : 6;
  const riskAdj = bp.riskAffinity.includes(profile.riskPreference) ? 6 : 0;

  const rawScore =
    56 +
    Math.min(3, matchedInterests.length) * 11 +
    matchedStrengths.length * 6 +
    matchedSkills.length * 3.5 +
    branchMatch +
    stageAdj +
    riskAdj;

  const clamped = Math.min(96, Math.max(62, Math.round(rawScore)));
  return {
    score: clamped,
    matchedInterests,
    matchedStrengths,
    matchedSkills,
  };
}

/**
 * Generates and ranks the top 3 personalized career paths for a student's stage,
 * branch, interests, strengths, known skills, and weekly hour budget.
 */
export function generateLocalCareerPaths(profile: StudentProfile): CareerPathOption[] {
  const bLow = normalizeToken(profile.branch);
  const isCustomOrSwitch =
    profile.stage === 'Skill / Career Switcher / Non-Traditional' ||
    profile.stage === 'Undergraduate (B.Sc. / B.Com / BBA / BA / BCA)' ||
    profile.stage === 'Postgraduate (M.Tech / MCA / MBA / M.Sc.)' ||
    bLow.includes('custom') ||
    bLow.includes('other') ||
    bLow.includes('interdisciplinary');

  const group = resolveTargetGroup(profile);
  const groupMatches = PATH_BLUEPRINTS.filter((bp) => bp.targetGroup === group);
  // For broader/interdisciplinary/switcher profiles, score across non-school blueprints too
  const universalPool = isCustomOrSwitch
    ? PATH_BLUEPRINTS.filter((bp) => bp.targetGroup !== 'class10')
    : groupMatches.length >= 3
      ? groupMatches
      : PATH_BLUEPRINTS;
  const pool = universalPool.length >= 3 ? universalPool : PATH_BLUEPRINTS;

  const scored = pool
    .map((bp) => ({
      bp,
      ...scoreBlueprint(bp, profile),
    }))
    .sort((a, b) => b.score - a.score);

  const top3 = scored.slice(0, 3);

  const stageGuidance = isSchoolStage(profile.stage)
    ? 'Keeps your school board/stream fundamentals #1 while building clear early proof.'
    : isSeniorBTechStage(profile.stage)
      ? 'Geared toward internship/placement interviews and a strong final capstone project.'
      : 'Ideal for building core branch mastery, mini-projects, and early hackathons.';

  return top3.map(({ bp, score, matchedInterests, matchedStrengths, matchedSkills }, index) => {
    // Ensure top 3 scores have natural separation if tied
    const fitScore = Math.max(64, Math.min(97, score - index * 2));

    const interestSummary =
      matchedInterests.length > 0
        ? matchedInterests.slice(0, 2).join(' & ')
        : profile.interests[0] || bp.title;
    const strengthSummary =
      matchedStrengths.length > 0
        ? matchedStrengths[0]
        : profile.strengths[0] || 'consistent problem solving';
    const skillStart =
      matchedSkills.length > 0
        ? `You already know ${matchedSkills.slice(0, 3).join(', ')}, which gives you a head start.`
        : `Your current background (${profile.currentSkills.slice(0, 2).join(', ') || 'intro coursework'}) fits Phase 1 cleanly.`;

    const paceNote =
      profile.weeklyHours <= 7
        ? `At ${profile.weeklyHours} hrs/week, this focuses on one core step at a time.`
        : profile.weeklyHours >= 18
          ? `With ${profile.weeklyHours} hrs/week free, you can move through the roadmap fast and finish real projects.`
          : `At ${profile.weeklyHours} hrs/week, this 4-step plan fits comfortably alongside your ${profile.stage} schedule.`;

    const whyItFits = `Great match for ${interestSummary} and your ${strengthSummary.toLowerCase()} strength in ${profile.branch}. ${skillStart} ${paceNote} ${stageGuidance}`;

    const antiFitWarningTitle = `12-Month Reality Check: Why "${bp.trendyTrapName}" Might Slow You Down`;
    const hoursWarning =
      profile.weeklyHours < 12
        ? `With ${profile.weeklyHours} hrs/week and ${profile.stage} exams, chasing ${bp.trendyTrapName} often leads to burnout and unfinished work.`
        : `Even with ${profile.weeklyHours} hrs/week, jumping into ${bp.trendyTrapName} before mastering core subjects often stalls progress.`;

    const antiFitWarning = `${bp.trendyTrapReason} ${hoursWarning}`;

    const roadmapPhases: RoadmapPhase[] = bp.phases.map((p, idx) => ({
      phaseNumber: (idx + 1) as 1 | 2 | 3 | 4,
      title: p.title,
      durationLabel: formatWeeksRange(p.baseWeeks, profile.weeklyHours),
      focus: p.focus,
      deliverables:
        idx === 3 && isSeniorBTechStage(profile.stage)
          ? [...p.deliverables, 'Run 2 mock technical interviews & polish resume bullets']
          : p.deliverables,
    }));

    // Order checklist so missing skills appear earlier/prioritized + attach curated study resources
    const userSkillSet = new Set(profile.currentSkills.map(normalizeToken));
    const orderedChecklist = [...bp.checklist]
      .sort((a, b) => {
        const aKnown = userSkillSet.has(normalizeToken(a.skillTag)) ? 1 : 0;
        const bKnown = userSkillSet.has(normalizeToken(b.skillTag)) ? 1 : 0;
        return aKnown - bKnown;
      })
      .map((item) => ({
        ...item,
        resources: getResourcesForSkillTag(item.skillTag),
      }));

    const miniProjects = bp.miniProjects.map((proj) => ({
      id: proj.id,
      title: proj.title,
      difficulty:
        isSchoolStage(profile.stage)
          ? ('Beginner' as const)
          : isSeniorBTechStage(profile.stage) && proj.difficulty === 'Beginner'
            ? ('Intermediate' as const)
            : proj.difficulty,
      estimatedHours: proj.estimatedHours,
      problemSolved: proj.problemSolved,
      techStack: proj.techStack,
      buildSteps: proj.buildSteps,
      pitchBlurb: proj.pitchTemplate
        .replace('{stage}', profile.stage)
        .replace('{branch}', profile.branch),
    }));

    return {
      id: bp.id,
      title: bp.title,
      tagline: bp.tagline,
      fitScore,
      whyItFits,
      antiFitWarningTitle,
      antiFitWarning,
      requiredSkills: bp.requiredSkills,
      roadmapPhases,
      checklist: orderedChecklist,
      miniProjects,
      source: 'local',
    };
  });
}

/** Structured side-by-side comparison dimensions for a recommended path. */
export interface PathComparisonDetails {
  entranceExams: string;
  effortDifficulty: string;
  coreSkillsNeeded: string[];
  careerOutcomes: string;
  firstStepActions: string[];
}

/**
 * Derives entrance exams, effort/difficulty, core skills, career outcomes,
 * and immediate first-step actions for side-by-side path comparison.
 */
export function buildPathComparisonDetails(
  path: CareerPathOption,
  profile: StudentProfile,
): PathComparisonDetails {
  const pid = path.id.toLowerCase();
  const branchLow = profile.branch.toLowerCase();
  const totalSprintHours = path.checklist.reduce((sum, item) => sum + item.estimatedHours, 0);
  const approxWeeks = Math.max(4, Math.ceil(totalSprintHours / Math.max(4, profile.weeklyHours)));

  let entranceExams = 'Proof-of-Work Portfolio + Technical Interviews';
  if (profile.stage === 'Class 10 (Stream & Career Discovery)') {
    if (pid.includes('biotech') || pid.includes('med')) {
      entranceExams = 'Class 10 Boards → BiPC → NEET-UG / IISER IAT / CUET';
    } else if (pid.includes('fintech') || pid.includes('commerce')) {
      entranceExams = 'Class 10 Boards → MEC/Commerce → IPMAT / CUET / CA Foundation';
    } else {
      entranceExams = 'Class 10 Boards → MPC → JEE Main / BITSAT / State EAPCET + Olympiads';
    }
  } else if (profile.stage === 'Class 11–12 / Intermediate (MPC / BiPC / MEC)') {
    if (branchLow.includes('bipc')) {
      entranceExams = 'Board Exams + NEET-UG / IISER Aptitude Test / CUET Biotech';
    } else if (branchLow.includes('mec') || branchLow.includes('commerce')) {
      entranceExams = 'Board Exams + CUET / IPMAT / NMIMS NPAT / FinTech Case Tracks';
    } else {
      entranceExams = 'JEE Main / JEE Advanced / BITSAT / State Engineering CET (EAPCET)';
    }
  } else if (pid.startsWith('ece-') || pid.startsWith('eee-')) {
    entranceExams = 'Core Campus Placements / GATE (ECE or EE) / Hardware Internship Assessments';
  } else if (pid.startsWith('me-') || pid.startsWith('ce-')) {
    entranceExams = 'Core Engineering Placements / GATE (ME or CE) / CAD Design Challenges';
  } else {
    entranceExams = 'Proof-of-Work GitHub Portfolio + DSA & Practical System Interviews (GATE CS optional)';
  }

  const paceLabel =
    totalSprintHours >= 24 || path.checklist.length >= 6
      ? 'High Rigor'
      : totalSprintHours >= 16
        ? 'Moderate-High'
        : 'Steady Beginner-Friendly';
  const effortDifficulty = `${paceLabel} • ~${totalSprintHours}h core sprint (${approxWeeks} wks at ${profile.weeklyHours}h/wk)`;

  const careerOutcomes = `${path.tagline} Builds toward ${
    path.miniProjects[0]?.title ?? 'verified portfolio proof'
  } and entry-level roles/internships in ${path.title.replace(' Explorer', '')}.`;

  const firstStepActions = [
    path.checklist[0]
      ? `${path.checklist[0].title} (${path.checklist[0].estimatedHours}h)`
      : `Review Phase 1: ${path.roadmapPhases[0]?.title ?? 'Core Foundations'}`,
    path.miniProjects[0]
      ? `Start Mini-Project #1: ${path.miniProjects[0].title}`
      : `Verify 1 core skill test in Sprint Studio`,
  ];

  return {
    entranceExams,
    effortDifficulty,
    coreSkillsNeeded: path.requiredSkills,
    careerOutcomes,
    firstStepActions,
  };
}

/**
 * Computes the student's weighted Career Readiness score (0–100%) across skills,
 * verified tests, sprint tasks, roadmap deliverables, and shipped projects.
 */
export function computeReadiness(
  profile: StudentProfile,
  lockedPath: CareerPathOption | null,
  completedChecklistIds: string[],
  completedDeliverableKeys: string[],
  shippedProjectIds: string[],
  completedProjectSteps: string[],
  verifiedSkillTests: Record<string, VerifiedTestRecord> = {},
): ReadinessBreakdown {
  const passedTests = Object.values(verifiedSkillTests).filter(
    (t) => t.score >= Math.ceil(t.total * 0.6),
  );
  const verifiedTestsCount = passedTests.length;
  const verifiedTestScoreAvg =
    verifiedTestsCount > 0
      ? Math.round(
          (passedTests.reduce((acc, t) => acc + t.score / Math.max(1, t.total), 0) /
            verifiedTestsCount) *
            100,
        )
      : 0;

  if (!lockedPath) {
    const baseSkills = Math.min(20, profile.currentSkills.length * 4 + verifiedTestsCount * 3);
    return {
      total: baseSkills,
      skillsMatchScore: baseSkills,
      checklistScore: 0,
      proofScore: 0,
      roadmapScore: 0,
      matchedSkills: Array.from(
        new Set([...profile.currentSkills, ...passedTests.map((t) => t.skillTag)]),
      ),
      missingSkills: [],
      verifiedTestsCount,
      verifiedTestScoreAvg,
    };
  }

  const userSkillsNorm = profile.currentSkills.map(normalizeToken);
  const completedSkillTagsNorm = lockedPath.checklist
    .filter((item) => completedChecklistIds.includes(item.id))
    .map((item) => normalizeToken(item.skillTag));
  const passedTestTagsNorm = passedTests.map((t) => normalizeToken(t.skillTag));

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const req of lockedPath.requiredSkills) {
    const reqNorm = normalizeToken(req);
    const hasViaProfile = userSkillsNorm.some(
      (us) => us === reqNorm || us.includes(reqNorm) || reqNorm.includes(us),
    );
    const hasViaChecklist = completedSkillTagsNorm.includes(reqNorm);
    const hasViaTest = passedTestTagsNorm.some(
      (pt) => pt === reqNorm || pt.includes(reqNorm) || reqNorm.includes(pt),
    );
    if (hasViaProfile || hasViaChecklist || hasViaTest) {
      matchedSkills.push(req);
    } else {
      missingSkills.push(req);
    }
  }

  const reqCount = Math.max(1, lockedPath.requiredSkills.length);
  const baseSkillPoints = Math.round((matchedSkills.length / reqCount) * 24);
  const testVerificationBonus = Math.min(6, verifiedTestsCount * 2);
  const skillsMatchScore = Math.min(30, baseSkillPoints + testVerificationBonus);

  const pathChecklistTotal = Math.max(1, lockedPath.checklist.length);
  const doneChecklistCount = lockedPath.checklist.filter((c) =>
    completedChecklistIds.includes(c.id),
  ).length;
  const checklistScore = Math.round((doneChecklistCount / pathChecklistTotal) * 35);

  const totalDeliverables = Math.max(
    1,
    lockedPath.roadmapPhases.reduce((acc, p) => acc + p.deliverables.length, 0),
  );
  const doneDeliverables = completedDeliverableKeys.filter((k) =>
    k.startsWith(`${lockedPath.id}::`),
  ).length;
  const roadmapScore = Math.round(
    (Math.min(doneDeliverables, totalDeliverables) / totalDeliverables) * 15,
  );

  const totalSteps = Math.max(
    1,
    lockedPath.miniProjects.reduce((acc, p) => acc + p.buildSteps.length, 0),
  );
  const doneSteps = lockedPath.miniProjects.reduce((acc, p) => {
    return (
      acc +
      p.buildSteps.filter((_, idx) => completedProjectSteps.includes(`${p.id}::${idx}`)).length
    );
  }, 0);
  const shippedCount = lockedPath.miniProjects.filter((p) =>
    shippedProjectIds.includes(p.id),
  ).length;
  const stepRatio = doneSteps / totalSteps;
  const shippedRatio = shippedCount / Math.max(1, lockedPath.miniProjects.length);
  const proofScore = Math.round((stepRatio * 0.5 + shippedRatio * 0.5) * 20);

  const total = Math.min(100, skillsMatchScore + checklistScore + roadmapScore + proofScore);

  return {
    total,
    skillsMatchScore,
    checklistScore,
    proofScore,
    roadmapScore,
    matchedSkills,
    missingSkills,
    verifiedTestsCount,
    verifiedTestScoreAvg,
  };
}

/**
 * Filters and scores hackathons, internships, fellowships, and skill challenges
 * against the student's stage, branch, locked path, readiness, and proof projects.
 */
export function rankOpportunities(
  profile: StudentProfile,
  lockedPath: CareerPathOption | null,
  readiness: ReadinessBreakdown,
  shippedProjectIds: string[],
): RankedOpportunity[] {
  const pathId = lockedPath?.id ?? null;
  const shippedCount = lockedPath
    ? lockedPath.miniProjects.filter((p) => shippedProjectIds.includes(p.id)).length
    : 0;
  const branchLow = normalizeToken(profile.branch);
  const schoolMode = isSchoolStage(profile.stage);
  const seniorMode = isSeniorBTechStage(profile.stage);

  const stageFiltered = OPPORTUNITY_TEMPLATES.filter((opp) => {
    if (schoolMode) {
      return opp.stageBand === 'school' || (opp.targetBranches && opp.targetBranches.some((tb) => branchLow.includes(tb)));
    }
    if (opp.stageBand === 'school') {
      return false;
    }
    if (!opp.targetBranches) {
      return branchLow.includes('cse') || branchLow.includes('computer') || !pathId || opp.pathTags.includes(pathId);
    }
    return opp.targetBranches.some((tb) => branchLow.includes(tb)) || (pathId ? opp.pathTags.includes(pathId) : false);
  });

  const pool = stageFiltered.length >= 2 ? stageFiltered : OPPORTUNITY_TEMPLATES.slice(0, 6);

  return pool.map((opp) => {
    const pathAligned = pathId ? opp.pathTags.includes(pathId) : true;
    const branchAligned = opp.targetBranches
      ? opp.targetBranches.some((tb) => branchLow.includes(tb))
      : branchLow.includes('cse') || branchLow.includes('computer');
    const pathBonus = pathAligned ? 28 : branchAligned ? 16 : 6;
    const stageBonus =
      seniorMode && opp.stageBand === 'btech-senior'
        ? 8
        : schoolMode && opp.stageBand === 'school'
          ? 8
          : 2;

    const readinessRatio =
      readiness.total >= opp.idealReadiness
        ? 1
        : Math.max(0.25, readiness.total / Math.max(1, opp.idealReadiness));
    const readinessPoints = Math.round(readinessRatio * 38);

    const matchedFocus = opp.focusSkills.filter((fs) =>
      readiness.matchedSkills.some((ms) => normalizeToken(ms) === normalizeToken(fs)),
    );
    const skillPoints = Math.round((matchedFocus.length / Math.max(1, opp.focusSkills.length)) * 20);

    const proofBonus = !opp.requiresProjectProof || shippedCount > 0 ? 8 : 2;
    const matchScore = Math.min(
      98,
      Math.max(38, pathBonus + stageBonus + readinessPoints + skillPoints + proofBonus),
    );

    let readinessStatus: RankedOpportunity['readinessStatus'] = 'Build Foundation First';
    if (readiness.total >= opp.minReadiness + 12 && (!opp.requiresProjectProof || shippedCount > 0)) {
      readinessStatus = 'Ready Now';
    } else if (readiness.total >= opp.minReadiness - 5) {
      readinessStatus = 'Stretch — Polish First';
    }

    const whyApplyNow = pathAligned
      ? `${opp.baseSummary} Your ${readiness.total}% readiness${
          matchedFocus.length > 0 ? ` and ${matchedFocus.slice(0, 2).join(' + ')} skills` : ''
        } fit what ${opp.organizer} looks for in ${profile.stage} students.`
      : `${opp.baseSummary} Good for extra experience, though your chosen ${
          lockedPath?.title ?? 'career'
        } path matches the top picks on this page even better.`;

    const missingFocus = opp.focusSkills.filter(
      (fs) => !readiness.matchedSkills.some((ms) => normalizeToken(ms) === normalizeToken(fs)),
    );

    const polishPieces: string[] = [];
    if (opp.requiresProjectProof && shippedCount === 0) {
      polishPieces.push('Finish at least 1 mini-project in Sprint & Proof Studio so you have a real link to share');
    }
    if (missingFocus.length > 0) {
      polishPieces.push(`Learn ${missingFocus.slice(0, 2).join(' & ')} from your weekly checklist`);
    }
    if (readiness.total < opp.minReadiness) {
      polishPieces.push(`Raise your Career Readiness from ${readiness.total}% to ${opp.minReadiness}%+ before applying`);
    }
    if (polishPieces.length === 0) {
      polishPieces.push('Copy your project summary from Sprint Studio, clean up your GitHub README, and apply this week.');
    }

    return {
      ...opp,
      matchScore,
      readinessStatus,
      whyApplyNow,
      whatToPolish: polishPieces.join(' • '),
    };
  }).sort((a, b) => b.matchScore - a.matchScore);
}

/**
 * Detects pacing warnings, low-proof bottlenecks, and ready-to-apply opportunities
 * from the student's live CareerSort state.
 */
export function detectProactiveAlerts(
  profile: StudentProfile,
  lockedPath: CareerPathOption | null,
  readiness: ReadinessBreakdown,
  completedChecklistIds: string[],
  shippedProjectIds: string[],
): ProactiveAlert[] {
  const alerts: ProactiveAlert[] = [];

  if (!lockedPath) {
    alerts.push({
      id: 'alert-lock-path',
      severity: 'warning',
      title: 'Pick Your Main Path First',
      message: `You have 3 matched paths waiting in Clarity & Roadmap. Locking 1 path gives you a clear weekly plan and better opportunity matches.`,
      recommendedActionLabel: 'Pick & Lock a Path',
      targetView: 'clarity',
      suggestedPrompt: 'Audit my current readiness',
    });
    return alerts;
  }

  // Overambitious hours vs stage or low hours vs fast-track mismatch
  if (
    (isSchoolStage(profile.stage) ||
      profile.stage === 'B.Tech 1st Year' ||
      profile.stage === 'B.Tech 2nd Year') &&
    profile.weeklyHours >= 24
  ) {
    alerts.push({
      id: 'alert-overambitious-hours',
      severity: 'warning',
      title: 'Watch Out for Burnout',
      message: `${profile.weeklyHours} hrs/week on top of ${profile.stage} classes and exams is hard to sustain. Aiming for 10–14 focused hrs/week helps you stay consistent.`,
      recommendedActionLabel: 'Get Balanced 7-Day Plan',
      targetView: 'agent',
      suggestedPrompt: 'Give me a 7-day focus plan',
    });
  } else if (profile.weeklyHours <= 5 && profile.riskPreference === 'Fast-Track & High-Risk') {
    alerts.push({
      id: 'alert-pace-mismatch',
      severity: 'warning',
      title: 'Pace vs. Free Time Mismatch',
      message: `A fast-track goal with only ${profile.weeklyHours} hrs/week can feel stressful. Try bumping to 8–10 hrs/week or picking Balanced Growth.`,
      recommendedActionLabel: 'Check My Readiness',
      targetView: 'agent',
      suggestedPrompt: 'Audit my current readiness',
    });
  }

  const doneChecklistCount = lockedPath.checklist.filter((c) =>
    completedChecklistIds.includes(c.id),
  ).length;
  const shippedCount = lockedPath.miniProjects.filter((p) =>
    shippedProjectIds.includes(p.id),
  ).length;

  // Low project proof bottleneck
  if (shippedCount === 0 && (doneChecklistCount >= 2 || readiness.total >= 30)) {
    alerts.push({
      id: 'alert-low-proof',
      severity: 'warning',
      title: 'Time to Build a Real Project',
      message: `You checked off ${doneChecklistCount} learning tasks for ${lockedPath.title}, but haven't finished a mini-project yet. Build Project #1 next so you have real work to show.`,
      recommendedActionLabel: 'Open Sprint & Proof Studio',
      targetView: 'studio',
      suggestedPrompt: 'Turn my progress into a project pitch',
    });
  } else if (shippedCount === 0) {
    alerts.push({
      id: 'alert-start-sprint',
      severity: 'nudge',
      title: `Start With 2 Key Skills (${readiness.missingSkills.slice(0, 2).join(', ') || 'Core Skills'})`,
      message: `Finish your first 2 weekly tasks and start "${lockedPath.miniProjects[0]?.title}" to push your readiness past 45%.`,
      recommendedActionLabel: 'Go to Sprint Studio',
      targetView: 'studio',
      suggestedPrompt: 'Give me a 7-day focus plan',
    });
  }

  // Opportunity readiness nudge
  if (readiness.total >= 50 && shippedCount >= 1) {
    alerts.push({
      id: 'alert-ready-radar',
      severity: 'opportunity',
      title: 'Ready to Apply!',
      message: `With ${readiness.total}% readiness and ${shippedCount} finished project(s), you are a strong fit for beginner hackathons and fellowships in Opportunity Radar.`,
      recommendedActionLabel: 'See Matched Opportunities',
      targetView: 'radar',
      suggestedPrompt: 'Audit my current readiness',
    });
  }

  return alerts;
}

function buildInterviewQuestions(
  branch: string,
  matchedSkills: string[],
  missingSkills: string[],
): string[] {
  const b = branch.toLowerCase();
  if (b.includes('ece')) {
    return [
      `Explain **setup vs. hold time** in a flip-flop and how you avoid inferred latches in Verilog.`,
      `Why is \`volatile\` required for flags shared between an ISR and \`main()\` in Embedded C?`,
      `Walk through how you debugged or simulated **${matchedSkills[0] ?? 'your microcontroller circuit'}** and what you'd measure on an oscilloscope/waveform viewer.`,
    ];
  }
  if (b.includes('eee')) {
    return [
      `How does duty cycle control output voltage in a Buck converter, and how do you size the inductor for low ripple?`,
      `What is the role of each term (P, I, D) when stabilizing motor speed or battery charging loops?`,
      `How would your **${matchedSkills[0] ?? 'circuit/power'}** knowledge handle a sudden load-step fault safely?`,
    ];
  }
  if (b.includes('mechanical')) {
    return [
      `Why replace sharp 90° internal corners with fillets on load-bearing brackets, and how do you sanity-check FEA results by hand?`,
      `How do you compute safety factor from yield strength and Von Mises stress?`,
      `Walk through one design trade-off in **${matchedSkills[0] ?? 'your CAD assembly'}** (weight vs stiffness vs machinability).`,
    ];
  }
  if (b.includes('civil')) {
    return [
      `What is the very first equilibrium sanity check you run after analyzing a frame in ETABS/STAAD.Pro?`,
      `Why is steel reinforcement placed in the tension zone at the bottom of a simply supported beam?`,
      `How do you translate a structural layout into a zero-error Bar Bending Schedule (BBS) or BOQ?`,
    ];
  }
  if (b.includes('bipc')) {
    return [
      `Why do clinical studies use randomized blind control groups before claiming a medicine works?`,
      `How do expected Mendelian ratios help detect experimental deviation in genetics data?`,
    ];
  }
  if (b.includes('mec') || b.includes('commerce')) {
    return [
      `Why can a profitable business still face a cash crunch? Walk through the 3-statement link.`,
      `How would you use Pivot Tables or SQL \`GROUP BY\` to find which product line is hurting margin?`,
    ];
  }
  if (b.includes('general') || b.includes('mpc')) {
    return [
      `How do you test a math formula or Python script on edge cases (0, negative, empty input) before trusting it?`,
      `Pick one topic you studied this week (**${matchedSkills[0] ?? 'math or coding'}**) and explain it in 3 plain sentences.`,
    ];
  }
  return [
    `Walk through a real bug you solved using **${matchedSkills[0] ?? 'JavaScript/Python'}** and how you verified the fix.`,
    `How do you structure state, error handling, and input validation so an API or React UI doesn't crash on bad data?`,
    `What is your plan to close **${missingSkills[0] ?? 'your next core gap'}** before technical screenings?`,
  ];
}

/**
 * Classifies a student's chat prompt or explicit button trigger into one of the
 * five AI Career Agent intent modes.
 */
export function detectAgentIntent(
  userPrompt: string,
  explicitIntent?: AgentIntentMode,
): AgentIntentMode {
  if (explicitIntent && explicitIntent !== 'general') {
    return explicitIntent;
  }
  const q = userPrompt.trim().toLowerCase();
  if (
    q.includes('weekly action plan') ||
    q.includes('7-day') ||
    q.includes('focus plan') ||
    q.includes('study plan') ||
    q.includes('day-by-day') ||
    q.includes('schedule') ||
    q.includes('week plan') ||
    q.includes('hours/week') ||
    q.includes('weekly plan')
  ) {
    return 'weekly-plan';
  }
  if (
    q.includes('opportunity radar') ||
    q.includes('deadline') ||
    q.includes('alerts') ||
    q.includes('hackathon') ||
    q.includes('fellowship') ||
    q.includes('application strategy') ||
    q.includes('applying to') ||
    q.includes('intern') ||
    q.includes('job') ||
    q.includes('placement') ||
    q.includes('hiring')
  ) {
    return 'opportunity-alerts';
  }
  if (
    q.includes('ecosystem sync') ||
    q.includes('bottleneck') ||
    q.includes('audit') ||
    q.includes('readiness') ||
    q.includes('progress & ecosystem') ||
    q.includes('digest') ||
    q.includes('my progress')
  ) {
    return 'ecosystem-sync';
  }
  if (
    q.includes('career & identity') ||
    q.includes('coach') ||
    q.includes('resume') ||
    q.includes('cv') ||
    q.includes('bullet') ||
    q.includes('pitch') ||
    q.includes('portfolio') ||
    q.includes('interview') ||
    q.includes('viva') ||
    q.includes('mock') ||
    q.includes('compare') ||
    q.includes('switch path') ||
    q.includes('alternative') ||
    q.includes('identity')
  ) {
    return 'career-coach';
  }
  return 'general';
}

/** Quick-start prompt item shown in Mentor Quick-Start on new/fresh chats. */
export interface MentorQuickStarter {
  label: string;
  prompt: string;
  intentMode: AgentIntentMode;
}

/**
 * Generates 4 tailored "Mentor Quick-Start" prompts directly from the student's
 * current stage, branch, weekly free hours, and locked career path.
 */
export function buildMentorQuickStarters(
  profile: StudentProfile,
  lockedPath: CareerPathOption | null,
  readiness: ReadinessBreakdown,
): MentorQuickStarter[] {
  const focusDomain = lockedPath?.title ?? profile.branch;
  const topGap = readiness.missingSkills[0] ?? 'core skills';
  return [
    {
      label: `Review my profile & top 2 moves`,
      prompt: `Review my ${profile.stage} (${profile.branch}) profile and tell me my top 2 moves this week`,
      intentMode: 'ecosystem-sync',
    },
    {
      label: `Build ${profile.weeklyHours}h/wk study & sprint`,
      prompt: `Build my 7-day study & project sprint sized to ${profile.weeklyHours} hours/week`,
      intentMode: 'weekly-plan',
    },
    {
      label: `Audit skill gaps (${topGap})`,
      prompt: `Audit my skill gaps for ${focusDomain} internships and recommend opportunities`,
      intentMode: 'opportunity-alerts',
    },
    {
      label: `Mock-interview me (3 questions)`,
      prompt: `Mock-interview me with 3 realistic ${profile.branch} technical questions for ${focusDomain}`,
      intentMode: 'career-coach',
    },
  ];
}

/**
 * Generates 2–3 clickable contextual follow-up prompt chips based on the latest
 * conversation turn, weak skills, weekly hours, and alternative candidate paths.
 */
export function buildSmartFollowUps(
  userPrompt: string,
  state: CareerOSState,
  readiness: ReadinessBreakdown,
  intent: AgentIntentMode,
): string[] {
  const { profile, paths, lockedPathId } = state;
  const lockedPath = paths.find((p) => p.id === lockedPathId) ?? paths[0] ?? null;
  const altPath = paths.find((p) => p.id !== lockedPath?.id) ?? paths[1];
  const weakSkill =
    readiness.missingSkills[0] ??
    lockedPath?.requiredSkills[0] ??
    'my weakest skill';
  const adjustedHours =
    profile.weeklyHours > 8
      ? Math.max(6, profile.weeklyHours - 4)
      : profile.weeklyHours + 4;
  const q = userPrompt.toLowerCase();

  const pool: string[] = [];
  if (intent === 'weekly-plan' || q.includes('hour') || q.includes('plan')) {
    pool.push(`Make this fit ${adjustedHours} hours a week`);
    pool.push(`Quiz me on my weak spot (${weakSkill})`);
    if (altPath && lockedPath) {
      pool.push(`Why ${lockedPath.title} over ${altPath.title}?`);
    }
  } else if (intent === 'opportunity-alerts') {
    pool.push(`Turn my progress into resume bullets for this`);
    pool.push(`Build a 7-day prep sprint for the top deadline`);
    pool.push(`Quiz me on ${weakSkill} before applying`);
  } else if (intent === 'ecosystem-sync') {
    pool.push(`Build my ${profile.weeklyHours}-hour 7-day fix plan`);
    pool.push(`Quiz me on my weak spot (${weakSkill})`);
    if (altPath && lockedPath) {
      pool.push(`Why ${lockedPath.title} over ${altPath.title}?`);
    }
  } else if (intent === 'career-coach') {
    pool.push(`Mock-interview me on ${lockedPath?.miniProjects[0]?.title ?? profile.branch}`);
    pool.push(`Turn my current progress into 3 ATS resume bullets`);
    pool.push(`Make a ${profile.weeklyHours}-hour weekly plan to close ${weakSkill}`);
  } else {
    pool.push(`Make this fit ${adjustedHours} hours a week`);
    pool.push(`Quiz me on my weak spot (${weakSkill})`);
    pool.push(`What are my best next opportunities right now?`);
  }

  return Array.from(new Set(pool)).slice(0, 3);
}

/**
 * Streams full mentor text progressively in natural token chunks (~16ms default)
 * with clean AbortSignal cancellation support for "Stop generating".
 */
export async function streamTextChunks(
  fullText: string,
  onChunk: (chunk: string, accumulated: string) => void,
  options?: { signal?: AbortSignal; delayMs?: number },
): Promise<string> {
  const signal = options?.signal;
  const delayMs = options?.delayMs ?? 16;
  // Split preserving whitespace and line breaks into ~2-3 word smooth bursts
  const rawTokens = fullText.match(/\S+\s*/g) ?? [fullText];
  const bursts: string[] = [];
  for (let i = 0; i < rawTokens.length; i += 2) {
    bursts.push(rawTokens.slice(i, i + 2).join(''));
  }

  let accumulated = '';
  for (let idx = 0; idx < bursts.length; idx++) {
    if (signal?.aborted) {
      break;
    }
    const piece = bursts[idx];
    accumulated += piece;
    onChunk(piece, accumulated);
    if (delayMs > 0 && idx < bursts.length - 1) {
      await new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, delayMs);
        if (signal) {
          signal.addEventListener(
            'abort',
            () => {
              window.clearTimeout(timer);
              resolve();
            },
            { once: true },
          );
        }
      });
    }
  }
  return accumulated;
}

/**
 * Generates contextual Human-in-the-Loop confirmation and cross-block navigation
 * buttons paired with an AI Career Mentor response.
 */
export function buildAgentSuggestedActions(
  userPrompt: string,
  state: CareerOSState,
  _readiness: ReadinessBreakdown,
  intent: AgentIntentMode,
  hasGeminiKey = false,
): AgentActionButton[] {
  const { profile, paths, lockedPathId, completedChecklistIds, shippedProjectIds, verifiedSkillTests } =
    state;
  const lockedPath = paths.find((p) => p.id === lockedPathId) ?? null;
  const q = userPrompt.trim().toLowerCase();
  const actions: AgentActionButton[] = [];

  if (!lockedPath) {
    if (paths[0]) {
      actions.push({
        id: `act-lock-${paths[0].id}`,
        label: `Confirm & Lock: ${paths[0].title}`,
        kind: 'lock-path',
        pathId: paths[0].id,
        pathTitle: paths[0].title,
      });
    }
    actions.push({
      id: 'act-nav-roadmap-preview',
      label: 'Send to My Roadmap',
      kind: 'navigate',
      targetView: 'roadmap',
    });
    actions.push({
      id: 'act-download-paper-pdf',
      label: 'Open Paper Roadmap PDF',
      kind: 'download-paper-pdf',
    });
    if (!hasGeminiKey && actions.length < 3) {
      actions.push({
        id: 'act-open-gemini',
        label: 'Connect Gemini API Key',
        kind: 'open-gemini-modal',
      });
    }
    return actions.slice(0, 3);
  }

  const altPathMentioned = paths.find(
    (p) =>
      p.id !== lockedPath.id &&
      (q.includes(p.title.toLowerCase()) || q.includes('switch') || q.includes('compare') || q.includes('over ')),
  );
  const nextPendingTask = lockedPath.checklist.find((c) => !completedChecklistIds.includes(c.id));
  const hasUnshippedProject = lockedPath.miniProjects.some((p) => !shippedProjectIds.includes(p.id));
  const passedTestsCount = Object.values(verifiedSkillTests).filter(
    (t) => t.score >= Math.ceil(t.total * 0.6),
  ).length;

  if (
    altPathMentioned &&
    (q.includes('switch') || q.includes('compare') || q.includes('over ') || q.includes(altPathMentioned.title.toLowerCase()))
  ) {
    actions.push({
      id: `act-switch-${altPathMentioned.id}`,
      label: `Approve Switch: Lock ${altPathMentioned.title}`,
      kind: 'lock-path',
      pathId: altPathMentioned.id,
      pathTitle: altPathMentioned.title,
    });
  }

  if (intent === 'weekly-plan') {
    actions.push({
      id: 'act-nav-studio-sprint',
      label: nextPendingTask ? `Jump to Block 3: ${nextPendingTask.title}` : 'Jump to Block 3: Learn & Upskill',
      kind: 'navigate',
      targetView: 'studio',
      studioTab: 'sprint',
    });
    actions.push({
      id: 'act-nav-roadmap',
      label: 'Send to My Roadmap',
      kind: 'navigate',
      targetView: 'roadmap',
    });
    actions.push({
      id: 'act-pdf-week',
      label: 'Open Paper Roadmap PDF',
      kind: 'download-paper-pdf',
    });
  } else if (intent === 'opportunity-alerts') {
    actions.push({
      id: 'act-nav-radar',
      label: 'Open Block 5: Discover Opportunities',
      kind: 'navigate',
      targetView: 'radar',
    });
    actions.push({
      id: 'act-nav-showcase-proj',
      label: hasUnshippedProject ? 'Build Proof in Block 4' : 'Check Role Fit in Block 7',
      kind: 'navigate',
      targetView: hasUnshippedProject ? 'showcase' : 'jobs',
    });
    actions.push({
      id: 'act-prompt-week',
      label: 'Send Prep Plan to Weekly Sprint',
      kind: 'send-prompt',
      prompt: 'Build a Weekly Action Plan around my highest-match opportunity deadline',
      intentMode: 'weekly-plan',
    });
  } else if (intent === 'ecosystem-sync') {
    const bottleneckTab: 'sprint' | 'tests' =
      passedTestsCount === 0 ? 'tests' : 'sprint';
    actions.push({
      id: `act-nav-bottleneck-${bottleneckTab}`,
      label:
        passedTestsCount === 0
          ? 'Jump to Block 3: Take Skill Test'
          : 'Jump to Block 3: Learn & Upskill',
      kind: 'navigate',
      targetView: 'studio',
      studioTab: bottleneckTab,
    });
    actions.push({
      id: 'act-nav-roadmap-sync',
      label: 'Send to My Roadmap',
      kind: 'navigate',
      targetView: 'roadmap',
    });
    actions.push({
      id: 'act-pdf-sync',
      label: 'Open Paper Roadmap PDF',
      kind: 'download-paper-pdf',
    });
  } else if (intent === 'career-coach') {
    actions.push({
      id: 'act-nav-identity',
      label: 'Open Block 6: Professional Identity',
      kind: 'navigate',
      targetView: 'identity',
    });
    actions.push({
      id: 'act-nav-coach-tests',
      label: 'Jump to Block 3: Practice Skill Tests',
      kind: 'navigate',
      targetView: 'studio',
      studioTab: 'tests',
    });
    if (!altPathMentioned && profile.interests.length > 0) {
      actions.push({
        id: 'act-retake-quiz',
        label: 'Re-check Fit via Interest Quiz',
        kind: 'open-quiz-modal',
      });
    }
  } else {
    actions.push({
      id: 'act-nav-studio-default',
      label: 'Jump to Block 3: Learn & Upskill',
      kind: 'navigate',
      targetView: 'studio',
      studioTab: 'sprint',
    });
    actions.push({
      id: 'act-nav-roadmap-default',
      label: 'Send to My Roadmap',
      kind: 'navigate',
      targetView: 'roadmap',
    });
    actions.push({
      id: 'act-pdf-default',
      label: 'Open Paper Roadmap PDF',
      kind: 'download-paper-pdf',
    });
  }

  if (!hasGeminiKey && actions.length < 3) {
    actions.push({
      id: 'act-gemini-setup',
      label: 'Connect Gemini API Key',
      kind: 'open-gemini-modal',
    });
  }

  return actions.slice(0, 3);
}

/**
 * Produces dynamic, multi-turn AI Career Agent coaching when offline or without
 * a configured Gemini API key, adapting to live state and conversation history.
 */
export function generateLocalAgentReply(
  userPrompt: string,
  state: CareerOSState,
  readiness: ReadinessBreakdown,
  alerts: ProactiveAlert[],
  explicitIntent?: AgentIntentMode,
): string {
  const {
    profile,
    paths,
    lockedPathId,
    completedChecklistIds,
    completedDeliverableKeys,
    shippedProjectIds,
    verifiedSkillTests,
    agentMessages,
  } = state;
  const lockedPath = paths.find((p) => p.id === lockedPathId) ?? null;
  const q = userPrompt.trim().toLowerCase();
  const intent = detectAgentIntent(userPrompt, explicitIntent);

  // Inspect conversation history to avoid repeating the exact same advice
  const priorAssistantMsgs = agentMessages
    .filter((m) => m.role === 'assistant')
    .slice(-6);
  const lastAssistantText = (priorAssistantMsgs[priorAssistantMsgs.length - 1]?.content ?? '').toLowerCase();
  const assistantTurnCount = priorAssistantMsgs.length;
  const isFollowUp =
    q.length <= 32 &&
    ['more', 'next', 'why', 'how', 'else', 'another', 'continue', 'detail', 'explain', 'yes', 'ok'].some((w) =>
      q.includes(w),
    );

  const rankedOpps = rankOpportunities(profile, lockedPath, readiness, shippedProjectIds);
  const matchedOpp = rankedOpps.find((o) => q.includes(o.title.toLowerCase()));
  const customNotesLine =
    profile.customDetails && profile.customDetails.length > 0
      ? ` • Added Notes: **${profile.customDetails.slice(0, 3).join(', ')}**`
      : '';
  const goalSummary = profile.goalNote.trim()
    ? `Goal note: _"${profile.goalNote.trim()}"_${customNotesLine}`
    : `Interests: **${profile.interests.slice(0, 3).join(', ') || profile.branch}**${customNotesLine}`;

  // Custom hour override detection (e.g., "Make this fit 8 hours a week")
  const explicitHoursMatch = q.match(/(\d{1,2})\s*(?:h|hr|hrs|hour|hours)\b/);
  const requestedHours = explicitHoursMatch
    ? Math.min(30, Math.max(3, Number(explicitHoursMatch[1])))
    : null;

  // 0A. Empathy & Emotional Support FIRST (never dump telemetry stats on low/stressed users)
  const isEmotionalOrOverwhelmed = [
    'feeling low',
    'feel low',
    'stressed',
    'stress',
    'anxious',
    'anxiety',
    'overwhelmed',
    'demotivated',
    'unmotivated',
    'burnout',
    'burned out',
    'burnt out',
    'tired',
    'exhausted',
    'lost',
    'confused',
    'hopeless',
    'sad',
    'depressed',
    'struggling',
    'give up',
    'giving up',
    'scared',
    'worried',
    'feeling behind',
    'falling behind',
  ].some((kw) => q.includes(kw));

  if (isEmotionalOrOverwhelmed && (!explicitIntent || explicitIntent === 'general')) {
    const firstName =
      profile.name && profile.name !== 'New Student' ? profile.name.split(' ')[0] : 'friend';
    const tinyStep = lockedPath?.checklist.find((c) => !completedChecklistIds.includes(c.id))
      ? `open **${lockedPath.checklist.find((c) => !completedChecklistIds.includes(c.id))!.title}** and spend just **15 quiet minutes** reading step one`
      : `read one simple summary of **${paths[0]?.title ?? 'your top matched path'}** with zero pressure to lock anything today`;

    return [
      `Hey ${firstName}, I hear you—and thank you for saying that out loud instead of bottling it up.`,
      ``,
      `Feeling low, stressed, or behind in **${profile.stage}** (${profile.branch}) happens to almost every strong engineer at some point. Real progress is not a straight line, and having a rough day doesn't mean you're failing—it usually just means your brain has been carrying too much uncertainty at once.`,
      ``,
      `You don't need a massive 10-hour marathon today. Let's shrink things down to **one tiny 15-minute low-pressure step**:`,
      `- Grab a glass of water, close the 10 open browser tabs, and just ${tinyStep}.`,
      `- Stop there when the 15 minutes are up. Showing up lightly on hard days keeps your confidence alive without burning you out.`,
      ``,
      `> **Mentor Check-In:** What's weighing on you most right now—college exams, feeling unsure which path fits you, or feeling stuck on a concept? Tell me in one line and we'll untangle just that piece together.`,
    ].join('\n');
  }

  // 0B. Warm Natural Greeting / Casual Conversational Check-In
  const isSimpleGreeting =
    q.length <= 36 &&
    ['hi', 'hello', 'hey', 'hii', 'yo', 'good morning', 'good afternoon', 'good evening', 'how are you', "what's up", 'whats up', 'thanks', 'thank you'].some(
      (g) => q === g || q.startsWith(`${g} `) || q.startsWith(`${g}!`) || q.startsWith(`${g},`),
    );

  if (isSimpleGreeting && (!explicitIntent || explicitIntent === 'general')) {
    const firstName =
      profile.name && profile.name !== 'New Student' ? profile.name.split(' ')[0] : 'there';
    const trackContext = lockedPath
      ? `You're currently working toward **${lockedPath.title}** alongside **${profile.stage}**.`
      : `Right now we have your **${profile.stage}** (${profile.branch}) profile ready whenever you want to narrow down your path.`;

    return [
      `Hey ${firstName}! Good to see you here.`,
      ``,
      `${trackContext} Think of me like an older friend who has already been through technical rounds, tough semesters, and late-night debugging.`,
      ``,
      `What would feel most helpful right now—talking through a doubt on your mind, planning a realistic **${profile.weeklyHours}-hour** week around classes, or trying a light practice question?`,
    ].join('\n');
  }

  if (!lockedPath) {
    if (matchedOpp) {
      return [
        `### Application Plan — ${matchedOpp.title} (${matchedOpp.matchScore}% Match)`,
        `- **Profile Context:** ${profile.name} • ${profile.stage} (${profile.branch}) • ${profile.weeklyHours} hrs/week`,
        `- **Status right now:** **${matchedOpp.readinessStatus}** (${matchedOpp.effortTimeline} • Deadline: ${matchedOpp.deadlineLabel})`,
        `- **Why it fits:** ${matchedOpp.whyApplyNow}`,
        `- **Next step (you decide):** Click **Confirm & Lock: ${paths[0]?.title ?? 'Path #1'}** below—or run the **7-Question Interest Quiz**—so your weekly sprint aligns with this target.`,
        `- **What to finish before applying:** ${matchedOpp.whatToPolish}`,
      ].join('\n');
    }

    if (intent === 'opportunity-alerts') {
      return [
        `### Opportunity Radar & Deadline Digest (${profile.stage} • ${profile.branch})`,
        `Here are your top 3 live matches right now (Readiness: **${readiness.total}%**):`,
        ``,
        ...rankedOpps.slice(0, 3).map(
          (opp, i) =>
            `${i + 1}. **${opp.title}** (${opp.type} • **${opp.matchScore}% match** • _${opp.readinessStatus}_ • ${opp.deadlineLabel}) — _Prep:_ ${opp.whatToPolish}`,
        ),
        ``,
        `**Human-in-the-Loop Next Step:** Approve locking **${paths[0]?.title ?? 'your top path'}** below so CareerSort unlocks tailored project proof for these deadlines.`,
      ].join('\n');
    }

    if (intent === 'weekly-plan') {
      const hrs = Math.max(4, profile.weeklyHours);
      const topCandidate = paths[0];
      return [
        `### Starter ${hrs}-Hour Weekly Action Plan (${profile.stage} • ${profile.branch})`,
        `You haven't locked a career path yet, so this week focuses on choosing cleanly without wasting study hours:`,
        ``,
        `- **Days 1–2 (${Math.max(1, Math.round(hrs * 0.25))}h):** Run the **7-Question Interest Quiz** or compare your top candidate **${topCandidate?.title ?? 'Path #1'}** (${topCandidate?.fitScore ?? 88}% fit) against its 12-Month Reality Check.`,
        `- **Days 3–5 (${Math.max(2, Math.round(hrs * 0.5))}h):** Brush up on **${topCandidate?.requiredSkills.slice(0, 2).join(' & ') || profile.branch}** alongside your ${profile.stage} classes.`,
        `- **Days 6–7 (${Math.max(1, hrs - Math.round(hrs * 0.25) - Math.round(hrs * 0.5))}h):** Lock 1 path using the confirmation button below and pass your first 3-question Skill Test in Sprint Studio.`,
      ].join('\n');
    }

    if (q.includes('quiz') || q.includes('choose') || q.includes('compare') || intent === 'career-coach') {
      return [
        `### Choosing Between Your Top 3 ${profile.branch} Paths`,
        `${goalSummary} • Strengths: **${profile.strengths.slice(0, 2).join(', ') || 'Problem solving'}**`,
        ``,
        ...paths.map(
          (p, i) =>
            `${i + 1}. **${p.title}** (${p.fitScore}% fit) — ${p.tagline} _Watch out for: ${p.antiFitWarningTitle.replace('12-Month Reality Check: ', '')}._`,
        ),
        ``,
        `**Approve Your Choice:** Click **Confirm & Lock** below to commit to **${paths[0]?.title ?? 'Path #1'}**, or launch the **7-Question Interest Quiz** to score these empirically.`,
      ].join('\n');
    }

    if (intent === 'ecosystem-sync') {
      return [
        `### Progress & Ecosystem Sync (${profile.name} • ${profile.stage})`,
        `Your profile tracks **${profile.branch}** at **${profile.weeklyHours} hrs/week** with **${profile.currentSkills.length} known skills** and Readiness at **${readiness.total}%**.`,
        ``,
        `**Single Highest-Leverage Bottleneck:** No main career path is locked yet, so your weekly sprint tasks and project proofs are still unscheduled.`,
        `1. Review your #1 fit (**${paths[0]?.title ?? 'top path'}**, **${paths[0]?.fitScore ?? 90}% match**) using the confirmation button below.`,
        `2. Or explore the paths in **Discover your career** (Block 1) and run the 7-question quiz.`,
        `3. Once locked, use **Weekly Action Plan**, **Opportunity Radar & Alerts**, or **Career & Identity Coach** anytime.`,
      ].join('\n');
    }

    // Conversational response for any freeform question before a path is locked
    const topPath = paths[0];
    return [
      `Let's talk through _"${userPrompt.trim()}"_ based on where you are right now in **${profile.stage}** (${profile.branch}).`,
      ``,
      `With around **${profile.weeklyHours} hrs/week** free outside classes${customNotesLine ? ` (${profile.customDetails?.slice(0, 2).join(', ')})` : ''}, the smartest rule is simple: don't try to learn five disconnected topics at once. Right now your profile leans closest toward **${topPath?.title ?? 'your #1 matched track'}** because ${topPath?.whyItFits?.toLowerCase() ?? 'it balances core fundamentals with practical proof.'}`,
      ``,
      `If you want, lock **${topPath?.title ?? 'Path #1'}** below so we can build a concrete week-by-week plan—or tell me what part of this question matters most to you right now and we'll dig straight into that.`,
    ].join('\n');
  }

  const doneChecklist = lockedPath.checklist.filter((c) => completedChecklistIds.includes(c.id));
  const pendingChecklist = lockedPath.checklist.filter((c) => !completedChecklistIds.includes(c.id));
  const shippedProjects = lockedPath.miniProjects.filter((p) => shippedProjectIds.includes(p.id));
  const deliverablesDoneCount = completedDeliverableKeys.filter((k) =>
    k.startsWith(`${lockedPath.id}::`),
  ).length;
  const totalDeliverablesCount = lockedPath.roadmapPhases.reduce(
    (sum, ph) => sum + ph.deliverables.length,
    0,
  );
  const topPending = pendingChecklist.slice(0, 2);
  const nextAltPending = pendingChecklist[2] ?? pendingChecklist[1] ?? pendingChecklist[0];
  const targetProject =
    lockedPath.miniProjects.find((p) => !shippedProjectIds.includes(p.id)) ??
    lockedPath.miniProjects[0];
  const altProject =
    lockedPath.miniProjects[1] && lockedPath.miniProjects[1].id !== targetProject.id
      ? lockedPath.miniProjects[1]
      : lockedPath.miniProjects[0];
  const passedTestsCount = Object.values(verifiedSkillTests).filter(
    (t) => t.score >= Math.ceil(t.total * 0.6),
  ).length;

  // 1. Specific Opportunity Application Strategy OR Opportunity Radar & Alerts Quick Action
  if (matchedOpp || intent === 'opportunity-alerts') {
    if (matchedOpp || q.includes('application strategy') || q.includes('applying to')) {
      const opp = matchedOpp ?? rankedOpps[0];
      const missingOppSkills = opp.focusSkills.filter(
        (fs) => !readiness.matchedSkills.some((ms) => normalizeToken(ms) === normalizeToken(fs)),
      );
      const matchingSprintTasks = pendingChecklist.filter((c) =>
        opp.focusSkills.some((fs) => normalizeToken(fs) === normalizeToken(c.skillTag)),
      );

      return [
        `### Application Strategy — ${opp.title}`,
        `- **Match Score:** **${opp.matchScore}%** • **Status:** **${opp.readinessStatus}** (${opp.effortTimeline} • ${opp.deadlineLabel})`,
        `- **Why you fit (${profile.stage}):** ${opp.whyApplyNow}`,
        ``,
        `**Action Checklist Before Applying:**`,
        `1. **Skills (${missingOppSkills.length > 0 ? `Learn ${missingOppSkills.join(', ')}` : 'Core skills covered!'}):** ${
          matchingSprintTasks.length > 0
            ? `Finish **${matchingSprintTasks[0].title}** (${matchingSprintTasks[0].estimatedHours}h) in Sprint & Proof Studio.`
            : missingOppSkills.length > 0
              ? `Review ${missingOppSkills.join(' & ')} fundamentals and pass its 3-question Skill Test.`
              : `Pass one quick Skill Test in Sprint & Proof Studio to verify your fundamentals.`
        }`,
        `2. **Project Proof (${shippedProjects.length}/${lockedPath.miniProjects.length} finished):** ${
          shippedProjects.length === 0
            ? `Build and mark **${targetProject.title}** as finished, then paste its summary into your application.`
            : `Lead with **${shippedProjects[0].title}** and include your working demo/repo link.`
        }`,
        `3. **Submission Timing:** Allocate **${Math.min(6, profile.weeklyHours)} focused hours** to ${
          opp.requiresProjectProof && shippedProjects.length === 0
            ? `finishing Project #1`
            : `polishing your README & checklist`
        }, then apply intentionally.`,
      ].join('\n');
    }

    const alreadyShowedOppDigest = lastAssistantText.includes('opportunity radar & deadline alerts');
    if (alreadyShowedOppDigest && assistantTurnCount > 0) {
      const targetOpp = rankedOpps[1] ?? rankedOpps[0];
      return [
        `### Deep-Dive Prep: ${targetOpp.title} & Alert Action Plan`,
        `Moving one layer deeper from the overview—here is how to turn **${targetOpp.matchScore}%** match into an interview or shortlist:`,
        ``,
        `- **Eligibility & Timing:** ${targetOpp.effortTimeline} • Window: **${targetOpp.deadlineLabel}** (${targetOpp.readinessStatus}).`,
        `- **What Reviewers Screen For:** Proof of **${targetOpp.focusSkills.join(', ')}** + ${
          targetOpp.requiresProjectProof
            ? `a finished artifact like **${(shippedProjects[0] ?? targetProject).title}**.`
            : `verified fundamentals in your branch (${profile.branch}).`
        }`,
        `- **Next Prep Step:** ${targetOpp.whatToPolish}`,
        alerts[0] ? `- **Active Ecosystem Alert (${alerts[0].title}):** ${alerts[0].message}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    }

    const readyCount = rankedOpps.filter((o) => o.readinessStatus === 'Ready Now').length;
    return [
      `### Opportunity Radar & Deadline Alerts (${profile.name} • ${readiness.total}% Ready)`,
      `Tracked **${rankedOpps.length} matches** for **${lockedPath.title}** (${readyCount} _Ready Now_):`,
      ``,
      ...rankedOpps.slice(0, 3).map(
        (opp, idx) =>
          `${idx + 1}. **${opp.title}** (${opp.organizer}) — **${opp.matchScore}% match** • _${opp.readinessStatus}_ • Deadline: **${opp.deadlineLabel}**\n   - _Prep move:_ ${opp.whatToPolish}`,
      ),
      ``,
      alerts.length > 0
        ? `**Automated Alert — ${alerts[0].title}:** ${alerts[0].message}`
        : `**Automated Alert:** No pacing warnings right now—open Opportunity Radar below to pick your top target.`,
    ].join('\n');
  }

  // 2. Weak-Spot Quiz & Practice Check
  if (q.includes('weak spot') || q.includes('quiz me')) {
    const weakSkill = readiness.missingSkills[0] ?? lockedPath.requiredSkills[0];
    const questions = buildInterviewQuestions(
      profile.branch,
      readiness.matchedSkills,
      readiness.missingSkills,
    );
    return [
      `### Mentor Diagnostic Quiz — Weak Spot: ${weakSkill}`,
      `Let's pressure-test **${weakSkill}** right now before it blocks an internship screening for **${profile.name}**:`,
      ``,
      `1. **Concept Check:** Explain **${weakSkill}** in plain terms to a teammate and name one mistake beginners usually make with it.`,
      `2. **Applied Scenario:** ${questions[0]}`,
      `3. **Execution Check:** Open **${topPending[0]?.title ?? lockedPath.checklist[0].title}** and predict what edge case could fail first.`,
      ``,
      `> **Mentor Tip:** Reply with your 2-sentence answer to Question 1, or click **Jump to Block 3: Learn & Upskill** to take the scored 3-question Skill Test.`,
    ].join('\n');
  }

  // 3. Compare Paths / Doubt / Switching ("Why this over AI/ML?")
  if (
    q.includes('compare') ||
    q.includes('switch') ||
    q.includes('other path') ||
    q.includes('alternative') ||
    q.includes('doubt') ||
    q.includes('reality check') ||
    q.includes('why this over') ||
    q.includes('over ai')
  ) {
    const others = paths.filter((p) => p.id !== lockedPath.id);
    const comparedAlt = others[0];
    return [
      `### Mentor Trade-Off Check: Why ${lockedPath.title}${comparedAlt ? ` vs. ${comparedAlt.title}` : ''}`,
      `${profile.name}, with **${profile.weeklyHours} hrs/week** in **${profile.stage} (${profile.branch})**, here is the honest trade-off:`,
      ``,
      `- **Why ${lockedPath.title} (${lockedPath.fitScore}% fit) leads right now:** ${lockedPath.whyItFits}`,
      ...others.map(
        (alt) =>
          `- **Compared to ${alt.title} (${alt.fitScore}% fit):** ${alt.tagline} _Requires extra focus on ${alt.requiredSkills.slice(0, 3).join(', ')}._`,
      ),
      `- **Reality Guardrail:** ${lockedPath.antiFitWarning}`,
      ``,
      `> **Mentor Tip:** Switching early resets momentum—finish **${targetProject.title}** first unless your core excitement truly sits in **${comparedAlt?.title ?? 'another track'}** (if so, confirm the switch button below).`,
    ].join('\n');
  }

  // 3. Resume & Portfolio Bullets OR Career & Identity Coach
  if (
    intent === 'career-coach' ||
    q.includes('resume') ||
    q.includes('cv') ||
    q.includes('bullet') ||
    q.includes('pitch') ||
    q.includes('portfolio') ||
    q.includes('linkedin') ||
    q.includes('github') ||
    q.includes('interview') ||
    q.includes('viva') ||
    q.includes('mock')
  ) {
    const skillsList =
      readiness.matchedSkills.slice(0, 5).join(', ') ||
      profile.currentSkills.join(', ') ||
      lockedPath.requiredSkills.slice(0, 3).join(', ');
    const leadProject = shippedProjects[0] ?? targetProject;
    const secondProject =
      shippedProjects[1] ??
      (altProject.id !== leadProject.id ? altProject : null);

    // Explicit interview/viva query OR follow-up rotation after bullets/pitch
    const wantsInterview =
      q.includes('interview') ||
      q.includes('viva') ||
      q.includes('mock') ||
      q.includes('question') ||
      q.includes('technical round') ||
      q.includes('hr');

    if (wantsInterview) {
      const questions = buildInterviewQuestions(
        profile.branch,
        readiness.matchedSkills,
        readiness.missingSkills,
      );
      return [
        `### Interview & Technical Prep (${lockedPath.title} • ${profile.stage})`,
        `Based on your **${readiness.total}%** readiness, **${passedTestsCount}** verified skill check(s), and **${profile.branch}** track, expect questions like these:`,
        ``,
        ...questions.map((item, idx) => `${idx + 1}. ${item}`),
        ``,
        `**How to Stand Out in the Last 5 Minutes:**`,
        `- Demo **${leadProject.title}** (state the problem, one engineering trade-off, and how you tested edge cases).`,
        `- ${
          readiness.missingSkills.length > 0
            ? `Review **${readiness.missingSkills[0]}** in **Sprint & Proof Studio** and pass its 3-question Skill Test before screening.`
            : `Core skills are covered—practice delivering your project walkthrough in under 90 seconds.`
        }`,
      ].join('\n');
    }

    const alreadyShowedPitch = lastAssistantText.includes('30-second intro');
    const alreadyShowedBullets = lastAssistantText.includes('ready-to-paste resume');

    if (alreadyShowedBullets && !q.includes('bullet') && !q.includes('resume')) {
      const questions = buildInterviewQuestions(
        profile.branch,
        readiness.matchedSkills,
        readiness.missingSkills,
      );
      return [
        `### Career & Identity Coach — Interview Mock (${profile.name} • ${profile.branch})`,
        `Since we already drafted your resume bullets, let's stress-test your **${lockedPath.title}** readiness with live questions:`,
        ``,
        ...questions.slice(0, 2).map((item, idx) => `${idx + 1}. ${item}`),
        `- **Direction Alignment:** ${goalSummary}. Does **${targetProject.title}** reflect the exact kind of work you want to showcase this semester?`,
        ``,
        `**Next Step:** Test yourself on **Skill Tests & Practice** in Sprint Studio, or reply with your answer to Question 1 for feedback.`,
      ].join('\n');
    }

    if (alreadyShowedPitch || q.includes('resume') || q.includes('bullet') || q.includes('cv')) {
      return [
        `### Resume & Portfolio Bullets (${profile.name} • ${lockedPath.title})`,
        ``,
        `**Headline / Objective:**`,
        `> ${profile.stage} ${profile.branch} student specializing in **${lockedPath.title}** (${skillsList}).`,
        ``,
        `**Ready-to-Paste Resume Project Bullets:**`,
        `> • **${leadProject.title}:** ${leadProject.pitchBlurb} _Stack: ${leadProject.techStack.join(', ')}._`,
        secondProject
          ? `> • **${secondProject.title}:** ${secondProject.pitchBlurb} _Stack: ${secondProject.techStack.join(', ')}._`
          : `> • **Technical Verification:** Passed ${passedTestsCount} skill check(s) and completed ${doneChecklist.length}/${lockedPath.checklist.length} sprint labs in ${lockedPath.title}.`,
        ``,
        `**Strongest Upgrade Right Now:** ${
          shippedProjects.length === 0
            ? `Finish **${leadProject.title}** and attach 1 screenshot + quantified result before sending your resume.`
            : `Pin **${leadProject.title}** at the top of your portfolio and attach it when applying to **${rankedOpps[0]?.title ?? 'top opportunities'}**.`
        }`,
      ].join('\n');
    }

    return [
      `### Career & Identity Coach (${profile.name} • ${profile.stage})`,
      `**Evolving Profile Fit:** ${goalSummary} • Strengths: **${profile.strengths.slice(0, 3).join(', ') || 'Analytical thinking'}** • Path: **${lockedPath.title}** (${lockedPath.fitScore}% fit).`,
      ``,
      `**30-Second Intro (for interviews, LinkedIn, or cold emails):**`,
      `> "I'm a ${profile.stage} ${profile.branch} student focused on **${lockedPath.title}**. I've built practical foundations in **${skillsList}** and ${
        shippedProjects.length > 0
          ? `shipped **${shippedProjects.map((p) => p.title).join(' & ')}**`
          : `am building **${targetProject.title}**`
      } to solve real problems with verifiable proof."`,
      ``,
      `**Featured Proof Line:**`,
      `> • ${leadProject.pitchBlurb} (${leadProject.techStack.join(', ')})`,
      ``,
      `**Coach Follow-ups:** Click **Career & Identity Coach** again or ask for **"resume bullets"** or **"mock interview questions"**.`,
    ].join('\n');
  }

  // 4. Specific Skill Mentioned in Prompt (or Test / Study Resource Request)
  const mentionedSkillItem = lockedPath.checklist.find((item) => {
    const tagLow = item.skillTag.toLowerCase();
    return q.includes(tagLow) || tagLow.split(/[\s/]+/).some((part) => part.length >= 3 && q.includes(part));
  });
  if (
    mentionedSkillItem ||
    q.includes('resource') ||
    q.includes('study') ||
    q.includes('test') ||
    q.includes('quiz') ||
    q.includes('learn')
  ) {
    const targetItem = mentionedSkillItem ?? topPending[0] ?? lockedPath.checklist[0];
    const isDone = completedChecklistIds.includes(targetItem.id);
    const resNames = targetItem.resources.map((r) => `**${r.title}** (${r.kind}, ${r.estimatedMinutes}m)`).join(' and ');
    return [
      `### Skill & Study Guide — ${targetItem.skillTag}`,
      `- **Status in your Sprint:** ${isDone ? 'Checked off ✓' : `Up next (${targetItem.weekLabel}, ~${targetItem.estimatedHours}h)`}`,
      `- **Why it matters for ${lockedPath.title}:** ${targetItem.whyItMatters}`,
      `- **Best curated resources in Sprint Studio:** ${resNames}.`,
      `- **How to verify it:** Open the **Skill Tests & Practice** tab in Sprint & Proof Studio and pass the 3-question check to boost your Readiness %.`,
    ].join('\n');
  }

  // 5. Weekly Action Plan Quick Action / Custom-Hour Focus Plan
  if (intent === 'weekly-plan' || requestedHours !== null) {
    const budget = requestedHours ?? Math.min(24, Math.max(4, profile.weeklyHours));
    const learnHours = Math.max(1, Math.round(budget * 0.45));
    const buildHours = Math.max(2, budget - learnHours);
    const taskA = topPending[0];
    const taskB = topPending[1];
    const alreadyShowedPlan =
      requestedHours === null &&
      (lastAssistantText.includes('weekly action plan') || lastAssistantText.includes('7-day plan'));

    if (alreadyShowedPlan && assistantTurnCount > 0) {
      const stretchSkill = readiness.missingSkills[1] ?? readiness.missingSkills[0] ?? lockedPath.requiredSkills[0];
      return [
        `### Week 2 Progression Plan (${budget} hrs/week • ${profile.branch})`,
        `Building cleanly on Week 1—protect your **${profile.stage}** coursework while compounding **${lockedPath.title}**:`,
        ``,
        `- **Days 1–3 (${learnHours}h):** Deepen **${stretchSkill}** via **${nextAltPending?.title ?? 'your next pending lab'}** (~${nextAltPending?.estimatedHours ?? 3}h).`,
        `- **Days 4–6 (${Math.max(2, buildHours - 1)}h):** Push **${targetProject.title}** toward verification: _"${targetProject.buildSteps[targetProject.buildSteps.length - 1]}"_`,
        `- **Day 7 (1h):** Publish your project README summary, pass 1 Skill Test, and re-check **${rankedOpps[0]?.title ?? 'Discover Opportunities'}**.`,
        ``,
        `> **Mentor Tip:** Consistency at ${budget} hrs/week beats a 20-hour weekend cram every single month.`,
      ].join('\n');
    }

    return [
      `### Your ${budget}-Hour Weekly Action Plan (${lockedPath.title})`,
      `Calibrated for **${profile.name}** at **${budget} hrs/week** around **${profile.stage} (${profile.branch})**${customNotesLine}:`,
      ``,
      `- **Days 1–2 (${Math.max(1, Math.round(learnHours / 2))}h):** ${
        taskA
          ? `Complete **${taskA.title}** (${taskA.skillTag}, ~${taskA.estimatedHours}h) using curated guides in Block 3.`
          : `Pass 1 Skill Readiness Test in Block 3 (Learn & Upskill).`
      }`,
      `- **Days 3–4 (${Math.max(1, Math.round(buildHours * 0.5))}h):** Execute Steps 1–2 of **${targetProject.title}**: _"${targetProject.buildSteps[0]}"_`,
      `- **Days 5–6 (${Math.max(1, budget - Math.round(learnHours / 2) - Math.max(1, Math.round(buildHours * 0.5)) - 1)}h):** ${
        taskB
          ? `Tackle **${taskB.title}** (${taskB.skillTag}) and apply it straight inside your mini-project.`
          : `Finish building **${targetProject.title}** and test edge cases.`
      }`,
      `- **Day 7 (1h):** Take a 3-question Skill Test, tick completed tasks, and review **${rankedOpps[0]?.title ?? 'top opportunities'}** (${rankedOpps[0]?.matchScore ?? 75}% match).`,
      ``,
      `> **Mentor Tip:** Download your Offline Paper Roadmap PDF below if you want to check these off away from screens.`,
    ].join('\n');
  }

  // 6. Progress & Ecosystem Sync / Readiness Audit
  if (intent === 'ecosystem-sync') {
    const topAlert = alerts[0];
    if (
      (isFollowUp || lastAssistantText.includes('progress & ecosystem sync')) &&
      (lastAssistantText.includes('ecosystem sync') || lastAssistantText.includes('readiness check'))
    ) {
      return [
        `### Deeper Readiness Breakdown — Next +15% Leverage`,
        `1. **Fastest verification gain:** Pass ${Math.max(1, 2 - passedTestsCount)} more 3-question check(s) in **Skill Tests & Practice**.`,
        `2. **Highest-leverage build step:** ${
          topPending[0]
            ? `Finish **${topPending[0].title}** (~${topPending[0].estimatedHours}h) and complete **${targetProject.buildSteps[0]}** on **${targetProject.title}**.`
            : `Mark **${targetProject.title}** as Finished in Sprint & Proof Studio.`
        }`,
        `3. **Unlocked Radar Impact:** Raises your fit for **${rankedOpps[0]?.title}** (currently **${rankedOpps[0]?.matchScore}%** • ${rankedOpps[0]?.deadlineLabel}).`,
      ].join('\n');
    }

    const singleBottleneck =
      shippedProjects.length === 0
        ? `**0 finished proof projects** — shipping **${targetProject.title}** unlocks project proof points (+20 max) and strengthens applications.`
        : passedTestsCount === 0
          ? `**0 verified Skill Tests** — passing a quick 3-question check immediately validates **${readiness.missingSkills[0] ?? lockedPath.requiredSkills[0]}**.`
          : pendingChecklist.length > 0
            ? `**${pendingChecklist[0].title}** (${pendingChecklist[0].skillTag}) — clearing this advances both checklist score and skill readiness.`
            : `Apply to **${rankedOpps[0]?.title ?? 'your top matched opportunity'}** while your readiness is **${readiness.total}%**.`;

    return [
      `### Progress & Ecosystem Sync — ${lockedPath.title}`,
      `- **Overall Readiness:** **${readiness.total}%** (Skills/Tests: ${readiness.skillsMatchScore}/30 • Sprint Tasks: ${readiness.checklistScore}/35 • Projects: ${readiness.proofScore}/20 • Roadmap: ${readiness.roadmapScore}/15)`,
      `- **Clarity & Roadmap:** **${deliverablesDoneCount}/${totalDeliverablesCount}** phase deliverables completed`,
      `- **Sprint & Proof Studio:** **${doneChecklist.length}/${lockedPath.checklist.length}** learning tasks • **${passedTestsCount}** Skill Test(s) passed${readiness.verifiedTestsCount > 0 ? ` (${readiness.verifiedTestScoreAvg}% avg)` : ''} • **${shippedProjects.length}/${lockedPath.miniProjects.length}** projects finished`,
      `- **Opportunity Radar:** Top match **${rankedOpps[0]?.title ?? 'Pending'}** (**${rankedOpps[0]?.matchScore ?? 0}%** • _${rankedOpps[0]?.readinessStatus ?? 'Stretch'}_)`,
      ``,
      `**Single Highest-Leverage Bottleneck:** ${singleBottleneck}`,
      topAlert ? `**Active Alert (${topAlert.title}):** ${topAlert.message}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  // 7. Dynamic Contextual Response for Any Freeform Question or Follow-up
  const nextTaskFocus = topPending[assistantTurnCount % Math.max(1, topPending.length)] ?? topPending[0];
  const nextOpp = rankedOpps[assistantTurnCount % Math.max(1, Math.min(3, rankedOpps.length))] ?? rankedOpps[0];
  const focusStepIdx = assistantTurnCount % Math.max(1, targetProject.buildSteps.length);

  if (isFollowUp && lastAssistantText) {
    return [
      `### Going One Step Further (${lockedPath.title})`,
      `Picking up from our last message—here is the next concrete move for your **${profile.stage}** schedule (**${profile.weeklyHours} hrs/wk**):`,
      ``,
      `- **Targeted task:** ${nextTaskFocus ? `Open **${nextTaskFocus.title}** (${nextTaskFocus.skillTag}, ~${nextTaskFocus.estimatedHours}h) in Sprint & Proof Studio.` : `Review your 4-Step Roadmap deliverables.`}`,
      `- **Project action:** On **${targetProject.title}**, execute Step ${focusStepIdx + 1}: _"${targetProject.buildSteps[focusStepIdx]}"_`,
      `- **Opportunity link:** Directly lifts your readiness for **${nextOpp?.title ?? 'your top match'}** (**${nextOpp?.matchScore ?? 75}%** match).`,
      ``,
      `Use the buttons below to jump straight to that module, or ask for **interview questions**, **resume bullets**, or a **Weekly Action Plan**.`,
    ].join('\n');
  }

  return [
    `Thinking through _"${userPrompt.trim()}"_ with your **${profile.stage}** (${profile.branch}) schedule in mind:`,
    ``,
    `For your **${lockedPath.title}** track at **${profile.weeklyHours} hrs/week**, the cleanest move right now is ${
      nextTaskFocus
        ? `focusing on **${nextTaskFocus.title}** (${nextTaskFocus.skillTag}), because ${nextTaskFocus.whyItMatters.toLowerCase()}`
        : `turning what you've already studied into a finished version of **${targetProject.title}**`
    }.`,
    ``,
    `Pair that with one small practical build step on **${targetProject.title}** (*"${targetProject.buildSteps[focusStepIdx]}"*) instead of chasing _${lockedPath.antiFitWarningTitle.replace('12-Month Reality Check: ', '')}_.`,
    ``,
    `> **Mentor Tip:** Once that piece feels solid, it directly boosts your application fit for **${nextOpp?.title ?? 'your top opportunities'}**—and feel free to ask a follow-up if you want to adjust hours or test your understanding.`,
  ].join('\n');
}

