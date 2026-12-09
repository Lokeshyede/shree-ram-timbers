import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimberLog } from '../models/TimberLog';
import { WoodPlank } from '../models/WoodPlank';
import { easeOutQuart, lerp, smoothStep } from '../animations/assemblyTimeline';
import { timelineState } from '../animations/scrollController';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

interface TimberProcessingSceneProps {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
}

/**
 * Scene 02 — Nature to Timber transition (Cinematic 7-Stage):
 * 0–15%:   Raw log presentation - rotating to show bark & end grain
 * 15–30%:  Log begins to open - saw marks appear conceptually
 * 30–40%:  Clean handoff: log transforms into squared cant
 * 40–55%:  Cant splits into 5 planks - separates along Y
 * 55–70%:  Planks fan out into architectural arrangement
 * 70–85%:  Planks rotate to show grain faces & end grain
 * 85–100%: Outward flare, transition to Collection
 */
export function TimberProcessingScene({ envelopeRef }: TimberProcessingSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const rawLogRef = useRef<THREE.Group>(null);
  const plankRefs = useRef<(THREE.Group | null)[]>([]);

  const plankCount = 5;

  useFrame(() => {
    const env = envelopeRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = env.weight > 0.005;
    if (!groupRef.current.visible) return;

    const p = env.localProgress;
    const envelopeScale = Math.max(0.001, env.scale);
    groupRef.current.scale.setScalar(envelopeScale);
    groupRef.current.position.y = env.stageDriftY * 0.55;

    const sp = timelineState.explodeSpreadScale;

    // Cinematic stages
    const stage01 = smoothStep(0.00, 0.15, p);   // Raw log showcase
    const stage12 = smoothStep(0.15, 0.30, p);   // Log opening
    const stage23 = smoothStep(0.30, 0.40, p);   // Handoff: log -> cant
    const stage34 = smoothStep(0.40, 0.55, p);   // Plank separation
    const stage45 = smoothStep(0.55, 0.70, p);   // Fan out
    const stage67 = smoothStep(0.85, 1.00, p);   // Exit flare

    // Raw log animation
    if (rawLogRef.current) {
      // Stage 0-15%: Rotate to show bark & end grain
      // Stage 15-30%: Scale down, move aside
      // Stage 30-40%: Fade out as cant appears
      const logScale = 1 - easeOutQuart(stage23);
      const logVisible = logScale > 0.02;
      
      rawLogRef.current.visible = logVisible;
      rawLogRef.current.scale.setScalar(Math.max(0.001, logScale));
      
      // Rotation: slow turn to show all sides
      const rotY = stage01 * 1.2 + stage12 * 0.8;
      rawLogRef.current.rotation.set(0.15 + rotY * 0.3, rotY, Math.PI / 2);
      
      // Position: drift outward during exit
      rawLogRef.current.position.set(
        lerp(0, 1.3 * sp, stage23 + stage67 * 0.5),
        lerp(0.2, 0.7, stage23 + stage67 * 0.5),
        0
      );
    }

    // Planks animation
    plankRefs.current.forEach((el, i) => {
      if (!el) return;
      
      const centerOffset = i - (plankCount - 1) / 2;
      
      // Stages:
      // 30-40%: Appear from cant (scale up)
      // 40-55%: Separate along Y
      // 55-70%: Fan out in X
      // 70-85%: Rotate to show grain
      // 85-100%: Exit flare
      
      const enterProg = easeOutQuart(stage23);
      const splitProg = easeOutQuart(stage34);
      const fanProg = easeOutQuart(stage45);
      const rotateProg = smoothStep(0.70, 0.85, p);
      const exitProg = easeOutQuart(stage67);
      
      el.visible = enterProg > 0.02;
      if (!el.visible) return;

      // Vertical stack position
      const stackY = centerOffset * 0.095;
      // Separated position
      const splitY = centerOffset * (0.38 * sp);
      // Fanned position
      const fanX = centerOffset * (0.62 * sp);
      const fanY = 0.26 + centerOffset * 0.13;
      const fanZ = Math.abs(centerOffset) * -0.25;

      // Position interpolation
      let x = 0;
      let y = 0.2 + stackY + lerp(0.7, 0, enterProg);
      let z = -0.45;

      // Stage 34: Separate vertically
      y = lerp(y, 0.2 + splitY, splitProg);
      z = lerp(z, 0, splitProg);

      // Stage 45: Fan out horizontally
      x = lerp(x, fanX, fanProg);
      y = lerp(y, fanY, fanProg);
      z = lerp(z, fanZ, fanProg);

      // Stage 67: Exit flare
      x = lerp(x, fanX * 1.4, exitProg);
      y = lerp(y, fanY + 0.2, exitProg);
      z = lerp(z, fanZ * 1.5, exitProg);

      el.position.set(x, y, z);

      // Rotation: Stage 56 - rotate to show grain faces
      const rotX = lerp(0, centerOffset * 0.03, rotateProg);
      const rotY = lerp(0, -0.2, rotateProg);
      const rotZ = lerp(0, -Math.PI / 2 + centerOffset * 0.04, rotateProg);

      el.rotation.set(rotX, rotY, rotZ);
      el.scale.setScalar(enterProg * (1 - exitProg * 0.15));
    });
  });

  return (
    <group ref={groupRef}>
      <group ref={rawLogRef}>
        <TimberLog species="teak" radius={0.44} length={2.8} barkEnabled />
      </group>

      {Array.from({ length: plankCount }).map((_, i) => (
        <group
          key={i}
          ref={(el) => {
            plankRefs.current[i] = el;
          }}
        >
          <WoodPlank
            species={i % 2 === 0 ? 'teak' : 'hardwood'}
            dimensions={[2.55, 0.082, 0.34]}
            uvShift={i * 0.22}
          />
        </group>
      ))}
    </group>
  );
}
