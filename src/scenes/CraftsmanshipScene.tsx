import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimberLog } from '../models/TimberLog';
import { getBeveledTimberGeometry } from '../models/BeveledWoodGeometry';
import { useWoodMaterial } from '../materials/WoodMaterial';
import { clamp01, easeInOutCubic, easeOutCubic, lerp, rangeProgress } from '../animations/assemblyTimeline';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

/**
 * Scene 10 — 6 Stages of Industrial Timber Craftsmanship (100% deterministically driven by scroll progress):
 * 0. Timber Selection & Grading
 * 1. Precision Sawmilling
 * 2. Kiln Drying & Conditioning
 * 3. Precision Machining & Profiling
 * 4. Industrial Joinery (Mortise-Tenon, Finger Joints)
 * 5. Quality Inspection & Treatment
 */
export function CraftsmanshipScene({
  envelopeRef,
}: {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const stageRefs = useRef<(THREE.Group | null)[]>([]);

  const { faceMaterial: teakMat } = useWoodMaterial('teak', { clearcoat: 0.25 });
  const { faceMaterial: darkMat } = useWoodMaterial('hardwood', { clearcoat: 0.48 });
  const { faceMaterial: salMat } = useWoodMaterial('sal', { clearcoat: 0.2 });

  const geos = useMemo(
    () => ({
      // Stage 0: Raw log
      log: getBeveledTimberGeometry(0.5, 2.5, 0.5, 0.015, 0.1),
      
      // Stage 1: Sawn cants/planks
      cant: getBeveledTimberGeometry(2.2, 0.3, 0.3, 0.015, 0.2),
      plank: getBeveledTimberGeometry(2.2, 0.07, 0.35, 0.01, 0.3),
      
      // Stage 2: Kiln drying - stacked with stickers
      sticker: getBeveledTimberGeometry(2.2, 0.02, 0.04, 0.003, 0.4),
      driedPlank: getBeveledTimberGeometry(2.2, 0.07, 0.35, 0.01, 0.5),
      
      // Stage 3: Machined profiles
      profileTongue: getBeveledTimberGeometry(2.2, 0.07, 0.35, 0.008, 0.6),
      profileGroove: getBeveledTimberGeometry(2.2, 0.07, 0.35, 0.008, 0.7),
      moulding: getBeveledTimberGeometry(2.2, 0.09, 0.12, 0.008, 0.8),
      
      // Stage 4: Joinery
      mortiseBeam: getBeveledTimberGeometry(1.5, 0.18, 0.18, 0.016, 0.2),
      tenonCross: getBeveledTimberGeometry(0.18, 1.35, 0.18, 0.016, 0.65),
      fingerJoint: getBeveledTimberGeometry(0.5, 0.15, 0.08, 0.006, 0.9),
      
      // Stage 5: Finished treated components
      treatedBeam: getBeveledTimberGeometry(1.8, 0.15, 0.15, 0.01, 0.1),
      treatedPlank: getBeveledTimberGeometry(1.8, 0.06, 0.3, 0.008, 0.2),
    }),
    []
  );

  useFrame(() => {
    const env = envelopeRef.current;
    if (!rootRef.current) return;
    rootRef.current.visible = env.weight > 0.005;
    if (!rootRef.current.visible) return;

    const p = env.localProgress;
    const envelopeScale = Math.max(0.001, env.scale);
    rootRef.current.scale.setScalar(envelopeScale);
    rootRef.current.position.y = 0.15 + env.stageDriftY * 0.45;

    // 6 stages across p in [0.06..0.90]
    const scaledP = rangeProgress(p, 0.06, 0.9) * 6;

    stageRefs.current.forEach((grp, idx) => {
      if (!grp) return;

      let s = 0;
      if (idx === 0 && scaledP <= 0.5) {
        s = 1;
      } else if (idx === 5 && scaledP >= 5.5) {
        s = 1;
      } else {
        const dist = Math.abs(scaledP - (idx + 0.5));
        s = easeOutCubic(clamp01(1 - Math.max(0, dist - 0.36) / 0.24));
      }

      grp.scale.setScalar(Math.max(0.001, s));
      grp.visible = s > 0.015;
      if (!grp.visible) return;

      const stageLocal = clamp01(scaledP - idx);
      const localEase = easeInOutCubic(stageLocal);

      grp.rotation.y = lerp(-0.34, 0.34, localEase);
      grp.rotation.x = 0.14;

      if (idx === 1) {
        // Planks separate from cant
        const topPlank = grp.children[0];
        const midPlank = grp.children[1];
        if (topPlank) topPlank.position.y = lerp(0.18, 0.38, localEase);
        if (midPlank) midPlank.position.y = lerp(0.02, 0.14, localEase);
      } else if (idx === 2) {
        // Stickers insert between planks for kiln drying
        const sticker1 = grp.children[0];
        const sticker2 = grp.children[1];
        const dried = grp.children[2];
        if (sticker1) sticker1.position.y = lerp(0.12, 0.22, localEase);
        if (sticker2) sticker2.position.y = lerp(-0.08, 0.02, localEase);
        if (dried) dried.position.y = lerp(-0.22, -0.1, localEase);
      } else if (idx === 3) {
        // Machined profiles slide together (tongue & groove)
        const tongue = grp.children[0];
        const groove = grp.children[1];
        const moulding = grp.children[2];
        if (tongue) tongue.position.x = lerp(-0.62, 0, easeOutCubic(clamp01(stageLocal * 1.25)));
        if (groove) groove.position.x = lerp(0.62, 0, easeOutCubic(clamp01(stageLocal * 1.25)));
        if (moulding) moulding.rotation.y = lerp(-0.3, 0.3, localEase);
      } else if (idx === 4) {
        // Mortise-tenon and finger joint assembly
        const child = grp.children[1];
        const finger = grp.children[2];
        if (child) child.position.x = lerp(-0.62, 0, easeOutCubic(clamp01(stageLocal * 1.25)));
        if (finger) finger.rotation.y = lerp(-0.4, 0.4, localEase);
      } else if (idx === 5) {
        // Finished treated components rotate to show all sides
        grp.rotation.y = lerp(-0.55, 0.55, localEase);
        grp.rotation.x = lerp(0.28, 0.14, localEase);
      }
    });
  });

  return (
    <group ref={rootRef} position={[0, 0.15, 0]}>
      {/* Stage 0: Timber Selection - Raw Log */}
      <group ref={(el) => { stageRefs.current[0] = el; }}>
        <TimberLog species="teak" radius={0.42} length={2.4} barkEnabled rotation={[0, 0, Math.PI / 2]} />
      </group>

      {/* Stage 1: Precision Sawmilling - Cant to Planks */}
      <group ref={(el) => { stageRefs.current[1] = el; }}>
        <mesh geometry={geos.plank} material={teakMat} position={[0, 0.32, 0]} castShadow />
        <mesh geometry={geos.plank} material={teakMat} position={[0, 0.12, 0.06]} castShadow />
        <mesh geometry={geos.cant} material={teakMat} position={[0, -0.22, -0.04]} castShadow />
      </group>

      {/* Stage 2: Kiln Drying - Stickered Stack */}
      <group ref={(el) => { stageRefs.current[2] = el; }}>
        <mesh geometry={geos.driedPlank} material={salMat} position={[0, 0.12, 0]} castShadow />
        <mesh geometry={geos.sticker} material={salMat} position={[0, 0.02, 0.1]} castShadow />
        <mesh geometry={geos.sticker} material={salMat} position={[0, -0.08, -0.1]} castShadow />
        <mesh geometry={geos.driedPlank} material={salMat} position={[0, -0.22, -0.04]} castShadow />
      </group>

      {/* Stage 3: Precision Machining - Profiles */}
      <group ref={(el) => { stageRefs.current[3] = el; }}>
        <mesh geometry={geos.profileTongue} material={teakMat} position={[-0.3, 0, 0]} castShadow />
        <mesh geometry={geos.profileGroove} material={teakMat} position={[0.3, 0, 0]} castShadow />
        <mesh geometry={geos.moulding} material={darkMat} position={[0, 0.3, 0]} rotation={[0, 0, 0.2]} castShadow />
      </group>

      {/* Stage 4: Industrial Joinery */}
      <group ref={(el) => { stageRefs.current[4] = el; }}>
        <mesh geometry={geos.mortiseBeam} material={teakMat} position={[0, 0.18, 0.095]} castShadow />
        <mesh geometry={geos.tenonCross} material={darkMat} position={[0, -0.15, -0.095]} castShadow />
        <mesh geometry={geos.fingerJoint} material={salMat} position={[0, -0.35, 0]} castShadow />
      </group>

      {/* Stage 5: Quality Inspection & Treatment - Finished Components */}
      <group ref={(el) => { stageRefs.current[5] = el; }}>
        <mesh geometry={geos.treatedBeam} material={darkMat} position={[0, 0.25, 0]} rotation={[0.2, 0, 0]} castShadow />
        <mesh geometry={geos.treatedPlank} material={teakMat} position={[0, -0.25, 0]} rotation={[-0.2, 0, 0]} castShadow />
      </group>
    </group>
  );
}