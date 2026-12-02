/**
 * Client-side Gemini 2.5 Flash service for enriching career paths and running
 * state-aware AI Career Agent conversations when the user supplies an API key.
 *
 * @module engine/geminiService
 */
import { detectAgentIntent, rankOpportunities } from './localReasoning';
import {
  AgentIntentMode,
  CareerOSState,
  CareerPathOption,
  ProactiveAlert,
  ReadinessBreakdown,
  StudentProfile,
} from '../types/careeros';

const GEMINI_API_BASE =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

/** LocalStorage key holding the user's optional Gemini API key. */
export const GEMINI_KEY_STORAGE = 'careeros_gemini_api_key';

/** Retrieves the persisted Gemini API key from browser localStorage, or an empty string. */
export function getSavedGeminiKey(): string {
  try {
    return localStorage.getItem(GEMINI_KEY_STORAGE) ?? '';
  } catch {
    return '';
  }
}

/** Saves or clears the user's optional Gemini API key in browser localStorage. */
export function saveGeminiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
    } else {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
    }
  } catch {
    // ignore storage failures
  }
}

interface GeminiResponsePayload {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: {
    message?: string;
    code?: number;
  };
}

async function callGemini(
  apiKey: string,
  body: Record<string, unknown>,
): Promise<string> {
  const res = await fetch(`${GEMINI_API_BASE}?key=${encodeURIComponent(apiKey.trim())}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = (await res.json()) as GeminiResponsePayload;
  if (!res.ok) {
    throw new Error(data.error?.message || `Gemini API returned HTTP ${res.status}`);
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini returned an empty response.');
  }
  return text;
}

interface EnrichedPathSnippet {
  id: string;
  fitScore: number;
  whyItFits: string;
  antiFitWarningTitle: string;
  antiFitWarning: string;
  projectPitches: Array<{ projectId: string; pitchBlurb: string }>;
}

/**
 * Enriches locally generated career path recommendations using Gemini 2.5 Flash
 * while preserving underlying roadmap structure and project schemas.
 */
export async function enrichCareerPathsWithGemini(
  apiKey: string,
  profile: StudentProfile,
  baselinePaths: CareerPathOption[],
): Promise<CareerPathOption[]> {
  const compactPaths = baselinePaths.map((p) => ({
    id: p.id,
    title: p.title,
    baselineFitScore: p.fitScore,
    requiredSkills: p.requiredSkills,
    projects: p.miniProjects.map((m) => ({ id: m.id, title: m.title, techStack: m.techStack })),
  }));

  const prompt = [
    `You are CareerSort, a realistic, zero-fluff career clarity engine for students.`,
    `Student Profile: ${JSON.stringify(profile)}`,
    `Candidate Career Paths: ${JSON.stringify(compactPaths)}`,
    ``,
    `Return strict JSON array with exactly 3 objects matching the input "id" values:`,
    `[`,
    `  {`,
    `    "id": "path-id",`,
    `    "fitScore": 70-98 integer,`,
    `    "whyItFits": "2 crisp sentences referencing their exact stage, branch, interests, strengths, and weeklyHours",`,
    `    "antiFitWarningTitle": "12-Month Reality Check: Why <trendy trap> Might Misfire",`,
    `    "antiFitWarning": "2 crisp sentences explaining why a trendy alternative misfires given their constraints",`,
    `    "projectPitches": [{ "projectId": "proj-id", "pitchBlurb": "1 punchy resume/portfolio sentence" }]`,
    `  }`,
    `]`,
  ].join('\n');

  const rawText = await callGemini(apiKey, {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.4,
      responseMimeType: 'application/json',
    },
  });

  const parsed = JSON.parse(rawText) as EnrichedPathSnippet[];
  if (!Array.isArray(parsed)) {
    throw new Error('Unexpected Gemini JSON format.');
  }

  const byId = new Map(parsed.map((item) => [item.id, item]));
  return baselinePaths.map((bp) => {
    const enrichment = byId.get(bp.id);
    if (!enrichment) return bp;

    const pitchMap = new Map(
      (enrichment.projectPitches ?? []).map((pp) => [pp.projectId, pp.pitchBlurb]),
    );

    return {
      ...bp,
      fitScore:
        typeof enrichment.fitScore === 'number'
          ? Math.min(98, Math.max(60, Math.round(enrichment.fitScore)))
          : bp.fitScore,
      whyItFits: enrichment.whyItFits || bp.whyItFits,
      antiFitWarningTitle: enrichment.antiFitWarningTitle || bp.antiFitWarningTitle,
      antiFitWarning: enrichment.antiFitWarning || bp.antiFitWarning,
      miniProjects: bp.miniProjects.map((proj) => ({
        ...proj,
        pitchBlurb: pitchMap.get(proj.id) || proj.pitchBlurb,
      })),
      source: 'gemini',
    };
  });
}

/**
 * Queries Gemini 2.5 Flash for dynamic AI Career Agent coaching using the
 * live student state snapshot, active intent mode, and full conversation history.
 */
export async function askGeminiCareerAgent(
  apiKey: string,
  userPrompt: string,
  state: CareerOSState,
  readiness: ReadinessBreakdown,
  alerts: ProactiveAlert[],
  explicitIntent?: AgentIntentMode,
): Promise<string> {
  const lockedPath = state.paths.find((p) => p.id === state.lockedPathId) ?? null;
  const activeIntentMode = detectAgentIntent(userPrompt, explicitIntent);
  const topOpportunities = rankOpportunities(
    state.profile,
    lockedPath,
    readiness,
    state.shippedProjectIds,
  )
    .slice(0, 4)
    .map((o) => ({
      title: o.title,
      organizer: o.organizer,
      type: o.type,
      matchScore: o.matchScore,
      status: o.readinessStatus,
      deadlineLabel: o.deadlineLabel,
      effortTimeline: o.effortTimeline,
      focusSkills: o.focusSkills,
      whatToPolish: o.whatToPolish,
    }));

  const deliverablesDoneCount = lockedPath
    ? state.completedDeliverableKeys.filter((k) => k.startsWith(`${lockedPath.id}::`)).length
    : 0;
  const totalDeliverablesCount = lockedPath
    ? lockedPath.roadmapPhases.reduce((sum, ph) => sum + ph.deliverables.length, 0)
    : 0;

  const contextSnapshot = {
    activeIntentMode,
    studentProfile: state.profile,
    candidatePathsSummary: state.paths.map((p) => ({
      id: p.id,
      title: p.title,
      fitScore: p.fitScore,
      requiredSkills: p.requiredSkills,
    })),
    lockedPath: lockedPath
      ? {
          id: lockedPath.id,
          title: lockedPath.title,
          fitScore: lockedPath.fitScore,
          antiFitWarning: lockedPath.antiFitWarning,
          deliverablesProgress: `${deliverablesDoneCount}/${totalDeliverablesCount}`,
          completedChecklist: lockedPath.checklist
            .filter((c) => state.completedChecklistIds.includes(c.id))
            .map((c) => c.title),
          pendingChecklist: lockedPath.checklist
            .filter((c) => !state.completedChecklistIds.includes(c.id))
            .map((c) => `${c.title} (${c.estimatedHours}h, skill: ${c.skillTag})`),
          shippedProjects: lockedPath.miniProjects
            .filter((m) => state.shippedProjectIds.includes(m.id))
            .map((m) => m.title),
          unshippedProjects: lockedPath.miniProjects
            .filter((m) => !state.shippedProjectIds.includes(m.id))
            .map((m) => m.title),
        }
      : null,
    verifiedSkillTests: Object.values(state.verifiedSkillTests),
    topOpportunities,
    readinessBreakdown: readiness,
    proactiveBottleneckAlerts: alerts.map((a) => `${a.title}: ${a.message}`),
  };

  // Avoid duplicating the latest user prompt if already pushed onto state.agentMessages
  const priorMessages =
    state.agentMessages.length > 0 &&
    state.agentMessages[state.agentMessages.length - 1].role === 'user' &&
    state.agentMessages[state.agentMessages.length - 1].content === userPrompt
      ? state.agentMessages.slice(0, -1)
      : state.agentMessages;

  // Pass full conversation history so evolving goals and follow-ups stay coherent
  const conversationHistory = priorMessages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const intentGuidance: Record<AgentIntentMode, string> = {
    'weekly-plan':
      'INTENT = Weekly Action Plan: Output a day-by-day / block-by-block schedule sized strictly to studentProfile.weeklyHours while respecting their academic stage/branch subjects and missingSkills.',
    'opportunity-alerts':
      'INTENT = Opportunity Radar & Alerts: Surface top matched opportunities with matchScore, eligibility/readinessStatus, deadlineLabel, active bottleneck alerts, and concrete prep moves before submitting.',
    'ecosystem-sync':
      'INTENT = Progress & Ecosystem Sync: Summarize live status across Clarity & Roadmap deliverables, Sprint tasks, Skill Tests, Proof Projects, and Radar matches, then isolate the single highest-leverage bottleneck right now.',
    'career-coach':
      'INTENT = Career & Identity Coach: Help refine path direction (including comparing alternatives if asked), write tailored resume/portfolio bullets from their projects, or run branch-specific interview/viva prep.',
    general:
      'INTENT = Contextual Co-Pilot: Answer the exact user prompt directly from live state and prior turns.',
  };

  const systemInstruction = [
    `You are the CareerSort AI Career Agent (Persistent Co-Pilot).`,
    `Mission: guide the student from career confusion to clarity with grounded, proof-of-work focused next steps.`,
    `CRITICAL RULES:`,
    `1. Adapt every turn to the live student snapshot AND full conversation history. Vary headings, structure, and tactical angle on every turn—never repeat earlier phrasing or generic boilerplate.`,
    `2. ${intentGuidance[activeIntentMode]}`,
    `3. Human-in-the-Loop control: Never claim you silently changed their locked path or state; instead frame recommendations clearly so the student can click the confirmation/navigation buttons rendered below your message.`,
    ``,
    `LIVE CAREERSORT STATE:`,
    JSON.stringify(contextSnapshot, null, 2),
  ].join('\n');

  return callGemini(apiKey, {
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents: [
      ...conversationHistory,
      { role: 'user', parts: [{ text: userPrompt }] },
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 850,
    },
  });
}

