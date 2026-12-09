import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SCENE_SEQUENCE } from '../config/sceneConfig';
import { clamp01 } from './assemblyTimeline';
import type { SceneId } from '../types';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export interface ScrollUIState {
  activeScene: SceneId;
  activeSceneProgress: number;
  selectedSpeciesIndex: number;
  craftsmanshipStage: number;
  showroomFocusIndex: number;
  webglAvailable: boolean;
}

export interface DebugOverrideState {
  active: boolean;
  scene: SceneId;
  progress: number;
  explodedView: boolean;
  showBounds: boolean;
}

export interface TimelineMutableState {
  masterProgress: number;
  activeScene: SceneId;
  sceneProgress: Record<SceneId, number>;
  /** Smoothly damped scene progress updated inside R3F useFrame */
  dampedSceneProgress: Record<SceneId, number>;
  selectedSpeciesIndex: number;
  hoveredSpeciesIndex: number | null;
  craftsmanshipStage: number;
  showroomFocusIndex: number;
  mouseX: number;
  mouseY: number;
  introProgress: number;
  webglPaused: boolean;
  explodeSpreadScale: number;
  /** Incremented on initial mount or multi-scene jumps so SceneManager, Camera & Lighting snap together */
  jumpSerial: number;
  /** Development-only manual scrubbing & inspection override (inactive in production builds) */
  debugOverride: DebugOverrideState;
}

const initialProgressMap = (): Record<SceneId, number> => ({
  hero: 0,
  about: 0,
  collection: 0,
  'packaging-box': 0,
  'industrial-crate': 0,
  'wooden-pallet': 0,
  'door-frame': 0,
  'window-frame': 0,
  'custom-packaging': 0,
  craftsmanship: 0,
  showroom: 0,
  catalogue: 0,
  gallery: 0,
  contact: 0,
});

export const timelineState: TimelineMutableState = {
  masterProgress: 0,
  activeScene: 'hero',
  sceneProgress: initialProgressMap(),
  dampedSceneProgress: initialProgressMap(),
  selectedSpeciesIndex: 0,
  hoveredSpeciesIndex: null,
  craftsmanshipStage: 0,
  showroomFocusIndex: 0,
  mouseX: 0,
  mouseY: 0,
  introProgress: 1,
  webglPaused: false,
  explodeSpreadScale: 1,
  jumpSerial: 1,
  debugOverride: {
    active: false,
    scene: 'packaging-box',
    progress: 0,
    explodedView: false,
    showBounds: false,
  },
};

const debugListeners = new Set<(state: DebugOverrideState) => void>();

export function getDebugOverride(): DebugOverrideState {
  return timelineState.debugOverride;
}

export function subscribeDebugOverride(
  cb: (state: DebugOverrideState) => void
): () => void {
  if (!import.meta.env.DEV) return () => {};
  debugListeners.add(cb);
  cb(timelineState.debugOverride);
  return () => {
    debugListeners.delete(cb);
  };
}

export function setDebugOverride(patch: Partial<DebugOverrideState>): void {
  if (!import.meta.env.DEV) return;
  const prev = timelineState.debugOverride;
  const next: DebugOverrideState = {
    ...prev,
    ...patch,
    progress: clamp01(patch.progress ?? prev.progress),
  };
  timelineState.debugOverride = next;
  if (patch.active !== undefined && patch.active !== prev.active) {
    timelineState.jumpSerial += 1;
  } else if (patch.scene !== undefined && patch.scene !== prev.scene) {
    timelineState.jumpSerial += 1;
  }
  debugListeners.forEach((fn) => fn(next));
}

let uiState: ScrollUIState = {
  activeScene: 'hero',
  activeSceneProgress: 0,
  selectedSpeciesIndex: 0,
  craftsmanshipStage: 0,
  showroomFocusIndex: 0,
  webglAvailable: true,
};

const uiListeners = new Set<(state: ScrollUIState) => void>();
const progressBarSubscribers = new Set<(progress: number) => void>();

interface SceneRange {
  id: SceneId;
  startY: number;
  endY: number;
  secTop: number;
  secHeight: number;
}

interface PendingClickLock {
  kind: 'collection' | 'craftsmanship' | 'showroom';
  value: number;
  expiresAt: number;
}

let sceneRanges: SceneRange[] = [];
let pendingClickLock: PendingClickLock | null = null;
let lastEvaluatedScrollY = 0;

function notifyUI() {
  uiListeners.forEach((cb) => cb(uiState));
}

export function subscribeScrollUI(cb: (state: ScrollUIState) => void): () => void {
  uiListeners.add(cb);
  cb(uiState);
  return () => {
    uiListeners.delete(cb);
  };
}

