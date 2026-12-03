import { afterEach, describe, expect, it, vi } from 'vitest';
import chatApiHandler, { VercelNodeResponse } from '../../api/chat';
import { FIRST_YEAR_CSE_PRESET } from '../data/careerCatalog';
import {
  buildMentorSystemInstruction,
  extractTextFromSseChunk,
  GEMINI_FALLBACK_MODEL,
  GEMINI_FALLBACK_MODELS,
  GEMINI_PRIMARY_MODEL,
  getEffectiveClientGeminiKey,
  isValidGeminiApiKey,
  normalizeGeminiApiKey,
  streamGeminiCareerMentor,
  streamViaBackendChatApi,
} from '../engine/geminiService';
import {
  buildMentorQuickStarters,
  buildSmartFollowUps,
  computeReadiness,
  generateLocalAgentReply,
  generateLocalCareerPaths,
  streamTextChunks,
} from '../engine/localReasoning';
import { CareerOSState } from '../types/careeros';

function buildSampleState(): CareerOSState {
  const profile = {
    ...FIRST_YEAR_CSE_PRESET,
    customDetails: ['Target GSoC 2027', 'Prefers free resources'],
  };
  const paths = generateLocalCareerPaths(profile);
  return {
    flowStage: 'hub',
    profile,
    paths,
    lockedPathId: paths[0].id,
    completedChecklistIds: [paths[0].checklist[0].id],
    completedDeliverableKeys: [`${paths[0].id}::1::0`],
    shippedProjectIds: [],
    completedProjectSteps: [],
    verifiedSkillTests: {},
    agentMessages: [],
    activeView: 'agent',
    viewHistory: ['dashboard'],
    lastUpdated: '2026-01-01T00:00:00.000Z',
  };
}

