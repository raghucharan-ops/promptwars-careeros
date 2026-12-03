/**
 * Client-side Gemini AI Career Mentor & Path Enrichment service.
 * Uses active Gemini 3.8 Flash (with automatic fallback to Gemini 3.5 Flash-Lite)
 * and real-time SSE streaming via `streamGenerateContent?alt=sse`.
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

/** Primary active Gemini model for streaming mentoring and path enrichment. */
export const GEMINI_PRIMARY_MODEL = 'gemini-3.8-flash';

/** Automatic fallback Gemini model if the primary model returns unavailable/quota error. */
export const GEMINI_FALLBACK_MODEL = 'gemini-3.5-flash-lite';

const GEMINI_API_ROOT = 'https://generativelanguage.googleapis.com/v1beta/models';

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

/** Extracts progressive text delta from a single Gemini SSE `data: ...` line. */
export function extractTextFromSseChunk(rawLine: string): string | null {
  const trimmed = rawLine.trim();
  if (!trimmed.startsWith('data:')) return null;
  const jsonText = trimmed.slice(5).trim();
  if (!jsonText || jsonText === '[DONE]') return null;
  try {
    const parsed = JSON.parse(jsonText) as GeminiResponsePayload;
    const text = parsed.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? '')
      .join('');
    return text ? text : null;
  } catch {
    return null;
  }
}

async function callGeminiWithModel(
  model: string,
  apiKey: string,
  body: Record<string, unknown>,
): Promise<string> {
  const res = await fetch(
    `${GEMINI_API_ROOT}/${model}:generateContent?key=${encodeURIComponent(apiKey.trim())}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
  );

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

async function callGemini(
  apiKey: string,
  body: Record<string, unknown>,
): Promise<string> {
  try {
    return await callGeminiWithModel(GEMINI_PRIMARY_MODEL, apiKey, body);
  } catch {
    return callGeminiWithModel(GEMINI_FALLBACK_MODEL, apiKey, body);
  }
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
 * Enriches locally generated career path recommendations using Gemini 3.8 Flash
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
 * Builds the grounded Personal AI Career Mentor system instruction containing
 * live student profile context, custom details, path progress, tests, and radar matches.
 */
export function buildMentorSystemInstruction(
  state: CareerOSState,
  readiness: ReadinessBreakdown,
  alerts: ProactiveAlert[],
  activeIntentMode: AgentIntentMode,
): string {
  const lockedPath = state.paths.find((p) => p.id === state.lockedPathId) ?? null;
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
    trackedOpportunitiesCount: (state.trackedOpportunityIds ?? []).length,
    appliedJobsCount: (state.appliedJobIds ?? []).length,
    topOpportunities,
    readinessBreakdown: readiness,
    proactiveBottleneckAlerts: alerts.map((a) => `${a.title}: ${a.message}`),
  };

  const intentGuidance: Record<AgentIntentMode, string> = {
    'weekly-plan':
      'INTENT = Weekly Action Plan: Build a realistic day-by-day / block-by-block schedule sized strictly to studentProfile.weeklyHours while respecting their academic stage/branch exams and missingSkills.',
    'opportunity-alerts':
      'INTENT = Opportunity Radar & Alerts: Highlight top matched hackathons/internships/fellowships with matchScore, readinessStatus, deadlineLabel, and concrete prep steps.',
    'ecosystem-sync':
      'INTENT = Progress & Ecosystem Sync: Summarize live progress across Discover, Roadmap deliverables, Learning sprints, Skill Tests, Projects, and Radar matches, then name the #1 highest-leverage bottleneck.',
    'career-coach':
      'INTENT = Career & Identity Coach: Help refine path trade-offs, write tailored resume/portfolio bullets from real projects, or run branch-specific mock interview questions.',
    general:
      'INTENT = Senior Career Mentor: Answer the student’s exact prompt with honest trade-offs, concrete next actions, and genuine empathy for their current stage.',
  };

  return [
    `You are the CareerSort Personal AI Career Mentor — an encouraging, sharp senior engineer and career coach.`,
    `Tone: Warm, grounded, honest about trade-offs, and tailored specifically to the student's education stage (${state.profile.stage}), branch (${state.profile.branch}), custom notes, and weekly hours (${state.profile.weeklyHours}h/wk). Never use generic boilerplate.`,
    `Format cleanly with ### headings, **bold key takeaways**, bullet/numbered plans, and a concise > Mentor Tip callout.`,
    `RULES:`,
    `1. Adapt every turn to the live student snapshot AND full conversation history. Vary structure across turns.`,
    `2. ${intentGuidance[activeIntentMode]}`,
    `3. Respect user agency (Human-in-the-Loop): Propose path switches or module jumps clearly; never claim you silently mutated their roadmap.`,
    ``,
    `LIVE CAREERSORT STUDENT SNAPSHOT:`,
    JSON.stringify(contextSnapshot, null, 2),
  ].join('\n');
}

