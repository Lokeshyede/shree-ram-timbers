import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimberLog } from '../models/TimberLog';
import { WoodPlank } from '../models/WoodPlank';
import { easeInOutCubic, easeOutCubic, lerp, rangeProgress } from '../animations/assemblyTimeline';
import { timelineState } from '../animations/scrollController';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

interface TimberProcessingSceneProps {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
}

/**
 * Scene 02 — Nature to Timber transition:
 * - 0.00..0.34: Raw cylindrical bark log displays grain geometry & end-grain growth rings.
 * - 0.30..0.44: Clean handoff from raw log to squared 5-plank timber cant.
 * - 0.46..0.72: Planks separate cleanly along Y without touching.
 * - 0.70..0.88: Planks rotate smoothly into a fanned architectural fan & hold cleanly.
 * - 0.88..1.00: Smooth outward flare and scale taper into Collection.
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

    const logExit = easeInOutCubic(rangeProgress(p, 0.26, 0.4));
    const planksEnter = easeOutCubic(rangeProgress(p, 0.36, 0.49));
    const plankSplit = easeOutCubic(rangeProgress(p, 0.48, 0.7));
    const fanOut = easeInOutCubic(rangeProgress(p, 0.68, 0.87));
    const sp = timelineState.explodeSpreadScale;

    if (rawLogRef.current) {
      const s = Math.max(0.001, 1 - logExit);
      rawLogRef.current.visible = s > 0.015;
      rawLogRef.current.scale.setScalar(s);
      rawLogRef.current.rotation.set(0.2 + p * 0.9, p * 1.45, Math.PI / 2);
      rawLogRef.current.position.set(
        lerp(0, 1.1 * sp, logExit),
        lerp(0.22, 0.62, logExit),
        0
      );
    }

    plankRefs.current.forEach((el, i) => {
      if (!el) return;
      el.visible = planksEnter > 0.015;
      if (!el.visible) return;

      const centerOffset = i - (plankCount - 1) / 2;
      const stackY = centerOffset * 0.092;
      const splitY = centerOffset * (0.32 * sp);
      const fanX = centerOffset * (0.54 * sp);
      const fanY = 0.24 + centerOffset * 0.11;
      const fanZ = Math.abs(centerOffset) * -0.2;
      const entryYOffset = lerp(0.8, 0, planksEnter);

      el.position.set(
        lerp(0, fanX, fanOut),
        lerp(lerp(0.22 + stackY + entryYOffset, 0.22 + splitY, plankSplit), fanY, fanOut),
        lerp(lerp(-0.4, 0, planksEnter), fanZ, fanOut)
      );

      el.rotation.set(
        lerp(0, lerp(0.14 + centerOffset * 0.02, 0, fanOut), plankSplit),
        lerp(0, -0.16, fanOut),
        lerp(0, -Math.PI / 2 + centerOffset * 0.03, fanOut)
      );

      el.scale.setScalar(planksEnter);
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
