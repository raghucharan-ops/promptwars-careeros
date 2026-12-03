/**
 * Client-side Gemini AI Career Mentor & Path Enrichment service.
 * Uses active Gemini 3.5 Flash-Lite as primary model with fallback list
 * `['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.5-flash']`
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
export const GEMINI_PRIMARY_MODEL = 'gemini-3.5-flash-lite';

/** Ordered model fallback list tried automatically when a model is unavailable or rate-limited. */
export const GEMINI_FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
] as const;

/** First automatic fallback Gemini model if the primary model returns unavailable/quota error. */
export const GEMINI_FALLBACK_MODEL = GEMINI_FALLBACK_MODELS[1];

const GEMINI_API_ROOT = 'https://generativelanguage.googleapis.com/v1beta/models';

/** LocalStorage key holding the user's optional Gemini API key. */
export const GEMINI_KEY_STORAGE = 'careeros_gemini_key';
const LEGACY_GEMINI_KEY_STORAGE = 'careeros_gemini_api_key';

/** Normalizes an optional Gemini API key by trimming leading/trailing whitespace. */
export function normalizeGeminiApiKey(key: string): string {
  return key.trim();
}

/**
 * Validates a Gemini API key without restricting to legacy `AIza` keys—
 * explicitly accepts modern Google AI Studio `AQ.` keys as well as `AIza` tokens.
 */
export function isValidGeminiApiKey(key: string): boolean {
  const clean = normalizeGeminiApiKey(key);
  if (clean.length < 10 || /\s/.test(clean)) return false;
  return clean.startsWith('AQ.') || clean.startsWith('AIza') || clean.length >= 16;
}

/** Retrieves the persisted Gemini API key from browser localStorage, or an empty string. */
export function getSavedGeminiKey(): string {
  try {
    return (
      localStorage.getItem(GEMINI_KEY_STORAGE) ??
      localStorage.getItem(LEGACY_GEMINI_KEY_STORAGE) ??
      ''
    ).trim();
  } catch {
    return '';
  }
}

/** Reads optional `import.meta.env.VITE_GEMINI_API_KEY` configured for local Vite runs. */
export function getEnvGeminiKey(): string {
  try {
    const raw = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
    return normalizeGeminiApiKey(raw ?? '');
  } catch {
    return '';
  }
}

/**
 * Returns the effective client-side Gemini API key: user's saved key in localStorage first,
 * falling back to `import.meta.env.VITE_GEMINI_API_KEY`.
 */
export function getEffectiveClientGeminiKey(savedKey = getSavedGeminiKey()): string {
  return normalizeGeminiApiKey(savedKey) || getEnvGeminiKey();
}

