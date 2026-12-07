import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getBeveledTimberGeometry, getTaperedLegGeometry } from './BeveledWoodGeometry';
import { useWoodMaterial } from '../materials/WoodMaterial';
import { easeInOutCubic, easeOutCubic, lerp, rangeProgress } from '../animations/assemblyTimeline';
import { timelineState } from '../animations/scrollController';
import type { WoodSpeciesId } from '../types';

export interface TableAnimState {
  assembly: number;
  explosion: number;
  spin: number;
  active?: boolean;
}

interface WoodenTableProps {
  species?: WoodSpeciesId;
  assemblyProgress?: number;
  explosionFactor?: number;
  stateRef?: React.MutableRefObject<TableAnimState>;
  position?: [number, number, number];
  scale?: number;
}

// Tapered leg cylinder sits from y = 0.00 to y = 0.78 (center y = 0.39).
// Leg top width = 0.088 (half = 0.044) -> inner faces sit at x = ±1.036, z = ±0.476.
const LEG_TARGETS: [number, number, number][] = [
  [-1.08, 0.39, -0.52],
  [1.08, 0.39, -0.52],
  [-1.08, 0.39, 0.52],
  [1.08, 0.39, 0.52],
];

// Staged outward horizontal parking slots so legs NEVER cross aprons or planks
const LEG_EXPLODED: [number, number, number][] = [
  [-1.58, 0.72, -1.02],
  [1.58, 0.72, -1.02],
  [-1.58, 0.72, 1.02],
  [1.58, 0.72, 1.02],
];

const PLANK_Z_TARGETS = [-0.438, -0.146, 0.146, 0.438];

