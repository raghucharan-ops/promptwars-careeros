import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { CareerInterestQuizModal } from './components/CareerInterestQuizModal';
import { LandingView } from './components/LandingView';
import {
  COSMIC_MOTION_STORAGE_KEY,
  CosmicBackdrop,
  CosmicMotionLevel,
  getInitialMotionLevel,
  getNextMotionLevel,
  resolveCosmicBackdropMode,
} from './components/CosmicBackdrop';
import { GeminiKeyModal, ProfileEditorModal } from './components/Modals';
import { ProfileIntakeView } from './components/ProfileIntakeView';
import { InterestQuizResult } from './engine/interestQuizEngine';
import { PersistentCoPilotBar } from './components/PersistentCoPilotBar';
import { StudioTab } from './components/SprintProofStudioView';
import { TopBar } from './components/TopBar';

const ClarityRoadmapView = lazy(() =>
  import('./components/ClarityRoadmapView').then((m) => ({ default: m.ClarityRoadmapView })),
);
const RoadmapWorkspaceView = lazy(() =>
  import('./components/RoadmapWorkspaceView').then((m) => ({ default: m.RoadmapWorkspaceView })),
);
const SprintProofStudioView = lazy(() =>
  import('./components/SprintProofStudioView').then((m) => ({
    default: m.SprintProofStudioView,
  })),
);
const ShowcaseWorkspaceView = lazy(() =>
  import('./components/ShowcaseWorkspaceView').then((m) => ({ default: m.ShowcaseWorkspaceView })),
);
const OpportunityRadarView = lazy(() =>
  import('./components/OpportunityRadarView').then((m) => ({
    default: m.OpportunityRadarView,
  })),
);
const IdentityWorkspaceView = lazy(() =>
  import('./components/IdentityWorkspaceView').then((m) => ({ default: m.IdentityWorkspaceView })),
);
const JobsWorkspaceView = lazy(() =>
  import('./components/JobsWorkspaceView').then((m) => ({ default: m.JobsWorkspaceView })),
);
const AgentView = lazy(() =>
  import('./components/AgentView').then((m) => ({ default: m.AgentView })),
);
import {
  getBranchOptionsForStage,
  normalizeLegacyStage,
} from './data/academicCatalog';
import {
  INITIAL_BLANK_PROFILE,
  INSTANT_DEMO_PRESETS,
  InstantDemoPresetId,
} from './data/careerCatalog';
import { getResourcesForSkillTag, getSkillTestsForPath } from './data/skillTestsCatalog';
import {
  checkBackendChatHealth,
  enrichCareerPathsWithGemini,
  getEffectiveClientGeminiKey,
  getSavedGeminiKey,
  saveGeminiKey,
  streamGeminiCareerMentor,
  streamViaBackendChatApi,
} from './engine/geminiService';
import { downloadPaperRoadmapPdf } from './engine/paperRoadmapPdf';
import {
  buildAgentSuggestedActions,
  buildSmartFollowUps,
  computeReadiness,
  detectAgentIntent,
  detectProactiveAlerts,
  generateLocalAgentReply,
  generateLocalCareerPaths,
  rankOpportunities,
  streamTextChunks,
} from './engine/localReasoning';
import {
  ActiveView,
  AgentActionButton,
  AgentIntentMode,
  AgentMessage,
  ApplicationStatus,
  AppFlowStage,
  CareerOSState,
  CareerPathOption,
  StudentProfile,
  VerifiedTestRecord,
} from './types/careeros';

const STATE_STORAGE_KEY = 'careersort_state_v1';
const THEME_STORAGE_KEY = 'careeros_theme';
type CareerSortTheme = 'dark' | 'light';

