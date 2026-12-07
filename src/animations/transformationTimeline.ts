import * as THREE from 'three';
import { SCENE_SEQUENCE, type SceneMeta } from '../config/sceneConfig';
import type { ResponsiveViewportInfo } from '../config/responsiveLayout';
import { clamp01, easeInOutCubic, easeOutCubic, lerp } from './assemblyTimeline';
import type { TimelineMutableState } from './scrollController';
import type { SceneId } from '../types';

export interface SceneWeightEnvelope {
  weight: number;
  scale: number;
  localProgress: number;
  exitExplosion: number;
  /** Signed transition drift factor: < 0 when entering, 0 when centered, > 0 when exiting */
  stageDriftY: number;
}

const _camPos = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _baseDir = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3();
const _colA = new THREE.Color();
const _colB = new THREE.Color();
const _bgOut = new THREE.Color();
const WORLD_UP = new THREE.Vector3(0, 1, 0);

const HANDOFF_WINDOW = 0.045;
const HAS_3D_SCENE: Record<SceneId, boolean> = {
  hero: true,
  about: true,
  collection: true,
  table: true,
  chair: true,
  door: true,
  bed: true,
  wardrobe: true,
  craftsmanship: true,
  showroom: true,
  catalogue: false,
  gallery: false,
  contact: true,
};

const EXIT_EXPLODE_SCENES = new Set<SceneId>(['table', 'chair', 'door', 'bed', 'wardrobe']);

/**
 * Computes C0-continuous cross-scene weights & envelope scales:
 * - Outgoing scenes clear center smoothly BEFORE boundary `p=1.0` so 0% of the next scene is 100% unobstructed.
 * - Incoming scenes emerge cleanly across `[prev 0.955..1.00]` -> `[cur 0.00..0.045]` without popping.
 */
export function computeSceneEnvelopes(
  state: TimelineMutableState
): Record<SceneId, SceneWeightEnvelope> {
  const result = {} as Record<SceneId, SceneWeightEnvelope>;
  const activeIdx = Math.max(
    0,
    SCENE_SEQUENCE.findIndex((s) => s.id === state.activeScene)
  );
  const curScene = SCENE_SEQUENCE[activeIdx];
  const curP = clamp01(state.dampedSceneProgress[curScene.id] ?? 0);

  const prevScene = activeIdx > 0 ? SCENE_SEQUENCE[activeIdx - 1] : null;
  const nextScene = activeIdx < SCENE_SEQUENCE.length - 1 ? SCENE_SEQUENCE[activeIdx + 1] : null;
  const prevHas3D = prevScene ? HAS_3D_SCENE[prevScene.id] : false;
  const nextHas3D = nextScene ? HAS_3D_SCENE[nextScene.id] : false;

  SCENE_SEQUENCE.forEach((scene, idx) => {
    const p = clamp01(state.dampedSceneProgress[scene.id] ?? 0);
    let weight = 0;
    let scale = 0;
    let exitExplosion = 0;
    let stageDriftY = 0;

    if (idx === activeIdx) {
      if (EXIT_EXPLODE_SCENES.has(scene.id)) {
        exitExplosion = easeInOutCubic(clamp01((p - 0.86) / 0.14));
      }

      if (prevHas3D && p < HANDOFF_WINDOW) {
        const tIn = clamp01(p / HANDOFF_WINDOW);
        weight = lerp(0.84, 1.0, easeInOutCubic(tIn));
        scale = lerp(0.92, 1.0, easeInOutCubic(tIn));
        stageDriftY = lerp(-0.18, 0, easeInOutCubic(tIn));
      } else if (!prevHas3D && scene.id === 'contact' && p < 0.08) {
        const tIn = clamp01(p / 0.08);
        weight = lerp(0.82, 1.0, easeInOutCubic(tIn));
        scale = lerp(0.88, 1.0, easeInOutCubic(tIn));
        stageDriftY = lerp(-0.16, 0, easeInOutCubic(tIn));
      } else if (nextHas3D && p > 1 - HANDOFF_WINDOW) {
        // Taper completely down cleanly by 0.996 so next scene starts unobstructed at 0%
        const tOut = clamp01((p - (1 - HANDOFF_WINDOW)) / (HANDOFF_WINDOW * 0.92));
        const remain = 1 - easeInOutCubic(tOut);
        weight = remain;
        scale = remain * remain;
        stageDriftY = lerp(0, 1.45, easeInOutCubic(tOut));
      } else if (!nextHas3D && scene.id === 'showroom' && p > 0.88) {
        const tOut = clamp01((p - 0.88) / 0.12);
        const remain = 1 - easeInOutCubic(tOut);
        weight = remain;
        scale = remain;
        stageDriftY = lerp(0, 0.75, easeInOutCubic(tOut));
      } else {
        weight = 1;
        scale = 1;
      }
    } else if (
      idx === activeIdx + 1 &&
      nextHas3D &&
      HAS_3D_SCENE[curScene.id] &&
      curP > 1 - HANDOFF_WINDOW
    ) {
      const tIn = clamp01((curP - (1 - HANDOFF_WINDOW)) / HANDOFF_WINDOW);
      weight = lerp(0, 0.84, easeOutCubic(tIn));
      scale = lerp(0, 0.92, easeOutCubic(tIn));
      stageDriftY = lerp(-0.55, -0.18, easeInOutCubic(tIn));
    }

    const enabled = HAS_3D_SCENE[scene.id];
    result[scene.id] = {
      weight: enabled ? weight : 0,
      scale: enabled ? scale : 0,
      localProgress: p,
      exitExplosion,
      stageDriftY,
    };
  });

  return result;
}

