import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { CareerInterestQuizModal } from './components/CareerInterestQuizModal';
import { LiveParticleWallpaper } from './components/LiveParticleWallpaper';
import { GeminiKeyModal, ProfileEditorModal } from './components/Modals';
import { InterestQuizResult } from './engine/interestQuizEngine';
import { PersistentCoPilotBar } from './components/PersistentCoPilotBar';
import { StudioTab } from './components/SprintProofStudioView';
import { TopBar } from './components/TopBar';

const ClarityRoadmapView = lazy(() =>
  import('./components/ClarityRoadmapView').then((m) => ({ default: m.ClarityRoadmapView })),
);
const SprintProofStudioView = lazy(() =>
  import('./components/SprintProofStudioView').then((m) => ({
    default: m.SprintProofStudioView,
  })),
);
const OpportunityRadarView = lazy(() =>
  import('./components/OpportunityRadarView').then((m) => ({
    default: m.OpportunityRadarView,
  })),
);
const AgentView = lazy(() =>
  import('./components/AgentView').then((m) => ({ default: m.AgentView })),
);
import {
  getBranchOptionsForStage,
  normalizeLegacyStage,
} from './data/academicCatalog';
import {
  FIRST_YEAR_CSE_PRESET,
  INITIAL_BLANK_PROFILE,
  INSTANT_DEMO_PRESETS,
  InstantDemoPresetId,
} from './data/careerCatalog';
import { getResourcesForSkillTag, getSkillTestsForPath } from './data/skillTestsCatalog';
import {
  askGeminiCareerAgent,
  enrichCareerPathsWithGemini,
  getSavedGeminiKey,
  saveGeminiKey,
} from './engine/geminiService';
import { downloadPaperRoadmapPdf } from './engine/paperRoadmapPdf';
import {
  buildAgentSuggestedActions,
  computeReadiness,
  detectAgentIntent,
  detectProactiveAlerts,
  generateLocalAgentReply,
  generateLocalCareerPaths,
  rankOpportunities,
} from './engine/localReasoning';
import {
  ActiveView,
  AgentActionButton,
  AgentIntentMode,
  AgentMessage,
  CareerOSState,
  CareerPathOption,
  StudentProfile,
  VerifiedTestRecord,
} from './types/careeros';

const STATE_STORAGE_KEY = 'careersort_state_v1';

function buildWelcomeMessage(
  profile: StudentProfile,
  lockedTitle: string | null,
  topPath?: CareerPathOption | null,
): AgentMessage {
  const starterActions: AgentActionButton[] = lockedTitle
    ? [
        {
          id: 'welcome-nav-studio',
          label: 'Open Sprint & Proof Studio',
          kind: 'navigate',
          targetView: 'studio',
          studioTab: 'sprint',
        },
        {
          id: 'welcome-nav-radar',
          label: 'Open Opportunity Radar',
          kind: 'navigate',
          targetView: 'radar',
        },
      ]
    : [
        ...(topPath
          ? [
              {
                id: `welcome-lock-${topPath.id}`,
                label: `Confirm & Lock: ${topPath.title}`,
                kind: 'lock-path' as const,
                pathId: topPath.id,
                pathTitle: topPath.title,
              },
            ]
          : []),
        {
          id: 'welcome-quiz',
          label: 'Take 7-Question Interest Quiz',
          kind: 'open-quiz-modal',
        },
      ];

  return {
    id: `msg-welcome-${Date.now()}`,
    role: 'assistant',
    mode: 'local',
    timestamp: new Date().toISOString(),
    actions: starterActions,
    content: lockedTitle
      ? `Hi **${profile.name}**! I already know your **${profile.stage}** (${profile.branch}) profile (**${profile.weeklyHours} hrs/week**) and locked path: **${lockedTitle}**. Pick a quick action above or ask any question—I read your live checklist, Skill Tests, projects, and opportunities on every turn.`
      : `Hi **${profile.name}**! I've reviewed your **${profile.stage}** (${profile.branch}) profile (**${profile.weeklyHours} hrs/week**). Approve locking a path below, take the **7-Question Interest Quiz**, or run a quick action above.`,
  };
}