function getInitialTheme(): CareerSortTheme {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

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
  flowStage: AppFlowStage = 'landing',
): CareerOSState {
  const paths = generateLocalCareerPaths(profile);
  const lockedPathId = autoLockTop && paths[0] ? paths[0].id : null;
  const lockedTitle = paths.find((p) => p.id === lockedPathId)?.title ?? null;

  return {
    flowStage,
    profile,
    paths,
    lockedPathId,
    completedChecklistIds: [],
    completedDeliverableKeys: [],
    shippedProjectIds: [],
    completedProjectSteps: [],
    verifiedSkillTests: {},
    trackedOpportunityIds: [],
    appliedJobIds: [],
    jobStatuses: {},
    jobReminders: [],
    identityChecklistIds: [],
    agentMessages: [buildWelcomeMessage(profile, lockedTitle, paths[0] ?? null)],
    activeView: initialView,
    viewHistory: initialView === 'dashboard' ? [] : ['dashboard'],
    lastUpdated: new Date().toISOString(),
  };
}

function createInstantDemoState(
  presetId: InstantDemoPresetId,
  initialView: ActiveView = 'dashboard',
): CareerOSState {
  const preset =
    INSTANT_DEMO_PRESETS.find((p) => p.id === presetId) ?? INSTANT_DEMO_PRESETS[2];
  const presetProfile = preset.profile;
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
    flowStage: 'hub',
    profile: presetProfile,
    paths,
    lockedPathId,
    completedChecklistIds,
    completedDeliverableKeys,
    shippedProjectIds: [],
    completedProjectSteps,
    verifiedSkillTests,
    trackedOpportunityIds: [],
    appliedJobIds: [],
    jobStatuses: {},
    jobReminders: [],
    identityChecklistIds: [],
    agentMessages: [buildWelcomeMessage(presetProfile, topPath?.title ?? null, topPath)],
    activeView: initialView,
    viewHistory: initialView === 'dashboard' ? [] : ['dashboard'],
    lastUpdated: new Date().toISOString(),
  };
}

const VALID_VIEWS: ActiveView[] = [
  'dashboard',
  'clarity',
  'roadmap',
  'studio',
  'showcase',
  'radar',
  'identity',
  'jobs',
  'agent',
];

function loadSavedState(): { initialState: CareerOSState; hasSavedProfile: boolean } {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CareerOSState;
      if (parsed && parsed.profile && Array.isArray(parsed.paths) && parsed.paths.length > 0) {
        const safeStage = normalizeLegacyStage(String(parsed.profile.stage ?? ''));
        const allowedBranches = getBranchOptionsForStage(safeStage);
        const rawBranch = String(parsed.profile.branch ?? '').trim();
        const safeBranch = rawBranch || allowedBranches[0];
        const safeProfile: StudentProfile = {
          ...parsed.profile,
          stage: safeStage,
          branch: safeBranch,
          customDetails: Array.isArray(parsed.profile.customDetails)
            ? parsed.profile.customDetails
            : [],
        };
        const hasSavedProfile =
          (safeProfile.name.trim().length > 0 && safeProfile.name.trim() !== 'New Student') ||
          safeProfile.interests.length > 0 ||
          safeProfile.currentSkills.length > 0 ||
          parsed.lockedPathId !== null ||
          parsed.flowStage === 'hub';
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
          hasSavedProfile,
          initialState: {
            ...parsed,
            // Enforce landing entry on initial root load
            flowStage: 'landing',
            profile: safeProfile,
            paths: hydratedPaths,
            verifiedSkillTests:
              parsed.verifiedSkillTests && typeof parsed.verifiedSkillTests === 'object'
                ? parsed.verifiedSkillTests
                : {},
            trackedOpportunityIds: Array.isArray(parsed.trackedOpportunityIds)
              ? parsed.trackedOpportunityIds
              : [],
            appliedJobIds: Array.isArray(parsed.appliedJobIds) ? parsed.appliedJobIds : [],
            jobStatuses:
              parsed.jobStatuses && typeof parsed.jobStatuses === 'object'
                ? parsed.jobStatuses
                : {},
            jobReminders: Array.isArray(parsed.jobReminders) ? parsed.jobReminders : [],
            identityChecklistIds: Array.isArray(parsed.identityChecklistIds)
              ? parsed.identityChecklistIds
              : [],
            activeView: safeActive,
            viewHistory: safeHistory,
          },
        };
      }
    }
  } catch {
    // ignore corrupted localStorage
  }
  return {
    hasSavedProfile: false,
    initialState: createInitialState(INITIAL_BLANK_PROFILE, false, 'dashboard', 'landing'),
  };
}

