/**
 * Core domain types for CareerSort's student profile, career blueprints,
 * sprint proof tracking, opportunity matching, and AI Career Agent state.
 *
 * @module types/careeros
 */

/** Top-level multi-stage application flow step. */
export type AppFlowStage = 'landing' | 'intake' | 'hub';

/** Supported academic year or stage across school, diploma, UG, PG, and non-traditional tracks. */
export type StudentStage =
  | 'Class 10 (Stream & Career Discovery)'
  | 'Class 11–12 / Intermediate (MPC / BiPC / MEC)'
  | 'Diploma / Polytechnic'
  | 'B.Tech 1st Year'
  | 'B.Tech 2nd Year'
  | 'B.Tech 3rd Year'
  | 'B.Tech 4th Year (Placement & Final Capstone)'
  | 'Undergraduate (B.Sc. / B.Com / BBA / BA / BCA)'
  | 'Postgraduate (M.Tech / MCA / MBA / M.Sc.)'
  | 'Skill / Career Switcher / Non-Traditional';

/** Student's preferred weekly pacing and exploration style. */
export type RiskPacePreference =
  | 'Steady & Foundational'
  | 'Balanced Growth'
  | 'Fast-Track & High-Risk';

/** Active top-level workspace view identifier (8-block Career Ecosystem Hub + drill-downs). */
export type ActiveView =
  | 'dashboard'
  | 'clarity'
  | 'roadmap'
  | 'studio'
  | 'showcase'
  | 'radar'
  | 'identity'
  | 'jobs'
  | 'agent';

/** Student profile captured in intake/editor and synced across all 8 ecosystem blocks. */
export interface StudentProfile {
  name: string;
  stage: StudentStage;
  branch: string;
  yearOrSemester?: string;
  interests: string[];
  strengths: string[];
  currentSkills: string[];
  weeklyHours: number;
  riskPreference: RiskPacePreference;
  budgetConstraint?: string;
  targetMode?: string;
  targetTimeline?: string;
  goalNote: string;
  customDetails?: string[];
}

/** Single milestone phase within a 4-step career roadmap. */
export interface RoadmapPhase {
  phaseNumber: 1 | 2 | 3 | 4;
  title: string;
  durationLabel: string;
  focus: string;
  deliverables: string[];
}

/** Curated learning guide linked to a weekly checklist skill tag. */
export interface StudyResource {
  id: string;
  title: string;
  provider: string;
  kind: 'Official Docs' | 'Interactive Lab' | 'Practice Track' | 'Reference Guide';
  estimatedMinutes: number;
  difficulty: 'Beginner' | 'Intermediate';
  url: string;
  summary: string;
}

/** Actionable weekly learning task inside Sprint & Proof Studio. */
export interface ChecklistItem {
  id: string;
  title: string;
  category: 'Core Foundations' | 'Applied Stack' | 'System & Craft' | 'Proof & Visibility';
  weekLabel: string;
  estimatedHours: number;
  skillTag: string;
  whyItMatters: string;
  resources: StudyResource[];
}

/** Single multiple-choice question inside a 3-question skill check. */
export interface SkillQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

/** Short interactive skill verification test inside Sprint & Proof Studio. */
export interface SkillTest {
  id: string;
  skillTag: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate';
  estimatedMinutes: number;
  questions: SkillQuizQuestion[];
}

/** Persisted score record when a student verifies a Skill Test. */
export interface VerifiedTestRecord {
  testId: string;
  skillTag: string;
  score: number;
  total: number;
  verifiedAt: string;
}

/** Guided proof-of-work mini-project with step tracking and pitch summary. */
export interface MiniProject {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Stretch';
  estimatedHours: number;
  problemSolved: string;
  techStack: string[];
  buildSteps: string[];
  pitchBlurb: string;
}

/** Personalized career path recommendation with roadmap, reality check, and sprints. */
export interface CareerPathOption {
  id: string;
  title: string;
  tagline: string;
  fitScore: number;
  whyItFits: string;
  antiFitWarningTitle: string;
  antiFitWarning: string;
  requiredSkills: string[];
  roadmapPhases: RoadmapPhase[];
  checklist: ChecklistItem[];
  miniProjects: MiniProject[];
  source: 'local' | 'gemini';
}

/** Category of external student opportunity surfaced in Opportunity Radar. */
export type OpportunityType =
  | 'Hackathon'
  | 'Buildathon'
  | 'Ideathon'
  | 'Internship'
  | 'Fellowship'
  | 'Workshop'
  | 'Skill Challenge';

/** Application tracking lifecycle stage in Block 7 (Get Internships & Jobs). */
export type ApplicationStatus = 'None' | 'Saved' | 'Applied' | 'Interview' | 'Offer';