function createInitialState(
  profile: StudentProfile,
  autoLockTop = false,
  initialView: ActiveView = 'dashboard',
): CareerOSState {
  const paths = generateLocalCareerPaths(profile);
  const lockedPathId = autoLockTop && paths[0] ? paths[0].id : null;
  const lockedTitle = paths.find((p) => p.id === lockedPathId)?.title ?? null;

  return {
    profile,
    paths,
    lockedPathId,
    completedChecklistIds: [],
    completedDeliverableKeys: [],
    shippedProjectIds: [],
    completedProjectSteps: [],
    verifiedSkillTests: {},
    agentMessages: [buildWelcomeMessage(profile, lockedTitle, paths[0] ?? null)],
    activeView: initialView,
    viewHistory: initialView === 'dashboard' ? [] : ['dashboard'],
    lastUpdated: new Date().toISOString(),
  };
}

function createDemoState(initialView: ActiveView = 'dashboard'): CareerOSState {
  return createInstantDemoState('btech-ai', initialView, FIRST_YEAR_CSE_PRESET);
}

function createInstantDemoState(
  presetId: InstantDemoPresetId,
  initialView: ActiveView = 'dashboard',
  profileOverride?: StudentProfile,
): CareerOSState {
  const preset =
    INSTANT_DEMO_PRESETS.find((p) => p.id === presetId) ?? INSTANT_DEMO_PRESETS[2];
  const presetProfile = profileOverride ?? preset.profile;
  const paths = generateLocalCareerPaths(presetProfile);
  const topPath = paths[0] ?? null;
  const lockedPathId = topPath ? topPath.id : null;
  const completedChecklistIds = topPath
    ? topPath.checklist.slice(0, 2).map((c) => c.id)
    : [];
  const completedDeliverableKeys = topPath
    ? [`${topPath.id}::1::0`]
    : [];
  const sampleTests = topPath
    ? getSkillTestsForPath(topPath.requiredSkills).slice(0, 1)
    : [];
  const verifiedSkillTests: Record<string, VerifiedTestRecord> = {};
  for (const t of sampleTests) {
    verifiedSkillTests[t.id] = {
      testId: t.id,
      skillTag: t.skillTag,
      score: t.questions.length,
      total: t.questions.length,
      verifiedAt: new Date().toISOString(),
    };
  }
  const completedProjectSteps = topPath?.miniProjects[0]
    ? [`${topPath.miniProjects[0].id}::0`]
    : [];

  return {
    profile: presetProfile,
    paths,
    lockedPathId,
    completedChecklistIds,
    completedDeliverableKeys,
    shippedProjectIds: [],
    completedProjectSteps,
    verifiedSkillTests,
    agentMessages: [buildWelcomeMessage(presetProfile, topPath?.title ?? null, topPath)],
    activeView: initialView,
    viewHistory: initialView === 'dashboard' ? [] : ['dashboard'],
    lastUpdated: new Date().toISOString(),
  };
}

const VALID_VIEWS: ActiveView[] = ['dashboard', 'clarity', 'studio', 'radar', 'agent'];

