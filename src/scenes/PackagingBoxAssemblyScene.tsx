import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WoodenPackagingBox, type PackagingBoxAnimState } from '../models/WoodenPackagingBox';
import { clamp01, rangeProgress } from '../animations/assemblyTimeline';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

export function PackagingBoxAssemblyScene({
  envelopeRef,
  showDebugBounds = false,
}: {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
  showDebugBounds?: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const stateRef = useRef<PackagingBoxAnimState>({ assembly: 0, explosion: 0, spin: 0, active: false });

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

    // Direct 1:1 deterministic sequence: 0-15% raw -> 15-75% assemble -> 75-85% open box -> 85-92% lid -> 92-100% showcase
    stateRef.current.assembly = p;
    stateRef.current.explosion = env.exitExplosion;
    stateRef.current.spin = rangeProgress(p, 0.76, 0.96) * 0.44;
  });

  return (
    <group ref={groupRef}>
      <WoodenPackagingBox
        species="sal"
        stateRef={stateRef}
        position={[0, -0.55, 0]}
        showDebugBounds={showDebugBounds}
      />
    </group>
  );
}
