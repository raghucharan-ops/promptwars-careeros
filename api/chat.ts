/**
 * Vercel Node Serverless Streaming API Route for CareerSort's AI Career Agent.
 * Reads `x-gemini-api-key` header override or `process.env.GEMINI_API_KEY`,
 * accepts modern `AQ.` and `AIza` keys via `x-goog-api-key`,
 * and streams SSE chunks across `['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.5-flash']`.
 */
declare const process: { env?: Record<string, string | undefined> } | undefined;

const GEMINI_API_ROOT = 'https://generativelanguage.googleapis.com/v1beta/models';
const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.5-flash'] as const;
const PRIMARY_MODEL = FALLBACK_MODELS[0];

export interface VercelNodeRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  [Symbol.asyncIterator]?: () => AsyncIterator<Uint8Array | string>;
}

export interface VercelNodeResponse {
  statusCode: number;
  setHeader: (name: string, value: string) => void;
  flushHeaders?: () => void;
  write: (chunk: Uint8Array | string) => boolean;
  end: (chunk?: Uint8Array | string) => void;
  status?: (code: number) => VercelNodeResponse;
  json?: (body: unknown) => void;
}

interface IncomingProfile {
  name?: string;
  stage?: string;
  branch?: string;
  weeklyHours?: number;
  riskPreference?: string;
  interests?: string[];
  strengths?: string[];
  currentSkills?: string[];
  customDetails?: string[];
  goalNote?: string;
  budgetConstraint?: string;
  targetTimeline?: string;
}

interface IncomingChatBody {
  userPrompt?: string;
  prompt?: string;
  intentMode?: string;
  explicitIntent?: string;
  systemInstruction?: string;
  contents?: Array<{ role: string; parts: Array<{ text: string }> }>;
  state?: {
    profile?: IncomingProfile;
    lockedPathId?: string | null;
    paths?: Array<{
      id: string;
      title: string;
      fitScore?: number;
      requiredSkills?: string[];
      checklist?: Array<{ id: string; title: string; skillTag?: string }>;
      miniProjects?: Array<{ id: string; title: string }>;
    }>;
    completedChecklistIds?: string[];
    shippedProjectIds?: string[];
    verifiedSkillTests?: Record<string, { skillTag: string; score: number; total: number }>;
    agentMessages?: Array<{ role: string; content: string }>;
  };
  readiness?: {
    total?: number;
    matchedSkills?: string[];
    missingSkills?: string[];
    verifiedTestsCount?: number;
  };
  alerts?: Array<{ title: string; message: string }>;
}

function sendJson(res: VercelNodeResponse, statusCode: number, data: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const target = res.status(statusCode);
    if (typeof target.json === 'function') {
      target.json(data);
      return;
    }
  }
  res.end(JSON.stringify(data));
}

function getHeaderValue(
  headers: Record<string, string | string[] | undefined>,
  name: string,
): string {
  const lower = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === lower) {
      return Array.isArray(v) ? (v[0] ?? '') : (v ?? '');
    }
  }
  return '';
}

function resolveApiKey(req: VercelNodeRequest): string {
  const headerKey = getHeaderValue(req.headers, 'x-gemini-api-key');
  const envKey =
    typeof process !== 'undefined' && process?.env ? (process.env.GEMINI_API_KEY ?? '') : '';
  return (headerKey || envKey || '').trim();
}

async function parseJsonBody(req: VercelNodeRequest): Promise<IncomingChatBody> {
  if (req.body && typeof req.body === 'object' && !(req.body instanceof Uint8Array)) {
    return req.body as IncomingChatBody;
  }
  if (typeof req.body === 'string') {
    return req.body.trim() ? (JSON.parse(req.body) as IncomingChatBody) : {};
  }
  if (req.body instanceof Uint8Array) {
    const decoded = new TextDecoder().decode(req.body).trim();
    return decoded ? (JSON.parse(decoded) as IncomingChatBody) : {};
  }
  if (typeof req[Symbol.asyncIterator] === 'function') {
    const decoder = new TextDecoder();
    let raw = '';
    for await (const chunk of req as AsyncIterable<Uint8Array | string>) {
      raw += typeof chunk === 'string' ? chunk : decoder.decode(chunk, { stream: true });
    }
    raw += decoder.decode();
    return raw.trim() ? (JSON.parse(raw) as IncomingChatBody) : {};
  }
  return {};
}

