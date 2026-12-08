import { SCENE_SEQUENCE } from '../config/sceneConfig';
import { clamp01, lerp } from './assemblyTimeline';
import type { TimelineMutableState } from './scrollController';
import type { SceneId } from '../types';

export interface SceneWeightEnvelope {
  weight: number;
  localProgress: number;
  exitExplosion: number;
}

/**
 * Computes smooth cross-scene activation weights so only active & transitioning
 * scenes render while wooden components continuously explode into and out of each chapter.
 */
export function computeSceneEnvelopes(
  state: TimelineMutableState
): Record<SceneId, SceneWeightEnvelope> {
  const result = {} as Record<SceneId, SceneWeightEnvelope>;

  const activeIdx = SCENE_SEQUENCE.findIndex((s) => s.id === state.activeScene);

  SCENE_SEQUENCE.forEach((scene, idx) => {
    const p = clamp01(state.dampedSceneProgress[scene.id] ?? 0);
    let weight = 0;
    let exitExplosion = 0;

    if (idx === activeIdx) {
      weight = 1;
      // Smoothly trigger exit explosion near the very end of assembly scenes
      if (
        scene.id === 'table' ||
        scene.id === 'chair' ||
        scene.id === 'bed' ||
        scene.id === 'wardrobe'
      ) {
        exitExplosion = clamp01((p - 0.86) / 0.14);
      }
    } else if (idx === activeIdx - 1 && p > 0.72) {
      // Previous scene lingers softly while exploding outward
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
 * Smoothly blends camera position, camera target, background color hex, and light settings
 * across the currently active scene and its progress.
 */
export function interpolateCameraAndAtmosphere(
  state: TimelineMutableState,
  isMobile: boolean
) {
  const activeIdx = Math.max(
    0,
    SCENE_SEQUENCE.findIndex((s) => s.id === state.activeScene)
  );
  const current = SCENE_SEQUENCE[activeIdx];
  const next = SCENE_SEQUENCE[Math.min(SCENE_SEQUENCE.length - 1, activeIdx + 1)];
  const p = clamp01(state.dampedSceneProgress[current.id] ?? 0);

  // Start blending camera gracefully toward the next scene during the final 16% of current section
  const blend = clamp01((p - 0.84) / 0.16);

  // Mobile portrait viewport needs slightly pulled-back camera distance so full furniture fits
  const distMultiplier = isMobile ? 1.38 : 1.0;

  const camPos: [number, number, number] = [
    lerp(current.cameraPosition[0], next.cameraPosition[0], blend) * (isMobile ? 0.72 : 1),
    lerp(current.cameraPosition[1], next.cameraPosition[1], blend),
    lerp(current.cameraPosition[2], next.cameraPosition[2], blend) * distMultiplier,
  ];

  const camTarget: [number, number, number] = [
    lerp(current.cameraTarget[0], next.cameraTarget[0], blend) * (isMobile ? 0.25 : 1),
    lerp(current.cameraTarget[1], next.cameraTarget[1], blend),
    lerp(current.cameraTarget[2], next.cameraTarget[2], blend),
  ];

  // Subtle hero-to-contact orbital camera dynamics driven by local progress
  if (current.id === 'table' && p > 0.72) {
    const orbit = (p - 0.72) * 1.65;
    camPos[0] = Math.sin(0.55 + orbit) * 5.6 * distMultiplier;
    camPos[2] = Math.cos(0.55 + orbit) * 5.6 * distMultiplier;
  } else if (current.id === 'door' && p > 0.75) {
    // Camera pushes slightly through the open doorway!
    const pass = clamp01((p - 0.75) / 0.25);
    camPos[2] = lerp(5.1 * distMultiplier, 1.35 * distMultiplier, pass);
    camPos[0] = lerp(0.55, 0.1, pass);
  } else if (current.id === 'bed' && p > 0.75) {
    const orbit = (p - 0.75) * 1.4;
    camPos[0] = Math.sin(0.6 + orbit) * 5.8 * distMultiplier;
    camPos[2] = Math.cos(0.6 + orbit) * 5.8 * distMultiplier;
  } else if (current.id === 'showroom') {
    const sweep = (p - 0.5) * 4.2;
    camPos[0] = sweep * (isMobile ? 0.5 : 1);
    camTarget[0] = sweep * 0.45;
  }

  return {
    camPos,
    camTarget,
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
