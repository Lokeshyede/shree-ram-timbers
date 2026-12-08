import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SCENE_SEQUENCE } from '../config/sceneConfig';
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
}

const initialProgressMap = (): Record<SceneId, number> => ({
  hero: 0,
  about: 0,
  collection: 0,
  table: 0,
  chair: 0,
  door: 0,
  bed: 0,
  wardrobe: 0,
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
};

let uiState: ScrollUIState = {
  activeScene: 'hero',
  activeSceneProgress: 0,
  selectedSpeciesIndex: 0,
  craftsmanshipStage: 0,
  showroomFocusIndex: 0,
  webglAvailable: true,
};

type UIListener = (state: ScrollUIState) => void;
const uiListeners = new Set<UIListener>();
const progressBarSubscribers = new Set<(progress: number) => void>();

function notifyUI() {
  uiListeners.forEach((cb) => cb(uiState));
}

export function subscribeScrollUI(cb: UIListener): () => void {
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

export function setActiveSpeciesIndex(index: number) {
  timelineState.selectedSpeciesIndex = index;
  if (uiState.selectedSpeciesIndex !== index) {
    uiState = { ...uiState, selectedSpeciesIndex: index };
    notifyUI();
  }
}

export function setHoveredSpeciesIndex(index: number | null) {
  timelineState.hoveredSpeciesIndex = index;
}

export function setCraftsmanshipStage(stage: number) {
  timelineState.craftsmanshipStage = stage;
  if (uiState.craftsmanshipStage !== stage) {
    uiState = { ...uiState, craftsmanshipStage: stage };
    notifyUI();
  }
}

export function setShowroomFocusIndex(index: number) {
  timelineState.showroomFocusIndex = index;
  if (uiState.showroomFocusIndex !== index) {
    uiState = { ...uiState, showroomFocusIndex: index };
    notifyUI();
  }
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
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function refreshScrollTriggers() {
  ScrollTrigger.refresh();
}

export function registerScrollController(): () => void {
  const triggers: ScrollTrigger[] = [];
  const masterTl = gsap.timeline({ paused: true });

  SCENE_SEQUENCE.forEach((scene, idx) => {
    masterTl.addLabel(scene.id, idx / Math.max(1, SCENE_SEQUENCE.length - 1));
  });

  // Fallback helper for ultra-fast scroll jumps: resolve active section at viewport center
  const syncActiveSectionFallback = () => {
    const probeY = window.innerHeight * 0.45;
    let foundId: SceneId = 'hero';
    for (let i = 0; i < SCENE_SEQUENCE.length; i++) {
      const s = SCENE_SEQUENCE[i];
      const el = document.querySelector(`[data-scene-id="${s.id}"]`) as HTMLElement | null;
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom >= probeY) {
        foundId = s.id;
        break;
      }
      if (rect.top <= probeY) {
        foundId = s.id;
      }
    }

    const activeChanged = timelineState.activeScene !== foundId;
    const progressChanged =
      Math.abs((timelineState.sceneProgress[foundId] ?? 0) - uiState.activeSceneProgress) > 0.03;

    if (activeChanged || progressChanged) {
      timelineState.activeScene = foundId;
      uiState = {
        ...uiState,
        activeScene: foundId,
        activeSceneProgress: timelineState.sceneProgress[foundId] ?? 0,
      };
      notifyUI();
    }
  };

  // Global document scroll progress tracker
  const masterTrigger = ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      timelineState.masterProgress = self.progress;
      progressBarSubscribers.forEach((fn) => fn(self.progress));
      syncActiveSectionFallback();
    },
  });
  triggers.push(masterTrigger);

  // Per-section ScrollTrigger bindings for exact contiguous forward and reverse sync
  SCENE_SEQUENCE.forEach((scene) => {
    const el = document.querySelector(`[data-scene-id="${scene.id}"]`) as HTMLElement | null;
    if (!el) return;

    const start = scene.id === 'hero' ? 'top top' : 'top 45%';
    const end = scene.id === 'contact' ? 'bottom bottom' : 'bottom 45%';

    const st = ScrollTrigger.create({
      trigger: el,
      start,
      end,
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        timelineState.sceneProgress[scene.id] = self.progress;

        if (self.isActive) {
          const prevScene = timelineState.activeScene;
          timelineState.activeScene = scene.id;

          if (scene.id === 'collection') {
            const idx = Math.min(4, Math.floor(self.progress * 5));
            setActiveSpeciesIndex(idx);
          } else if (scene.id === 'craftsmanship') {
            const stage = Math.min(5, Math.floor(self.progress * 6));
            setCraftsmanshipStage(stage);
          } else if (scene.id === 'showroom') {
            const focus = Math.min(5, Math.floor(self.progress * 6));
            setShowroomFocusIndex(focus);
          }

          if (
            prevScene !== scene.id ||
            Math.abs(uiState.activeSceneProgress - self.progress) > 0.035
          ) {
            uiState = {
              ...uiState,
              activeScene: scene.id,
              activeSceneProgress: self.progress,
            };
            notifyUI();
          }
        }
      },
      onEnter: () => {
        timelineState.activeScene = scene.id;
        uiState = {
          ...uiState,
          activeScene: scene.id,
          activeSceneProgress: timelineState.sceneProgress[scene.id] ?? 0,
        };
        notifyUI();
      },
      onEnterBack: () => {
        timelineState.activeScene = scene.id;
        uiState = {
          ...uiState,
          activeScene: scene.id,
          activeSceneProgress: timelineState.sceneProgress[scene.id] ?? 1,
        };
        notifyUI();
      },
    });
    triggers.push(st);
  });

  const onMouseMove = (e: MouseEvent) => {
    timelineState.mouseX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    timelineState.mouseY = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
  };

  // Refresh ScrollTrigger deterministically when viewport width or orientation changes
  let lastWidth = window.innerWidth;
  let refreshTimer = 0;
  const onViewportChange = () => {
    if (Math.abs(window.innerWidth - lastWidth) > 1) {
      lastWidth = window.innerWidth;
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    }
  };
  const onOrientation = () => {
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(() => {
      lastWidth = window.innerWidth;
      ScrollTrigger.refresh();
    }, 180);
  };

  window.addEventListener('mousemove', onMouseMove, { passive: true });
  window.addEventListener('resize', onViewportChange, { passive: true });
  window.addEventListener('orientationchange', onOrientation, { passive: true });

  // Double-rAF initial refresh after lazy DOM sections settle
  const initRefresh = window.setTimeout(() => ScrollTrigger.refresh(), 80);

  return () => {
    window.clearTimeout(refreshTimer);
    window.clearTimeout(initRefresh);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('resize', onViewportChange);
    window.removeEventListener('orientationchange', onOrientation);
    triggers.forEach((t) => t.kill());
    masterTl.kill();
  };
}