export function subscribeProgressBar(cb: (progress: number) => void): () => void {
  progressBarSubscribers.add(cb);
  cb(timelineState.masterProgress);
  return () => {
    progressBarSubscribers.delete(cb);
  };
}

/** Smoothly scrolls within a scene's ScrollTrigger interval to a specific normalized progress [0..1]. */
export function scrollToSceneProgress(sceneId: SceneId, progress: number) {
  const range = sceneRanges.find((r) => r.id === sceneId);
  if (!range) {
    scrollToScene(sceneId);
    return;
  }
  const p = clamp01(progress);
  const targetY = Math.round(range.startY + p * Math.max(1, range.endY - range.startY));
  window.scrollTo({ top: targetY, behavior: 'smooth' });
}

export function setActiveSpeciesIndex(index: number) {
  pendingClickLock = { kind: 'collection', value: index, expiresAt: Date.now() + 650 };
  timelineState.selectedSpeciesIndex = index;
  if (uiState.selectedSpeciesIndex !== index) {
    uiState = { ...uiState, selectedSpeciesIndex: index };
    notifyUI();
  }
  const targetP = 0.1 + (index / 4) * 0.78;
  scrollToSceneProgress('collection', targetP);
}

export function setHoveredSpeciesIndex(index: number | null) {
  timelineState.hoveredSpeciesIndex = index;
}

export function setCraftsmanshipStage(stage: number) {
  pendingClickLock = { kind: 'craftsmanship', value: stage, expiresAt: Date.now() + 650 };
  timelineState.craftsmanshipStage = stage;
  if (uiState.craftsmanshipStage !== stage) {
    uiState = { ...uiState, craftsmanshipStage: stage };
    notifyUI();
  }
  const targetP = 0.08 + ((stage + 0.45) / 6) * 0.82;
  scrollToSceneProgress('craftsmanship', targetP);
}

export function setShowroomFocusIndex(index: number) {
  pendingClickLock = { kind: 'showroom', value: index, expiresAt: Date.now() + 650 };
  timelineState.showroomFocusIndex = index;
  if (uiState.showroomFocusIndex !== index) {
    uiState = { ...uiState, showroomFocusIndex: index };
    notifyUI();
  }
  const targetP = 0.12 + (index / 5) * 0.72;
  scrollToSceneProgress('showroom', targetP);
}

export function setWebglAvailability(available: boolean) {
  if (uiState.webglAvailable !== available) {
    uiState = { ...uiState, webglAvailable: available };
    notifyUI();
  }
}

export function scrollToScene(sceneId: SceneId) {
  const el = document.querySelector(`[data-scene-id="${sceneId}"]`) as HTMLElement | null;
  if (!el) return;

  if (sceneId === 'hero') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const range = sceneRanges.find((r) => r.id === sceneId);
  if (!range) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }

  if (sceneId === 'catalogue' || sceneId === 'gallery' || sceneId === 'contact') {
    const targetY = Math.max(range.startY + 2, Math.round(range.secTop - 64));
    window.scrollTo({ top: targetY, behavior: 'smooth' });
    return;
  }

  // Sticky transformation sections start at initial separated raw timber framing (~p = 0.08)
  const targetY = Math.round(
    range.startY + Math.min(Math.max(6, (range.secTop - range.startY) * 0.28), (range.endY - range.startY) * 0.08)
  );
  window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
}

export function refreshScrollTriggers() {
  ScrollTrigger.refresh();
}

function computeContiguousRanges(): SceneRange[] {
  const vh = Math.max(320, window.innerHeight);
  const scrollY = window.scrollY;
  const maxScroll = Math.max(
    1,
    ScrollTrigger.maxScroll(window) || document.documentElement.scrollHeight - vh
  );

  const elements = SCENE_SEQUENCE.map((s) =>
    document.querySelector(`[data-scene-id="${s.id}"]`) as HTMLElement | null
  );

  const tops: number[] = [];
  const heights: number[] = [];
  for (let i = 0; i < SCENE_SEQUENCE.length; i++) {
    const el = elements[i];
    if (el) {
      const rect = el.getBoundingClientRect();
      tops.push(Math.max(0, rect.top + scrollY));
      heights.push(Math.max(120, rect.height));
    } else {
      const prevTop = i > 0 ? tops[i - 1] + heights[i - 1] : 0;
      tops.push(prevTop);
      heights.push(vh);
    }
  }

  // Keep sticky overlays locked through ~78% while keeping seamless contiguous boundaries.
  // For opaque-to-3D transition into 'contact', handoff after 'gallery' clears upper 3D reveal stage.
  const boundaries: number[] = [0];
  for (let i = 1; i < SCENE_SEQUENCE.length; i++) {
    const id = SCENE_SEQUENCE[i].id;
    const handoffLead =
      id === 'contact' ? vh * 0.16 : id === 'catalogue' || id === 'gallery' ? vh * 0.25 : vh * 0.44;
    const rawBoundary = Math.floor(tops[i] - handoffLead);
    const minValid = boundaries[i - 1] + 24;
    const clamped = Math.max(
      minValid,
      Math.min(maxScroll - (SCENE_SEQUENCE.length - i) * 12, rawBoundary)
    );
    boundaries.push(clamped);
  }
  boundaries.push(maxScroll);

  return SCENE_SEQUENCE.map((s, i) => ({
    id: s.id,
    startY: boundaries[i],
    endY: Math.max(boundaries[i] + 1, boundaries[i + 1]),
    secTop: tops[i],
    secHeight: heights[i],
  }));
}

