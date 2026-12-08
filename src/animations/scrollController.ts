import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SCENE_SEQUENCE } from '../config/sceneConfig';
import type { SceneId } from '../types';

gsap.registerPlugin(ScrollTrigger);

export interface ScrollUIState {
  activeScene: SceneId;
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
};

let uiState: ScrollUIState = {
  activeScene: 'hero',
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

export function registerScrollController(): () => void {
  const triggers: ScrollTrigger[] = [];
  const masterTl = gsap.timeline({ paused: true });

  // Add named timeline labels matching every scene chapter
  SCENE_SEQUENCE.forEach((scene, idx) => {
    masterTl.addLabel(scene.id, idx / Math.max(1, SCENE_SEQUENCE.length - 1));
  });

  // Global document scroll progress tracker
  const masterTrigger = ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      timelineState.masterProgress = self.progress;
      progressBarSubscribers.forEach((fn) => fn(self.progress));
    },
  });
  triggers.push(masterTrigger);

  // Per-section ScrollTrigger bindings for exact contiguous forward and reverse sync
  SCENE_SEQUENCE.forEach((scene) => {
    const el = document.querySelector(`[data-scene-id="${scene.id}"]`) as HTMLElement | null;
    if (!el) return;

    const start =
      scene.id === 'hero'
        ? 'top top'
        : 'top 35%';
    const end =
      scene.id === 'contact'
        ? 'bottom bottom'
        : 'bottom 35%';

    const st = ScrollTrigger.create({
      trigger: el,
      start,
      end,
      scrub: true,
      onUpdate: (self) => {
        timelineState.sceneProgress[scene.id] = self.progress;

        // Drive sub-stages smoothly when scrolling inside multi-stage sections
        if (self.isActive) {
          if (timelineState.activeScene !== scene.id) {
            timelineState.activeScene = scene.id;
            uiState = { ...uiState, activeScene: scene.id };
            notifyUI();
          }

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
        }
      },
      onEnter: () => {
        timelineState.activeScene = scene.id;
        if (uiState.activeScene !== scene.id) {
          uiState = { ...uiState, activeScene: scene.id };
          notifyUI();
        }
      },
      onEnterBack: () => {
        timelineState.activeScene = scene.id;
        if (uiState.activeScene !== scene.id) {
          uiState = { ...uiState, activeScene: scene.id };
          notifyUI();
        }
      },
    });
    triggers.push(st);
  });

  const onMouseMove = (e: MouseEvent) => {
    timelineState.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    timelineState.mouseY = -((e.clientY / window.innerHeight) * 2 - 1);
  };

  window.addEventListener('mousemove', onMouseMove, { passive: true });
  ScrollTrigger.refresh();

  return () => {
    window.removeEventListener('mousemove', onMouseMove);
    triggers.forEach((t) => t.kill());
    masterTl.kill();
  };
}
