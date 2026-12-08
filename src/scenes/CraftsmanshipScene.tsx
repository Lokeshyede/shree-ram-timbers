import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimberLog } from '../models/TimberLog';
import { getBeveledTimberGeometry, getTaperedLegGeometry } from '../models/BeveledWoodGeometry';
import { useWoodMaterial } from '../materials/WoodMaterial';
import { timelineState } from '../animations/scrollController';
import { easeOutCubic, lerp } from '../animations/assemblyTimeline';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

/**
 * Scene 09 — 6 Conceptual Stages of Craftsmanship:
 * 1. Timber selection (raw log focus)
 * 2. Cutting & preparation (cant splitting into planks)
 * 3. Shaping (chamfered & tapered profile reveal)
 * 4. Assembly (mortise & tenon close-up joinery)
 * 5. Finishing (satin sheen rotation under rim light)
 * 6. Finished product vignette
 */
export function CraftsmanshipScene({
  envelopeRef,
  reducedMotion,
}: {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
  reducedMotion: boolean;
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

  useFrame(({ clock }, delta) => {
    const env = envelopeRef.current;
    if (!rootRef.current) return;
    rootRef.current.visible = env.weight > 0.005;
    if (!rootRef.current.visible) return;

    const activeStage = timelineState.craftsmanshipStage;
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const smooth = Math.min(1, delta * 5.5);

    stageRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const isActive = idx === activeStage;
      const targetScale = isActive ? 1 : 0.001;
      const nextScale = lerp(grp.scale.x, targetScale, smooth);
      grp.scale.setScalar(Math.max(0.001, nextScale));
      grp.visible = nextScale > 0.02;

      if (grp.visible) {
        grp.rotation.y = Math.sin(t * 0.5 + idx) * 0.38;
        grp.rotation.x = 0.15 + Math.cos(t * 0.4) * 0.06;

        // Stage 4 Assembly: subtle sliding joint demo
        if (idx === 3) {
          const slide = easeOutCubic((Math.sin(t * 1.4) + 1) * 0.5);
          const child = grp.children[1];
          if (child) child.position.x = lerp(-0.55, 0, slide);
        }
      }
    });
  });

  return (
    <group ref={rootRef} position={[0.6, 0.25, 0]}>
      {/* Stage 0: Timber Selection (Raw Log) */}
      <group
        ref={(el) => {
          stageRefs.current[0] = el;
        }}
      >
        <TimberLog species="teak" radius={0.42} length={2.4} barkEnabled rotation={[0, 0, Math.PI / 2]} />
      </group>

      {/* Stage 1: Cutting & Preparation */}
      <group
        ref={(el) => {
          stageRefs.current[1] = el;
        }}
      >
        <mesh geometry={geos.plank} material={teakMat} position={[0, 0.32, 0]} castShadow />
        <mesh geometry={geos.plank} material={teakMat} position={[0, 0.12, 0.06]} castShadow />
        <mesh geometry={geos.cant} material={teakMat} position={[0, -0.22, -0.04]} castShadow />
      </group>

      {/* Stage 2: Shaping (Tapered legs & chamfered rails) */}
      <group
        ref={(el) => {
          stageRefs.current[2] = el;
        }}
      >
        <mesh geometry={geos.taperLeg} material={teakMat} position={[-0.4, 0, 0]} rotation={[0, 0, 0.25]} castShadow />
        <mesh geometry={geos.taperLeg} material={darkMat} position={[0.4, 0, 0]} rotation={[0, 0, -0.25]} castShadow />
      </group>

      {/* Stage 3: Assembly (Non-overlapping Saddle Joinery Slide) */}
      <group
        ref={(el) => {
          stageRefs.current[3] = el;
        }}
      >
        <mesh geometry={geos.tenonCross} material={darkMat} position={[0, -0.15, -0.095]} castShadow />
        <mesh geometry={geos.mortiseBeam} material={teakMat} position={[0, 0.18, 0.095]} castShadow />
      </group>

      {/* Stage 4: Finishing (Satin Oil Finish Sheen Slab) */}
      <group
        ref={(el) => {
          stageRefs.current[4] = el;
        }}
      >
        <mesh geometry={geos.finishSlab} material={darkMat} rotation={[0.25, 0, 0]} castShadow receiveShadow />
      </group>

      {/* Stage 5: Finished Sculpted Accent Bench (Legs flush at y = +0.295 beneath slab bottom!) */}
      <group
        ref={(el) => {
          stageRefs.current[5] = el;
        }}
      >
        <mesh geometry={geos.finishSlab} material={teakMat} position={[0, 0.35, 0]} castShadow />
        <mesh geometry={geos.taperLeg} material={darkMat} position={[-0.65, -0.209, 0]} scale={[1, 0.72, 1]} castShadow />
        <mesh geometry={geos.taperLeg} material={darkMat} position={[0.65, -0.209, 0]} scale={[1, 0.72, 1]} castShadow />
      </group>
    </group>
  );
}