/**
 * Computes scene-local camera offset relative to base cameraPosition BEFORE cross-scene blending
 * so transitions between consecutive chapters are strictly continuous at p = 1.0 === next p = 0.0.
 */
function getChapterCameraPose(
  scene: SceneMeta,
  p: number,
  vp: ResponsiveViewportInfo,
  outPos: THREE.Vector3
) {
  outPos.set(scene.cameraPosition[0], scene.cameraPosition[1], scene.cameraPosition[2]);

  if (scene.id === 'table') {
    // Showcase presentation orbit across [0.70..0.90]
    const inOrbit = clamp01((p - 0.68) / 0.16);
    const outReturn = 1 - clamp01((p - 0.88) / 0.12);
    const angleDelta = inOrbit * outReturn * 0.42;
    const baseRadius = Math.hypot(scene.cameraPosition[0], scene.cameraPosition[2]);
    const baseAngle = Math.atan2(scene.cameraPosition[0], scene.cameraPosition[2]);
    outPos.x = Math.sin(baseAngle + angleDelta) * baseRadius;
    outPos.z = Math.cos(baseAngle + angleDelta) * baseRadius;
  } else if (scene.id === 'door') {
    // Gentle push-in as door swings open, returning smoothly before bed handoff
    const pushIn = easeInOutCubic(clamp01((p - 0.62) / 0.18));
    const pushOut = 1 - easeInOutCubic(clamp01((p - 0.86) / 0.14));
    const dollyAmt = pushIn * pushOut * (vp.layoutMode === 'mobile-portrait' ? 0.35 : 0.72);
    outPos.z = scene.cameraPosition[2] - dollyAmt * 2.1;
    outPos.x = lerp(scene.cameraPosition[0], 0.14, dollyAmt);
  } else if (scene.id === 'bed') {
    const inOrbit = clamp01((p - 0.70) / 0.16);
    const outReturn = 1 - clamp01((p - 0.88) / 0.12);
    const angleDelta = inOrbit * outReturn * 0.38;
    const baseRadius = Math.hypot(scene.cameraPosition[0], scene.cameraPosition[2]);
    const baseAngle = Math.atan2(scene.cameraPosition[0], scene.cameraPosition[2]);
    outPos.x = Math.sin(baseAngle + angleDelta) * baseRadius;
    outPos.z = Math.cos(baseAngle + angleDelta) * baseRadius;
  } else if (scene.id === 'showroom') {
    const centerBell = Math.sin(clamp01(p) * Math.PI);
    const sweep = (clamp01((p - 0.1) / 0.78) - 0.5) * (vp.isMobile ? 1.5 : 2.9) * centerBell;
    outPos.x = scene.cameraPosition[0] + sweep;
  }
}

function getSafeStageViewport(
  scene: SceneMeta,
  vp: ResponsiveViewportInfo
): { ndcX: number; ndcY: number; widthFrac: number; heightFrac: number } {
  if (vp.layoutMode === 'mobile-portrait') {
    const ndcY = scene.id === 'hero' ? -0.02 : scene.id === 'contact' ? 0.1 : 0.04;
    return {
      ndcX: 0,
      ndcY,
      widthFrac: 0.86,
      heightFrac: vp.height < 640 ? 0.34 : 0.4,
    };
  }

  if (vp.layoutMode === 'landscape-compact') {
    if (scene.cardSide === 'right') {
      return { ndcX: -0.27, ndcY: -0.02, widthFrac: 0.44, heightFrac: 0.72 };
    }
    if (scene.cardSide === 'center') {
      return { ndcX: 0, ndcY: 0.04, widthFrac: 0.86, heightFrac: 0.56 };
    }
    return { ndcX: 0.27, ndcY: -0.02, widthFrac: 0.44, heightFrac: 0.72 };
  }

  if (scene.cardSide === 'left') {
    return { ndcX: 0.27, ndcY: -0.02, widthFrac: 0.44, heightFrac: 0.72 };
  }
  if (scene.cardSide === 'right') {
    return { ndcX: -0.27, ndcY: -0.02, widthFrac: 0.44, heightFrac: 0.72 };
  }
  if (scene.cardSide === 'split') {
    return { ndcX: -0.27, ndcY: 0.18, widthFrac: 0.38, heightFrac: 0.4 };
  }
  return { ndcX: 0, ndcY: 0.05, widthFrac: 0.86, heightFrac: 0.54 };
}