describe('AI Career Mentor SSE streaming & built-in fallback engine', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('uses active Gemini 3.5 Flash-Lite & 3.6 Flash fallback list and parses SSE chunks cleanly', () => {
    expect(GEMINI_PRIMARY_MODEL).toBe('gemini-3.5-flash-lite');
    expect(GEMINI_FALLBACK_MODEL).toBe('gemini-3.6-flash');
    expect(GEMINI_FALLBACK_MODELS).toEqual([
      'gemini-3.5-flash-lite',
      'gemini-3.6-flash',
      'gemini-3.5-flash',
    ]);

    const chunkLine = `data: ${JSON.stringify({
      candidates: [{ content: { parts: [{ text: 'Focus on TypeScript first.' }] } }],
    })}`;
    expect(extractTextFromSseChunk(chunkLine)).toBe('Focus on TypeScript first.');
    expect(extractTextFromSseChunk('data: [DONE]')).toBeNull();
    expect(extractTextFromSseChunk('')).toBeNull();
  });

  it('injects full student profile, custom details, locked path, and readiness into mentor system instruction', () => {
    const state = buildSampleState();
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

    const sysPrompt = buildMentorSystemInstruction(state, readiness, [], 'general');
    expect(sysPrompt).toContain(state.profile.name);
    expect(sysPrompt).toContain(state.profile.stage);
    expect(sysPrompt).toContain(state.profile.branch);
    expect(sysPrompt).toContain('Target GSoC 2027');
    expect(sysPrompt).toContain(lockedPath.title);
    expect(sysPrompt).toContain(`${readiness.total}`);
  });

  it('parses mocked Gemini SSE stream progressively and falls back to 3.5-flash-lite if primary fails', async () => {
    const state = buildSampleState();
    const readiness = computeReadiness(
      state.profile,
      state.paths[0],
      state.completedChecklistIds,
      state.completedDeliverableKeys,
      state.shippedProjectIds,
      state.completedProjectSteps,
      state.verifiedSkillTests,
    );

    const encoder = new TextEncoder();
    const sseStream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              candidates: [{ content: { parts: [{ text: 'Step 1: ' }] } }],
            })}\n\n`,
          ),
        );
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              candidates: [{ content: { parts: [{ text: 'Finish React basics.' }] } }],
            })}\n\n`,
          ),
        );
        controller.close();
      },
    });

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { message: 'Model overloaded' } }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(sseStream, {
          status: 200,
          headers: { 'Content-Type': 'text/event-stream' },
        }),
      );

    vi.stubGlobal('fetch', fetchMock);

    const updates: string[] = [];
    const result = await streamGeminiCareerMentor({
      apiKey: 'test-key-123',
      userPrompt: 'What should I learn next?',
      state,
      readiness,
      alerts: [],
      onChunk: (_chunk, accumulated) => {
        updates.push(accumulated);
      },
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[0][0])).toContain(
      `${GEMINI_PRIMARY_MODEL}:streamGenerateContent?alt=sse`,
    );
    expect(String(fetchMock.mock.calls[1][0])).toContain(
      `${GEMINI_FALLBACK_MODEL}:streamGenerateContent?alt=sse`,
    );
    expect(updates).toEqual(['Step 1: ', 'Step 1: Finish React basics.']);
    expect(result.text).toBe('Step 1: Finish React basics.');
    expect(result.modelUsed).toBe(GEMINI_FALLBACK_MODEL);
  });

  it('streams built-in mentor advice progressively, supports abort, and builds quick starters + smart follow-ups', async () => {
    const state = buildSampleState();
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

    const starters = buildMentorQuickStarters(state.profile, lockedPath, readiness);
    expect(starters).toHaveLength(4);
    expect(starters[0].prompt).toContain(state.profile.stage);

    const followUps = buildSmartFollowUps('Build a weekly sprint', state, readiness, 'weekly-plan');
    expect(followUps.length).toBeGreaterThanOrEqual(2);
    expect(followUps.length).toBeLessThanOrEqual(3);

    // Custom hours & weak-spot adaptation
    const eightHrReply = generateLocalAgentReply(
      'Make this fit 8 hours a week',
      state,
      readiness,
      [],
    );
    expect(eightHrReply).toContain('8-Hour Weekly Action Plan');

    const weakSpotReply = generateLocalAgentReply(
      'Quiz me on my weak spot',
      state,
      readiness,
      [],
    );
    expect(weakSpotReply).toContain('Mentor Diagnostic Quiz');

    // Empathetic warm reply on overwhelmed/low mood even when no path is locked
    const unlockedState: CareerOSState = { ...state, lockedPathId: null };
    const lowMoodReply = generateLocalAgentReply(
      'iam feeling low',
      unlockedState,
      readiness,
      [],
    );
    expect(lowMoodReply).toContain('one tiny 15-minute low-pressure step');
    expect(lowMoodReply).not.toContain('Ecosystem & Direction Sync');

    const greetingReply = generateLocalAgentReply('hi', unlockedState, readiness, []);
    expect(greetingReply).toContain('Hey');
    expect(greetingReply).not.toContain('Ecosystem & Direction Sync');

    // Verify progressive chunk streaming + abort support
    const seen: string[] = [];
    const controller = new AbortController();
    await streamTextChunks(
      'One two three four five six',
      (_c, acc) => {
        seen.push(acc);
        if (seen.length === 2) controller.abort();
      },
      { signal: controller.signal, delayMs: 5 },
    );
    expect(seen.length).toBe(2);
    expect(seen[1].length).toBeGreaterThan(seen[0].length);
  });

  it('accepts modern AQ. Gemini keys as well as AIza keys with whitespace trimming', () => {
    expect(normalizeGeminiApiKey('  AQ.Ab8RN6MockAuthKey123  ')).toBe('AQ.Ab8RN6MockAuthKey123');
    expect(isValidGeminiApiKey('  AQ.Ab8RN6MockAuthKey123  ')).toBe(true);
    expect(isValidGeminiApiKey('AIzaSyMockClassicKey12345')).toBe(true);
    expect(isValidGeminiApiKey('short')).toBe(false);
  });

  it('streams via Node serverless /api/chat handler using process.env.GEMINI_API_KEY or AQ. x-gemini-api-key override', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'AQ.ServerEnvKey123456');

    const createMockRes = (): VercelNodeResponse & {
      headers: Record<string, string>;
      written: string[];
      ended: boolean;
    } => {
      const headers: Record<string, string> = {};
      const written: string[] = [];
      const decoder = new TextDecoder();
      const res: VercelNodeResponse & {
        headers: Record<string, string>;
        written: string[];
        ended: boolean;
      } = {
        statusCode: 200,
        headers,
        written,
        ended: false,
        setHeader: (name, value) => {
          headers[name.toLowerCase()] = value;
        },
        flushHeaders: vi.fn(),
        write: (chunk) => {
          written.push(typeof chunk === 'string' ? chunk : decoder.decode(chunk, { stream: true }));
          return true;
        },
        end: (chunk) => {
          if (chunk) {
            written.push(typeof chunk === 'string' ? chunk : decoder.decode(chunk));
          }
          res.ended = true;
        },
      };
      return res;
    };

    const healthRes = createMockRes();
    await chatApiHandler({ method: 'GET', headers: {} }, healthRes);
    expect(healthRes.statusCode).toBe(200);
    expect(JSON.parse(healthRes.written.join(''))).toEqual({
      ok: true,
      configured: true,
      model: 'gemini-3.5-flash-lite',
    });

    const encoder = new TextEncoder();
    const upstreamSse = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              candidates: [{ content: { parts: [{ text: 'I am your CareerSort Gemini 3.5 Flash-Lite mentor!' }] } }],
            })}\n\n`,
          ),
        );
        controller.close();
      },
    });

    const upstreamFetchMock = vi.fn().mockResolvedValueOnce(
      new Response(upstreamSse, {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream' },
      }),
    );
    vi.stubGlobal('fetch', upstreamFetchMock);

    const state = buildSampleState();
    const apiRes = createMockRes();
    await chatApiHandler(
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-gemini-api-key': '  AQ.ClientOverrideKey999  ',
        },
        body: {
          userPrompt: 'who are you',
          state: { profile: state.profile, paths: state.paths, lockedPathId: state.lockedPathId },
          readiness: { total: 42 },
        },
      },
      apiRes,
    );

    expect(apiRes.statusCode).toBe(200);
    expect(apiRes.headers['content-type']).toContain('text/event-stream');
    expect(apiRes.headers['x-gemini-model']).toBe('gemini-3.5-flash-lite');
    expect(apiRes.ended).toBe(true);
    expect(apiRes.written.join('')).toContain('I am your CareerSort Gemini 3.5 Flash-Lite mentor!');
    expect(upstreamFetchMock).toHaveBeenCalledTimes(1);
    const [upstreamUrl, upstreamInit] = upstreamFetchMock.mock.calls[0] as [string, RequestInit];
    expect(upstreamUrl).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:streamGenerateContent?alt=sse',
    );
    const headers = upstreamInit.headers as Record<string, string>;
    expect(headers['x-goog-api-key']).toBe('AQ.ClientOverrideKey999');
    expect(String(upstreamInit.body)).toContain(state.profile.name);
    expect(String(upstreamInit.body)).toContain(state.profile.stage);

    // Verify exact Google error passthrough (e.g. 401 invalid key) without swallowing details
    const errFetchMock = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { message: 'API key not valid.' } }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', errFetchMock);
    const errRes = createMockRes();
    await chatApiHandler(
      {
        method: 'POST',
        headers: {},
        body: { userPrompt: 'hello' },
      },
      errRes,
    );
    expect(errRes.statusCode).toBe(400);
    expect(JSON.parse(errRes.written.join(''))).toEqual({ error: 'API key not valid.' });

    // Verify client helper streams cleanly from /api/chat
    const clientSse = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              candidates: [{ content: { parts: [{ text: 'Hello ' }] } }],
            })}\n\n`,
          ),
        );
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              candidates: [{ content: { parts: [{ text: 'Aarav!' }] } }],
            })}\n\n`,
          ),
        );
        controller.close();
      },
    });
    const clientFetchMock = vi.fn().mockResolvedValueOnce(
      new Response(clientSse, {
        status: 200,
        headers: {
          'Content-Type': 'text/event-stream',
          'x-gemini-model': 'gemini-3.5-flash-lite',
        },
      }),
    );
    vi.stubGlobal('fetch', clientFetchMock);

    const chunks: string[] = [];
    const readiness = computeReadiness(
      state.profile,
      state.paths[0],
      state.completedChecklistIds,
      state.completedDeliverableKeys,
      state.shippedProjectIds,
      state.completedProjectSteps,
      state.verifiedSkillTests,
    );
    const res = await streamViaBackendChatApi({
      apiKey: 'AQ.ClientOverrideKey999',
      userPrompt: 'who are you',
      state,
      readiness,
      alerts: [],
      onChunk: (_c, acc) => chunks.push(acc),
    });

    expect(clientFetchMock).toHaveBeenCalledWith(
      '/api/chat',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'x-gemini-api-key': 'AQ.ClientOverrideKey999' }),
      }),
    );
    expect(chunks).toEqual(['Hello ', 'Hello Aarav!']);
    expect(res.text).toBe('Hello Aarav!');

    // Verify local Vite env key fallback (`VITE_GEMINI_API_KEY`) works when no user key is saved
    vi.stubEnv('VITE_GEMINI_API_KEY', '  AQ.LocalViteEnvKey777  ');
    expect(getEffectiveClientGeminiKey('')).toBe('AQ.LocalViteEnvKey777');
    expect(getEffectiveClientGeminiKey('AIzaUserSavedKey')).toBe('AIzaUserSavedKey');

    vi.unstubAllEnvs();
  });
});
