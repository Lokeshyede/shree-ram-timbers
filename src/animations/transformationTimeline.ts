import * as THREE from 'three';
import { SCENE_SEQUENCE, type SceneMeta } from '../config/sceneConfig';
import type { ResponsiveViewportInfo } from '../config/responsiveLayout';
import { clamp01, easeInOutCubic, easeOutQuart, lerp, smoothStep, smootherStep } from './assemblyTimeline';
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

const HANDOFF_WINDOW = 0.04;
const HAS_3D_SCENE: Record<SceneId, boolean> = {
  hero: true,
  about: true,
  collection: true,
  'packaging-box': true,
  'industrial-crate': true,
  'wooden-pallet': true,
  'door-frame': true,
  'window-frame': true,
  'custom-packaging': true,
  craftsmanship: true,
  showroom: true,
  catalogue: false,
  gallery: false,
  contact: true,
};

const EXIT_EXPLODE_SCENES = new Set<SceneId>(['packaging-box', 'industrial-crate', 'wooden-pallet', 'door-frame', 'window-frame', 'custom-packaging']);

/**
 * Computes C0-continuous cross-scene weights & envelope scales:
 * - Outgoing scenes clear center smoothly BEFORE boundary `p=1.0` so 0% of the next scene is 100% unobstructed.
 * - Incoming scenes emerge cleanly across `[prev 0.945..1.00]` -> `[cur 0.00..0.055]` without popping.
 */