function evaluateScrollAtY(scrollY: number, isInitialOrRefresh = false) {
  if (sceneRanges.length !== SCENE_SEQUENCE.length) return;

  const maxScroll = Math.max(1, sceneRanges[sceneRanges.length - 1].endY);
  const master = clamp01(scrollY / maxScroll);
  timelineState.masterProgress = master;
  progressBarSubscribers.forEach((fn) => fn(master));

  const lockActive = pendingClickLock && Date.now() < pendingClickLock.expiresAt;
  if (!lockActive) {
    pendingClickLock = null;
  }

  let activeIdx = 0;
  for (let i = 0; i < sceneRanges.length; i++) {
    if (scrollY >= sceneRanges[i].startY) {
      activeIdx = i;
    } else {
      break;
    }
  }

  const prevActiveIdx = SCENE_SEQUENCE.findIndex((s) => s.id === timelineState.activeScene);
  const vhJumpThreshold = Math.max(320, window.innerHeight * 0.65);
  const largeScrollDelta = Math.abs(scrollY - lastEvaluatedScrollY) > vhJumpThreshold;
  lastEvaluatedScrollY = scrollY;

  try {
    sessionStorage.setItem('shreeram_scroll_y', String(Math.round(scrollY)));
  } catch {
    // ignore storage errors
  }

  if (isInitialOrRefresh || Math.abs(activeIdx - prevActiveIdx) > 1 || largeScrollDelta) {
    timelineState.jumpSerial += 1;
  }

  for (let i = 0; i < sceneRanges.length; i++) {
    const r = sceneRanges[i];
    if (i < activeIdx) {
      timelineState.sceneProgress[r.id] = 1;
    } else if (i > activeIdx) {
      timelineState.sceneProgress[r.id] = 0;
    } else {
      const span = Math.max(1, r.endY - r.startY);
      timelineState.sceneProgress[r.id] = clamp01((scrollY - r.startY) / span);
    }
  }

  const activeRange = sceneRanges[activeIdx];
  const activeId = activeRange.id;
  const activeProg = timelineState.sceneProgress[activeId];
  timelineState.activeScene = activeId;

  let nextSpecies = uiState.selectedSpeciesIndex;
  if (lockActive && pendingClickLock?.kind === 'collection') {
    nextSpecies = pendingClickLock.value;
    timelineState.selectedSpeciesIndex = nextSpecies;
  } else if (activeId === 'collection') {
    const pNorm = clamp01((activeProg - 0.08) / 0.8);
    nextSpecies = Math.min(4, Math.max(0, Math.round(pNorm * 4)));
    timelineState.selectedSpeciesIndex = nextSpecies;
  } else if (activeIdx > 2) {
    nextSpecies = 4;
    timelineState.selectedSpeciesIndex = 4;
  } else if (activeIdx < 2) {
    nextSpecies = 0;
    timelineState.selectedSpeciesIndex = 0;
  }

  let nextCraft = uiState.craftsmanshipStage;
  if (lockActive && pendingClickLock?.kind === 'craftsmanship') {
    nextCraft = pendingClickLock.value;
    timelineState.craftsmanshipStage = nextCraft;
  } else if (activeId === 'craftsmanship') {
    const pNorm = clamp01((activeProg - 0.06) / 0.84);
    nextCraft = Math.min(5, Math.max(0, Math.floor(pNorm * 6)));
    timelineState.craftsmanshipStage = nextCraft;
  } else if (activeIdx > 8) {
    nextCraft = 5;
    timelineState.craftsmanshipStage = 5;
  } else if (activeIdx < 8) {
    nextCraft = 0;
    timelineState.craftsmanshipStage = 0;
  }

  let nextShowroom = uiState.showroomFocusIndex;
  if (lockActive && pendingClickLock?.kind === 'showroom') {
    nextShowroom = pendingClickLock.value;
    timelineState.showroomFocusIndex = nextShowroom;
  } else if (activeId === 'showroom') {
    const pNorm = clamp01((activeProg - 0.1) / 0.78);
    nextShowroom = Math.min(5, Math.max(0, Math.round(pNorm * 5)));
    timelineState.showroomFocusIndex = nextShowroom;
  } else if (activeIdx > 9) {
    nextShowroom = 5;
    timelineState.showroomFocusIndex = 5;
  } else if (activeIdx < 9) {
    nextShowroom = 0;
    timelineState.showroomFocusIndex = 0;
  }

  const shouldNotify =
    uiState.activeScene !== activeId ||
    Math.abs(uiState.activeSceneProgress - activeProg) > 0.02 ||
    uiState.selectedSpeciesIndex !== nextSpecies ||
    uiState.craftsmanshipStage !== nextCraft ||
    uiState.showroomFocusIndex !== nextShowroom;

  if (shouldNotify) {
    uiState = {
      ...uiState,
      activeScene: activeId,
      activeSceneProgress: activeProg,
      selectedSpeciesIndex: nextSpecies,
      craftsmanshipStage: nextCraft,
      showroomFocusIndex: nextShowroom,
    };
    notifyUI();
  }
}