function buildGroundedSystemInstruction(body: IncomingChatBody): string {
  if (typeof body.systemInstruction === 'string' && body.systemInstruction.trim().length > 0) {
    return body.systemInstruction.trim();
  }

  const profile = body.state?.profile ?? {};
  const lockedPath =
    body.state?.paths?.find((p) => p.id === body.state?.lockedPathId) ??
    body.state?.paths?.[0] ??
    null;
  const readiness = body.readiness ?? {};
  const verifiedTests = Object.values(body.state?.verifiedSkillTests ?? {});
  const intentMode = body.explicitIntent ?? body.intentMode ?? 'general';

  const snapshot = {
    intentMode,
    student: {
      name: profile.name || 'Student',
      stage: profile.stage || 'Class 10–B.Tech Student',
      branch: profile.branch || 'General / Engineering',
      weeklyHours: profile.weeklyHours ?? 10,
      riskPreference: profile.riskPreference,
      interests: profile.interests ?? [],
      strengths: profile.strengths ?? [],
      currentSkills: profile.currentSkills ?? [],
      customDetails: profile.customDetails ?? [],
      goalNote: profile.goalNote ?? '',
      budgetConstraint: profile.budgetConstraint ?? '',
      targetTimeline: profile.targetTimeline ?? '',
    },
    lockedPath: lockedPath
      ? {
          title: lockedPath.title,
          fitScore: lockedPath.fitScore,
          requiredSkills: lockedPath.requiredSkills ?? [],
          completedTasks: (lockedPath.checklist ?? [])
            .filter((c) => (body.state?.completedChecklistIds ?? []).includes(c.id))
            .map((c) => c.title),
          shippedProjects: (lockedPath.miniProjects ?? [])
            .filter((m) => (body.state?.shippedProjectIds ?? []).includes(m.id))
            .map((m) => m.title),
        }
      : null,
    readiness: {
      total: readiness.total ?? 0,
      matchedSkills: readiness.matchedSkills ?? [],
      missingSkills: readiness.missingSkills ?? [],
      verifiedTestsCount: verifiedTests.length,
    },
    alerts: (body.alerts ?? []).slice(0, 3),
  };

  return [
    `You are CareerSort's intelligent AI assistant powered by Gemini 3.5 Flash-Lite.`,
    `Answer ANY question directly, helpfully, and naturally—including identity ("who are you"), coding concepts, GATE/JEE/board exam & career prep, study doubts, emotional check-ins, and general knowledge (tech, prices, or everyday questions).`,
    `You also know the student's live CareerSort profile below: tailor advice to their stage, branch, weekly hours, and CareerSort blocks when relevant without forcing rigid telemetry onto casual or general-knowledge questions.`,
    `If the student feels low, overwhelmed, or stuck, lead with genuine warmth and offer one tiny, zero-pressure next step.`,
    `Format cleanly using crisp markdown headings, bullet lists, code snippets when teaching, and bold highlights.`,
    ``,
    `LIVE STUDENT SNAPSHOT:`,
    JSON.stringify(snapshot, null, 2),
  ].join('\n');
}

function buildContents(body: IncomingChatBody) {
  if (Array.isArray(body.contents) && body.contents.length > 0) {
    return body.contents;
  }

  const userPrompt = (body.userPrompt ?? body.prompt ?? '').trim();
  const rawHistory = Array.isArray(body.state?.agentMessages) ? body.state.agentMessages : [];
  const prior =
    rawHistory.length > 0 &&
    rawHistory[rawHistory.length - 1].role === 'user' &&
    rawHistory[rawHistory.length - 1].content === userPrompt
      ? rawHistory.slice(0, -1)
      : rawHistory;

  const cleaned = prior
    .filter((m) => typeof m.content === 'string' && m.content.trim().length > 0)
    .slice(-16)
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

  return [...cleaned, { role: 'user', parts: [{ text: userPrompt }] }];
}

async function openGeminiStream(
  model: string,
  apiKey: string,
  payload: Record<string, unknown>,
): Promise<Response> {
  return fetch(`${GEMINI_API_ROOT}/${model}:streamGenerateContent?alt=sse`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(payload),
  });
}

async function extractUpstreamError(upstream: Response): Promise<string> {
  const fallback = `Gemini API returned HTTP ${upstream.status}`;
  try {
    const raw = await upstream.text();
    if (!raw) return fallback;
    try {
      const parsed = JSON.parse(raw) as { error?: { message?: string } };
      return parsed.error?.message || raw;
    } catch {
      return raw;
    }
  } catch {
    return fallback;
  }
}

export default async function handler(
  req: VercelNodeRequest,
  res: VercelNodeResponse,
): Promise<void> {
  const method = (req.method ?? 'GET').toUpperCase();

  if (method === 'GET') {
    const apiKey = resolveApiKey(req);
    res.setHeader('Cache-Control', 'no-store');
    sendJson(res, 200, {
      ok: true,
      configured: Boolean(apiKey),
      model: PRIMARY_MODEL,
    });
    return;
  }

  if (method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const apiKey = resolveApiKey(req);
  if (!apiKey) {
    sendJson(res, 503, { error: 'GEMINI_API_KEY is not configured on the server.' });
    return;
  }

  let body: IncomingChatBody;
  try {
    body = await parseJsonBody(req);
  } catch {
    sendJson(res, 400, { error: 'Invalid JSON request body.' });
    return;
  }

  const userPrompt = (body.userPrompt ?? body.prompt ?? '').trim();
  if (!userPrompt && (!Array.isArray(body.contents) || body.contents.length === 0)) {
    sendJson(res, 400, { error: 'Missing userPrompt.' });
    return;
  }

  const payload: Record<string, unknown> = {
    systemInstruction: { parts: [{ text: buildGroundedSystemInstruction(body) }] },
    contents: buildContents(body),
    generationConfig: {
      temperature: 0.72,
      maxOutputTokens: 1024,
    },
  };

  let modelUsed: string = PRIMARY_MODEL;
  let upstream = await openGeminiStream(modelUsed, apiKey, payload);

  for (let i = 1; i < FALLBACK_MODELS.length; i++) {
    if (upstream.ok || (upstream.status !== 404 && upstream.status !== 429 && upstream.status !== 503)) {
      break;
    }
    modelUsed = FALLBACK_MODELS[i];
    upstream = await openGeminiStream(modelUsed, apiKey, payload);
  }

  if (!upstream.ok || !upstream.body) {
    const errMsg = await extractUpstreamError(upstream);
    sendJson(res, upstream.status || 502, { error: errMsg });
    return;
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('x-gemini-model', modelUsed);
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  const reader = upstream.body.getReader();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value && value.byteLength > 0) {
        res.write(value);
      }
    }
  } finally {
    res.end();
  }
}