/** Saves or clears the user's optional Gemini API key in browser localStorage. */
export function saveGeminiKey(key: string): void {
  try {
    const trimmed = normalizeGeminiApiKey(key);
    if (trimmed) {
      localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
      localStorage.setItem(LEGACY_GEMINI_KEY_STORAGE, trimmed);
    } else {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
      localStorage.removeItem(LEGACY_GEMINI_KEY_STORAGE);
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
  const cleanKey = normalizeGeminiApiKey(apiKey);
  const res = await fetch(`${GEMINI_API_ROOT}/${model}:generateContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': cleanKey,
    },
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

async function callGemini(
  apiKey: string,
  body: Record<string, unknown>,
): Promise<string> {
  let lastError: unknown;
  for (const model of GEMINI_FALLBACK_MODELS) {
    try {
      return await callGeminiWithModel(model, apiKey, body);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Gemini API request failed.');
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
    `You are CareerSort's intelligent AI assistant powered live by Gemini 3.5 Flash-Lite.`,
    `Tone: Conversational, warm, sharp, and grounded—tailored to the student's education stage (${state.profile.stage}), branch (${state.profile.branch}), custom notes, and weekly hours (${state.profile.weeklyHours}h/wk).`,
    `Answer ANY prompt directly and naturally like Gemini—including general knowledge (like prices or tech facts), identity questions ("who are you"), coding or subject concepts, emotional check-ins, stream choices (Class 10–12), engineering skills, hackathons, and interview prep—connecting back to their CareerSort blocks when helpful.`,
    `Format cleanly with ### headings, **bold key takeaways**, bullet/numbered plans, and concise tips.`,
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

async function consumeSseResponse(
  res: Response,
  onChunk: (chunk: string, accumulated: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  if (!res.ok) {
    let errDetail = res.statusText || 'Request failed';
    try {
      const rawText = await res.text();
      if (rawText) {
        try {
          const errJson = JSON.parse(rawText) as GeminiResponsePayload & { error?: string | { message?: string } };
          if (typeof errJson.error === 'string' && errJson.error) {
            errDetail = errJson.error;
          } else if (
            errJson.error &&
            typeof errJson.error === 'object' &&
            errJson.error.message
          ) {
            errDetail = errJson.error.message;
          } else {
            errDetail = rawText;
          }
        } catch {
          errDetail = rawText;
        }
      }
    } catch {
      // ignore non-readable error body
    }
    throw new Error(`HTTP ${res.status}: ${errDetail}`);
  }

  if (!res.body) {
    throw new Error('ReadableStream unavailable in this browser.');
  }

  const contentType = res.headers.get('content-type') ?? '';
  if (contentType.includes('text/html')) {
    throw new Error('Backend /api/chat returned HTML instead of an SSE stream.');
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

async function streamModelSse(
  model: string,
  apiKey: string,
  payload: Record<string, unknown>,
  onChunk: (chunk: string, accumulated: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const cleanKey = normalizeGeminiApiKey(apiKey);
  const res = await fetch(`${GEMINI_API_ROOT}/${model}:streamGenerateContent?alt=sse`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
      'x-goog-api-key': cleanKey,
    },
    body: JSON.stringify(payload),
    signal,
  });

  return consumeSseResponse(res, onChunk, signal);
}

/**
 * Checks whether the `/api/chat` serverless route has a live server `GEMINI_API_KEY` configured.
 */
export async function checkBackendChatHealth(): Promise<{ configured: boolean; model?: string }> {
  try {
    const res = await fetch('/api/chat', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return { configured: false };
    const ct = res.headers.get('content-type') ?? '';
    if (!ct.includes('application/json')) return { configured: false };
    const data = (await res.json()) as { ok?: boolean; configured?: boolean; model?: string };
    return { configured: Boolean(data.ok && data.configured), model: data.model };
  } catch {
    return { configured: false };
  }
}

/**
 * Streams a live AI Career Mentor response via `/api/chat` first (reading `process.env.GEMINI_API_KEY`
 * on the server or optional client `x-gemini-api-key` header).
 */
export async function streamViaBackendChatApi(params: {
  apiKey?: string;
  userPrompt: string;
  state: CareerOSState;
  readiness: ReadinessBreakdown;
  alerts: ProactiveAlert[];
  explicitIntent?: AgentIntentMode;
  signal?: AbortSignal;
  onChunk: (chunk: string, accumulated: string) => void;
}): Promise<{ text: string; modelUsed: string }> {
  const { apiKey = '', userPrompt, state, readiness, alerts, explicitIntent, signal, onChunk } = params;
  const activeIntentMode = detectAgentIntent(userPrompt, explicitIntent);
  const systemInstruction = buildMentorSystemInstruction(
    state,
    readiness,
    alerts,
    activeIntentMode,
  );

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
  };
  const cleanKey = normalizeGeminiApiKey(apiKey);
  if (cleanKey) {
    headers['x-gemini-api-key'] = cleanKey;
  }

  const res = await fetch('/api/chat', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      userPrompt,
      intentMode: activeIntentMode,
      systemInstruction,
      contents: buildConversationContents(state, userPrompt),
      state: {
        profile: state.profile,
        lockedPathId: state.lockedPathId,
        paths: state.paths.map((p) => ({
          id: p.id,
          title: p.title,
          fitScore: p.fitScore,
          requiredSkills: p.requiredSkills,
          checklist: p.checklist.map((c) => ({ id: c.id, title: c.title, skillTag: c.skillTag })),
          miniProjects: p.miniProjects.map((m) => ({ id: m.id, title: m.title })),
        })),
        completedChecklistIds: state.completedChecklistIds,
        shippedProjectIds: state.shippedProjectIds,
        verifiedSkillTests: state.verifiedSkillTests,
        agentMessages: state.agentMessages.slice(-16).map((m) => ({
          role: m.role,
          content: m.content,
        })),
      },
      readiness,
      alerts: alerts.map((a) => ({ title: a.title, message: a.message })),
    }),
    signal,
  });

  const text = await consumeSseResponse(res, onChunk, signal);
  const modelUsed = res.headers.get('x-gemini-model') || GEMINI_PRIMARY_MODEL;
  return { text, modelUsed };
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

  let lastError: unknown;
  for (const model of GEMINI_FALLBACK_MODELS) {
    try {
      const text = await streamModelSse(model, apiKey, payload, onChunk, signal);
      return { text, modelUsed: model };
    } catch (err) {
      if ((err instanceof Error && err.name === 'AbortError') || signal?.aborted) {
        throw err;
      }
      const msg = err instanceof Error ? err.message : '';
      // Preserve auth/permission errors cleanly instead of masking with a fallback retry
      if (/HTTP (400|401|403)\b/.test(msg)) {
        throw err;
      }
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('All Gemini models failed.');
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
