/**
 * Vercel Serverless / Edge Streaming API Route for CareerSort's AI Career Agent.
 * Reads `process.env.GEMINI_API_KEY` (or optional `x-gemini-api-key` header override),
 * supports modern `AQ.` as well as `AIza` keys via `x-goog-api-key`,
 * and streams SSE tokens from `gemini-2.5-flash` (with `gemini-2.5-flash-lite` fallback).
 */
export const config = {
  runtime: 'edge',
};

declare const process: { env?: Record<string, string | undefined> } | undefined;

const GEMINI_API_ROOT = 'https://generativelanguage.googleapis.com/v1beta/models';
const PRIMARY_MODEL = 'gemini-2.5-flash';
const FALLBACK_MODEL = 'gemini-2.5-flash-lite';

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

function normalizeApiKey(raw?: string | null): string {
  return (raw ?? '').trim();
}

function isAcceptedGeminiKey(key: string): boolean {
  const clean = normalizeApiKey(key);
  if (clean.length < 10 || /\s/.test(clean)) return false;
  // Explicitly accept modern `AQ.` auth keys, classic `AIza` keys, or other valid bearer/API tokens
  return clean.startsWith('AQ.') || clean.startsWith('AIza') || clean.length >= 16;
}

function resolveApiKey(req: Request): string {
  const headerOverride = normalizeApiKey(req.headers.get('x-gemini-api-key'));
  if (isAcceptedGeminiKey(headerOverride)) {
    return headerOverride;
  }
  const envKey = normalizeApiKey(
    typeof process !== 'undefined' && process?.env ? process.env.GEMINI_API_KEY : '',
  );
  return isAcceptedGeminiKey(envKey) ? envKey : '';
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
    `You are CareerSort's intelligent AI assistant powered by Gemini 2.5 Flash.`,
    `Answer ANY question directly, helpfully, and naturally like Gemini—including general knowledge (such as product/tech info or prices), identity questions ("who are you"), coding concepts, study topics, emotional check-ins, Class 10–12 streams, B.Tech skills, hackathons, resumes, and career decisions.`,
    `You also know the student's live CareerSort profile below: connect naturally to their stage, branch, weekly hours, and CareerSort blocks when helpful, without forcing rigid reports onto casual or general-knowledge questions.`,
    `If the student feels low, stressed, or stuck, lead with warmth and one tiny low-pressure next step.`,
    `Format cleanly with markdown headings, bullets, code snippets when teaching, and bold key takeaways.`,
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
      Accept: 'text/event-stream',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(payload),
  });
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'GET') {
    const key = resolveApiKey(req);
    return new Response(
      JSON.stringify({
        ok: true,
        configured: Boolean(key),
        model: PRIMARY_MODEL,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
        },
      },
    );
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const apiKey = resolveApiKey(req);
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: 'GEMINI_API_KEY is not configured on the server.' }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }

  let body: IncomingChatBody;
  try {
    body = (await req.json()) as IncomingChatBody;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const userPrompt = (body.userPrompt ?? body.prompt ?? '').trim();
  if (!userPrompt && (!Array.isArray(body.contents) || body.contents.length === 0)) {
    return new Response(JSON.stringify({ error: 'Missing userPrompt.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const payload: Record<string, unknown> = {
    systemInstruction: { parts: [{ text: buildGroundedSystemInstruction(body) }] },
    contents: buildContents(body),
    generationConfig: {
      temperature: 0.72,
      maxOutputTokens: 1024,
    },
  };

  let modelUsed = PRIMARY_MODEL;
  let upstream = await openGeminiStream(PRIMARY_MODEL, apiKey, payload);

  if (!upstream.ok || !upstream.body) {
    modelUsed = FALLBACK_MODEL;
    upstream = await openGeminiStream(FALLBACK_MODEL, apiKey, payload);
  }

  if (!upstream.ok || !upstream.body) {
    let errMsg = `Gemini upstream returned HTTP ${upstream.status}`;
    try {
      const errBody = await upstream.text();
      if (errBody) errMsg = errBody;
    } catch {
      // ignore error body read failure
    }
    return new Response(JSON.stringify({ error: errMsg }), {
      status: upstream.status || 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(upstream.body, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'x-gemini-model': modelUsed,
    },
  });
}
