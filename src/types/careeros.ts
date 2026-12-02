export type StudentStage =
  | 'Class 10 (Stream & Career Discovery)'
  | 'Class 11–12 / Intermediate (MPC / BiPC / MEC)'
  | 'B.Tech 1st Year'
  | 'B.Tech 2nd Year'
  | 'B.Tech 3rd Year'
  | 'B.Tech 4th Year (Placement & Final Capstone)';

export type RiskPacePreference =
  | 'Steady & Foundational'
  | 'Balanced Growth'
  | 'Fast-Track & High-Risk';

export type ActiveView = 'dashboard' | 'clarity' | 'studio' | 'radar' | 'agent';

export interface StudentProfile {
  name: string;
  stage: StudentStage;
  branch: string;
  interests: string[];
  strengths: string[];
  currentSkills: string[];
  weeklyHours: number;
  riskPreference: RiskPacePreference;
  goalNote: string;
}

export interface RoadmapPhase {
  phaseNumber: 1 | 2 | 3 | 4;
  title: string;
  durationLabel: string;
  focus: string;
  deliverables: string[];
}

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

export interface SkillQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SkillTest {
  id: string;
  skillTag: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate';
  estimatedMinutes: number;
  questions: SkillQuizQuestion[];
}

export interface VerifiedTestRecord {
  testId: string;
  skillTag: string;
  score: number;
  total: number;
  verifiedAt: string;
}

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

export type OpportunityType = 'Hackathon' | 'Internship' | 'Fellowship' | 'Skill Challenge';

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
}

export interface RankedOpportunity extends OpportunityTemplate {
  matchScore: number;
  readinessStatus: 'Ready Now' | 'Stretch — Polish First' | 'Build Foundation First';
  whyApplyNow: string;
  whatToPolish: string;
}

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

export interface ProactiveAlert {
  id: string;
  severity: 'warning' | 'opportunity' | 'nudge';
  title: string;
  message: string;
  recommendedActionLabel: string;
  targetView: ActiveView;
  suggestedPrompt?: string;
}

export type AgentIntentMode =
  | 'weekly-plan'
  | 'opportunity-alerts'
  | 'ecosystem-sync'
  | 'career-coach'
  | 'general';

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
    };

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode: 'local' | 'gemini';
  intentMode?: AgentIntentMode;
  actions?: AgentActionButton[];
}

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

export interface CareerOSState {
  profile: StudentProfile;
  paths: CareerPathOption[];
  lockedPathId: string | null;
  completedChecklistIds: string[];
  completedDeliverableKeys: string[];
  shippedProjectIds: string[];
  completedProjectSteps: string[];
  verifiedSkillTests: Record<string, VerifiedTestRecord>;
  agentMessages: AgentMessage[];
  activeView: ActiveView;
  viewHistory: ActiveView[];
  lastUpdated: string;
}

