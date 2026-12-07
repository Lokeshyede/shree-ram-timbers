import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getBeveledTimberGeometry } from './BeveledWoodGeometry';
import { useWoodMaterial } from '../materials/WoodMaterial';
import { getBrushedBrassMaterial } from '../materials/WoodTextureGenerator';
import { easeInOutCubic, easeOutCubic, lerp, rangeProgress } from '../animations/assemblyTimeline';
import { timelineState } from '../animations/scrollController';
import type { WoodSpeciesId } from '../types';

export interface WardrobeAnimState {
  assembly: number;
  doorOpen: number;
  explosion: number;
  spin: number;
  active?: boolean;
}

interface WoodenWardrobeProps {
  species?: WoodSpeciesId;
  assemblyProgress?: number;
  doorOpen?: number;
  explosionFactor?: number;
  stateRef?: React.MutableRefObject<WardrobeAnimState>;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

export function WoodenWardrobe({
  species = 'hardwood',
  assemblyProgress = 1,
  doorOpen = 0.55,
  explosionFactor = 0,
  stateRef,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: WoodenWardrobeProps) {
  const { faceMaterial } = useWoodMaterial(species);
  const { faceMaterial: interiorMat } = useWoodMaterial('teak');
  const brassMat = useMemo(() => getBrushedBrassMaterial(), []);

  const rootRef = useRef<THREE.Group>(null);
  const sideRefs = useRef<(THREE.Mesh | null)[]>([]);
  const shellRefs = useRef<(THREE.Mesh | null)[]>([]);
  const shelfRefs = useRef<(THREE.Mesh | null)[]>([]);
  const drawerRefs = useRef<(THREE.Group | null)[]>([]);
  const leftDoorHingeRef = useRef<THREE.Group>(null);
  const rightDoorHingeRef = useRef<THREE.Group>(null);
  const rodRef = useRef<THREE.Mesh>(null);

  const geos = useMemo(() => {
    return {
      // Base panel: y = 0.100..0.150 (center 0.125), full width 1.420 (±0.710)
      // Side gables sit cleanly atop Base (0.150) & beneath Top (2.180) -> height = 2.028, center y = 1.165, x = ±0.685
      sidePanel: getBeveledTimberGeometry(0.05, 2.028, 0.68, 0.007, 0.1),
      topBottomPanel: getBeveledTimberGeometry(1.42, 0.05, 0.68, 0.008, 0.35),
      // Back panel fits strictly between side inner faces (±0.660) & base/top (0.150..2.180)
      backPanel: getBeveledTimberGeometry(1.318, 2.028, 0.022, 0.004, 0.55),
      // Mid deck shelf sits above drawer zone (y = 0.507..0.543), fits strictly inside sides & front of backPanel
      midDeckPanel: getBeveledTimberGeometry(1.318, 0.036, 0.635, 0.006, 0.42),
      // Lower vertical divider between left & right drawers (y = 0.150..0.506 -> height 0.355)
      lowerDivider: getBeveledTimberGeometry(0.036, 0.355, 0.62, 0.005, 0.72),
      // Upper vertical divider between hanging bay & shelf bay (y = 0.543..2.179 -> height 1.634)
      upperDivider: getBeveledTimberGeometry(0.036, 1.634, 0.62, 0.005, 0.7),
      // Interior shelves fit cleanly inside 0.642 bay width -> width = 0.636 (2mm clear of divider & side!)
      shelf: getBeveledTimberGeometry(0.636, 0.03, 0.58, 0.005, 0.25),
      plinth: getBeveledTimberGeometry(1.32, 0.1, 0.6, 0.006, 0.8),
      // Drawers fit inside 0.642 bay width -> front width 0.632, box width 0.60
      drawerFront: getBeveledTimberGeometry(0.632, 0.29, 0.032, 0.007, 0.45),
      drawerBox: getBeveledTimberGeometry(0.6, 0.22, 0.54, 0.004, 0.6),
      // Doors pivot on outer corner pins [±0.708, 1.361, +0.362] -> width 0.700 leaves crisp center gap!
      doorLeaf: getBeveledTimberGeometry(0.7, 1.62, 0.036, 0.008, 0.2),
      fluteBatten: getBeveledTimberGeometry(0.03, 1.46, 0.012, 0.004, 0.85),
      rod: new THREE.CylinderGeometry(0.014, 0.014, 0.63, 12),
      knob: new THREE.CylinderGeometry(0.015, 0.011, 0.026, 12),
    };
  }, []);

  const applyTransforms = (
    assembly: number,
    openAmt: number,
    explosion: number,
    spin: number
  ) => {
    if (rootRef.current) {
      rootRef.current.rotation.y = rotation[1] + spin;
    }

    const exitBoost = easeInOutCubic(explosion);
    // Stage 1: Side gables & carcass shell converge without crossing (0..0.38)
    const sidesUp = easeOutCubic(rangeProgress(assembly, 0.02, 0.28));
    const shellIn = easeOutCubic(rangeProgress(assembly, 0.16, 0.40));
    // Stage 2: Dividers, shelves & rod slide cleanly along Z from front (0.36..0.60)
    const shelvesIn = easeOutCubic(rangeProgress(assembly, 0.36, 0.60));
    // Stage 3: Drawers slide cleanly forward into lower bays (0.50..0.72)
    // Stage 4: Doors slide in from left/right outer arcs (0.64..0.84)
    const doorsIn = easeOutCubic(rangeProgress(assembly, 0.64, 0.84));
    // Stage 5: Doors swing smoothly open around front-outer corners without hitting gables!
    const swing = easeInOutCubic(openAmt) * (1 - exitBoost);

    // Side Gables [-0.685, +0.685]
    const sp = stateRef ? timelineState.explodeSpreadScale : 1;
    [-0.685, 0.685].forEach((tx, i) => {
      const m = sideRefs.current[i];
      if (!m) return;
      m.position.set(
        lerp(lerp(tx + tx * 0.55 * sp, tx, sidesUp), tx + tx * 0.85 * sp, exitBoost),
        lerp(lerp(0.65, 1.165, sidesUp), 1.45, exitBoost),
        lerp(0, (i === 0 ? -0.35 : 0.35), exitBoost)
      );
      m.rotation.set(exitBoost * 0.18, 0, lerp((i === 0 ? 1 : -1) * 0.14, 0, sidesUp));
    });

    // Plinth, Base, Mid Deck, Top Cornice, Back Panel, Lower Divider, Upper Divider
    const shellTargets: [number, number, number][] = [
      [0, 0.05, 0.01],
      [0, 0.125, 0],
      [0, 0.525, 0.001],
      [0, 2.205, 0],
      [0, 1.165, -0.329],
      [0, 0.328, -0.005],
      [0, 1.361, -0.005],
    ];
    const shellScatter: [number, number, number][] = [
      [0, 0.05, 0.85],
      [0, 0.125, 0.95],
      [0, 0.525, 1.05],
      [0, 2.46, -0.32],
      [0, 1.165, -1.15],
      [0, 0.328, 1.15],
      [0, 1.361, 1.15],
    ];
    shellTargets.forEach((t, i) => {
      const m = shellRefs.current[i];
      if (!m) return;
      const sc = shellScatter[i];
      const p = i >= 5 ? shelvesIn : shellIn;
      m.position.set(
        lerp(lerp(sc[0], t[0], p), (i - 3) * 0.32, exitBoost),
        lerp(lerp(sc[1], t[1], p), sc[1] + 0.16, exitBoost),
        lerp(lerp(sc[2], t[2], p), sc[2] * 1.25, exitBoost)
      );
      m.rotation.set(exitBoost * 0.18, 0, 0);
    });

    // 4 Interior Shelves (strictly centered in bays ±0.339, slide cleanly along Z)
    const shelfTargets: [number, number, number][] = [
      [0.339, 1.86, -0.02],
      [0.339, 1.44, -0.02],
      [0.339, 1.02, -0.02],
      [-0.339, 1.86, -0.02],
    ];
    shelfTargets.forEach((t, i) => {
      const m = shelfRefs.current[i];
      if (!m) return;
      const p = easeOutCubic(rangeProgress(assembly, 0.38 + i * 0.045, 0.58 + i * 0.045));
      m.position.set(
        lerp(t[0], t[0] * 1.95, exitBoost),
        lerp(t[1], t[1] + 0.42, exitBoost),
        lerp(lerp(0.88 + i * 0.12, t[2], p), 1.15, exitBoost)
      );
      m.rotation.set(exitBoost * 0.22, 0, 0);
    });

    if (rodRef.current) {
      rodRef.current.position.set(
        -0.339,
        1.72,
        lerp(0.75, 0.02, shelvesIn)
      );
      rodRef.current.scale.setScalar(Math.max(0.001, shelvesIn * (1 - exitBoost)));
    }

    // 2 Lower Drawers centered strictly in lower bays ±0.339
    [-0.339, 0.339].forEach((tx, i) => {
      const grp = drawerRefs.current[i];
      if (!grp) return;
      const p = easeOutCubic(rangeProgress(assembly, 0.50 + i * 0.07, 0.70 + i * 0.05));
      const revealPull = swing * 0.14;
      grp.position.set(
        lerp(tx, tx * 1.8, exitBoost),
        lerp(0.328, 0.62, exitBoost),
        lerp(lerp(1.18, 0.015 + revealPull, p), 1.35, exitBoost)
      );
    });

    // Left & Right Wardrobe Doors anchored at front-outer edge pins [±0.708, 1.361, +0.362]
    // Leaf mesh sits inside group at z = -0.018 so back of door clears front of carcass (+0.340) by 4mm!
    if (leftDoorHingeRef.current) {
      leftDoorHingeRef.current.position.set(
        lerp(lerp(-1.38, -0.708, doorsIn), -1.55, exitBoost),
        lerp(1.361, 1.65, exitBoost),
        lerp(lerp(1.05, 0.362, doorsIn), 1.15, exitBoost)
      );
      leftDoorHingeRef.current.rotation.y = -swing * 1.42;
    }

    if (rightDoorHingeRef.current) {
      rightDoorHingeRef.current.position.set(
        lerp(lerp(1.38, 0.708, doorsIn), 1.55, exitBoost),
        lerp(1.361, 1.65, exitBoost),
        lerp(lerp(1.05, 0.362, doorsIn), 1.15, exitBoost)
      );
      rightDoorHingeRef.current.rotation.y = swing * 1.42;
    }
  };

  useEffect(() => {
    if (!stateRef) {
      applyTransforms(assemblyProgress, doorOpen, explosionFactor, 0);
    }
  });

  useFrame(() => {
    const s = stateRef?.current;
    if (s) {
      if (s.active === false) return;
      applyTransforms(s.assembly, s.doorOpen, s.explosion, s.spin);
    }
  });

  const shellGeos = [
    geos.plinth,
    geos.topBottomPanel,
    geos.midDeckPanel,
    geos.topBottomPanel,
    geos.backPanel,
    geos.lowerDivider,
    geos.upperDivider,
  ];

  const fluteOffsets = [-0.22, -0.11, 0, 0.11, 0.22];

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
      {/* Side Gables */}
      {[0, 1].map((i) => (
        <mesh
          key={`side-${i}`}
          ref={(el) => {
            sideRefs.current[i] = el;
          }}
          geometry={geos.sidePanel}
          material={faceMaterial}
          castShadow
          receiveShadow
        />
      ))}

      {/* Carcass Shell Panels */}
      {shellGeos.map((geo, i) => (
        <mesh
          key={`shell-${i}`}
          ref={(el) => {
            shellRefs.current[i] = el;
          }}
          geometry={geo}
          material={i >= 4 ? interiorMat : faceMaterial}
          castShadow
          receiveShadow
        />
      ))}

      {/* Interior Shelves */}
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`shelf-${i}`}
          ref={(el) => {
            shelfRefs.current[i] = el;
          }}
          geometry={geos.shelf}
          material={interiorMat}
          castShadow
          receiveShadow
        />
      ))}

      {/* Hanging Rod */}
      <mesh
        ref={rodRef}
        geometry={geos.rod}
        material={brassMat}
        rotation={[0, 0, Math.PI / 2]}
      />

      {/* Two Lower Drawers */}
      {[0, 1].map((i) => (
        <group
          key={`drawer-${i}`}
          ref={(el) => {
            drawerRefs.current[i] = el;
          }}
        >
          <mesh geometry={geos.drawerBox} material={interiorMat} position={[0, 0, -0.025]} castShadow />
          <mesh geometry={geos.drawerFront} material={faceMaterial} position={[0, 0, 0.278]} castShadow />
          <mesh
            geometry={geos.knob}
            material={brassMat}
            rotation={[Math.PI / 2, 0, 0]}
            position={[0, 0.02, 0.305]}
          />
        </group>
      ))}

      {/* Left Door Leaf (hinge at x = 0, z = +0.362; leaf centered z = -0.002 so back face +0.342 clears carcass +0.340!) */}
      <group ref={leftDoorHingeRef}>
        <mesh geometry={geos.doorLeaf} material={faceMaterial} position={[0.354, 0, -0.002]} castShadow receiveShadow />
        {fluteOffsets.map((ox, k) => (
          <mesh
            key={`fl-l-${k}`}
            geometry={geos.fluteBatten}
            material={faceMaterial}
            position={[0.354 + ox, 0, 0.021]}
            castShadow
          />
        ))}
        <mesh
          geometry={geos.knob}
          material={brassMat}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0.635, -0.06, 0.031]}
        />
      </group>

      {/* Right Door Leaf (hinge at x = 0, z = +0.362; leaf centered z = -0.002) */}
      <group ref={rightDoorHingeRef}>
        <mesh geometry={geos.doorLeaf} material={faceMaterial} position={[-0.354, 0, -0.002]} castShadow receiveShadow />
        {fluteOffsets.map((ox, k) => (
          <mesh
            key={`fl-r-${k}`}
            geometry={geos.fluteBatten}
            material={faceMaterial}
            position={[-0.354 + ox, 0, 0.021]}
            castShadow
          />
        ))}
        <mesh
          geometry={geos.knob}
          material={brassMat}
          rotation={[Math.PI / 2, 0, 0]}
          position={[-0.635, -0.06, 0.031]}
        />
      </group>
    </group>
  );
}
