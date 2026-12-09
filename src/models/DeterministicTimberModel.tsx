import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  applySpecTransformToMesh,
  type AssemblyComponentSpec,
} from '../animations/deterministicAssembly';
import { timelineState } from '../animations/scrollController';
import { useWoodMaterial } from '../materials/WoodMaterial';
import { getBeveledTimberGeometry } from './BeveledWoodGeometry';
import type { WoodSpeciesId } from '../types';

export interface DeterministicModelAnimState {
  assembly: number;
  explosion: number;
  spin: number;
  active?: boolean;
}

export interface DeterministicTimberModelProps {
  specs: AssemblyComponentSpec[];
  species?: WoodSpeciesId;
  assemblyProgress?: number;
  explosionFactor?: number;
  explodePreview?: boolean;
  stateRef?: React.MutableRefObject<DeterministicModelAnimState>;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  showDebugBounds?: boolean;
}

const _hardwareMat = new THREE.MeshStandardMaterial({
  color: '#3c3935',
  roughness: 0.44,
  metalness: 0.62,
});

const _debugWireMat = new THREE.LineBasicMaterial({
  color: '#c2571a',
  transparent: true,
  opacity: 0.85,
});

export function DeterministicTimberModel({
  specs,
  species = 'teak',
  assemblyProgress = 1,
  explosionFactor = 0,
  explodePreview = false,
  stateRef,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  showDebugBounds = false,
}: DeterministicTimberModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Main timber material & subtle seasoned contrast wood for structural cleats/joinery
  const mainWood = useWoodMaterial(species, { resolution: 512 });
  const contrastSpecies: WoodSpeciesId =
    species === 'pine' || species === 'softwood' ? 'sal' : 'hardwood';
  const contrastWood = useWoodMaterial(contrastSpecies, {
    resolution: 512,
    roughnessOffset: 0.04,
  });

  const parts = useMemo(() => {
    return specs.map((spec) => {
      const [w, h, d] = spec.size;
      const bevel = Math.min(0.011, w * 0.16, h * 0.16, d * 0.16);
      const geo = getBeveledTimberGeometry(w, h, d, bevel, spec.uvShift ?? 0);
      return {
        spec,
        geo,
      };
    });
  }, [specs]);

  const debugWireGeos = useMemo(() => {
    if (!import.meta.env.DEV || !showDebugBounds) return null;
    return specs.map(
      (s) =>
        new THREE.EdgesGeometry(
          new THREE.BoxGeometry(s.size[0] + 0.008, s.size[1] + 0.008, s.size[2] + 0.008)
        )
    );
  }, [specs, showDebugBounds]);

  // Dispose dev debug box geometries cleanly when toggled off
  useLayoutEffect(() => {
    return () => {
      if (debugWireGeos) {
        debugWireGeos.forEach((g) => g.dispose());
      }
    };
  }, [debugWireGeos]);

  const applyAllTransforms = () => {
    const curState = stateRef?.current;
    if (curState && curState.active === false) {
      if (groupRef.current) groupRef.current.visible = false;
      return;
    }
    if (groupRef.current) {
      groupRef.current.visible = true;
      groupRef.current.rotation.y = curState?.spin ?? 0;
    }

    const assembly = curState ? curState.assembly : assemblyProgress;
    const explosion = explodePreview
      ? 1
      : curState
        ? curState.explosion
        : explosionFactor;
    const spreadScale = stateRef ? timelineState.explodeSpreadScale : 1;

    for (let i = 0; i < parts.length; i++) {
      applySpecTransformToMesh(
        meshRefs.current[i],
        parts[i].spec,
        assembly,
        explosion,
        spreadScale
      );
    }
  };

  // Apply deterministically before first browser paint so no mesh flashes at origin
  useLayoutEffect(() => {
    applyAllTransforms();
  });

  useFrame(() => {
    applyAllTransforms();
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group ref={groupRef}>
        {parts.map(({ spec, geo }, idx) => {
          let mat: THREE.Material = mainWood.faceMaterial;
          if (spec.category === 'hardware') {
            mat = _hardwareMat;
          } else if (
            spec.category === 'joinery' ||
            spec.category === 'reinforcement'
          ) {
            mat = contrastWood.faceMaterial;
          }

          return (
            <mesh
              key={spec.id}
              name={spec.id}
              ref={(el) => {
                meshRefs.current[idx] = el;
              }}
              geometry={geo}
              material={mat}
              castShadow
              receiveShadow
            >
              {import.meta.env.DEV && showDebugBounds && debugWireGeos?.[idx] && (
                <lineSegments
                  geometry={debugWireGeos[idx]}
                  material={_debugWireMat}
                />
              )}
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