export function computeSceneEnvelopes(
  state: TimelineMutableState
): Record<SceneId, SceneWeightEnvelope> {
  const result = {} as Record<SceneId, SceneWeightEnvelope>;

  if (import.meta.env.DEV && state.debugOverride?.active) {
    const dbg = state.debugOverride;
    SCENE_SEQUENCE.forEach((scene) => {
      const isTarget = scene.id === dbg.scene && HAS_3D_SCENE[scene.id];
      result[scene.id] = {
        weight: isTarget ? 1 : 0,
        scale: isTarget ? 1 : 0,
        localProgress: isTarget ? dbg.progress : 0,
        exitExplosion: isTarget && dbg.explodedView ? 1 : 0,
        stageDriftY: 0,
      };
    });
    return result;
  }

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
        // Delay exit explosion until final 4% handoff so showcase holds full geometry cleanly
        exitExplosion = easeOutQuart(clamp01((p - 0.96) / 0.04));
      }

      if (prevHas3D && p < HANDOFF_WINDOW) {
        const tIn = clamp01(p / HANDOFF_WINDOW);
        weight = lerp(0.78, 1.0, smootherStep(0, 1, tIn));
        scale = lerp(0.88, 1.0, smootherStep(0, 1, tIn));
        stageDriftY = lerp(-0.22, 0, smootherStep(0, 1, tIn));
      } else if (!prevHas3D && scene.id === 'contact' && p < 0.08) {
        const tIn = clamp01(p / 0.08);
        weight = lerp(0.75, 1.0, smootherStep(0, 1, tIn));
        scale = lerp(0.82, 1.0, smootherStep(0, 1, tIn));
        stageDriftY = lerp(-0.2, 0, smootherStep(0, 1, tIn));
      } else if (nextHas3D && p > 1 - HANDOFF_WINDOW) {
        // Taper completely down cleanly by 0.996 so next scene starts unobstructed at 0%
        const tOut = clamp01((p - (1 - HANDOFF_WINDOW)) / (HANDOFF_WINDOW * 0.95));
        const remain = 1 - easeOutQuart(tOut);
        weight = remain;
        scale = remain * remain;
        stageDriftY = lerp(0, 1.6, easeInOutCubic(tOut));
      } else if (!nextHas3D && scene.id === 'showroom' && p > 0.88) {
        const tOut = clamp01((p - 0.88) / 0.12);
        const remain = 1 - easeOutQuart(tOut);
        weight = remain;
        scale = remain;
        stageDriftY = lerp(0, 0.85, easeInOutCubic(tOut));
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
      weight = lerp(0, 0.78, easeOutQuart(tIn));
      scale = lerp(0, 0.88, easeOutQuart(tIn));
      stageDriftY = lerp(-0.65, -0.22, smootherStep(0, 1, tIn));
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
 * Computes scene-local camera offset with cinematic motion paths
 * using quaternion interpolation for smooth rotation.
 */
function getChapterCameraPose(
  scene: SceneMeta,
  p: number,
  vp: ResponsiveViewportInfo,
  outPos: THREE.Vector3
) {
  outPos.set(scene.cameraPosition[0], scene.cameraPosition[1], scene.cameraPosition[2]);

  // Precompute base orbit parameters
  const baseRadius = Math.hypot(scene.cameraPosition[0], scene.cameraPosition[2]);
  const baseAngle = Math.atan2(scene.cameraPosition[0], scene.cameraPosition[2]);
  const baseHeight = scene.cameraPosition[1];

  if (scene.id === 'hero') {
    // Slow cinematic orbit with subtle dolly
    const orbitProgress = smoothStep(0.1, 0.9, p);
    const angleDelta = orbitProgress * 0.52; // ~30 degrees
    const dollyAmt = Math.sin(orbitProgress * Math.PI) * 0.35;
    outPos.x = Math.sin(baseAngle + angleDelta) * (baseRadius + dollyAmt);
    outPos.z = Math.cos(baseAngle + angleDelta) * (baseRadius + dollyAmt);
    outPos.y = baseHeight + Math.sin(orbitProgress * Math.PI) * 0.15;
  } else if (scene.id === 'about') {
    // Gentle pull-back revealing timber processing
    const revealProgress = smoothStep(0.15, 0.85, p);
    const dollyAmt = revealProgress * 1.2;
    outPos.z = scene.cameraPosition[2] + dollyAmt;
    outPos.y = baseHeight + revealProgress * 0.2;
  } else if (scene.id === 'collection') {
    // Slow lateral sweep across timber specimens
    const sweepProgress = smoothStep(0.1, 0.9, p);
    const sweepAmt = (sweepProgress - 0.5) * (vp.isMobile ? 1.8 : 3.2);
    outPos.x = scene.cameraPosition[0] + sweepAmt;
    // Subtle height variation for depth
    outPos.y = baseHeight + Math.sin(sweepProgress * Math.PI) * 0.12;
  } else if (scene.id === 'packaging-box') {
    // Cinematic presentation orbit with close-up dolly
    const inOrbit = smoothStep(0.62, 0.88, p);
    const outReturn = 1 - smoothStep(0.88, 0.98, p);
    const orbitFactor = inOrbit * outReturn;
    const angleDelta = orbitFactor * 0.55;
    const dollyIn = Math.sin(orbitFactor * Math.PI) * 0.8;
    const heightShift = Math.sin(orbitFactor * Math.PI) * 0.25;
    
    outPos.x = Math.sin(baseAngle + angleDelta) * (baseRadius - dollyIn);
    outPos.z = Math.cos(baseAngle + angleDelta) * (baseRadius - dollyIn);
    outPos.y = baseHeight + heightShift;
  } else if (scene.id === 'industrial-crate') {
    // Three-quarter angle reveal with subtle rotation
    const revealProgress = smoothStep(0.6, 0.92, p);
    const angleDelta = revealProgress * 0.38;
    const dollyAmt = Math.sin(revealProgress * Math.PI) * 0.5;
    outPos.x = Math.sin(baseAngle + angleDelta) * (baseRadius - dollyAmt);
    outPos.z = Math.cos(baseAngle + angleDelta) * (baseRadius - dollyAmt);
    outPos.y = baseHeight + revealProgress * 0.18;
  } else if (scene.id === 'wooden-pallet') {
    // Elevated dolly revealing perpendicular stringers & flat top deck
    const pushIn = smoothStep(0.42, 0.78, p);
    const pushOut = 1 - smoothStep(0.84, 0.96, p);
    const dollyAmt = pushIn * pushOut * (vp.layoutMode === 'mobile-portrait' ? 0.35 : 0.65);
    outPos.z = scene.cameraPosition[2] - dollyAmt * 1.4;
    outPos.x = lerp(scene.cameraPosition[0], 0.22, dollyAmt);
    outPos.y = baseHeight + dollyAmt * 0.35;
  } else if (scene.id === 'door-frame') {
    // Gentle 3/4 showcase sweep showing rebate depth & protruding horns (without pushing away)
    const sweep = smoothStep(0.62, 0.92, p);
    const angleDelta = Math.sin(sweep * Math.PI) * 0.24;
    const dollyOut = sweep * 0.35;
    outPos.x = Math.sin(baseAngle + angleDelta) * (baseRadius + dollyOut);
    outPos.z = Math.cos(baseAngle + angleDelta) * (baseRadius + dollyOut);
    outPos.y = baseHeight + Math.sin(sweep * Math.PI) * 0.22;
  } else if (scene.id === 'window-frame') {
    // Vertical rise to reveal frame details, then settle
    const riseProgress = smoothStep(0.58, 0.88, p);
    const heightGain = riseProgress * 0.9;
    const angleDelta = Math.sin(riseProgress * Math.PI) * 0.18;
    outPos.y = baseHeight + heightGain;
    outPos.x = Math.sin(baseAngle + angleDelta) * baseRadius;
    outPos.z = Math.cos(baseAngle + angleDelta) * baseRadius;
  } else if (scene.id === 'custom-packaging') {
    // Orbit around custom packaging to show all features
    const orbitProgress = smoothStep(0.55, 0.9, p);
    const angleDelta = orbitProgress * 0.7;
    const heightWave = Math.sin(orbitProgress * Math.PI * 2) * 0.2;
    outPos.x = Math.sin(baseAngle + angleDelta) * baseRadius;
    outPos.z = Math.cos(baseAngle + angleDelta) * baseRadius;
    outPos.y = baseHeight + heightWave;
  } else if (scene.id === 'craftsmanship') {
    // Slow orbit around craftsmanship stages
    const orbitProgress = smoothStep(0.1, 0.9, p);
    const angleDelta = orbitProgress * 0.65;
    const heightWave = Math.sin(orbitProgress * Math.PI * 2) * 0.15;
    outPos.x = Math.sin(baseAngle + angleDelta) * baseRadius;
    outPos.z = Math.cos(baseAngle + angleDelta) * baseRadius;
    outPos.y = baseHeight + heightWave;
  } else if (scene.id === 'showroom') {
    // Cinematic sweep across showroom floor
    const sweepProgress = smoothStep(0.08, 0.92, p);
    const sweepAmt = (sweepProgress - 0.5) * (vp.isMobile ? 2.2 : 3.8);
    const heightCurve = Math.sin(sweepProgress * Math.PI) * 0.3;
    outPos.x = scene.cameraPosition[0] + sweepAmt;
    outPos.y = baseHeight + heightCurve;
  } else if (scene.id === 'contact') {
    // Gentle settle into final brand mark
    const settleProgress = smoothStep(0.0, 0.7, p);
    const dollyAmt = (1 - settleProgress) * 0.4;
    outPos.z = scene.cameraPosition[2] + dollyAmt;
    outPos.y = baseHeight - settleProgress * 0.15;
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
      widthFrac: 0.88,
      heightFrac: vp.height < 640 ? 0.36 : 0.42,
    };
  }

  if (vp.layoutMode === 'landscape-compact') {
    if (scene.cardSide === 'right') {
      return { ndcX: -0.25, ndcY: -0.02, widthFrac: 0.46, heightFrac: 0.74 };
    }
    if (scene.cardSide === 'center') {
      return { ndcX: 0, ndcY: 0.04, widthFrac: 0.88, heightFrac: 0.58 };
    }
    return { ndcX: 0.25, ndcY: -0.02, widthFrac: 0.46, heightFrac: 0.74 };
  }

  if (scene.cardSide === 'left') {
    return { ndcX: 0.25, ndcY: -0.02, widthFrac: 0.46, heightFrac: 0.74 };
  }
  if (scene.cardSide === 'right') {
    return { ndcX: -0.25, ndcY: -0.02, widthFrac: 0.46, heightFrac: 0.74 };
  }
  if (scene.cardSide === 'split') {
    return { ndcX: -0.25, ndcY: 0.18, widthFrac: 0.4, heightFrac: 0.42 };
  }
  return { ndcX: 0, ndcY: 0.05, widthFrac: 0.88, heightFrac: 0.56 };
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
 * Uses quaternion slerp for smooth camera rotation interpolation.
 */
export function interpolateCameraAndAtmosphere(
  state: TimelineMutableState,
  vp: ResponsiveViewportInfo
) {
  const isDebugActive = Boolean(import.meta.env.DEV && state.debugOverride?.active);
  const targetId = isDebugActive ? state.debugOverride.scene : state.activeScene;
  const activeIdx = Math.max(
    0,
    SCENE_SEQUENCE.findIndex((s) => s.id === targetId)
  );
  const current = SCENE_SEQUENCE[activeIdx];
  const next = SCENE_SEQUENCE[Math.min(SCENE_SEQUENCE.length - 1, activeIdx + 1)];
  const p = isDebugActive
    ? clamp01(state.debugOverride.progress)
    : clamp01(state.dampedSceneProgress[current.id] ?? 0);

  // Smoother cross-scene blend starting after primary assembly showcase completes
  const blend = isDebugActive ? 0 : easeOutQuart(clamp01((p - 0.92) / 0.08));

  getChapterCameraPose(current, p, vp, _chapterCamA);
  _chapterCamB.set(next.cameraPosition[0], next.cameraPosition[1], next.cameraPosition[2]);

  // Smooth vertical center interpolation
  const cy = lerp(current.bounds.cy, next.bounds.cy, blend);
  _camTarget.set(0, cy, 0);
  
  // Camera position interpolation with ease-out for natural deceleration
  _camPos.set(
    lerp(_chapterCamA.x, _chapterCamB.x, blend),
    lerp(_chapterCamA.y, _chapterCamB.y, blend),
    lerp(_chapterCamA.z, _chapterCamB.z, blend)
  );

  const bw = lerp(current.bounds.w, next.bounds.w, blend) * (vp.layoutMode === 'mobile-portrait' ? 0.9 : 1.0);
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

  const distForW = (bw * 0.5) / Math.max(0.08, tanHalfH * widthFrac) + bd * 0.45;
  const distForH = (bh * 0.5) / Math.max(0.08, tanHalfV * heightFrac) + bd * 0.45;

  _baseDir.copy(_camPos).sub(_camTarget);
  const baseDist = Math.max(2.6, _baseDir.length());
  _baseDir.normalize();

  const requiredDist = Math.max(baseDist, distForW, distForH) * 1.15;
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