/** Catalog template describing an opportunity before live readiness scoring. */
export interface OpportunityTemplate {
  id: string;
  title: string;
  organizer: string;
  type: OpportunityType;
  pathTags: string[];
  targetBranches?: string[];
  stageBand?: 'school' | 'btech-early' | 'btech-senior' | 'all';
  minReadiness: number;
  idealReadiness: number;
  effortTimeline: string;
  deadlineLabel: string;
  baseSummary: string;
  focusSkills: string[];
  requiresProjectProof: boolean;
  eligibilityNote?: string;
}

/** Opportunity enriched with live student match %, readiness tier, and prep actions. */
export interface RankedOpportunity extends OpportunityTemplate {
  matchScore: number;
  readinessStatus: 'Ready Now' | 'Stretch — Polish First' | 'Build Foundation First';
  whyApplyNow: string;
  whatToPolish: string;
}

/** Weighted breakdown of student Career Readiness (0–100%). */
export interface ReadinessBreakdown {
  total: number;
  skillsMatchScore: number; // out of 30
  checklistScore: number; // out of 35
  proofScore: number; // out of 20
  roadmapScore: number; // out of 15
  matchedSkills: string[];
  missingSkills: string[];
  verifiedTestsCount: number;
  verifiedTestScoreAvg: number;
}

/** Proactive bottleneck or pacing alert surfaced on the Dashboard and AI Agent rail. */
export interface ProactiveAlert {
  id: string;
  severity: 'warning' | 'opportunity' | 'nudge';
  title: string;
  message: string;
  recommendedActionLabel: string;
  targetView: ActiveView;
  suggestedPrompt?: string;
}

/** High-level coaching mode used by the AI Career Agent. */
export type AgentIntentMode =
  | 'weekly-plan'
  | 'opportunity-alerts'
  | 'ecosystem-sync'
  | 'career-coach'
  | 'general';

/** Human-in-the-loop action button attached to an AI Career Agent reply. */
export type AgentActionButton =
  | {
      id: string;
      label: string;
      kind: 'navigate';
      targetView: ActiveView;
      studioTab?: 'sprint' | 'tests';
    }
  | {
      id: string;
      label: string;
      kind: 'lock-path';
      pathId: string;
      pathTitle: string;
    }
  | {
      id: string;
      label: string;
      kind: 'open-gemini-modal';
    }
  | {
      id: string;
      label: string;
      kind: 'open-quiz-modal';
    }
  | {
      id: string;
      label: string;
      kind: 'send-prompt';
      prompt: string;
      intentMode?: AgentIntentMode;
    }
  | {
      id: string;
      label: string;
      kind: 'download-paper-pdf';
    };

/** Single chat message in the persistent AI Career Agent conversation. */
export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode: 'local' | 'gemini';
  intentMode?: AgentIntentMode;
  actions?: AgentActionButton[];
  followUps?: string[];
  isStreaming?: boolean;
}

/** Static blueprint definition expanded into personalized paths by the local engine. */
export interface PathBlueprint {
  id: string;
  title: string;
  tagline: string;
  targetGroup:
    | 'class10'
    | 'inter-mpc'
    | 'inter-bipc'
    | 'inter-mec'
    | 'btech-cse'
    | 'btech-ece'
    | 'btech-eee'
    | 'btech-me'
    | 'btech-ce';
  interestKeywords: string[];
  strengthKeywords: string[];
  branchKeywords: string[];
  requiredSkills: string[];
  trendyTrapName: string;
  trendyTrapReason: string;
  earlyStageBoost: number;
  riskAffinity: RiskPacePreference[];
  phases: {
    title: string;
    baseWeeks: number;
    focus: string;
    deliverables: string[];
  }[];
  checklist: {
    id: string;
    title: string;
    category: 'Core Foundations' | 'Applied Stack' | 'System & Craft' | 'Proof & Visibility';
    weekLabel: string;
    estimatedHours: number;
    skillTag: string;
    whyItMatters: string;
  }[];
  miniProjects: {
    id: string;
    title: string;
    difficulty: 'Beginner' | 'Intermediate' | 'Stretch';
    estimatedHours: number;
    problemSolved: string;
    techStack: string[];
    buildSteps: string[];
    pitchTemplate: string;
  }[];
}

/** Complete persisted application state for CareerSort. */
export interface CareerOSState {
  flowStage?: AppFlowStage;
  profile: StudentProfile;
  paths: CareerPathOption[];
  lockedPathId: string | null;
  completedChecklistIds: string[];
  completedDeliverableKeys: string[];
  shippedProjectIds: string[];
  completedProjectSteps: string[];
  verifiedSkillTests: Record<string, VerifiedTestRecord>;
  trackedOpportunityIds?: string[];
  appliedJobIds?: string[];
  jobStatuses?: Record<string, ApplicationStatus>;
  jobReminders?: string[];
  identityChecklistIds?: string[];
  agentMessages: AgentMessage[];
  activeView: ActiveView;
  viewHistory: ActiveView[];
  lastUpdated: string;
}

