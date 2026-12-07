import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getBeveledTimberGeometry, getTaperedLegGeometry } from './BeveledWoodGeometry';
import { useWoodMaterial } from '../materials/WoodMaterial';
import { easeInOutCubic, easeOutCubic, lerp, rangeProgress } from '../animations/assemblyTimeline';
import { timelineState } from '../animations/scrollController';
import type { WoodSpeciesId } from '../types';

export interface ChairAnimState {
  assembly: number;
  explosion: number;
  spin: number;
  active?: boolean;
}

interface WoodenChairProps {
  species?: WoodSpeciesId;
  assemblyProgress?: number;
  explosionFactor?: number;
  stateRef?: React.MutableRefObject<ChairAnimState>;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

const REAR_TILT = -0.06;

export function WoodenChair({
  species = 'hardwood',
  assemblyProgress = 1,
  explosionFactor = 0,
  stateRef,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: WoodenChairProps) {
  const { faceMaterial } = useWoodMaterial(species);
  const rootRef = useRef<THREE.Group>(null);
  const frontLegRefs = useRef<(THREE.Mesh | null)[]>([]);
  const rearStileRefs = useRef<(THREE.Mesh | null)[]>([]);
  const apronRefs = useRef<(THREE.Mesh | null)[]>([]);
  const seatRefs = useRef<(THREE.Mesh | null)[]>([]);
  const backSlatRefs = useRef<(THREE.Mesh | null)[]>([]);

  const geos = useMemo(() => {
    return {
      // Octagonal front leg flat half-width=0.0326 -> inner faces at ±0.1774, z=+0.1774
      frontLeg: getTaperedLegGeometry(0.052, 0.038, 0.45, 0.15),
      // Rear stile height 0.960 centered at y=0.480, width=0.048 -> inner X faces at ±0.186
      rearStile: getBeveledTimberGeometry(0.048, 0.96, 0.052, 0.007, 0.35),
      // Front/rear aprons fit strictly between ±0.1774 leg inner faces (width = 0.352)
      frontApron: getBeveledTimberGeometry(0.352, 0.052, 0.03, 0.005, 0.2),
      // Side aprons & stretchers fit strictly between tilted rear stile (-0.166) & front leg (+0.177) -> depth = 0.340
      sideApron: getBeveledTimberGeometry(0.03, 0.052, 0.34, 0.005, 0.55),
      sideStretcher: getBeveledTimberGeometry(0.026, 0.03, 0.34, 0.004, 0.7),
      // Rear seat plank notches cleanly between rear stiles (width 0.366); mid/front planks overhang cleanly!
      seatPlank0: getBeveledTimberGeometry(0.366, 0.034, 0.144, 0.008, 0.1),
      seatPlank1: getBeveledTimberGeometry(0.46, 0.034, 0.144, 0.008, 0.45),
      seatPlank2: getBeveledTimberGeometry(0.46, 0.034, 0.144, 0.008, 0.8),
      // Backrest slats fit strictly between rearStile inner faces (±0.186 -> width = 0.370)
      topRail: getBeveledTimberGeometry(0.37, 0.092, 0.032, 0.008, 0.3),
      midRail: getBeveledTimberGeometry(0.37, 0.066, 0.028, 0.006, 0.65),
    };
  }, []);

  const applyTransforms = (assembly: number, explosion: number, spin: number) => {
    if (rootRef.current) {
      rootRef.current.rotation.y = rotation[1] + spin;
    }

    const legsIn = easeOutCubic(rangeProgress(assembly, 0.04, 0.34));
    const frameIn = easeOutCubic(rangeProgress(assembly, 0.28, 0.54));
    const exitBoost = easeInOutCubic(explosion);
    const sp = stateRef ? timelineState.explodeSpreadScale : 1;

    // 1. Front legs
    const fTargets: [number, number, number][] = [
      [-0.21, 0.225, 0.21],
      [0.21, 0.225, 0.21],
    ];
    const fScatters: [number, number, number][] = [
      [-0.78, 0.45, 0.68],
      [0.78, 0.45, 0.68],
    ];
    fTargets.forEach((t, i) => {
      const m = frontLegRefs.current[i];
      if (!m) return;
      const sc = fScatters[i];
      const scX = t[0] + (sc[0] - t[0]) * sp;
      const scZ = t[2] + (sc[2] - t[2]) * sp;
      m.position.set(
        lerp(lerp(scX, t[0], legsIn), t[0] + (sc[0] * 1.35 - t[0]) * sp, exitBoost),
        lerp(lerp(sc[1], t[1], legsIn), sc[1] + 0.38, exitBoost),
        lerp(lerp(scZ, t[2], legsIn), t[2] + (sc[2] * 1.25 - t[2]) * sp, exitBoost)
      );
      m.rotation.set(
        lerp(0.45, 0, legsIn) + exitBoost * 0.45,
        exitBoost * 0.35,
        lerp((i === 0 ? -1 : 1) * 0.35, 0, legsIn)
      );
    });

    // 2. Rear stiles (continuous back leg + upright)
    const rTargets: [number, number, number][] = [
      [-0.21, 0.48, -0.22],
      [0.21, 0.48, -0.22],
    ];
    const rScatters: [number, number, number][] = [
      [-0.86, 0.75, -0.78],
      [0.86, 0.75, -0.78],
    ];
    rTargets.forEach((t, i) => {
      const m = rearStileRefs.current[i];
      if (!m) return;
      const sc = rScatters[i];
      const scX = t[0] + (sc[0] - t[0]) * sp;
      const scZ = t[2] + (sc[2] - t[2]) * sp;
      m.position.set(
        lerp(lerp(scX, t[0], legsIn), t[0] + (sc[0] * 1.35 - t[0]) * sp, exitBoost),
        lerp(lerp(sc[1], t[1], legsIn), sc[1] + 0.42, exitBoost),
        lerp(lerp(scZ, t[2], legsIn), t[2] + (sc[2] * 1.25 - t[2]) * sp, exitBoost)
      );
      m.rotation.set(
        lerp(-0.42, REAR_TILT, legsIn) + exitBoost * -0.4,
        exitBoost * 0.25,
        lerp((i === 0 ? 1 : -1) * 0.24, 0, legsIn)
      );
    });

    // 3. Aprons & Stretchers (centered cleanly between legs, never intersecting)
    const frameTargets: [number, number, number][] = [
      [0, 0.42, 0.21],
      [0, 0.42, -0.21],
      [-0.21, 0.42, 0.004],
      [0.21, 0.42, 0.004],
      [-0.21, 0.16, 0.004],
      [0.21, 0.16, 0.004],
    ];
    const frameScatter: [number, number, number][] = [
      [0, 0.76, 0.85],
      [0, 0.76, -0.85],
      [-0.86, 0.65, 0],
      [0.86, 0.65, 0],
      [-0.82, 0.16, 0.28],
      [0.82, 0.16, -0.28],
    ];
    frameTargets.forEach((t, i) => {
      const m = apronRefs.current[i];
      if (!m) return;
      const sc = frameScatter[i];
      m.position.set(
        lerp(lerp(sc[0], t[0], frameIn), sc[0] * 1.35, exitBoost),
        lerp(lerp(sc[1], t[1], frameIn), sc[1] + 0.55, exitBoost),
        lerp(lerp(sc[2], t[2], frameIn), sc[2] * 1.35, exitBoost)
      );
      m.rotation.set(exitBoost * 0.3, (1 - frameIn) * 0.18, exitBoost * 0.25);
    });

    // 4. Seat Planks (drop vertically cleanly without crossing rear stiles)
    [-0.115, 0.038, 0.191].forEach((tz, i) => {
      const m = seatRefs.current[i];
      if (!m) return;
      const p = easeOutCubic(rangeProgress(assembly, 0.50 + i * 0.05, 0.74 + i * 0.035));
      const sy = 1.12 + i * 0.14;
      const sz = (i - 1) * 0.32 + 0.12;
      m.position.set(
        lerp(0, (i - 1) * 0.65, exitBoost),
        lerp(lerp(sy, 0.468, p), 1.38 + i * 0.16, exitBoost),
        lerp(lerp(sz, tz, p), sz * 1.6, exitBoost)
      );
      m.rotation.set(
        lerp(0.16, 0, p) + exitBoost * 0.28,
        exitBoost * (i - 1) * 0.22,
        exitBoost * 0.15
      );
    });

    // 5. Backrest horizontal rails (sit strictly between rearStiles aligned with REAR_TILT)
    const backHeights = [0.89, 0.74, 0.59];
    backHeights.forEach((hy, i) => {
      const m = backSlatRefs.current[i];
      if (!m) return;
      const p = easeOutCubic(rangeProgress(assembly, 0.68 + i * 0.05, 0.94 + i * 0.02));
      const tz = -0.22 + (hy - 0.48) * Math.sin(REAR_TILT);
      const sx = 0;
      const sy = 1.48 - i * 0.16;
      const sz = -0.82 - i * 0.14;

      m.position.set(
        lerp(sx, (i - 1) * 0.65, exitBoost),
        lerp(lerp(sy, hy, p), hy + 0.72, exitBoost),
        lerp(lerp(sz, tz, p), -1.05, exitBoost)
      );
      m.rotation.set(
        lerp(-0.28, REAR_TILT, p) + exitBoost * 0.32,
        exitBoost * (i - 1) * 0.2,
        exitBoost * 0.2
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

  const frameGeos = [
    geos.frontApron,
    geos.frontApron,
    geos.sideApron,
    geos.sideApron,
    geos.sideStretcher,
    geos.sideStretcher,
  ];
  const seatGeos = [geos.seatPlank0, geos.seatPlank1, geos.seatPlank2];
  const backGeos = [geos.topRail, geos.midRail, geos.midRail];

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
      {[0, 1].map((i) => (
        <mesh
          key={`fleg-${i}`}
          ref={(el) => {
            frontLegRefs.current[i] = el;
          }}
          geometry={geos.frontLeg}
          material={faceMaterial}
          castShadow
          receiveShadow
        />
      ))}

      {[0, 1].map((i) => (
        <mesh
          key={`rstile-${i}`}
          ref={(el) => {
            rearStileRefs.current[i] = el;
          }}
          geometry={geos.rearStile}
          material={faceMaterial}
          castShadow
          receiveShadow
        />
      ))}

      {frameGeos.map((geo, i) => (
        <mesh
          key={`frame-${i}`}
          ref={(el) => {
            apronRefs.current[i] = el;
          }}
          geometry={geo}
          material={faceMaterial}
          castShadow
          receiveShadow
        />
      ))}

      {seatGeos.map((geo, i) => (
        <mesh
          key={`seat-${i}`}
          ref={(el) => {
            seatRefs.current[i] = el;
          }}
          geometry={geo}
          material={faceMaterial}
          castShadow
          receiveShadow
        />
      ))}

      {backGeos.map((geo, i) => (
        <mesh
          key={`back-${i}`}
          ref={(el) => {
            backSlatRefs.current[i] = el;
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
