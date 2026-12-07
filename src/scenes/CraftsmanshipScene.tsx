import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimberLog } from '../models/TimberLog';
import { getBeveledTimberGeometry, getTaperedLegGeometry } from '../models/BeveledWoodGeometry';
import { useWoodMaterial } from '../materials/WoodMaterial';
import { clamp01, easeInOutCubic, easeOutCubic, lerp, rangeProgress } from '../animations/assemblyTimeline';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

/**
 * Scene 09 — 6 Conceptual Stages of Craftsmanship (100% deterministically driven by scroll progress):
 * 0. Timber Selection -> 1. Cutting & Prep -> 2. Shaping -> 3. Joinery Slide -> 4. Finishing -> 5. Bench Joinery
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

  const geos = useMemo(
    () => ({
      cant: getBeveledTimberGeometry(2.1, 0.28, 0.28, 0.015, 0.1),
      plank: getBeveledTimberGeometry(2.1, 0.08, 0.32, 0.012, 0.4),
      taperLeg: getTaperedLegGeometry(0.14, 0.08, 1.4, 0.25),
      mortiseBeam: getBeveledTimberGeometry(1.5, 0.18, 0.18, 0.016, 0.2),
      tenonCross: getBeveledTimberGeometry(0.18, 1.35, 0.18, 0.016, 0.65),
      finishSlab: getBeveledTimberGeometry(1.9, 0.11, 0.85, 0.02, 0.35),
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
        // Planks cleanly lift off the squared cant
        const topPlank = grp.children[0];
        const midPlank = grp.children[1];
        if (topPlank) topPlank.position.y = lerp(0.18, 0.38, localEase);
        if (midPlank) midPlank.position.y = lerp(0.02, 0.14, localEase);
      } else if (idx === 2) {
        // Tapered legs showcase symmetric chamfer angle
        const leftLeg = grp.children[0];
        const rightLeg = grp.children[1];
        if (leftLeg) leftLeg.rotation.z = lerp(0.45, 0.18, localEase);
        if (rightLeg) rightLeg.rotation.z = lerp(-0.45, -0.18, localEase);
      } else if (idx === 3) {
        // Saddle mortise-and-tenon beam slides cleanly together directly by scroll
        const child = grp.children[1];
        if (child) child.position.x = lerp(-0.62, 0, easeOutCubic(clamp01(stageLocal * 1.25)));
      } else if (idx === 4) {
        // Satin sheen finish slab turns cleanly to catch light
        grp.rotation.y = lerp(-0.55, 0.55, localEase);
        grp.rotation.x = lerp(0.28, 0.14, localEase);
      } else if (idx === 5) {
        // Sculpted bench top descends smoothly onto tapered legs
        const topSlab = grp.children[0];
        if (topSlab) topSlab.position.y = lerp(0.58, 0.35, easeOutCubic(clamp01(stageLocal * 1.3)));
      }
    });
  });

  return (
    <group ref={rootRef} position={[0, 0.15, 0]}>
      <group ref={(el) => { stageRefs.current[0] = el; }}>
        <TimberLog species="teak" radius={0.42} length={2.4} barkEnabled rotation={[0, 0, Math.PI / 2]} />
      </group>

      <group ref={(el) => { stageRefs.current[1] = el; }}>
        <mesh geometry={geos.plank} material={teakMat} position={[0, 0.32, 0]} castShadow />
        <mesh geometry={geos.plank} material={teakMat} position={[0, 0.12, 0.06]} castShadow />
        <mesh geometry={geos.cant} material={teakMat} position={[0, -0.22, -0.04]} castShadow />
      </group>

      <group ref={(el) => { stageRefs.current[2] = el; }}>
        <mesh geometry={geos.taperLeg} material={teakMat} position={[-0.4, 0, 0]} rotation={[0, 0, 0.25]} castShadow />
        <mesh geometry={geos.taperLeg} material={darkMat} position={[0.4, 0, 0]} rotation={[0, 0, -0.25]} castShadow />
      </group>

      <group ref={(el) => { stageRefs.current[3] = el; }}>
        <mesh geometry={geos.tenonCross} material={darkMat} position={[0, -0.15, -0.095]} castShadow />
        <mesh geometry={geos.mortiseBeam} material={teakMat} position={[0, 0.18, 0.095]} castShadow />
      </group>

      <group ref={(el) => { stageRefs.current[4] = el; }}>
        <mesh geometry={geos.finishSlab} material={darkMat} rotation={[0.25, 0, 0]} castShadow receiveShadow />
      </group>

      <group ref={(el) => { stageRefs.current[5] = el; }}>
        <mesh geometry={geos.finishSlab} material={teakMat} position={[0, 0.35, 0]} castShadow />
        <mesh geometry={geos.taperLeg} material={darkMat} position={[-0.65, -0.209, 0]} scale={[1, 0.72, 1]} castShadow />
        <mesh geometry={geos.taperLeg} material={darkMat} position={[0.65, -0.209, 0]} scale={[1, 0.72, 1]} castShadow />
      </group>
    </group>
  );
}
