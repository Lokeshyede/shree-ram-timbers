import * as THREE from 'three';
import { SCENE_SEQUENCE, type SceneMeta } from '../config/sceneConfig';
import type { ResponsiveViewportInfo } from '../config/responsiveLayout';
import { clamp01, lerp } from './assemblyTimeline';
import type { TimelineMutableState } from './scrollController';
import type { SceneId } from '../types';

export interface SceneWeightEnvelope {
  weight: number;
  localProgress: number;
  exitExplosion: number;
}

const _camPos = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3();
const WORLD_UP = new THREE.Vector3(0, 1, 0);

/**
 * Computes smooth cross-scene activation weights so only active & transitioning
 * scenes render while wooden components continuously explode into and out of each chapter.
 */
export function computeSceneEnvelopes(
  state: TimelineMutableState
): Record<SceneId, SceneWeightEnvelope> {
  const result = {} as Record<SceneId, SceneWeightEnvelope>;
  const activeIdx = Math.max(
    0,
    SCENE_SEQUENCE.findIndex((s) => s.id === state.activeScene)
  );

  SCENE_SEQUENCE.forEach((scene, idx) => {
    const p = clamp01(state.dampedSceneProgress[scene.id] ?? 0);
    let weight = 0;
    let exitExplosion = 0;

    if (idx === activeIdx) {
      weight = 1;
      if (
        scene.id === 'table' ||
        scene.id === 'chair' ||
        scene.id === 'bed' ||
        scene.id === 'wardrobe'
      ) {
        exitExplosion = clamp01((p - 0.86) / 0.14);
      }
    } else if (idx === activeIdx - 1 && p > 0.72) {
      const curP = clamp01(state.dampedSceneProgress[SCENE_SEQUENCE[activeIdx].id] ?? 0);
      weight = clamp01(1 - curP * 3.5);
      exitExplosion = clamp01(0.5 + curP * 1.5);
    } else if (idx === activeIdx + 1 && p < 0.25) {
      const curP = clamp01(state.dampedSceneProgress[SCENE_SEQUENCE[activeIdx].id] ?? 0);
      weight = clamp01((curP - 0.72) * 3.2);
    }

    result[scene.id] = {
      weight,
      localProgress: p,
      exitExplosion,
    };
  });

  return result;
}

/**
 * Returns the screen-space normalized stage rectangle (in [-1..+1] NDC center + usable fraction)
 * where the 3D artwork lives without ever overlapping headings, cards, buttons, or navbar.
 */
function getSafeStageViewport(
  scene: SceneMeta,
  vp: ResponsiveViewportInfo
): { ndcX: number; ndcY: number; widthFrac: number; heightFrac: number } {
  if (vp.layoutMode === 'mobile-portrait') {
    // Dedicated 3-zone mobile vertical stack: Header Top -> Center Open 3D Stage -> Details Bottom
    const ndcY =
      scene.id === 'hero'
        ? -0.02
        : scene.id === 'contact'
          ? 0.12
          : 0.05;
    return {
      ndcX: 0,
      ndcY,
      widthFrac: 0.86,
      heightFrac: vp.height < 640 ? 0.34 : 0.40,
    };
  }

  if (vp.layoutMode === 'landscape-compact') {
    // Compact wide phone layout (e.g., 667x375, 812x375): place 3D cleanly beside text column
    if (scene.cardSide === 'right') {
      return { ndcX: -0.27, ndcY: -0.02, widthFrac: 0.44, heightFrac: 0.72 };
    }
    if (scene.cardSide === 'center') {
      return { ndcX: 0, ndcY: 0.04, widthFrac: 0.86, heightFrac: 0.56 };
    }
    return { ndcX: 0.27, ndcY: -0.02, widthFrac: 0.44, heightFrac: 0.72 };
  }

  // Desktop & Laptop Split Layout (>= 1024px)
  if (scene.cardSide === 'left') {
    return { ndcX: 0.27, ndcY: -0.02, widthFrac: 0.44, heightFrac: 0.72 };
  }
  if (scene.cardSide === 'right') {
    return { ndcX: -0.27, ndcY: -0.02, widthFrac: 0.44, heightFrac: 0.72 };
  }
  if (scene.cardSide === 'split') {
    // Contact section: Left upper Brand Reveal strictly inside left 48%, above lower brand card
    return { ndcX: -0.27, ndcY: 0.18, widthFrac: 0.38, heightFrac: 0.40 };
  }
  // Center full-width showroom/catalogue background
  return { ndcX: 0, ndcY: 0.05, widthFrac: 0.86, heightFrac: 0.54 };
}

