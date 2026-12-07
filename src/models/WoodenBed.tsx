import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getBeveledTimberGeometry } from './BeveledWoodGeometry';
import { useWoodMaterial } from '../materials/WoodMaterial';
import { easeInOutCubic, easeOutCubic, lerp, rangeProgress } from '../animations/assemblyTimeline';
import { timelineState } from '../animations/scrollController';
import type { WoodSpeciesId } from '../types';

export interface BedAnimState {
  assembly: number;
  explosion: number;
  spin: number;
  active?: boolean;
}

interface WoodenBedProps {
  species?: WoodSpeciesId;
  assemblyProgress?: number;
  explosionFactor?: number;
  stateRef?: React.MutableRefObject<BedAnimState>;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

const SLAT_COUNT = 12;

export function WoodenBed({
  species = 'teak',
  assemblyProgress = 1,
  explosionFactor = 0,
  stateRef,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: WoodenBedProps) {
  const { faceMaterial } = useWoodMaterial(species);
  const { faceMaterial: slatWood } = useWoodMaterial('pine');

  const rootRef = useRef<THREE.Group>(null);
  const postRefs = useRef<(THREE.Mesh | null)[]>([]);
  const railRefs = useRef<(THREE.Mesh | null)[]>([]);
  const slatRefs = useRef<(THREE.Mesh | null)[]>([]);
  const headRefs = useRef<(THREE.Mesh | null)[]>([]);
  const footRefs = useRef<(THREE.Mesh | null)[]>([]);

  const geos = useMemo(() => {
    return {
      // Head posts at z=-1.11 (z span -1.1575..-1.0625), x=±0.91 (inner x ±0.8625)
      headPost: getBeveledTimberGeometry(0.095, 1.12, 0.095, 0.008, 0.1),
      // Foot posts at z=+1.11 (z span +1.065..+1.155), x=±0.91 (inner x ±0.865)
      footPost: getBeveledTimberGeometry(0.09, 0.56, 0.09, 0.008, 0.3),
      // Side rails fit strictly between headPost (-1.0625) & footPost (+1.065) -> depth = 2.122
      sideRail: getBeveledTimberGeometry(0.055, 0.19, 2.122, 0.007, 0.2),
      // Inner slat support cleats mounted flush inside side rails (x=±0.862, top y=0.350)
      sideCleat: getBeveledTimberGeometry(0.04, 0.042, 2.118, 0.005, 0.4),
      // Central spine beam fits strictly between headboard (-1.086) & footboard (+1.086), top at y = 0.350
      spineBeam: getBeveledTimberGeometry(0.075, 0.12, 2.164, 0.007, 0.5),
      // Center support leg sits strictly from y=0.000 to y=0.230 (center y=0.115) beneath spineBeam (bottom=0.230)
      centerSupportLeg: getBeveledTimberGeometry(0.07, 0.23, 0.07, 0.006, 0.7),
      // Slats width 1.760 (x: -0.880..+0.880) rest flush atop sideCleats (±0.842..±0.882) & spineBeam (top y=0.350)!
      // Slat center y = 0.365 (bottom 0.351 -> 1mm seat atop 0.350 cleats & spine, never touching sideRail outer wall ±0.8825)
      slat: getBeveledTimberGeometry(1.76, 0.028, 0.092, 0.005, 0.4),
      // Headboard planks fit strictly between headPosts (±0.8625 -> width 1.720)
      headBoardPlank: getBeveledTimberGeometry(1.72, 0.16, 0.046, 0.008, 0.15),
      // Footboard plank fits strictly between footPosts (±0.865 -> width 1.725)
      footBoardPlank: getBeveledTimberGeometry(1.725, 0.22, 0.046, 0.008, 0.65),
    };
  }, []);

  const applyTransforms = (assembly: number, explosion: number, spin: number) => {
    if (rootRef.current) {
      rootRef.current.rotation.y = rotation[1] + spin;
    }

    const postsIn = easeOutCubic(rangeProgress(assembly, 0.02, 0.26));
    const railsIn = easeOutCubic(rangeProgress(assembly, 0.22, 0.46));
    const boardsIn = easeOutCubic(rangeProgress(assembly, 0.68, 0.94));
    const exitBoost = easeInOutCubic(explosion);
    const sp = stateRef ? timelineState.explodeSpreadScale : 1;

    // 1. Corner Posts
    const postTargets: [number, number, number][] = [
      [-0.91, 0.56, -1.11],
      [0.91, 0.56, -1.11],
      [-0.91, 0.28, 1.11],
      [0.91, 0.28, 1.11],
    ];
    const postScatter: [number, number, number][] = [
      [-1.55, 0.95, -1.55],
      [1.55, 0.95, -1.55],
      [-1.55, 0.72, 1.55],
      [1.55, 0.72, 1.55],
    ];
    postTargets.forEach((t, i) => {
      const m = postRefs.current[i];
      if (!m) return;
      const rawSc = postScatter[i];
      const sc: [number, number, number] = [
        t[0] + (rawSc[0] - t[0]) * sp,
        rawSc[1],
        t[2] + (rawSc[2] - t[2]) * sp,
      ];
      m.position.set(
        lerp(lerp(sc[0], t[0], postsIn), t[0] + (rawSc[0] * 1.28 - t[0]) * sp, exitBoost),
        lerp(lerp(sc[1], t[1], postsIn), sc[1] + 0.48, exitBoost),
        lerp(lerp(sc[2], t[2], postsIn), t[2] + (rawSc[2] * 1.28 - t[2]) * sp, exitBoost)
      );
      m.rotation.set(
        lerp(0.45, 0, postsIn) + exitBoost * 0.35,
        exitBoost * 0.25,
        lerp((i % 2 === 0 ? -1 : 1) * 0.28, 0, postsIn)
      );
    });

    // 2. Side Rails, Inner Cleats, Central Spine Beam & Center Foot
    const railTargets: [number, number, number][] = [
      [-0.91, 0.31, 0],
      [0.91, 0.31, 0],
      [-0.862, 0.329, 0],
      [0.862, 0.329, 0],
      [0, 0.29, 0],
      [0, 0.115, 0],
    ];
    const railScatter: [number, number, number][] = [
      [-1.65, 0.55, 0],
      [1.65, 0.55, 0],
      [-1.32, 0.45, 0],
      [1.32, 0.45, 0],
      [0, 0.55, 0],
      [0, 0.12, 0.35],
    ];
    railTargets.forEach((t, i) => {
      const m = railRefs.current[i];
      if (!m) return;
      const sc = railScatter[i];
      m.position.set(
        lerp(lerp(sc[0], t[0], railsIn), sc[0] * 1.28, exitBoost),
        lerp(lerp(sc[1], t[1], railsIn), sc[1] + 0.35, exitBoost),
        lerp(lerp(sc[2], t[2], railsIn), sc[2] * 1.3, exitBoost)
      );
      m.rotation.set(exitBoost * 0.12, (1 - railsIn) * 0.12, exitBoost * 0.12);
    });

    // 3. 12 Bed Slats descend sequentially & exit monotonically upward without crossing
    for (let i = 0; i < SLAT_COUNT; i++) {
      const m = slatRefs.current[i];
      if (!m) continue;
      const tz = -0.94 + i * 0.172;
      const start = 0.44 + (i / SLAT_COUNT) * 0.24;
      const p = easeOutCubic(rangeProgress(assembly, start, start + 0.12));

      m.position.set(
        0,
        lerp(lerp(1.18 + (i % 3) * 0.14, 0.365, p), 1.15 + (i % 4) * 0.14, exitBoost),
        lerp(tz, tz * 1.35, exitBoost)
      );
      m.rotation.set(
        lerp(0.18, 0, p) + exitBoost * 0.08,
        0,
        0
      );
    }

    // 4. Headboard (3 stacked horizontal planks sliding vertically between headPosts)
    [0.64, 0.83, 1.02].forEach((ty, i) => {
      const m = headRefs.current[i];
      if (!m) return;
      const p = easeOutCubic(rangeProgress(assembly, 0.66 + i * 0.05, 0.90 + i * 0.03));
      m.position.set(
        0,
        lerp(lerp(ty + 0.72, ty, p), ty + 0.45 + i * 0.14, exitBoost),
        lerp(lerp(-1.45, -1.11, p), -1.68, exitBoost)
      );
      m.rotation.set(lerp(-0.22, 0, p) + exitBoost * 0.08, 0, 0);
    });

    // 5. Footboard sliding cleanly into front post mortises
    const foot = footRefs.current[0];
    if (foot) {
      foot.position.set(
        0,
        lerp(lerp(0.95, 0.31, boardsIn), 1.25, exitBoost),
        lerp(lerp(1.52, 1.11, boardsIn), 1.75, exitBoost)
      );
      foot.rotation.set(lerp(0.22, 0, boardsIn) + exitBoost * 0.28, 0, 0);
    }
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

  const postGeos = [geos.headPost, geos.headPost, geos.footPost, geos.footPost];
  const railGeos = [
    geos.sideRail,
    geos.sideRail,
    geos.sideCleat,
    geos.sideCleat,
    geos.spineBeam,
    geos.centerSupportLeg,
  ];

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
      {postGeos.map((geo, i) => (
        <mesh
          key={`post-${i}`}
          ref={(el) => {
            postRefs.current[i] = el;
          }}
          geometry={geo}
          material={faceMaterial}
          castShadow
          receiveShadow
        />
      ))}

      {railGeos.map((geo, i) => (
        <mesh
          key={`rail-${i}`}
          ref={(el) => {
            railRefs.current[i] = el;
          }}
          geometry={geo}
          material={faceMaterial}
          castShadow
          receiveShadow
        />
      ))}

      {Array.from({ length: SLAT_COUNT }).map((_, i) => (
        <mesh
          key={`slat-${i}`}
          ref={(el) => {
            slatRefs.current[i] = el;
          }}
          geometry={geos.slat}
          material={slatWood}
          castShadow
          receiveShadow
        />
      ))}

      {[0, 1, 2].map((i) => (
        <mesh
          key={`head-${i}`}
          ref={(el) => {
            headRefs.current[i] = el;
          }}
          geometry={geos.headBoardPlank}
          material={faceMaterial}
          castShadow
          receiveShadow
        />
      ))}

      <mesh
        ref={(el) => {
          footRefs.current[0] = el;
        }}
        geometry={geos.footBoardPlank}
        material={faceMaterial}
        castShadow
        receiveShadow
      />
    </group>
  );
}