const _chapterCamA = new THREE.Vector3();
const _chapterCamB = new THREE.Vector3();
const _atmoResult = {
  camPos: [0, 0, 0] as [number, number, number],
  camTarget: [0, 0, 0] as [number, number, number],
  bgColorHex: 0xffffff,
  ambientIntensity: 0.85,
  keyLightIntensity: 2.0,
  keyLightPosition: [5, 8, 6] as [number, number, number],
};

/**
 * Computes exact frustum-fitted camera position, laterally shifted camera target,
 * and smoothly interpolated studio background/lighting with zero per-frame heap allocations.
 */
export function interpolateCameraAndAtmosphere(
  state: TimelineMutableState,
  vp: ResponsiveViewportInfo
) {
  const activeIdx = Math.max(
    0,
    SCENE_SEQUENCE.findIndex((s) => s.id === state.activeScene)
  );
  const current = SCENE_SEQUENCE[activeIdx];
  const next = SCENE_SEQUENCE[Math.min(SCENE_SEQUENCE.length - 1, activeIdx + 1)];
  const p = clamp01(state.dampedSceneProgress[current.id] ?? 0);
  const blend = easeInOutCubic(clamp01((p - 0.88) / 0.12));

  getChapterCameraPose(current, p, vp, _chapterCamA);
  _chapterCamB.set(next.cameraPosition[0], next.cameraPosition[1], next.cameraPosition[2]);

  const cy = lerp(current.bounds.cy, next.bounds.cy, blend);
  _camTarget.set(0, cy, 0);
  _camPos.set(
    lerp(_chapterCamA.x, _chapterCamB.x, blend),
    lerp(_chapterCamA.y, _chapterCamB.y, blend),
    lerp(_chapterCamA.z, _chapterCamB.z, blend)
  );

  const bw = lerp(current.bounds.w, next.bounds.w, blend) * (vp.layoutMode === 'mobile-portrait' ? 0.92 : 1.0);
  const bh = lerp(current.bounds.h, next.bounds.h, blend);
  const bd = lerp(current.bounds.d, next.bounds.d, blend);

  const stageA = getSafeStageViewport(current, vp);
  const stageB = getSafeStageViewport(next, vp);
  const ndcX = lerp(stageA.ndcX, stageB.ndcX, blend);
  const ndcY = lerp(stageA.ndcY, stageB.ndcY, blend);
  const widthFrac = lerp(stageA.widthFrac, stageB.widthFrac, blend);
  const heightFrac = lerp(stageA.heightFrac, stageB.heightFrac, blend);

  const tanHalfV = Math.tan(THREE.MathUtils.degToRad(vp.fov * 0.5));
  const tanHalfH = tanHalfV * Math.max(0.35, vp.aspect);

  const distForW = (bw * 0.5) / Math.max(0.08, tanHalfH * widthFrac) + bd * 0.42;
  const distForH = (bh * 0.5) / Math.max(0.08, tanHalfV * heightFrac) + bd * 0.42;

  _baseDir.copy(_camPos).sub(_camTarget);
  const baseDist = Math.max(2.6, _baseDir.length());
  _baseDir.normalize();

  const requiredDist = Math.max(baseDist, distForW, distForH) * 1.12;
  _camPos.copy(_camTarget).addScaledVector(_baseDir, requiredDist);

  _forward.copy(_camTarget).sub(_camPos).normalize();
  _right.crossVectors(_forward, WORLD_UP);
  if (_right.lengthSq() < 1e-5) {
    _right.set(1, 0, 0);
  } else {
    _right.normalize();
  }
  _up.crossVectors(_right, _forward).normalize();

  const halfVisH = requiredDist * tanHalfV;
  const halfVisW = halfVisH * vp.aspect;

  const shiftRight = -ndcX * halfVisW;
  const shiftUp = -ndcY * halfVisH;

  _camPos.addScaledVector(_right, shiftRight).addScaledVector(_up, shiftUp);
  _camTarget.addScaledVector(_right, shiftRight).addScaledVector(_up, shiftUp);

  _colA.set(current.bgColor);
  _colB.set(next.bgColor);
  _bgOut.copy(_colA).lerp(_colB, blend);

  _atmoResult.camPos[0] = _camPos.x;
  _atmoResult.camPos[1] = _camPos.y;
  _atmoResult.camPos[2] = _camPos.z;
  _atmoResult.camTarget[0] = _camTarget.x;
  _atmoResult.camTarget[1] = _camTarget.y;
  _atmoResult.camTarget[2] = _camTarget.z;
  _atmoResult.bgColorHex = _bgOut.getHex();
  _atmoResult.ambientIntensity = lerp(current.ambientIntensity, next.ambientIntensity, blend);
  _atmoResult.keyLightIntensity = lerp(current.keyLightIntensity, next.keyLightIntensity, blend);
  _atmoResult.keyLightPosition[0] = lerp(current.keyLightPosition[0], next.keyLightPosition[0], blend);
  _atmoResult.keyLightPosition[1] = lerp(current.keyLightPosition[1], next.keyLightPosition[1], blend);
  _atmoResult.keyLightPosition[2] = lerp(current.keyLightPosition[2], next.keyLightPosition[2], blend);

  return _atmoResult;
}
