import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getBeveledTimberGeometry } from './BeveledWoodGeometry';
import { useWoodMaterial } from '../materials/WoodMaterial';
import { getBrushedBrassMaterial } from '../materials/WoodTextureGenerator';
import { easeInOutCubic, easeOutCubic, lerp, rangeProgress } from '../animations/assemblyTimeline';
import type { WoodSpeciesId } from '../types';

export interface DoorAnimState {
  assembly: number;
  openProgress: number;
  explosion: number;
  active?: boolean;
}

interface WoodenDoorProps {
  species?: WoodSpeciesId;
  assemblyProgress?: number;
  openProgress?: number;
  explosionFactor?: number;
  stateRef?: React.MutableRefObject<DoorAnimState>;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

export function WoodenDoor({
  species = 'sal',
  assemblyProgress = 1,
  openProgress = 0,
  explosionFactor = 0,
  stateRef,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: WoodenDoorProps) {
  const { faceMaterial } = useWoodMaterial(species);
  const { faceMaterial: panelWood } = useWoodMaterial('teak');
  const brassMat = useMemo(() => getBrushedBrassMaterial(), []);

  const hingeGroupRef = useRef<THREE.Group>(null);
  const frameRefs = useRef<(THREE.Mesh | null)[]>([]);
  const stileRefs = useRef<(THREE.Mesh | null)[]>([]);
  const railRefs = useRef<(THREE.Mesh | null)[]>([]);
  const panelRefs = useRef<(THREE.Mesh | null)[]>([]);
  const hardwareGroupRef = useRef<THREE.Group>(null);
  const hingeBarrelRefs = useRef<(THREE.Mesh | null)[]>([]);

  const geos = useMemo(() => {
    return {
      // Jambs sit x = ±0.545 (inner faces ±0.4975); height 2.150 (y = 0..2.150), header sits on top (y = 2.150..2.245)
      jamb: getBeveledTimberGeometry(0.095, 2.15, 0.14, 0.008, 0.15),
      header: getBeveledTimberGeometry(1.185, 0.095, 0.14, 0.008, 0.4),
      // Door leaf total width 0.980 (x = -0.49..+0.49 with 7.5mm real frame clearance), height = 2.135
      stile: getBeveledTimberGeometry(0.14, 2.135, 0.056, 0.008, 0.25),
      // Rails fit strictly between stiles (x = 0.14..0.84 -> width 0.698)
      topRail: getBeveledTimberGeometry(0.698, 0.16, 0.054, 0.008, 0.5),
      midRail: getBeveledTimberGeometry(0.698, 0.18, 0.054, 0.008, 0.65),
      bottomRail: getBeveledTimberGeometry(0.698, 0.22, 0.054, 0.008, 0.8),
      // Raised solid panels fit cleanly inside stile & rail pockets (clearances 2mm all around!)
      // Top opening: rail bottom = 2.055 - 0.08 = 1.975, mid top = 1.095 + 0.09 = 1.185 -> pocket = 0.790 -> panel height 0.784
      upperPanel: getBeveledTimberGeometry(0.692, 0.784, 0.036, 0.012, 0.12),
      // Bottom opening: mid bottom = 1.095 - 0.09 = 1.005, bottom top = 0.11 + 0.11 = 0.220 -> pocket = 0.785 -> panel height 0.778
      lowerPanel: getBeveledTimberGeometry(0.692, 0.778, 0.036, 0.012, 0.72),
      hingeBarrel: new THREE.CylinderGeometry(0.014, 0.014, 0.09, 14),
      handlePlate: new THREE.BoxGeometry(0.044, 0.21, 0.01),
      handleLever: new THREE.CylinderGeometry(0.012, 0.012, 0.12, 12),
    };
  }, []);

  const applyTransforms = (assembly: number, open: number, explosion: number) => {
    const exitBoost = easeInOutCubic(explosion);

    // Non-overlapping sequence:
    // 1. Frame jambs & header assemble cleanly around outer opening (0..0.28)
    const frameIn = easeOutCubic(rangeProgress(assembly, 0.02, 0.28));
    // 2. Vertical door stiles slide in cleanly from front/side (0.20..0.44)
    const stilesUp = easeOutCubic(rangeProgress(assembly, 0.18, 0.44));
    // 3. Horizontal rails & raised solid panels slide strictly along Z from front (0.42..0.70)
    const panelsIn = easeOutCubic(rangeProgress(assembly, 0.42, 0.70));
    // 4. Brass handle & hinges settle onto stile faces (0.66..0.84)
    const hardwareIn = easeOutCubic(rangeProgress(assembly, 0.66, 0.84));
    // 5. Door swings open cleanly around front-left hinge knuckle [-0.49, 0, +0.028]
    const swing = easeInOutCubic(open) * (1 - exitBoost);

    if (hingeGroupRef.current) {
      hingeGroupRef.current.rotation.y = -swing * 1.24;
    }

    // Outer frame (left jamb, right jamb, top header sitting cleanly atop jambs)
    const fTargets: [number, number, number][] = [
      [-0.545, 1.075, 0],
      [0.545, 1.075, 0],
      [0, 2.198, 0],
    ];
    const fScatters: [number, number, number][] = [
      [-1.35, 1.15, -0.65],
      [1.35, 1.15, -0.65],
      [0, 2.52, -0.65],
    ];
    fTargets.forEach((t, i) => {
      const m = frameRefs.current[i];
      if (!m) return;
      const sc = fScatters[i];
      m.position.set(
        lerp(lerp(sc[0], t[0], frameIn), sc[0] * 1.25, exitBoost),
        lerp(lerp(sc[1], t[1], frameIn), sc[1] + 0.22, exitBoost),
        lerp(lerp(sc[2], t[2], frameIn), sc[2] * 1.35, exitBoost)
      );
      m.rotation.set(
        lerp(i === 2 ? -0.25 : 0.18, 0, frameIn) + exitBoost * 0.25,
        exitBoost * 0.3,
        lerp(i === 0 ? 0.18 : i === 1 ? -0.18 : 0, 0, frameIn)
      );
    });

    // All door leaf components live in hinge-knuckle space where pivot is (0, 0, 0) = world (-0.49, 0, +0.028).
    // Therefore leaf centerline sits at local z = -0.028 so front face is z = 0.000!
    const leafZ = -0.028;

    // Stiles
    [0.07, 0.91].forEach((tx, i) => {
      const m = stileRefs.current[i];
      if (!m) return;
      const scX = i === 0 ? -0.35 : 1.35;
      m.position.set(
        lerp(lerp(scX, tx, stilesUp), scX * 1.35, exitBoost),
        lerp(lerp(1.18, 1.068, stilesUp), 1.45, exitBoost),
        lerp(lerp(0.65, leafZ, stilesUp), 0.75, exitBoost)
      );
      m.rotation.set(
        lerp(0.28, 0, stilesUp) + exitBoost * 0.3,
        0,
        lerp((i === 0 ? -1 : 1) * 0.22, 0, stilesUp)
      );
    });

    // Rails (top, mid, bottom) sliding cleanly along Z from front (never crossing stiles!)
    const railYTargets = [2.055, 1.095, 0.11];
    railYTargets.forEach((ty, i) => {
      const m = railRefs.current[i];
      if (!m) return;
      const scZ = 0.72 + i * 0.24;
      m.position.set(
        lerp(0.49, 0.49 + (i - 1) * 0.55, exitBoost),
        lerp(ty, ty + 0.35, exitBoost),
        lerp(lerp(scZ, leafZ, panelsIn), scZ * 1.25, exitBoost)
      );
      m.rotation.set(exitBoost * 0.25, 0, 0);
    });

    // Raised Solid Panels sliding strictly forward/inward along Z
    const panelYTargets = [1.58, 0.612];
    panelYTargets.forEach((ty, i) => {
      const m = panelRefs.current[i];
      if (!m) return;
      const scZ = i === 0 ? 1.08 : 1.26;
      m.position.set(
        lerp(0.49, 0.49 + (i === 0 ? -0.65 : 0.65), exitBoost),
        lerp(ty, ty + 0.3, exitBoost),
        lerp(lerp(scZ, leafZ, panelsIn), scZ * 1.2, exitBoost)
      );
      m.rotation.set(exitBoost * 0.2, 0, 0);
    });

    // Handle hardware on latch stile (x = 0.89, flush on ±0.028 stile faces)
    if (hardwareGroupRef.current) {
      hardwareGroupRef.current.position.set(0.89, 1.04, lerp(0.42, leafZ, hardwareIn));
      hardwareGroupRef.current.scale.setScalar(Math.max(0.001, hardwareIn * (1 - exitBoost)));
    }

    // Brass Hinge Barrels strictly on pivot axis (x = 0.0, z = +0.002)
    [1.82, 0.34].forEach((hy, i) => {
      const hm = hingeBarrelRefs.current[i];
      if (!hm) return;
      hm.position.set(0, hy, 0.002);
      hm.scale.setScalar(Math.max(0.001, hardwareIn * (1 - exitBoost)));
    });
  };

  useEffect(() => {
    if (!stateRef) {
      applyTransforms(assemblyProgress, openProgress, explosionFactor);
    }
  });

  useFrame(() => {
    const s = stateRef?.current;
    if (s) {
      if (s.active === false) return;
      applyTransforms(s.assembly, s.openProgress, s.explosion);
    }
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Outer Door Frame */}
      {[geos.jamb, geos.jamb, geos.header].map((geo, i) => (
        <mesh
          key={`jamb-${i}`}
          ref={(el) => {
            frameRefs.current[i] = el;
          }}
          geometry={geo}
          material={faceMaterial}
          castShadow
          receiveShadow
        />
      ))}

      {/* Pivoting Door Leaf anchored cleanly at front-left barrel hinge axis */}
      <group ref={hingeGroupRef} position={[-0.49, 0, 0.028]}>
        {[0, 1].map((i) => (
          <mesh
            key={`stile-${i}`}
            ref={(el) => {
              stileRefs.current[i] = el;
            }}
            geometry={geos.stile}
            material={faceMaterial}
            castShadow
            receiveShadow
          />
        ))}

        {[geos.topRail, geos.midRail, geos.bottomRail].map((geo, i) => (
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

        {[geos.upperPanel, geos.lowerPanel].map((geo, i) => (
          <mesh
            key={`panel-${i}`}
            ref={(el) => {
              panelRefs.current[i] = el;
            }}
            geometry={geo}
            material={panelWood}
            castShadow
            receiveShadow
          />
        ))}

        {/* Barrel Hinges sitting strictly on pivot axis */}
        {[0, 1].map((i) => (
          <mesh
            key={`hinge-${i}`}
            ref={(el) => {
              hingeBarrelRefs.current[i] = el;
            }}
            geometry={geos.hingeBarrel}
            material={brassMat}
          />
        ))}

        {/* Brushed Brass Handle & Escutcheon Plates flush on stile faces */}
        <group ref={hardwareGroupRef}>
          <mesh geometry={geos.handlePlate} material={brassMat} position={[0, 0, 0.033]} />
          <mesh geometry={geos.handlePlate} material={brassMat} position={[0, 0, -0.033]} />
          <mesh
            geometry={geos.handleLever}
            material={brassMat}
            rotation={[0, 0, Math.PI / 2]}
            position={[-0.055, 0.04, 0.052]}
          />
          <mesh
            geometry={geos.handleLever}
            material={brassMat}
            rotation={[0, 0, Math.PI / 2]}
            position={[-0.055, 0.04, -0.052]}
          />
        </group>
      </group>
    </group>
  );
}
