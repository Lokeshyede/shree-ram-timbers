import { useMemo } from 'react';
import * as THREE from 'three';
import { getBarkTextures, getWoodTextureSet } from './WoodTextureGenerator';
import { TIMBER_MAP } from '../config/timberConfig';
import type { WoodSpeciesId } from '../types';

export function useWoodMaterial(
  species: WoodSpeciesId,
  options?: {
    resolution?: number;
    emissiveIntensity?: number;
    emissiveColor?: string;
    clearcoat?: number;
    roughnessOffset?: number;
  }
) {
  const resolution = options?.resolution ?? 512;
  const emissiveIntensity = options?.emissiveIntensity ?? 0;
  const emissiveColor = options?.emissiveColor ?? '#3b2412';
  const clearcoat = options?.clearcoat ?? 0.14;
  const roughnessOffset = options?.roughnessOffset ?? 0;

  return useMemo(() => {
    const tex = getWoodTextureSet(species, resolution);
    const spec = TIMBER_MAP[species];

    const faceMaterial = new THREE.MeshPhysicalMaterial({
      map: tex.map,
      roughnessMap: tex.roughnessMap,
      normalMap: tex.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: Math.max(0.2, Math.min(0.92, spec.roughness + roughnessOffset)),
      metalness: 0.02,
      clearcoat,
      clearcoatRoughness: 0.42,
      emissive: new THREE.Color(emissiveColor),
      emissiveIntensity,
    });

    const endGrainMaterial = new THREE.MeshStandardMaterial({
      map: tex.endGrainMap,
      normalMap: tex.normalMap,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: Math.min(0.92, spec.roughness + 0.18),
      metalness: 0.01,
      emissive: new THREE.Color(emissiveColor),
      emissiveIntensity: emissiveIntensity * 0.7,
    });

    return { faceMaterial, endGrainMaterial };
  }, [species, resolution, emissiveIntensity, emissiveColor, clearcoat, roughnessOffset]);
}

export function useBarkMaterial(resolution = 512) {
  return useMemo(() => {
    const bark = getBarkTextures(resolution);
    return new THREE.MeshStandardMaterial({
      map: bark.map,
      normalMap: bark.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.92,
      metalness: 0.0,
    });
  }, [resolution]);
}