function loadSavedState(): CareerOSState {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CareerOSState;
      if (parsed && parsed.profile && Array.isArray(parsed.paths) && parsed.paths.length > 0) {
        const safeStage = normalizeLegacyStage(String(parsed.profile.stage ?? ''));
        const allowedBranches = getBranchOptionsForStage(safeStage);
        const safeBranch = allowedBranches.includes(parsed.profile.branch)
          ? parsed.profile.branch
          : allowedBranches[0];
        const safeProfile: StudentProfile = {
          ...parsed.profile,
          stage: safeStage,
          branch: safeBranch,
        };
        const safeActive = VALID_VIEWS.includes(parsed.activeView)
          ? parsed.activeView
          : 'dashboard';
        const safeHistory: ActiveView[] = Array.isArray(parsed.viewHistory)
          ? parsed.viewHistory.filter((v): v is ActiveView => VALID_VIEWS.includes(v))
          : safeActive === 'dashboard'
            ? []
            : ['dashboard'];
        const hydratedPaths = parsed.paths.map((p) => ({
          ...p,
          checklist: Array.isArray(p.checklist)
            ? p.checklist.map((item) => ({
                ...item,
                resources:
                  Array.isArray(item.resources) && item.resources.length > 0
                    ? item.resources
                    : getResourcesForSkillTag(item.skillTag),
              }))
            : [],
        }));
        return {
          ...parsed,
          profile: safeProfile,
          paths: hydratedPaths,
          verifiedSkillTests:
            parsed.verifiedSkillTests && typeof parsed.verifiedSkillTests === 'object'
              ? parsed.verifiedSkillTests
              : {},
          activeView: safeActive,
          viewHistory: safeHistory,
        };
      }
    }
  } catch {
    // ignore corrupted localStorage
  }
  return createInitialState(INITIAL_BLANK_PROFILE, false, 'dashboard');
}