export function WoodenTable({
  species = 'teak',
  assemblyProgress = 1,
  explosionFactor = 0,
  stateRef,
  position = [0, 0, 0],
  scale = 1,
}: WoodenTableProps) {
  const { faceMaterial } = useWoodMaterial(species);
  const rootRef = useRef<THREE.Group>(null);
  const legRefs = useRef<(THREE.Mesh | null)[]>([]);
  const apronRefs = useRef<(THREE.Mesh | null)[]>([]);
  const stretcherRefs = useRef<(THREE.Mesh | null)[]>([]);
  const topRefs = useRef<(THREE.Mesh | null)[]>([]);

  const geos = useMemo(() => {
    return {
      // Octagonal tapered leg radius=0.0598, flat half-width=0.0553 -> inner faces at x=±1.0247, z=±0.4647
      leg: getTaperedLegGeometry(0.088, 0.062, 0.78, 0.2),
      // Long aprons fit strictly between leg inner X faces (±1.0247 -> width 2.044)
      longApron: getBeveledTimberGeometry(2.044, 0.095, 0.04, 0.007, 0.1),
      // Short aprons fit strictly between leg inner Z faces (±0.4647 -> depth 0.924)
      shortApron: getBeveledTimberGeometry(0.04, 0.095, 0.924, 0.007, 0.4),
      // Cross stretchers fit strictly between leg inner Z faces at y = 0.22
      crossStretcher: getBeveledTimberGeometry(0.052, 0.052, 0.924, 0.007, 0.6),
      // Center stretcher butts flush against inner X faces of cross stretchers (±1.054 -> width 2.104)
      centerStretcher: getBeveledTimberGeometry(2.104, 0.052, 0.06, 0.007, 0.8),
      // Tabletop planks sit at y = 0.816 (bottom 0.782 -> 2mm clean seat atop 0.780 legs)
      plank0: getBeveledTimberGeometry(2.58, 0.068, 0.288, 0.013, 0.05),
      plank1: getBeveledTimberGeometry(2.58, 0.068, 0.288, 0.013, 0.35),
      plank2: getBeveledTimberGeometry(2.58, 0.068, 0.288, 0.013, 0.65),
      plank3: getBeveledTimberGeometry(2.58, 0.068, 0.288, 0.013, 0.92),
    };
  }, []);

  const applyTransforms = (assembly: number, explosion: number, spin: number) => {
    if (rootRef.current) {
      rootRef.current.rotation.y = spin;
    }

    // Strict non-overlapping staged assembly timeline:
    // Stage 1 (0.00 -> 0.16): Exploded stratified separation (legs low-outer, aprons mid-ring, planks high-upper)
    // Stage 2 (0.14 -> 0.38): Legs rotate upright in outward zones, then glide smoothly into corner positions
    // Stage 3 (0.36 -> 0.58): Stretchers rise cleanly from lower bed & aprons descend vertically between legs
    // Stage 4 (0.56 -> 0.84): Tabletop planks descend sequentially from y = 1.68..2.04 onto y = 0.816
    // Exit (explosion 0 -> 1): Reverses cleanly outward into safe stratified exploded halo

    const explodeSpread = easeInOutCubic(rangeProgress(assembly, 0.0, 0.16));
    const legUpright = easeOutCubic(rangeProgress(assembly, 0.14, 0.28));
    const legConverge = easeOutCubic(rangeProgress(assembly, 0.24, 0.38));
    const beamIn = easeOutCubic(rangeProgress(assembly, 0.36, 0.58));
    const exitBoost = easeInOutCubic(explosion);
    const sp = stateRef ? timelineState.explodeSpreadScale : 1;

    // 1. Table Legs (stay completely clear of central beams & tabletop)
    LEG_TARGETS.forEach((target, i) => {
      const m = legRefs.current[i];
      if (!m) return;

      const flatPos: [number, number, number] = [
        target[0] + ((i % 2 === 0 ? -1.72 : 1.72) - target[0]) * sp,
        0.10,
        target[2] + ((i < 2 ? -1.15 : 1.15) - target[2]) * sp,
      ];
      const baseExp = LEG_EXPLODED[i];
      const expPos: [number, number, number] = [
        target[0] + (baseExp[0] - target[0]) * sp,
        baseExp[1],
        target[2] + (baseExp[2] - target[2]) * sp,
      ];

      const stage1X = lerp(flatPos[0], expPos[0], explodeSpread);
      const stage1Y = lerp(flatPos[1], expPos[1], explodeSpread);
      const stage1Z = lerp(flatPos[2], expPos[2], explodeSpread);

      let px = lerp(stage1X, target[0], legConverge);
      let py = lerp(stage1Y, target[1], legUpright);
      let pz = lerp(stage1Z, target[2], legConverge);

      px = lerp(px, target[0] + (baseExp[0] * 1.18 - target[0]) * sp, exitBoost);
      py = lerp(py, expPos[1] + 0.35, exitBoost);
      pz = lerp(pz, target[2] + (baseExp[2] * 1.18 - target[2]) * sp, exitBoost);

      m.position.set(px, py, pz);
      m.rotation.set(
        lerp(Math.PI / 2, 0, legUpright) + exitBoost * (i < 2 ? -0.45 : 0.45),
        exitBoost * 0.4,
        lerp((i % 2 === 0 ? 0.28 : -0.28), 0, legUpright)
      );
    });

    // 2. Aprons (drop vertically from mid-tier y=1.18..1.32 straight down between legs, NEVER intersecting legs)
    const apronTargets: [number, number, number][] = [
      [0, 0.725, -0.52],
      [0, 0.725, 0.52],
      [-1.08, 0.725, 0],
      [1.08, 0.725, 0],
    ];
    const apronExploded: [number, number, number][] = [
      [0, 1.18, -0.82],
      [0, 1.18, 0.82],
      [-1.42, 1.24, 0],
      [1.42, 1.24, 0],
    ];

    apronTargets.forEach((target, i) => {
      const m = apronRefs.current[i];
      if (!m) return;
      const sc = apronExploded[i];
      const px = lerp(sc[0], target[0], beamIn);
      const py = lerp(lerp(sc[1] - 0.14, sc[1], explodeSpread), target[1], beamIn);
      const pz = lerp(sc[2], target[2], beamIn);

      m.position.set(
        lerp(px, sc[0] * 1.28, exitBoost),
        lerp(py, 1.18, exitBoost),
        lerp(pz, sc[2] * 1.28, exitBoost)
      );
      m.rotation.set(
        exitBoost * 0.25,
        0,
        exitBoost * (i % 2 === 0 ? 0.18 : -0.18)
      );
    });

    // 3. Stretchers (sit cleanly on lower bed y=0.06..0.10 below legs & planks, rise vertically to y=0.22)
    const stretcherTargets: [number, number, number][] = [
      [-1.08, 0.22, 0],
      [1.08, 0.22, 0],
      [0, 0.22, 0],
    ];
    const stretcherExploded: [number, number, number][] = [
      [-1.36, 0.08, 0],
      [1.36, 0.08, 0],
      [0, 0.08, 0.35],
    ];

    stretcherTargets.forEach((target, i) => {
      const m = stretcherRefs.current[i];
      if (!m) return;
      const sc = stretcherExploded[i];
      const px = lerp(sc[0], target[0], beamIn);
      const py = lerp(sc[1], target[1], beamIn);
      const pz = lerp(sc[2], target[2], beamIn);

      m.position.set(
        lerp(px, sc[0] * 1.32, exitBoost),
        lerp(py, 0.32 + i * 0.14, exitBoost),
        lerp(pz, sc[2] * 1.5, exitBoost)
      );
      m.rotation.set(exitBoost * 0.2, exitBoost * 0.25, 0);
    });

    // 4. Tabletop Planks (parked cleanly in upper tier y = 1.62..2.04 with generous Z gaps, then descend sequentially)
    PLANK_Z_TARGETS.forEach((tz, i) => {
      const m = topRefs.current[i];
      if (!m) return;

      const plankProg = easeOutCubic(
        rangeProgress(assembly, 0.56 + i * 0.045, 0.78 + i * 0.03)
      );
      const parkedZ = (i - 1.5) * 0.56;
      const parkedY = 1.62 + i * 0.14;
      const startY = lerp(1.52 + i * 0.11, parkedY, explodeSpread);

      let px = lerp((i - 1.5) * 0.08, 0, plankProg);
      let py = lerp(startY, 0.816, plankProg);
      let pz = lerp(parkedZ, tz, plankProg);

      px = lerp(px, (i - 1.5) * 0.32, exitBoost);
      py = lerp(py, 1.72 + i * 0.22, exitBoost);
      pz = lerp(pz, parkedZ * 1.45, exitBoost);

      m.position.set(px, py, pz);
      m.rotation.set(
        lerp(0.06 * (i % 2 === 0 ? 1 : -1), 0, plankProg) + exitBoost * 0.22,
        exitBoost * (i - 1.5) * 0.18,
        exitBoost * 0.12
      );
    });
  };

  useEffect(() => {
    if (!stateRef) {
      applyTransforms(assemblyProgress, explosionFactor, 0);
    }
  });

  useFrame(() => {
    const s = stateRef?.current;
    if (s) {
      if (s.active === false) return;
      applyTransforms(s.assembly, s.explosion, s.spin);
    }
  });

  const plankGeos = [geos.plank0, geos.plank1, geos.plank2, geos.plank3];

  return (
    <group ref={rootRef} position={position} scale={scale}>
      {LEG_TARGETS.map((_, i) => (
        <mesh
          key={`leg-${i}`}
          ref={(el) => {
            legRefs.current[i] = el;
          }}
          geometry={geos.leg}
          material={faceMaterial}
          castShadow
          receiveShadow
        />
      ))}

      {[geos.longApron, geos.longApron, geos.shortApron, geos.shortApron].map((geo, i) => (
        <mesh
          key={`apron-${i}`}
          ref={(el) => {
            apronRefs.current[i] = el;
          }}
          geometry={geo}
          material={faceMaterial}
          castShadow
          receiveShadow
        />
      ))}

      {[geos.crossStretcher, geos.crossStretcher, geos.centerStretcher].map((geo, i) => (
        <mesh
          key={`stretcher-${i}`}
          ref={(el) => {
            stretcherRefs.current[i] = el;
          }}
          geometry={geo}
          material={faceMaterial}
          castShadow
          receiveShadow
        />
      ))}

      {plankGeos.map((geo, i) => (
        <mesh
          key={`top-${i}`}
          ref={(el) => {
            topRefs.current[i] = el;
          }}
          geometry={geo}
          material={faceMaterial}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}
