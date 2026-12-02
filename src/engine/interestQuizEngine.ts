/**
 * Interactive 7-question Career Interest & Aptitude Quiz engine that maps
 * student preferences across stage/branch candidate paths and recommends pacing.
 *
 * @module engine/interestQuizEngine
 */
import {
  getInterestsForStageAndBranch,
} from '../data/academicCatalog';
import {
  CareerPathOption,
  RiskPacePreference,
  StudentProfile,
} from '../types/careeros';

/** Single selectable option within an Interest Quiz question. */
export interface InterestQuizOption {
  id: string;
  label: string;
  hint: string;
  signalTags: string[];
  strengthTag?: string;
  paceTag?: RiskPacePreference;
}

/** Structured multiple-choice prompt used by the Interest Quiz modal. */
export interface InterestQuizQuestion {
  id: string;
  prompt: string;
  options: InterestQuizOption[];
}

/** Curated 7-question quiz spanning problem style, tooling, cadence, and 12-month goals. */
export const INTEREST_QUIZ_QUESTIONS: InterestQuizQuestion[] = [
  {
    id: 'iq-1',
    prompt: 'Which kind of problem gives you the biggest rush when you finally solve it?',
    options: [
      {
        id: 'iq-1-a',
        label: 'Making an interactive app, screen, or AI tool people can actually use',
        hint: 'Web UI, APIs, developer workflows, LLM apps',
        signalTags: ['web', 'product', 'ui', 'react', 'ai', 'llm', 'software', 'coding', 'app'],
        strengthTag: 'Visual & UX Empathy',
      },
      {
        id: 'iq-1-b',
        label: 'Getting a circuit, microcontroller, chip, or power drive to behave reliably',
        hint: 'Embedded C, Verilog, PCB, EV power, sensors',
        signalTags: ['embedded', 'iot', 'vlsi', 'rtl', 'circuit', 'power', 'ev', 'plc', 'hardware', 'dsp', 'signals'],
        strengthTag: 'Systems Thinking',
      },
      {
        id: 'iq-1-c',
        label: 'Designing a 3D machine part, robotic mechanism, or physical structure',
        hint: 'CAD, FEA, thermal cooling, structural frames, BIM',
        signalTags: ['cad', 'fea', 'robotics', 'thermal', 'structural', 'bim', 'infra', 'gis', 'mechanical', 'civil'],
        strengthTag: 'Systems Thinking',
      },
      {
        id: 'iq-1-d',
        label: 'Finding hidden patterns in numbers, experiments, or business decisions',
        hint: 'Data science, biology/genetics, finance, analytics',
        signalTags: ['data', 'ml', 'pandas', 'bio', 'genetics', 'biotech', 'med', 'finance', 'fintech', 'mec', 'quant', 'analytics'],
        strengthTag: 'Math & Statistics',
      },
    ],
  },
  {
    id: 'iq-2',
    prompt: 'If you had one free weekend to finish a mini-project, what would you pick?',
    options: [
      {
        id: 'iq-2-a',
        label: 'Build and deploy a clean web tool or AI study helper',
        hint: 'Frontend, backend APIs, or prompt workflows',
        signalTags: ['fullstack', 'product', 'applied-ai', 'devtools', 'web', 'swe'],
      },
      {
        id: 'iq-2-b',
        label: 'Simulate a hardware block, sensor node, converter, or control loop',
        hint: 'Wokwi, Verilog waveforms, Simulink, or PLC logic',
        signalTags: ['embedded', 'vlsi', 'ev', 'smart-grid', 'plc', 'core-eng'],
      },
      {
        id: 'iq-2-c',
        label: 'Model a 3D CAD bracket, building frame, or Excel BOQ / budget sheet',
        hint: 'SolidWorks/Onshape, Revit/AutoCAD, or financial model',
        signalTags: ['cad', 'structural', 'bim', 'infra', 'gis', 'commerce', 'finance', 'product-ops'],
      },
      {
        id: 'iq-2-d',
        label: 'Clean a real dataset, analyze a bio/health study, or write an audit report',
        hint: 'Python EDA, security checks, or bioinformatics brief',
        signalTags: ['data', 'ml', 'cybersecurity', 'appsec', 'bioinformatics', 'biotech', 'med'],
      },
    ],
  },
  {
    id: 'iq-3',
    prompt: 'How do you naturally debug or figure out something when it breaks?',
    options: [
      {
        id: 'iq-3-a',
        label: 'Trace the code step by step, test small edge cases, and read docs',
        hint: 'Methodical logical debugging',
        signalTags: ['backend', 'devtools', 'fullstack', 'embedded', 'vlsi', 'swe'],
        strengthTag: 'Logical Problem Solving',
      },
      {
        id: 'iq-3-b',
        label: 'Tinker hands-on, test variations quickly, and iterate until it works',
        hint: 'Rapid prototyping & experimentation',
        signalTags: ['applied-ai', 'robotics', 'mechatronics', 'embedded', 'product'],
        strengthTag: 'Curious Tinkerer',
      },
      {
        id: 'iq-3-c',
        label: 'Check the math, hand calculations, or underlying assumptions first',
        hint: 'First-principles verification',
        signalTags: ['data', 'quant', 'thermal', 'structural', 'vlsi', 'finance', 'fintech'],
        strengthTag: 'Math & Statistics',
      },
      {
        id: 'iq-3-d',
        label: 'Organize the checklist, write down findings clearly, and fix bottlenecks',
        hint: 'Structured planning & clarity',
        signalTags: ['infra', 'pm', 'product-ops', 'biotech', 'cybersecurity', 'med'],
        strengthTag: 'Consistent Execution',
      },
    ],
  },
  {
    id: 'iq-4',
    prompt: 'Which toolset sounds most exciting to get genuinely good at over the next 6 months?',
    options: [
      {
        id: 'iq-4-a',
        label: 'TypeScript, React, APIs, SQL, or Gemini structured outputs',
        hint: 'Modern software & AI product stack',
        signalTags: ['react', 'typescript', 'sql', 'node', 'ai', 'python', 'fullstack', 'applied-ai'],
      },
      {
        id: 'iq-4-b',
        label: 'Embedded C, Verilog HDL, KiCad PCBs, or Simulink Power/Control',
        hint: 'Core electronics & electrical tooling',
        signalTags: ['embedded', 'verilog', 'kicad', 'simulink', 'power', 'circuit', 'plc'],
      },
      {
        id: 'iq-4-c',
        label: 'SolidWorks/CAD, ANSYS FEA, AutoCAD, Revit BIM, or QGIS',
        hint: 'Mechanical & civil engineering design tools',
        signalTags: ['solidworks', 'cad', 'fea', 'autocad', 'revit', 'bim', 'etabs', 'gis'],
      },
      {
        id: 'iq-4-d',
        label: 'Python/Pandas, Excel modeling, NCBI/Bio stats, or Linux Security tools',
        hint: 'Data, science, analytics & defensive security',
        signalTags: ['pandas', 'excel', 'accountancy', 'biology', 'genetics', 'linux', 'cybersecurity'],
      },
    ],
  },
  {
    id: 'iq-5',
    prompt: 'Which daily work style fits you best?',
    options: [
      {
        id: 'iq-5-a',
        label: 'Shipping user-facing features fast and seeing immediate visual results',
        hint: 'Product speed & UX feedback',
        signalTags: ['fullstack', 'product', 'applied-ai', 'cad', 'product-ops'],
        strengthTag: 'Visual & UX Empathy',
      },
      {
        id: 'iq-5-b',
        label: 'Going deep on reliability, performance, safety margins, or verification',
        hint: 'Zero-guesswork engineering craft',
        signalTags: ['backend', 'vlsi', 'structural', 'cybersecurity', 'ev', 'thermal'],
        strengthTag: 'Systems Thinking',
      },
      {
        id: 'iq-5-c',
        label: 'Explaining insights clearly through charts, docs, or team coordination',
        hint: 'Cross-functional clarity & leadership',
        signalTags: ['data', 'fintech', 'infra', 'pm', 'biotech', 'commerce'],
        strengthTag: 'Communication & Writing',
      },
      {
        id: 'iq-5-d',
        label: 'Learning new tools quickly and connecting two different fields together',
        hint: 'Interdisciplinary builder',
        signalTags: ['applied-ai', 'bioinformatics', 'robotics', 'gis', 'dsp', 'devtools'],
        strengthTag: 'Fast Self-Learner',
      },
    ],
  },
  {
    id: 'iq-6',
    prompt: 'How do you prefer to pace your learning alongside exams and classes?',
    options: [
      {
        id: 'iq-6-a',
        label: 'Steady & step-by-step — lock core subjects first with zero rush',
        hint: 'Low burnout, strong fundamentals',
        signalTags: ['foundational', 'structural', 'vlsi', 'med', 'finance', 'backend'],
        paceTag: 'Steady & Foundational',
      },
      {
        id: 'iq-6-b',
        label: 'Balanced — combine core subjects each week with one small practical build',
        hint: 'Steady proof-of-work rhythm',
        signalTags: ['fullstack', 'embedded', 'cad', 'ev', 'fintech', 'data'],
        paceTag: 'Balanced Growth',
      },
      {
        id: 'iq-6-c',
        label: 'Fast-track — dive straight into ambitious builds, hackathons, and stretch goals',
        hint: 'High energy, high ownership',
        signalTags: ['applied-ai', 'devtools', 'robotics', 'product-ops', 'cybersecurity'],
        paceTag: 'Fast-Track & High-Risk',
      },
    ],
  },
  {
    id: 'iq-7',
    prompt: 'What would make you proudest 12 months from today?',
    options: [
      {
        id: 'iq-7-a',
        label: 'Having 2 deployed software/AI projects with live demos and clean GitHub repos',
        hint: 'Visible digital portfolio',
        signalTags: ['fullstack', 'applied-ai', 'backend', 'devtools', 'swe'],
      },
      {
        id: 'iq-7-b',
        label: 'Having simulated hardware, CAD/BIM, or circuit proof ready for core companies',
        hint: 'Core engineering portfolio',
        signalTags: ['embedded', 'vlsi', 'ev', 'cad', 'structural', 'bim', 'robotics'],
      },
      {
        id: 'iq-7-c',
        label: 'Winning or placing well in a technical contest, Olympiad, or hackathon',
        hint: 'Competitive proof & confidence',
        signalTags: ['stem', 'olympiad', 'sih', 'cybersecurity', 'data', 'baja'],
      },
      {
        id: 'iq-7-d',
        label: 'Being 100% clear on my stream/career and ready for internships or research',
        hint: 'Clarity & intentional applications',
        signalTags: ['bioinformatics', 'fintech', 'infra', 'med', 'biotech', 'finance'],
      },
    ],
  },
];

