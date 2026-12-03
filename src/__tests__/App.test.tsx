import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { FIRST_YEAR_CSE_PRESET } from '../data/careerCatalog';
import * as paperRoadmapPdfModule from '../engine/paperRoadmapPdf';

function clickHubBlock(title: string) {
  const heading = screen.getByRole('heading', { name: title });
  const card = heading.closest('article');
  expect(card).not.toBeNull();
  fireEvent.click(within(card!).getByRole('button', { name: /^Open$/i }));
}

function enterHubFromLanding() {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
}

describe('CareerSort multi-stage ecosystem integration tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders minimalist landing entry first without dashboard clutter, and shows Resume Hub only if saved profile exists', () => {
    const { container, unmount } = render(<App />);

    expect(screen.getByRole('heading', { name: 'CareerSort' })).toBeInTheDocument();
    expect(
      screen.getByText(/Clarity before you commit—turn every stage, skill, and opportunity into proof\./i),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Get Started/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Resume Hub/i })).not.toBeInTheDocument();

    // Distraction-free landing: no hub cards, no demo bars, no top bar
    expect(screen.queryByText(/8 Interactive Career Blocks/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Try Instant Demo Profile/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Choose Your Career Direction/i)).not.toBeInTheDocument();
    expect(container.querySelector('canvas')).not.toBeNull();
    unmount();

    // Even with a saved profile in localStorage, initial load opens Landing Page with subtle Resume Hub link
    localStorage.setItem(
      'careersort_state_v1',
      JSON.stringify({
        flowStage: 'hub',
        profile: FIRST_YEAR_CSE_PRESET,
        paths: [{ id: 'fullstack-product', title: 'Full-Stack Product Engineer', checklist: [], miniProjects: [], roadmapPhases: [], requiredSkills: [], tagline: 't', fitScore: 90, whyItFits: 'w', antiFitWarningTitle: 'a', antiFitWarning: 'w', source: 'local' }],
        lockedPathId: 'fullstack-product',
        completedChecklistIds: [],
        completedDeliverableKeys: [],
        shippedProjectIds: [],
        completedProjectSteps: [],
        verifiedSkillTests: {},
        agentMessages: [],
        activeView: 'dashboard',
        viewHistory: [],
        lastUpdated: '2026-01-01T00:00:00.000Z',
      }),
    );

    render(<App />);
    expect(screen.getByRole('button', { name: /Get Started/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Resume Hub/i })).toBeInTheDocument();
    expect(screen.queryByText(/8 Interactive Career Blocks/i)).not.toBeInTheDocument();
  });

  it('walks Landing -> Universal Profile Intake (with custom details) -> clean 8-Block Hub and supports Edit Profile', async () => {
    enterHubFromLanding();

    expect(screen.getByText(/Student Profile Intake/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Education Stage')).toBeInTheDocument();

    // Select Postgraduate stage & enter name + custom detail
    fireEvent.change(screen.getByLabelText('Student Name'), {
      target: { value: 'Meera Nair' },
    });
    fireEvent.change(screen.getByLabelText('Education Stage'), {
      target: { value: 'Postgraduate (M.Tech / MCA / MBA / M.Sc.)' },
    });
    fireEvent.change(screen.getByLabelText('Add Custom Detail / Skill / Goal'), {
      target: { value: 'Targeting GSoC 2027' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Detail/i }));
    expect(screen.getByText('Targeting GSoC 2027')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Save & Enter CareerSort Hub/i }));

    // Verify clean 8-Block Ecosystem Hub (no redundant legacy telemetry banner or demo bar clutter)
    expect(screen.getByLabelText('8-Block Career Ecosystem Hub')).toBeInTheDocument();
    expect(screen.queryByText(/Choose Your Career Direction/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Try Instant Demo Profile/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Edit Profile/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Offline Paper PDF/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Landing/i })).toBeInTheDocument();
    expect(screen.getByText('Targeting GSoC 2027')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Discover your career' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Build your career roadmap' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Learn and upskill' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Build and showcase' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Discover opportunities' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Build your professional identity' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Get internships and jobs' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Your personal AI career agent' })).toBeInTheDocument();

    // Open Edit Profile modal from compact header & add another custom detail
    fireEvent.click(screen.getByRole('button', { name: /Edit Profile/i }));
    expect(await screen.findByText('Edit Student Profile')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Add Custom Detail / Skill / Goal'), {
      target: { value: 'Free resources only' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Detail/i }));
    fireEvent.click(screen.getByRole('button', { name: /Save & Update CareerSort/i }));
    expect(screen.getByText('Free resources only')).toBeInTheDocument();
  });

  it('switches across all 3 1-click instant demo presets from intake into live 8-block hub', async () => {
    enterHubFromLanding();

    fireEvent.click(screen.getByRole('button', { name: /Class 10 Student \(Exploring Streams\)/i }));
    expect(screen.getAllByText(/Rohan Verma/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText('0% Ready')).not.toBeInTheDocument();

    // Jump to Block 1 where InstantDemoBar also lives for fast switching
    clickHubBlock('Discover your career');
    const interMpcBtn = await screen.findByRole('button', { name: /Inter MPC \(Engineering & Tech\)/i });
    fireEvent.click(interMpcBtn);
    expect(screen.getAllByText(/Ananya Reddy/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: /B\.Tech 1st Year \(AI & Software Sprint\)/i }));
    expect(screen.getAllByText(/Aarav Sharma/i).length).toBeGreaterThanOrEqual(1);
  });

  it('renders Side-by-Side Compare 2 Paths matrix, print PDF, and Download Paper Roadmap (PDF)', async () => {
    const printSpy = vi.fn();
    Object.defineProperty(window, 'print', {
      value: printSpy,
      writable: true,
    });

    enterHubFromLanding();
    fireEvent.click(screen.getByRole('button', { name: /Inter MPC \(Engineering & Tech\)/i }));
    clickHubBlock('Discover your career');

    expect(await screen.findByText(/Compare 2 Paths Side-by-Side/i)).toBeInTheDocument();
    expect(screen.getByText('Entrance Exams')).toBeInTheDocument();
    expect(screen.getByText('Effort / Difficulty')).toBeInTheDocument();
    expect(screen.getByText('Core Skills Needed')).toBeInTheDocument();
    expect(screen.getByText('Career Outcomes')).toBeInTheDocument();
    expect(screen.getByText('First-Step Actions')).toBeInTheDocument();

    const pathBSelect = screen.getByLabelText('Compare Path B') as HTMLSelectElement;
    const options = Array.from(pathBSelect.options);
    const thirdOption = options[2] ?? options[1];
    fireEvent.change(pathBSelect, { target: { value: thirdOption.value } });
    expect(pathBSelect.value).toBe(thirdOption.value);

    fireEvent.click(screen.getByRole('button', { name: /Save Action Plan \(PDF\)/i }));
    expect(printSpy).toHaveBeenCalledTimes(1);

    const downloadSpy = vi
      .spyOn(paperRoadmapPdfModule, 'downloadPaperRoadmapPdf')
      .mockResolvedValue('CareerSort-Paper-Roadmap-ananya-reddy.pdf');
    fireEvent.click(screen.getByRole('button', { name: /Download Paper Roadmap \(PDF\)/i }));
    expect(await screen.findByText(/Downloaded offline paper roadmap:/i)).toBeInTheDocument();
    expect(downloadSpy).toHaveBeenCalledTimes(1);
    downloadSpy.mockRestore();
  });

  it('navigates smoothly through all 8 interactive CareerSort hub blocks with Back to 8 Blocks', async () => {
    enterHubFromLanding();
    fireEvent.click(screen.getByRole('button', { name: /B\.Tech 1st Year \(AI & Software Sprint\)/i }));

    clickHubBlock('Discover your career');
    expect(await screen.findByText(/Step 1 • About You/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Back to 8 Blocks/i }));

    clickHubBlock('Build your career roadmap');
    expect(await screen.findByText(/What's Next\? • Step-by-Step Progression/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Back to 8 Blocks/i }));

    clickHubBlock('Learn and upskill');
    expect(await screen.findByText(/Skills to Learn Next/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Back to 8 Blocks/i }));

    clickHubBlock('Build and showcase');
    expect(await screen.findByText(/Tailored Projects & Portfolio Showcase/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Back to 8 Blocks/i }));

    clickHubBlock('Discover opportunities');
    const prepButtons = await screen.findAllByRole('button', {
      name: /Prep Application Strategy with AI Agent/i,
    });
    expect(prepButtons.length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Eligibility:/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /Buildathon/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ideathon/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Workshop/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Back to 8 Blocks/i }));

    clickHubBlock('Build your professional identity');
    expect(await screen.findByText(/Resume Optimizer, LinkedIn & Interview Readiness/i)).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText(/Draft 2–3 sentences using Action \+ Tool \+ Outcome/i), {
      target: {
        value: 'Built a TypeScript career planner and automated 33 unit tests reducing bugs by 40%.',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /Check Interview Readiness/i }));
    expect(screen.getByText(/Answer Score:/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Back to 8 Blocks/i }));

    clickHubBlock('Get internships and jobs');
    expect(await screen.findByText(/Internships, Apprenticeships & Placement Readiness/i)).toBeInTheDocument();
    const interviewButtons = screen.getAllByRole('button', { name: /^Interview$/i });
    fireEvent.click(interviewButtons[0]);
    expect(screen.getAllByText(/^Interview$/i).length).toBeGreaterThan(interviewButtons.length);
    const reminderButtons = screen.getAllByRole('button', { name: /Deadline Alert/i });
    fireEvent.click(reminderButtons[0]);
    expect(screen.getByRole('button', { name: /Reminder Set/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Back to 8 Blocks/i }));

    clickHubBlock('Your personal AI career agent');
    expect(await screen.findByText('CareerSort AI Career Agent')).toBeInTheDocument();
  });

  it('responds with genuine empathy to "iam feeling low" instead of dumping Ecosystem & Direction Sync stats', async () => {
    enterHubFromLanding();
    // Save fresh unlocked profile straight to Hub
    fireEvent.click(screen.getByRole('button', { name: /Save & Enter CareerSort Hub/i }));
    clickHubBlock('Your personal AI career agent');

    expect(await screen.findByText('CareerSort AI Career Agent')).toBeInTheDocument();
    const input = screen.getByPlaceholderText(/Ask your mentor/i);
    fireEvent.change(input, { target: { value: 'iam feeling low' } });
    fireEvent.submit(input.closest('form')!);

    expect(
      await screen.findByText(/one tiny 15-minute low-pressure step/i, {}, { timeout: 6000 }),
    ).toBeInTheDocument();
    await screen.findByRole('button', { name: /^Send$/i }, { timeout: 6000 });
    expect(screen.queryByText(/Ecosystem & Direction Sync/i)).not.toBeInTheDocument();
  }, 15000);

  it('streams real-time mentor replies, follow-up chips, Copy response, cross-block actions, and New Chat', async () => {
    enterHubFromLanding();
    fireEvent.click(screen.getByRole('button', { name: /B\.Tech 1st Year \(AI & Software Sprint\)/i }));
    clickHubBlock('Your personal AI career agent');

    expect(await screen.findByText('CareerSort AI Career Agent')).toBeInTheDocument();
    expect(screen.getByText(/Mentor Quick-Start/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Weekly Action Plan/i }));

    const stopButtons = await screen.findAllByRole('button', { name: /Stop generating/i });
    expect(stopButtons.length).toBeGreaterThanOrEqual(1);
    expect(
      await screen.findByText(/12-Hour Weekly Action Plan|10-Hour Weekly Action Plan/i, {}, { timeout: 12000 }),
    ).toBeInTheDocument();

    await screen.findByRole('button', { name: /^Send$/i }, { timeout: 12000 });
    expect(screen.getAllByRole('button', { name: /Copy response/i }).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole('button', { name: /Send to My Roadmap/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Open Paper Roadmap PDF/i })).toBeInTheDocument();

    const followUpBtn = screen.getByRole('button', { name: /Quiz me on my weak spot/i });
    fireEvent.click(followUpBtn);
    expect(
      await screen.findByText(/Mentor Diagnostic Quiz/i, {}, { timeout: 12000 }),
    ).toBeInTheDocument();

    await screen.findByRole('button', { name: /^Send$/i }, { timeout: 12000 });
    fireEvent.click(screen.getByRole('button', { name: /New Chat/i }));
    expect(screen.getByText(/Mentor Quick-Start/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Aarav Sharma/i).length).toBeGreaterThanOrEqual(1);
  }, 25000);

  it('connects inline AQ. key inside Block 8 and falls back directly to browser Gemini REST when /api/chat returns 404', async () => {
    const encoder = new TextEncoder();
    const directSse = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              candidates: [{ content: { parts: [{ text: 'I am Gemini 3.5 Flash-Lite running live from your browser fallback!' }] } }],
            })}\n\n`,
          ),
        );
        controller.close();
      },
    });

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url === '/api/chat') {
        return new Response(JSON.stringify({ error: 'Not Found' }), { status: 404 });
      }
      if (url.includes('streamGenerateContent?alt=sse')) {
        return new Response(directSse, {
          status: 200,
          headers: { 'Content-Type': 'text/event-stream' },
        });
      }
      // enrichCareerPathsWithGemini call triggered on key save
      return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '[]' }] } }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    enterHubFromLanding();
    fireEvent.click(screen.getByRole('button', { name: /Save & Enter CareerSort Hub/i }));
    clickHubBlock('Your personal AI career agent');

    const keyInput = await screen.findByLabelText(/Gemini Key/i);
    expect(screen.getByText(/Not Set/i)).toBeInTheDocument();
    fireEvent.change(keyInput, { target: { value: 'AQ.InlineBrowserKey12345' } });
    fireEvent.click(screen.getByRole('button', { name: /^Save$/i }));

    expect(localStorage.getItem('careeros_gemini_key')).toBe('AQ.InlineBrowserKey12345');
    expect(screen.getByText(/Saved & Active/i)).toBeInTheDocument();
    expect(screen.getByText(/GEMINI 3\.5 FLASH-LITE • LIVE/i)).toBeInTheDocument();

    const chatInput = screen.getByPlaceholderText(/Ask your mentor/i);
    fireEvent.change(chatInput, { target: { value: 'who are you' } });
    fireEvent.submit(chatInput.closest('form')!);

    expect(
      await screen.findByText(/I am Gemini 3\.5 Flash-Lite running live from your browser fallback!/i, {}, { timeout: 6000 }),
    ).toBeInTheDocument();

    expect(fetchMock.mock.calls.some((c) => String(c[0]) === '/api/chat')).toBe(true);
    expect(
      fetchMock.mock.calls.some((c) =>
        String(c[0]).includes('gemini-3.5-flash-lite:streamGenerateContent?alt=sse'),
      ),
    ).toBe(true);

    // Verify HTTP 403 upstream error surfaces explicitly in chat reply instead of silently swallowing
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input) === '/api/chat') {
          return new Response(JSON.stringify({ error: 'Not Found' }), { status: 404 });
        }
        return new Response(JSON.stringify({ error: { message: 'API key unauthorized for Gemini' } }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        });
      }),
    );
    await screen.findByRole('button', { name: /^Send$/i }, { timeout: 6000 });
    fireEvent.change(chatInput, { target: { value: 'how can i crack gate exam' } });
    fireEvent.submit(chatInput.closest('form')!);

    expect(
      await screen.findByText(/HTTP 403: API key unauthorized for Gemini/i, {}, { timeout: 6000 }),
    ).toBeInTheDocument();
  }, 15000);

  it('toggles Dark / Light theme cleanly via top bar without losing student profile or chat state', async () => {
    enterHubFromLanding();
    fireEvent.click(screen.getByRole('button', { name: /B\.Tech 1st Year \(AI & Software Sprint\)/i }));

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    const toggleBtn = screen.getByRole('button', { name: /Theme: Dark/i });
    fireEvent.click(toggleBtn);

    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(localStorage.getItem('careeros_theme')).toBe('light');
    expect(screen.getByRole('button', { name: /Theme: Light/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Aarav Sharma/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: /Theme: Light/i }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(localStorage.getItem('careeros_theme')).toBe('dark');
  });
});