export function registerScrollController(): () => void {
  const masterTl = gsap.timeline({ paused: true });
  SCENE_SEQUENCE.forEach((scene, idx) => {
    masterTl.addLabel(scene.id, idx / Math.max(1, SCENE_SEQUENCE.length - 1));
  });

  const syncLayoutRanges = () => {
    sceneRanges = computeContiguousRanges();
    evaluateScrollAtY(window.scrollY, true);
  };

  sceneRanges = computeContiguousRanges();

  const masterTrigger = ScrollTrigger.create({
    start: 0,
    end: 'max',
    scrub: true,
    invalidateOnRefresh: true,
    onRefresh: () => {
      syncLayoutRanges();
    },
    onUpdate: (self) => {
      masterTl.progress(self.progress);
      evaluateScrollAtY(window.scrollY, false);
    },
  });

  // Expose live scroll/animation state reference for deterministic diagnostics
  (window as unknown as Record<string, unknown>).__SHREERAM_TIMELINE__ = timelineState;
  (window as unknown as Record<string, unknown>).__SHREERAM_RANGES__ = () => sceneRanges;

  // Evaluate immediately so mid-page reload starts at exact scene state
  evaluateScrollAtY(window.scrollY, true);
  SCENE_SEQUENCE.forEach((s) => {
    timelineState.dampedSceneProgress[s.id] = timelineState.sceneProgress[s.id];
  });

  const onMouseMove = (e: MouseEvent) => {
    timelineState.mouseX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    timelineState.mouseY = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
  };

  let refreshTimer = 0;
  const scheduleRefresh = (delay = 90) => {
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, delay);
  };

  let lastWidth = window.innerWidth;
  const onViewportResize = () => {
    if (Math.abs(window.innerWidth - lastWidth) > 1) {
      lastWidth = window.innerWidth;
      scheduleRefresh(110);
    }
  };
  const onOrientation = () => {
    lastWidth = window.innerWidth;
    scheduleRefresh(160);
  };

  let mainObserver: ResizeObserver | null = null;
  const mainEl = document.querySelector('main');
  let lastMainHeight = mainEl?.scrollHeight ?? 0;
  if (mainEl && typeof ResizeObserver !== 'undefined') {
    mainObserver = new ResizeObserver(() => {
      const nextH = mainEl.scrollHeight;
      if (Math.abs(nextH - lastMainHeight) > 8) {
        lastMainHeight = nextH;
        scheduleRefresh(80);
      }
    });
    mainObserver.observe(mainEl);
  }

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => scheduleRefresh(40)).catch(() => {});
  }

  window.addEventListener('mousemove', onMouseMove, { passive: true });
  window.addEventListener('resize', onViewportResize, { passive: true });
  window.addEventListener('orientationchange', onOrientation, { passive: true });

  const initRefresh = window.setTimeout(() => ScrollTrigger.refresh(), 80);

  return () => {
    window.clearTimeout(refreshTimer);
    window.clearTimeout(initRefresh);
    mainObserver?.disconnect();
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('resize', onViewportResize);
    window.removeEventListener('orientationchange', onOrientation);
    masterTrigger.kill();
    masterTl.kill();
  };
}