/**
 * Computes exact frustum-fitted camera position, laterally shifted camera target,
 * and studio lighting for any viewport size and aspect ratio without cropping.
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
  const blend = clamp01((p - 0.84) / 0.16);

  // Interpolated base viewing angle relative to world center [0, cy, 0]
  const cy = lerp(current.bounds.cy, next.bounds.cy, blend);
  const rawPosX = lerp(current.cameraPosition[0], next.cameraPosition[0], blend);
  const rawPosY = lerp(current.cameraPosition[1], next.cameraPosition[1], blend);
  const rawPosZ = lerp(current.cameraPosition[2], next.cameraPosition[2], blend);

  _camTarget.set(0, cy, 0);
  _camPos.set(rawPosX, rawPosY, rawPosZ);

  // Dynamic orbital / pass-through chapter camera choreographies
  if (current.id === 'table' && p > 0.72) {
    const orbit = (p - 0.72) * 1.5;
    _camPos.x = Math.sin(0.52 + orbit) * 5.4;
    _camPos.z = Math.cos(0.52 + orbit) * 5.4;
  } else if (current.id === 'door' && p > 0.75) {
    const pass = clamp01((p - 0.75) / 0.25);
    const pushFactor = vp.layoutMode === 'mobile-portrait' ? 0.55 : 1.0;
    _camPos.z = lerp(5.2, lerp(5.2, 2.2, pushFactor), pass);
    _camPos.x = lerp(0.5, 0.1, pass);
  } else if (current.id === 'bed' && p > 0.75) {
    const orbit = (p - 0.75) * 1.3;
    _camPos.x = Math.sin(0.58 + orbit) * 5.6;
    _camPos.z = Math.cos(0.58 + orbit) * 5.6;
  } else if (current.id === 'showroom') {
    const sweep = (p - 0.5) * (vp.isMobile ? 1.8 : 3.4);
    _camPos.x = sweep;
  }

  // Fit world bounding box into target safe stage rectangle mathematically
  const bw = lerp(current.bounds.w, next.bounds.w, blend) *
    (vp.layoutMode === 'mobile-portrait' ? 0.9 : 1.0);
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

  const baseDir = _camPos.clone().sub(_camTarget);
  const baseDist = Math.max(2.6, baseDir.length());
  baseDir.normalize();

  // Safety margin (1.14x) ensures beveled corners & floor shadows never kiss viewport borders
  const requiredDist = Math.max(baseDist, distForW, distForH) * 1.12;
  _camPos.copy(_camTarget).addScaledVector(baseDir, requiredDist);

  // Translate camera & target laterally in view plane so [0, cy, 0] lands at (ndcX, ndcY)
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

  return {
    camPos: [_camPos.x, _camPos.y, _camPos.z] as [number, number, number],
    camTarget: [_camTarget.x, _camTarget.y, _camTarget.z] as [number, number, number],
    bgColor: blend > 0.5 ? next.bgColor : current.bgColor,
    ambientIntensity: lerp(current.ambientIntensity, next.ambientIntensity, blend),
    keyLightIntensity: lerp(current.keyLightIntensity, next.keyLightIntensity, blend),
    keyLightPosition: [
      lerp(current.keyLightPosition[0], next.keyLightPosition[0], blend),
      lerp(current.keyLightPosition[1], next.keyLightPosition[1], blend),
      lerp(current.keyLightPosition[2], next.keyLightPosition[2], blend),
    ] as [number, number, number],
  };
}