function buildConversationContents(state: CareerOSState, userPrompt: string) {
  const priorMessages =
    state.agentMessages.length > 0 &&
    state.agentMessages[state.agentMessages.length - 1].role === 'user' &&
    state.agentMessages[state.agentMessages.length - 1].content === userPrompt
      ? state.agentMessages.slice(0, -1)
      : state.agentMessages;

  // Exclude empty streaming placeholder bubbles if present
  const cleaned = priorMessages.filter((m) => m.content.trim().length > 0);

  return [
    ...cleaned.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    })),
    { role: 'user', parts: [{ text: userPrompt }] },
  ];
}

async function streamModelSse(
  model: string,
  apiKey: string,
  payload: Record<string, unknown>,
  onChunk: (chunk: string, accumulated: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const res = await fetch(
    `${GEMINI_API_ROOT}/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey.trim())}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify(payload),
      signal,
    },
  );

  if (!res.ok) {
    let errDetail = `Gemini streaming returned HTTP ${res.status}`;
    try {
      const errJson = (await res.json()) as GeminiResponsePayload;
      if (errJson.error?.message) errDetail = errJson.error.message;
    } catch {
      // ignore non-json error body
    }
    throw new Error(errDetail);
  }

  if (!res.body) {
    throw new Error('ReadableStream unavailable in this browser.');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let accumulated = '';

  while (true) {
    if (signal?.aborted) {
      await reader.cancel();
      break;
    }
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const piece = extractTextFromSseChunk(line);
      if (piece) {
        accumulated += piece;
        onChunk(piece, accumulated);
      }
    }
  }

  if (buffer.trim()) {
    const trailing = extractTextFromSseChunk(buffer);
    if (trailing) {
      accumulated += trailing;
      onChunk(trailing, accumulated);
    }
  }

  if (!accumulated.trim() && !signal?.aborted) {
    throw new Error('Gemini stream completed without text.');
  }

  return accumulated;
}

/**
 * Streams a live AI Career Mentor response using Gemini 3.8 Flash SSE, automatically
 * falling back to Gemini 3.5 Flash-Lite on model unavailability or non-abort failure.
 */
export async function streamGeminiCareerMentor(params: {
  apiKey: string;
  userPrompt: string;
  state: CareerOSState;
  readiness: ReadinessBreakdown;
  alerts: ProactiveAlert[];
  explicitIntent?: AgentIntentMode;
  signal?: AbortSignal;
  onChunk: (chunk: string, accumulated: string) => void;
}): Promise<{ text: string; modelUsed: string }> {
  const {
    apiKey,
    userPrompt,
    state,
    readiness,
    alerts,
    explicitIntent,
    signal,
    onChunk,
  } = params;

  const activeIntentMode = detectAgentIntent(userPrompt, explicitIntent);
  const systemInstruction = buildMentorSystemInstruction(
    state,
    readiness,
    alerts,
    activeIntentMode,
  );
  const payload = {
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents: buildConversationContents(state, userPrompt),
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 900,
    },
  };

  try {
    const text = await streamModelSse(GEMINI_PRIMARY_MODEL, apiKey, payload, onChunk, signal);
    return { text, modelUsed: GEMINI_PRIMARY_MODEL };
  } catch (err) {
    if ((err instanceof Error && err.name === 'AbortError') || signal?.aborted) {
      throw err;
    }
    const text = await streamModelSse(GEMINI_FALLBACK_MODEL, apiKey, payload, onChunk, signal);
    return { text, modelUsed: GEMINI_FALLBACK_MODEL };
  }
}

/**
 * Queries Gemini 3.8 Flash (non-streaming convenience wrapper) using the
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
  const activeIntentMode = detectAgentIntent(userPrompt, explicitIntent);
  const systemInstruction = buildMentorSystemInstruction(
    state,
    readiness,
    alerts,
    activeIntentMode,
  );

  return callGemini(apiKey, {
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents: buildConversationContents(state, userPrompt),
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 900,
    },
  });
}