export const App: React.FC = () => {
  const [state, setState] = useState<CareerOSState>(() => loadSavedState());
  const [geminiKey, setGeminiKey] = useState<string>(() => getSavedGeminiKey());
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isGeminiModalOpen, setIsGeminiModalOpen] = useState(false);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [isEnriching, setIsEnriching] = useState(false);
  const [isAgentReplying, setIsAgentReplying] = useState(false);
  const [geminiError, setGeminiError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [studioTab, setStudioTab] = useState<StudioTab>('sprint');

  const toastTimerRef = React.useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      window.history.replaceState({ careerosView: state.activeView }, '');
    } catch {
      // ignore history errors
    }

    const handlePopState = (event: PopStateEvent) => {
      const popView = (event.state as { careerosView?: ActiveView } | null)?.careerosView;
      setState((prev) => {
        if (popView && VALID_VIEWS.includes(popView)) {
          const nextHistory =
            popView === 'dashboard'
              ? []
              : prev.viewHistory.length > 0 &&
                  prev.viewHistory[prev.viewHistory.length - 1] === popView
                ? prev.viewHistory.slice(0, -1)
                : prev.viewHistory;
          return { ...prev, activeView: popView, viewHistory: nextHistory };
        }
        if (prev.viewHistory.length > 0) {
          const prevView = prev.viewHistory[prev.viewHistory.length - 1];
          return {
            ...prev,
            activeView: prevView,
            viewHistory: prev.viewHistory.slice(0, -1),
          };
        }
        return { ...prev, activeView: 'dashboard', viewHistory: [] };
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3200);
  };

  const lockedPath = useMemo(
    () => state.paths.find((p) => p.id === state.lockedPathId) ?? null,
    [state.paths, state.lockedPathId],
  );

  const readiness = useMemo(
    () =>
      computeReadiness(
        state.profile,
        lockedPath,
        state.completedChecklistIds,
        state.completedDeliverableKeys,
        state.shippedProjectIds,
        state.completedProjectSteps,
        state.verifiedSkillTests,
      ),
    [
      state.profile,
      lockedPath,
      state.completedChecklistIds,
      state.completedDeliverableKeys,
      state.shippedProjectIds,
      state.completedProjectSteps,
      state.verifiedSkillTests,
    ],
  );

  const opportunities = useMemo(
    () =>
      rankOpportunities(
        state.profile,
        lockedPath,
        readiness,
        state.shippedProjectIds,
      ),
    [state.profile, lockedPath, readiness, state.shippedProjectIds],
  );

  const alerts = useMemo(
    () =>
      detectProactiveAlerts(
        state.profile,
        lockedPath,
        readiness,
        state.completedChecklistIds,
        state.shippedProjectIds,
      ),
    [
      state.profile,
      lockedPath,
      readiness,
      state.completedChecklistIds,
      state.shippedProjectIds,
    ],
  );

  const readyOppCount = useMemo(
    () => opportunities.filter((o) => o.readinessStatus === 'Ready Now').length,
    [opportunities],
  );

  const runGeminiPathEnrichment = async (
    key: string,
    profile: StudentProfile,
    baselinePaths: CareerOSState['paths'],
  ) => {
    if (!key.trim()) return;
    setIsEnriching(true);
    setGeminiError(null);
    try {
      const enriched = await enrichCareerPathsWithGemini(key, profile, baselinePaths);
      setState((prev) => ({
        ...prev,
        paths: enriched,
        lastUpdated: new Date().toISOString(),
      }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini request failed';
      setGeminiError(msg);
    } finally {
      setIsEnriching(false);
    }
  };

  const handleUpdateProfile = (updatedProfile: StudentProfile) => {
    const recomputedPaths = generateLocalCareerPaths(updatedProfile);
    const keepLock =
      state.lockedPathId && recomputedPaths.some((p) => p.id === state.lockedPathId)
        ? state.lockedPathId
        : null;

    setState((prev) => ({
      ...prev,
      profile: updatedProfile,
      paths: recomputedPaths,
      lockedPathId: keepLock,
      lastUpdated: new Date().toISOString(),
    }));

    if (geminiKey.trim()) {
      void runGeminiPathEnrichment(geminiKey, updatedProfile, recomputedPaths);
    }
  };

  const handleResetNewStudent = () => {
    const fresh = createInitialState(INITIAL_BLANK_PROFILE, false, 'dashboard');
    setStudioTab('sprint');
    setState(fresh);
    try {
      window.history.replaceState({ careerosView: 'dashboard' }, '');
    } catch {
      // ignore history errors
    }
    showToast('Reset to a clean 0% new student profile.');
  };

  const handleApplyDemoPreset = () => {
    const currentView = state.activeView;
    const nextState = createDemoState(currentView);
    setState((prev) => ({
      ...nextState,
      viewHistory: prev.viewHistory,
    }));
    showToast('Loaded 1st-Year CSE Demo Student with sample progress!');
    if (geminiKey.trim()) {
      void runGeminiPathEnrichment(geminiKey, nextState.profile, nextState.paths);
    }
  };

  const handleApplyInstantPreset = (presetId: InstantDemoPresetId) => {
    const presetMeta =
      INSTANT_DEMO_PRESETS.find((p) => p.id === presetId) ?? INSTANT_DEMO_PRESETS[2];
    const nextState = createInstantDemoState(presetId, state.activeView);
    setState((prev) => ({
      ...nextState,
      viewHistory: prev.viewHistory,
    }));
    showToast(`Loaded ${presetMeta.label} preset with live paths & sprint plan!`);
    if (geminiKey.trim()) {
      void runGeminiPathEnrichment(geminiKey, nextState.profile, nextState.paths);
    }
  };

  const handleDownloadPaperPdf = async () => {
    const targetPath = lockedPath ?? state.paths[0];
    if (!targetPath) return;
    try {
      const filename = await downloadPaperRoadmapPdf({
        profile: state.profile,
        activePath: targetPath,
        candidatePaths: state.paths,
        readinessTotal: readiness.total,
        completedChecklistIds: state.completedChecklistIds,
        completedDeliverableKeys: state.completedDeliverableKeys,
        shippedProjectIds: state.shippedProjectIds,
      });
      showToast(`Downloaded offline paper roadmap: ${filename}`);
    } catch {
      showToast('Could not generate PDF in this browser context.');
    }
  };

  const handleSaveGeminiKey = (newKey: string) => {
    saveGeminiKey(newKey);
    setGeminiKey(newKey);
    setGeminiError(null);
    if (newKey.trim()) {
      showToast('Gemini 2.5 Flash enabled (stored only in localStorage).');
      void runGeminiPathEnrichment(newKey, state.profile, state.paths);
    } else {
      showToast('Switched to Local Reasoning Engine.');
      const localPaths = generateLocalCareerPaths(state.profile);
      setState((prev) => ({
        ...prev,
        paths: localPaths,
        lastUpdated: new Date().toISOString(),
      }));
    }
  };

  const handleLockPath = (pathId: string) => {
    const target = state.paths.find((p) => p.id === pathId);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      lockedPathId: pathId,
      lastUpdated: new Date().toISOString(),
    }));
    showToast(`Locked path: ${target.title}`);
  };

  const handleUnlockPath = () => {
    setState((prev) => ({
      ...prev,
      lockedPathId: null,
      lastUpdated: new Date().toISOString(),
    }));
  };

  const toggleArrayItem = (arr: string[], item: string): string[] =>
    arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];

  const handleToggleChecklistItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      completedChecklistIds: toggleArrayItem(prev.completedChecklistIds, id),
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleToggleDeliverable = (key: string) => {
    setState((prev) => ({
      ...prev,
      completedDeliverableKeys: toggleArrayItem(prev.completedDeliverableKeys, key),
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleToggleProjectStep = (stepKey: string) => {
    setState((prev) => ({
      ...prev,
      completedProjectSteps: toggleArrayItem(prev.completedProjectSteps, stepKey),
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleToggleShippedProject = (projectId: string) => {
    const isNowShipped = !state.shippedProjectIds.includes(projectId);
    setState((prev) => ({
      ...prev,
      shippedProjectIds: toggleArrayItem(prev.shippedProjectIds, projectId),
      lastUpdated: new Date().toISOString(),
    }));
    if (isNowShipped) {
      showToast('Shipped! One finished project says more than ten watched tutorials.');
    }
  };

  const handleVerifySkillTest = (record: VerifiedTestRecord) => {
    setState((prev) => ({
      ...prev,
      verifiedSkillTests: {
        ...prev.verifiedSkillTests,
        [record.testId]: record,
      },
      lastUpdated: new Date().toISOString(),
    }));
    showToast(
      `Verified ${record.skillTag} (${record.score}/${record.total})! Real progress comes from building, not just browsing.`,
    );
  };

  const openSkillTests = () => {
    setStudioTab('tests');
    navigateTo('studio');
  };

  const handleApplyQuizResult = (result: InterestQuizResult) => {
    const updatedProfile: StudentProfile = {
      ...state.profile,
      interests: result.recommendedInterests,
      strengths: result.recommendedStrengths,
      riskPreference: result.recommendedPace,
    };
    const recomputedPaths = generateLocalCareerPaths(updatedProfile);
    const matchedLock =
      recomputedPaths.find((p) => p.id === result.topPath.pathId)?.id ??
      recomputedPaths[0]?.id ??
      null;

    setState((prev) => ({
      ...prev,
      profile: updatedProfile,
      paths: recomputedPaths,
      lockedPathId: matchedLock,
      lastUpdated: new Date().toISOString(),
    }));
    showToast(`Quiz complete! Locked top match: ${result.topPath.title}`);
    if (geminiKey.trim()) {
      void runGeminiPathEnrichment(geminiKey, updatedProfile, recomputedPaths);
    }
  };

  const handleSendAgentMessage = async (
    prompt: string,
    explicitIntent?: AgentIntentMode,
  ) => {
    const intentMode = detectAgentIntent(prompt, explicitIntent);
    const userMsg: AgentMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: prompt,
      timestamp: new Date().toISOString(),
      mode: geminiKey.trim() ? 'gemini' : 'local',
      intentMode,
    };

    const nextStateForPrompt: CareerOSState = {
      ...state,
      agentMessages: [...state.agentMessages, userMsg],
    };

    const suggestedActions = buildAgentSuggestedActions(
      prompt,
      nextStateForPrompt,
      readiness,
      intentMode,
      Boolean(geminiKey.trim()),
    );

    setState((prev) => ({
      ...prev,
      agentMessages: [...prev.agentMessages, userMsg],
      lastUpdated: new Date().toISOString(),
    }));

    if (geminiKey.trim()) {
      setIsAgentReplying(true);
      try {
        const reply = await askGeminiCareerAgent(
          geminiKey,
          prompt,
          nextStateForPrompt,
          readiness,
          alerts,
          intentMode,
        );
        const assistantMsg: AgentMessage = {
          id: `msg-a-${Date.now() + 1}`,
          role: 'assistant',
          content: reply,
          timestamp: new Date().toISOString(),
          mode: 'gemini',
          intentMode,
          actions: suggestedActions,
        };
        setState((prev) => ({
          ...prev,
          agentMessages: [...prev.agentMessages, assistantMsg],
          lastUpdated: new Date().toISOString(),
        }));
        setGeminiError(null);
        setIsAgentReplying(false);
        return;
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : 'Gemini call failed';
        setGeminiError(errMsg);
      } finally {
        setIsAgentReplying(false);
      }
    }

    const localReply = generateLocalAgentReply(
      prompt,
      nextStateForPrompt,
      readiness,
      alerts,
      intentMode,
    );
    const assistantMsg: AgentMessage = {
      id: `msg-a-${Date.now() + 1}`,
      role: 'assistant',
      content: localReply,
      timestamp: new Date().toISOString(),
      mode: 'local',
      intentMode,
      actions: suggestedActions,
    };
    setState((prev) => ({
      ...prev,
      agentMessages: [...prev.agentMessages, assistantMsg],
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleExecuteAgentAction = (action: AgentActionButton) => {
    if (action.kind === 'lock-path') {
      handleLockPath(action.pathId);
      return;
    }
    if (action.kind === 'navigate') {
      if (action.targetView === 'studio' && action.studioTab) {
        setStudioTab(action.studioTab);
      }
      navigateTo(action.targetView);
      return;
    }
    if (action.kind === 'open-gemini-modal') {
      setIsGeminiModalOpen(true);
      return;
    }
    if (action.kind === 'open-quiz-modal') {
      setIsQuizModalOpen(true);
      return;
    }
    if (action.kind === 'send-prompt') {
      void handleSendAgentMessage(action.prompt, action.intentMode);
    }
  };

  const pushBrowserHistory = (nextView: ActiveView) => {
    try {
      window.history.pushState({ careerosView: nextView }, '');
    } catch {
      // ignore history errors
    }
  };

  const navigateTo = (nextView: ActiveView) => {
    if (state.activeView !== nextView) {
      pushBrowserHistory(nextView);
    }
    setState((prev) => {
      if (prev.activeView === nextView) return prev;
      const nextHistory =
        nextView === 'dashboard' ? [] : [...prev.viewHistory, prev.activeView];
      return { ...prev, activeView: nextView, viewHistory: nextHistory };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    const target =
      state.viewHistory.length > 0
        ? state.viewHistory[state.viewHistory.length - 1]
        : 'dashboard';
    pushBrowserHistory(target);
    setState((prev) => {
      if (prev.viewHistory.length === 0) {
        return { ...prev, activeView: 'dashboard', viewHistory: [] };
      }
      return {
        ...prev,
        activeView: prev.viewHistory[prev.viewHistory.length - 1],
        viewHistory: prev.viewHistory.slice(0, -1),
      };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAgentWithPrompt = (prompt?: string) => {
    navigateTo('agent');
    if (prompt) {
      void handleSendAgentMessage(prompt);
    }
  };

  const handleClearAgentChat = () => {
    setState((prev) => ({
      ...prev,
      agentMessages: [
        buildWelcomeMessage(prev.profile, lockedPath?.title ?? null, prev.paths[0] ?? null),
      ],
    }));
  };

  const completedChecklistCount = lockedPath
    ? lockedPath.checklist.filter((c) => state.completedChecklistIds.includes(c.id)).length
    : 0;
  const totalChecklistCount = lockedPath ? lockedPath.checklist.length : 0;
  const shippedCountForLockedPath = lockedPath
    ? lockedPath.miniProjects.filter((p) => state.shippedProjectIds.includes(p.id)).length
    : 0;

  const previousView: ActiveView =
    state.viewHistory.length > 0
      ? state.viewHistory[state.viewHistory.length - 1]
      : 'dashboard';

  const sectionBgClass =
    state.activeView === 'clarity'
      ? 'theme-clarity-bg'
      : state.activeView === 'studio'
        ? 'theme-studio-bg'
        : state.activeView === 'radar'
          ? 'theme-radar-bg'
          : state.activeView === 'agent'
            ? 'theme-agent-bg'
            : 'bg-[#040714]';

  return (
    <div className={`relative min-h-screen text-slate-50 transition-colors duration-300 ${sectionBgClass}`}>
      {state.activeView === 'dashboard' && (
        <div className="no-print print:hidden">
          <LiveParticleWallpaper />
        </div>
      )}
      <div className="no-print print:hidden pointer-events-none fixed inset-0 z-0 obsidian-grid-bg" aria-hidden="true" />

      <div className="relative z-10">
        <TopBar
          activeView={state.activeView}
          onSelectDashboard={() => navigateTo('dashboard')}
          profile={state.profile}
          readinessTotal={readiness.total}
          hasGeminiKey={Boolean(geminiKey.trim())}
          isEnriching={isEnriching}
          onResetNewStudent={handleResetNewStudent}
          onApplyDemoPreset={handleApplyDemoPreset}
          onOpenProfileModal={() => setIsProfileModalOpen(true)}
          onOpenGeminiModal={() => setIsGeminiModalOpen(true)}
        />

        {toastMessage && (
          <div className="no-print print:hidden fixed bottom-5 left-5 z-40 rounded-xl border border-emerald-400/40 bg-slate-900/95 px-4 py-2.5 text-xs font-semibold text-emerald-300 shadow-[0_8px_32px_rgba(2,6,23,0.75)] backdrop-blur-xl">
            {toastMessage}
          </div>
        )}

        <main className="mx-auto max-w-7xl px-4 py-7 pb-24 sm:px-6">
          {state.activeView === 'dashboard' && (
            <DashboardView
              profile={state.profile}
              lockedPath={lockedPath}
              readiness={readiness}
              topAlert={alerts[0] ?? null}
              completedChecklistCount={completedChecklistCount}
              totalChecklistCount={totalChecklistCount}
              shippedProjectCount={shippedCountForLockedPath}
              readyOppCount={readyOppCount}
              topOppMatch={opportunities[0]?.matchScore ?? 0}
              alertCount={alerts.length}
              hasGeminiKey={Boolean(geminiKey.trim())}
              onNavigate={(v) => {
                if (v === 'studio') setStudioTab('sprint');
                navigateTo(v);
              }}
              onOpenSkillTests={openSkillTests}
              onApplyInstantPreset={handleApplyInstantPreset}
            />
          )}

          {state.activeView !== 'dashboard' && (
            <Suspense
              fallback={
                <div className="rounded-2xl border border-sky-400/20 bg-slate-900/75 p-8 text-center text-xs font-medium text-slate-300 backdrop-blur-xl">
                  Loading view...
                </div>
              }
            >
              {state.activeView === 'clarity' && (
                <ClarityRoadmapView
                  profile={state.profile}
                  paths={state.paths}
                  lockedPathId={state.lockedPathId}
                  readinessTotal={readiness.total}
                  completedDeliverableKeys={state.completedDeliverableKeys}
                  hasGeminiKey={Boolean(geminiKey.trim())}
                  isEnriching={isEnriching}
                  geminiError={geminiError}
                  onUpdateProfile={handleUpdateProfile}
                  onApplyInstantPreset={handleApplyInstantPreset}
                  onDownloadPaperPdf={handleDownloadPaperPdf}
                  onOpenFullProfileModal={() => setIsProfileModalOpen(true)}
                  onOpenInterestQuiz={() => setIsQuizModalOpen(true)}
                  onLockPath={handleLockPath}
                  onUnlockPath={handleUnlockPath}
                  onToggleDeliverable={handleToggleDeliverable}
                  onEnrichWithGemini={() =>
                    void runGeminiPathEnrichment(geminiKey, state.profile, state.paths)
                  }
                  onNavigate={navigateTo}
                  previousView={previousView}
                  onGoBack={goBack}
                  onBackToDashboard={() => navigateTo('dashboard')}
                />
              )}

              {state.activeView === 'studio' && (
                <SprintProofStudioView
                  profile={state.profile}
                  lockedPath={lockedPath}
                  topSuggestedPath={state.paths[0] ?? null}
                  readiness={readiness}
                  completedChecklistIds={state.completedChecklistIds}
                  shippedProjectIds={state.shippedProjectIds}
                  completedProjectSteps={state.completedProjectSteps}
                  verifiedSkillTests={state.verifiedSkillTests}
                  activeTab={studioTab}
                  onSelectTab={setStudioTab}
                  onToggleChecklistItem={handleToggleChecklistItem}
                  onToggleProjectStep={handleToggleProjectStep}
                  onToggleShippedProject={handleToggleShippedProject}
                  onVerifySkillTest={handleVerifySkillTest}
                  onLockPath={handleLockPath}
                  onNavigate={navigateTo}
                  previousView={previousView}
                  onGoBack={goBack}
                  onBackToDashboard={() => navigateTo('dashboard')}
                />
              )}

              {state.activeView === 'radar' && (
                <OpportunityRadarView
                  opportunities={opportunities}
                  lockedPath={lockedPath}
                  readiness={readiness}
                  shippedCount={shippedCountForLockedPath}
                  onNavigate={navigateTo}
                  previousView={previousView}
                  onGoBack={goBack}
                  onBackToDashboard={() => navigateTo('dashboard')}
                  onAskAgentAboutOpp={(oppTitle) =>
                    handleOpenAgentWithPrompt(
                      `Help me build an application strategy for "${oppTitle}" based on my current match score and remaining skills or projects.`,
                    )
                  }
                />
              )}

              {state.activeView === 'agent' && (
                <AgentView
                  profile={state.profile}
                  lockedPath={lockedPath}
                  topOpportunity={opportunities[0] ?? null}
                  readiness={readiness}
                  completedChecklistCount={completedChecklistCount}
                  totalChecklistCount={totalChecklistCount}
                  shippedProjectCount={shippedCountForLockedPath}
                  totalProjectCount={lockedPath ? lockedPath.miniProjects.length : 0}
                  alerts={alerts}
                  messages={state.agentMessages}
                  hasGeminiKey={Boolean(geminiKey.trim())}
                  isReplying={isAgentReplying}
                  onSendMessage={(p, intent) => void handleSendAgentMessage(p, intent)}
                  onExecuteAction={handleExecuteAgentAction}
                  onClearChat={handleClearAgentChat}
                  onNavigate={navigateTo}
                  previousView={previousView}
                  onGoBack={goBack}
                  onBackToDashboard={() => navigateTo('dashboard')}
                />
              )}
            </Suspense>
          )}
      </main>

      <PersistentCoPilotBar
        activeView={state.activeView}
        topAlert={alerts[0] ?? null}
        readinessTotal={readiness.total}
        onOpenAgentWithPrompt={handleOpenAgentWithPrompt}
      />

      {isProfileModalOpen && (
        <ProfileEditorModal
          isOpen={isProfileModalOpen}
          profile={state.profile}
          onClose={() => setIsProfileModalOpen(false)}
          onSave={handleUpdateProfile}
        />
      )}

      {isGeminiModalOpen && (
        <GeminiKeyModal
          isOpen={isGeminiModalOpen}
          currentKey={geminiKey}
          onClose={() => setIsGeminiModalOpen(false)}
          onSaveKey={handleSaveGeminiKey}
        />
      )}

      {isQuizModalOpen && (
        <CareerInterestQuizModal
          isOpen={isQuizModalOpen}
          profile={state.profile}
          candidatePaths={state.paths}
          onClose={() => setIsQuizModalOpen(false)}
          onApplyAndLock={handleApplyQuizResult}
        />
      )}
      </div>
    </div>
  );
};

export default App;