/** Ranked path entry produced by scoring quiz answers. */
export interface QuizPathMatch {
  pathId: string;
  title: string;
  quizScorePercent: number;
  matchedReasons: string[];
}

/** Aggregate Interest Quiz evaluation containing top match, pace, and profile recommendations. */
export interface InterestQuizResult {
  topPath: QuizPathMatch;
  rankedPaths: QuizPathMatch[];
  recommendedInterests: string[];
  recommendedStrengths: string[];
  recommendedPace: RiskPacePreference;
  summary: string;
}

/**
 * Scores a student's quiz responses against candidate paths for their academic stage and branch.
 */
export function scoreInterestQuiz(
  answers: Record<string, string>,
  profile: StudentProfile,
  candidatePaths: CareerPathOption[],
): InterestQuizResult {
  const chosenOptions: InterestQuizOption[] = [];
  for (const q of INTEREST_QUIZ_QUESTIONS) {
    const optId = answers[q.id];
    const found = q.options.find((o) => o.id === optId);
    if (found) chosenOptions.push(found);
  }

  const allSignalTokens = chosenOptions.flatMap((o) => o.signalTags);
  const strengthCounts = new Map<string, number>();
  let recommendedPace: RiskPacePreference = profile.riskPreference;

  for (const opt of chosenOptions) {
    if (opt.strengthTag) {
      strengthCounts.set(opt.strengthTag, (strengthCounts.get(opt.strengthTag) ?? 0) + 1);
    }
    if (opt.paceTag) {
      recommendedPace = opt.paceTag;
    }
  }

  const rankedPaths: QuizPathMatch[] = candidatePaths
    .map((path, idx) => {
      const searchable = [
        path.id,
        path.title,
        path.tagline,
        ...path.requiredSkills,
      ]
        .join(' ')
        .toLowerCase();

      const hits = new Set<string>();
      for (const token of allSignalTokens) {
        if (searchable.includes(token)) {
          hits.add(token);
        }
      }

      const rawScore = 62 + hits.size * 5 + Math.round((path.fitScore - 65) * 0.35) - idx;
      const quizScorePercent = Math.min(98, Math.max(64, rawScore));

      const matchedReasons = Array.from(hits).slice(0, 4);
      return {
        pathId: path.id,
        title: path.title,
        quizScorePercent,
        matchedReasons,
      };
    })
    .sort((a, b) => b.quizScorePercent - a.quizScorePercent);

  const stageInterests = getInterestsForStageAndBranch(profile.stage, profile.branch);
  const scoredInterests = stageInterests
    .map((interest) => {
      const low = interest.toLowerCase();
      const score = allSignalTokens.filter(
        (t) => low.includes(t) || t.includes(low.split(' ')[0]),
      ).length;
      return { interest, score };
    })
    .sort((a, b) => b.score - a.score);

  const recommendedInterests = Array.from(
    new Set([
      ...scoredInterests.filter((s) => s.score > 0).slice(0, 3).map((s) => s.interest),
      ...profile.interests,
    ]),
  );
  if (recommendedInterests.length === 0 && stageInterests.length > 0) {
    recommendedInterests.push(stageInterests[0]);
  }

  const topStrengths = Array.from(strengthCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([s]) => s);
  const recommendedStrengths = Array.from(
    new Set([...topStrengths, ...profile.strengths]),
  ).slice(0, 4);

  const topPath = rankedPaths[0] ?? {
    pathId: candidatePaths[0]?.id ?? '',
    title: candidatePaths[0]?.title ?? 'Recommended Path',
    quizScorePercent: 88,
    matchedReasons: [],
  };

  const summary = `Based on your 7 quiz answers, your strongest natural fit is ${topPath.title} (${topPath.quizScorePercent}% quiz alignment) with a ${recommendedPace} learning pace.`;

  return {
    topPath,
    rankedPaths,
    recommendedInterests,
    recommendedStrengths,
    recommendedPace,
    summary,
  };
}