export const App: React.FC = () => {
  const [bootData] = useState(() => loadSavedState());
  const [state, setState] = useState<CareerOSState>(bootData.initialState);
  const [canResumeHub, setCanResumeHub] = useState<boolean>(bootData.hasSavedProfile);
  const [geminiKey, setGeminiKey] = useState<string>(() => getSavedGeminiKey());
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isGeminiModalOpen, setIsGeminiModalOpen] = useState(false);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [isEnriching, setIsEnriching] = useState(false);
  const [isAgentReplying, setIsAgentReplying] = useState(false);
  const [isBackendGeminiLive, setIsBackendGeminiLive] = useState(false);
  const [geminiError, setGeminiError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [studioTab, setStudioTab] = useState<StudioTab>('sprint');
  const [motionLevel, setMotionLevel] = useState<CosmicMotionLevel>(() =>
    getInitialMotionLevel(),
  );
  const [theme, setTheme] = useState<CareerSortTheme>(() => getInitialTheme());

  const toastTimerRef = React.useRef<number | null>(null);
  const streamAbortRef = React.useRef<AbortController | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  useEffect(() => {
    let active = true;
    void checkBackendChatHealth().then((status) => {
      if (active && status.configured) {
        setIsBackendGeminiLive(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (e: MediaQueryListEvent) => {
      let hasManualChoice = false;
      try {
        const saved = localStorage.getItem(COSMIC_MOTION_STORAGE_KEY);
        hasManualChoice = saved === 'full' || saved === 'subtle' || saved === 'off';
      } catch {
        hasManualChoice = false;
      }
      if (!hasManualChoice) {
        setMotionLevel(e.matches ? 'off' : 'full');
      }
    };
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', onMotionChange);
      return () => mediaQuery.removeEventListener('change', onMotionChange);
    }
    return undefined;
  }, []);

  const handleCycleMotionLevel = () => {
    setMotionLevel((prev) => {
      const next = getNextMotionLevel(prev);
      try {
        localStorage.setItem(COSMIC_MOTION_STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    return () => {
      streamAbortRef.current?.abort();
    };
  }, []);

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

  const handleGetStarted = () => {
    setState((prev) => ({
      ...prev,
      flowStage: 'intake',
      lastUpdated: new Date().toISOString(),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToLanding = () => {
    setState((prev) => ({
      ...prev,
      flowStage: 'landing',
      lastUpdated: new Date().toISOString(),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeHub = () => {
    setState((prev) => ({
      ...prev,
      flowStage: 'hub',
      activeView: 'dashboard',
      viewHistory: [],
      lastUpdated: new Date().toISOString(),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteIntake = (updatedProfile: StudentProfile) => {
    const recomputedPaths = generateLocalCareerPaths(updatedProfile);
    const keepLock =
      state.lockedPathId && recomputedPaths.some((p) => p.id === state.lockedPathId)
        ? state.lockedPathId
        : null;
    const lockedTitle =
      recomputedPaths.find((p) => p.id === keepLock)?.title ?? null;

    setCanResumeHub(true);
    setState((prev) => ({
      ...prev,
      flowStage: 'hub',
      activeView: 'dashboard',
      viewHistory: [],
      profile: updatedProfile,
      paths: recomputedPaths,
      lockedPathId: keepLock,
      agentMessages: [buildWelcomeMessage(updatedProfile, lockedTitle, recomputedPaths[0] ?? null)],
      lastUpdated: new Date().toISOString(),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Profile saved for ${updatedProfile.name}! Welcome to your 8-Block CareerSort Hub.`);
    if (geminiKey.trim()) {
      void runGeminiPathEnrichment(geminiKey, updatedProfile, recomputedPaths);
    }
  };

  const handleApplyInstantPreset = (presetId: InstantDemoPresetId) => {
    const presetMeta =
      INSTANT_DEMO_PRESETS.find((p) => p.id === presetId) ?? INSTANT_DEMO_PRESETS[2];
    const nextState = createInstantDemoState(presetId, state.activeView);
    setCanResumeHub(true);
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
      showToast('Gemini 3.5 Flash-Lite Live enabled (stored only in localStorage).');
      void runGeminiPathEnrichment(newKey, state.profile, state.paths);
    } else {
      showToast('Switched to Built-In Career Mentor.');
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

  const handleToggleTrackedOpportunity = (oppId: string) => {
    setState((prev) => ({
      ...prev,
      trackedOpportunityIds: toggleArrayItem(prev.trackedOpportunityIds ?? [], oppId),
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleToggleAppliedJob = (jobId: string) => {
    setState((prev) => ({
      ...prev,
      appliedJobIds: toggleArrayItem(prev.appliedJobIds ?? [], jobId),
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleSetJobStatus = (jobId: string, status: ApplicationStatus) => {
    setState((prev) => {
      const nextStatuses = { ...(prev.jobStatuses ?? {}), [jobId]: status };
      const currentApplied = new Set(prev.appliedJobIds ?? []);
      if (status === 'Applied' || status === 'Interview' || status === 'Offer') {
        currentApplied.add(jobId);
      } else {
        currentApplied.delete(jobId);
      }
      return {
        ...prev,
        jobStatuses: nextStatuses,
        appliedJobIds: Array.from(currentApplied),
        lastUpdated: new Date().toISOString(),
      };
    });
  };

  const handleToggleJobReminder = (jobId: string) => {
    setState((prev) => ({
      ...prev,
      jobReminders: toggleArrayItem(prev.jobReminders ?? [], jobId),
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleToggleIdentityItem = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      identityChecklistIds: toggleArrayItem(prev.identityChecklistIds ?? [], itemId),
      lastUpdated: new Date().toISOString(),
    }));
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

  const handleStopAgentGeneration = () => {
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    setIsAgentReplying(false);
  };

  const handleSendAgentMessage = async (
    prompt: string,
    explicitIntent?: AgentIntentMode,
  ) => {
    // Cancel any previous streaming turn cleanly
    streamAbortRef.current?.abort();
    const controller = new AbortController();
    streamAbortRef.current = controller;

    const intentMode = detectAgentIntent(prompt, explicitIntent);
    const effectiveGeminiKey = getEffectiveClientGeminiKey(geminiKey);
    const hasKey = Boolean(effectiveGeminiKey);
    const preferGemini = isBackendGeminiLive || hasKey;
    const now = Date.now();
    const userMsg: AgentMessage = {
      id: `msg-u-${now}`,
      role: 'user',
      content: prompt,
      timestamp: new Date(now).toISOString(),
      mode: preferGemini ? 'gemini' : 'local',
      intentMode,
    };

    const assistantMsgId = `msg-a-${now + 1}`;
    const placeholderMsg: AgentMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date(now + 1).toISOString(),
      mode: preferGemini ? 'gemini' : 'local',
      intentMode,
      isStreaming: true,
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
      preferGemini,
    );
    const smartFollowUps = buildSmartFollowUps(
      prompt,
      nextStateForPrompt,
      readiness,
      intentMode,
    );

    setIsAgentReplying(true);
    setState((prev) => ({
      ...prev,
      agentMessages: [...prev.agentMessages, userMsg, placeholderMsg],
      lastUpdated: new Date().toISOString(),
    }));

    const updateStreamingBubble = (
      content: string,
      finalize: boolean,
      modeOverride?: 'gemini' | 'local',
    ) => {
      setState((prev) => ({
        ...prev,
        agentMessages: prev.agentMessages.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                content,
                mode: modeOverride ?? m.mode,
                isStreaming: !finalize,
                ...(finalize
                  ? { actions: suggestedActions, followUps: smartFollowUps }
                  : {}),
              }
            : m,
        ),
        lastUpdated: new Date().toISOString(),
      }));
    };

    let liveGeminiFailureNote = '';

    try {
      // 1. Always call `/api/chat` first (uses server `process.env.GEMINI_API_KEY` or optional client override)
      try {
        const { text } = await streamViaBackendChatApi({
          apiKey: effectiveGeminiKey,
          userPrompt: prompt,
          state: nextStateForPrompt,
          readiness,
          alerts,
          explicitIntent: intentMode,
          signal: controller.signal,
          onChunk: (_chunk, accumulated) => {
            updateStreamingBubble(accumulated, false, 'gemini');
          },
        });
        setIsBackendGeminiLive(true);
        updateStreamingBubble(text, true, 'gemini');
        setGeminiError(null);
        return;
      } catch (backendErr) {
        if (controller.signal.aborted) {
          setState((prev) => {
            const current = prev.agentMessages.find((m) => m.id === assistantMsgId);
            const partial =
              current?.content.trim() ||
              '_Generation stopped. Ask another question or click a follow-up below._';
            return {
              ...prev,
              agentMessages: prev.agentMessages.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      content: partial,
                      isStreaming: false,
                      actions: suggestedActions,
                      followUps: smartFollowUps,
                    }
                  : m,
              ),
            };
          });
          return;
        }

        const backendMsg = backendErr instanceof Error ? backendErr.message : 'Backend /api/chat failed';

        // 2. If `/api/chat` is unavailable (e.g. 404 on static deploy / vite dev), fall back to direct browser Gemini SSE using `careeros_gemini_key` or `VITE_GEMINI_API_KEY`
        if (hasKey) {
          try {
            const { text } = await streamGeminiCareerMentor({
              apiKey: effectiveGeminiKey,
              userPrompt: prompt,
              state: nextStateForPrompt,
              readiness,
              alerts,
              explicitIntent: intentMode,
              signal: controller.signal,
              onChunk: (_chunk, accumulated) => {
                updateStreamingBubble(accumulated, false, 'gemini');
              },
            });
            updateStreamingBubble(text, true, 'gemini');
            setGeminiError(null);
            return;
          } catch (directErr) {
            if (controller.signal.aborted) {
              setState((prev) => {
                const current = prev.agentMessages.find((m) => m.id === assistantMsgId);
                const partial =
                  current?.content.trim() ||
                  '_Generation stopped. Ask another question or click a follow-up below._';
                return {
                  ...prev,
                  agentMessages: prev.agentMessages.map((m) =>
                    m.id === assistantMsgId
                      ? {
                          ...m,
                          content: partial,
                          isStreaming: false,
                          actions: suggestedActions,
                          followUps: smartFollowUps,
                        }
                      : m,
                  ),
                };
              });
              return;
            }
            const errMsg =
              directErr instanceof Error ? directErr.message : 'Gemini streaming failed';
            setGeminiError(errMsg);
            liveGeminiFailureNote = `> **Live Gemini Error (${errMsg})**\n> Check your \`AQ.\` or \`AIza\` key above. Showing Built-In Mentor response below:\n\n`;
          }
        } else if (/^HTTP (400|401|403|500|502)\b/.test(backendMsg)) {
          // Real API error from `/api/chat` when server key failed
          setGeminiError(backendMsg);
          liveGeminiFailureNote = `> **Live Gemini /api/chat Error (${backendMsg})**\n> Showing Built-In Mentor response below:\n\n`;
        } else {
          setGeminiError(null);
        }
      }

      // 3. Built-in contextual Career Mentor streaming fallback
      const localReply = `${liveGeminiFailureNote}${generateLocalAgentReply(
        prompt,
        nextStateForPrompt,
        readiness,
        alerts,
        intentMode,
      )}`;
      const streamedText = await streamTextChunks(
        localReply,
        (_chunk, accumulated) => {
          updateStreamingBubble(accumulated, false, 'local');
        },
        { signal: controller.signal, delayMs: 16 },
      );
      updateStreamingBubble(streamedText || localReply, true, 'local');
    } finally {
      if (streamAbortRef.current === controller) {
        streamAbortRef.current = null;
      }
      setIsAgentReplying(false);
    }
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
    if (action.kind === 'download-paper-pdf') {
      void handleDownloadPaperPdf();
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

  const currentFlowStage: AppFlowStage = state.flowStage ?? 'landing';
  const cosmicMode = resolveCosmicBackdropMode(
    currentFlowStage,
    state.activeView,
    isProfileModalOpen,
  );

  if (currentFlowStage === 'landing') {
    return (
      <div className="relative min-h-screen bg-transparent text-slate-50">
        <CosmicBackdrop mode={cosmicMode} motionLevel={motionLevel} theme={theme} interactive />
        <div
          className="pointer-events-none fixed inset-0 z-0 obsidian-grid-bg"
          aria-hidden="true"
        />
        <LandingView
          hasSavedProfile={canResumeHub}
          onGetStarted={handleGetStarted}
          onResumeHub={handleResumeHub}
        />
      </div>
    );
  }

  if (currentFlowStage === 'intake') {
    return (
      <div className="relative min-h-screen bg-transparent text-slate-50">
        <CosmicBackdrop mode={cosmicMode} motionLevel={motionLevel} theme={theme} interactive />
        <div
          className="pointer-events-none fixed inset-0 z-0 obsidian-grid-bg"
          aria-hidden="true"
        />
        <ProfileIntakeView
          initialProfile={state.profile}
          onCompleteIntake={handleCompleteIntake}
          onApplyInstantPreset={handleApplyInstantPreset}
          onBackToLanding={handleBackToLanding}
          motionLevel={motionLevel}
          onCycleMotionLevel={handleCycleMotionLevel}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />
      </div>
    );
  }

  const sectionBgClass =
    state.activeView === 'clarity' || state.activeView === 'roadmap' || state.activeView === 'jobs'
      ? 'theme-clarity-bg'
      : state.activeView === 'studio' || state.activeView === 'showcase'
        ? 'theme-studio-bg'
        : state.activeView === 'radar' || state.activeView === 'identity'
          ? 'theme-radar-bg'
          : state.activeView === 'agent'
            ? 'theme-agent-bg'
            : 'bg-transparent';

  return (
    <div className="relative min-h-screen bg-transparent text-slate-50">
      <div className="no-print print:hidden">
        <CosmicBackdrop mode={cosmicMode} motionLevel={motionLevel} theme={theme} interactive />
      </div>
      <div
        className={`no-print print:hidden pointer-events-none fixed inset-0 z-0 transition-colors duration-300 ${sectionBgClass}`}
        aria-hidden="true"
      />
      <div className="no-print print:hidden pointer-events-none fixed inset-0 z-0 obsidian-grid-bg" aria-hidden="true" />

      <div className="relative z-10">
        <TopBar
          onSelectDashboard={() => navigateTo('dashboard')}
          onBackToLanding={handleBackToLanding}
          profile={state.profile}
          readinessTotal={readiness.total}
          onOpenProfileModal={() => setIsProfileModalOpen(true)}
          onDownloadPaperPdf={handleDownloadPaperPdf}
          motionLevel={motionLevel}
          onCycleMotionLevel={handleCycleMotionLevel}
          theme={theme}
          onToggleTheme={handleToggleTheme}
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
              completedChecklistCount={completedChecklistCount}
              totalChecklistCount={totalChecklistCount}
              shippedProjectCount={shippedCountForLockedPath}
              readyOppCount={readyOppCount}
              topOppMatch={opportunities[0]?.matchScore ?? 0}
              alertCount={alerts.length}
              hasGeminiKey={Boolean(geminiKey.trim())}
              trackedOpportunityCount={(state.trackedOpportunityIds ?? []).length}
              appliedJobCount={(state.appliedJobIds ?? []).length}
              onNavigate={(v) => {
                if (v === 'studio') setStudioTab('sprint');
                navigateTo(v);
              }}
              onOpenSkillTests={openSkillTests}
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
                  onEditProfile={() => setIsProfileModalOpen(true)}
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

              {state.activeView === 'roadmap' && (
                <RoadmapWorkspaceView
                  profile={state.profile}
                  paths={state.paths}
                  lockedPath={lockedPath}
                  readiness={readiness}
                  completedDeliverableKeys={state.completedDeliverableKeys}
                  onToggleDeliverable={handleToggleDeliverable}
                  onLockPath={handleLockPath}
                  onDownloadPaperPdf={handleDownloadPaperPdf}
                  onNavigate={navigateTo}
                  previousView={previousView}
                  onGoBack={goBack}
                  onBackToDashboard={() => navigateTo('dashboard')}
                  onEditProfile={() => setIsProfileModalOpen(true)}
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
                  onEditProfile={() => setIsProfileModalOpen(true)}
                />
              )}

              {state.activeView === 'showcase' && (
                <ShowcaseWorkspaceView
                  profile={state.profile}
                  lockedPath={lockedPath}
                  topSuggestedPath={state.paths[0] ?? null}
                  shippedProjectIds={state.shippedProjectIds}
                  completedProjectSteps={state.completedProjectSteps}
                  onToggleProjectStep={handleToggleProjectStep}
                  onToggleShippedProject={handleToggleShippedProject}
                  onLockPath={handleLockPath}
                  onNavigate={navigateTo}
                  previousView={previousView}
                  onGoBack={goBack}
                  onBackToDashboard={() => navigateTo('dashboard')}
                  onEditProfile={() => setIsProfileModalOpen(true)}
                />
              )}

              {state.activeView === 'radar' && (
                <OpportunityRadarView
                  opportunities={opportunities}
                  lockedPath={lockedPath}
                  readiness={readiness}
                  shippedCount={shippedCountForLockedPath}
                  trackedOpportunityIds={state.trackedOpportunityIds ?? []}
                  onToggleTrackOpportunity={handleToggleTrackedOpportunity}
                  onNavigate={navigateTo}
                  previousView={previousView}
                  onGoBack={goBack}
                  onBackToDashboard={() => navigateTo('dashboard')}
                  onEditProfile={() => setIsProfileModalOpen(true)}
                  onAskAgentAboutOpp={(oppTitle) =>
                    handleOpenAgentWithPrompt(
                      `Help me build an application strategy for "${oppTitle}" based on my current match score and remaining skills or projects.`,
                    )
                  }
                />
              )}

              {state.activeView === 'identity' && (
                <IdentityWorkspaceView
                  profile={state.profile}
                  lockedPath={lockedPath}
                  topSuggestedPath={state.paths[0] ?? null}
                  readiness={readiness}
                  shippedProjectIds={state.shippedProjectIds}
                  identityChecklistIds={state.identityChecklistIds ?? []}
                  onToggleIdentityItem={handleToggleIdentityItem}
                  onAskAgentPrompt={(prompt) => handleOpenAgentWithPrompt(prompt)}
                  onNavigate={navigateTo}
                  previousView={previousView}
                  onGoBack={goBack}
                  onBackToDashboard={() => navigateTo('dashboard')}
                  onEditProfile={() => setIsProfileModalOpen(true)}
                />
              )}

              {state.activeView === 'jobs' && (
                <JobsWorkspaceView
                  profile={state.profile}
                  lockedPath={lockedPath}
                  opportunities={opportunities}
                  readiness={readiness}
                  appliedJobIds={state.appliedJobIds ?? []}
                  jobStatuses={state.jobStatuses ?? {}}
                  jobReminders={state.jobReminders ?? []}
                  onToggleAppliedJob={handleToggleAppliedJob}
                  onSetJobStatus={handleSetJobStatus}
                  onToggleJobReminder={handleToggleJobReminder}
                  onAskAgentAboutRole={(roleTitle) =>
                    handleOpenAgentWithPrompt(
                      `Help me prepare my application strategy and interview answers for "${roleTitle}".`,
                    )
                  }
                  onNavigate={navigateTo}
                  previousView={previousView}
                  onGoBack={goBack}
                  onBackToDashboard={() => navigateTo('dashboard')}
                  onEditProfile={() => setIsProfileModalOpen(true)}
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
                  hasGeminiKey={Boolean(getEffectiveClientGeminiKey(geminiKey))}
                  isGeminiLive={isBackendGeminiLive}
                  geminiError={geminiError}
                  isReplying={isAgentReplying}
                  onSendMessage={(p, intent) => void handleSendAgentMessage(p, intent)}
                  onStopGenerating={handleStopAgentGeneration}
                  onExecuteAction={handleExecuteAgentAction}
                  onClearChat={handleClearAgentChat}
                  onSaveGeminiKey={handleSaveGeminiKey}
                  onNavigate={navigateTo}
                  previousView={previousView}
                  onGoBack={goBack}
                  onBackToDashboard={() => navigateTo('dashboard')}
                  onEditProfile={() => setIsProfileModalOpen(true)}
                  onOpenGeminiModal={() => setIsGeminiModalOpen(true)}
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
