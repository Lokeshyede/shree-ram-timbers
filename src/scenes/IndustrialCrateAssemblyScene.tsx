import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { IndustrialWoodenCrate, type IndustrialCrateAnimState } from '../models/IndustrialWoodenCrate';
import { clamp01, rangeProgress } from '../animations/assemblyTimeline';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

export function IndustrialCrateAssemblyScene({
  envelopeRef,
  showDebugBounds = false,
}: {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
  showDebugBounds?: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const stateRef = useRef<IndustrialCrateAnimState>({ assembly: 0, explosion: 0, spin: 0, active: false });

  useFrame(() => {
    const env = envelopeRef.current;
    if (!groupRef.current) return;
    const vis = env.weight > 0.005;
    groupRef.current.visible = vis;
    stateRef.current.active = vis;
    if (!vis) return;

    const p = clamp01(env.localProgress);
    groupRef.current.scale.setScalar(Math.max(0.001, env.scale));
    groupRef.current.position.y = env.stageDriftY * 0.5;

    stateRef.current.assembly = p;
    stateRef.current.explosion = env.exitExplosion;
    stateRef.current.spin = rangeProgress(p, 0.84, 0.96) * 0.48;
  });

  return (
    <group ref={groupRef}>
      <IndustrialWoodenCrate
        species="pine"
        stateRef={stateRef}
        position={[0, -0.48, 0]}
        scale={1.08}
        showDebugBounds={showDebugBounds}
      />
    </group>
  );
}
