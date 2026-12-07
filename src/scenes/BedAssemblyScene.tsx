import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WoodenBed, type BedAnimState } from '../models/WoodenBed';
import { rangeProgress } from '../animations/assemblyTimeline';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

export function BedAssemblyScene({
  envelopeRef,
}: {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const stateRef = useRef<BedAnimState>({ assembly: 0, explosion: 0, spin: 0, active: false });

  useFrame(() => {
    const env = envelopeRef.current;
    if (!groupRef.current) return;
    const vis = env.weight > 0.005;
    groupRef.current.visible = vis;
    stateRef.current.active = vis;
    if (!vis) return;

    const p = env.localProgress;
    groupRef.current.scale.setScalar(Math.max(0.001, env.scale));
    groupRef.current.position.y = env.stageDriftY * 0.55;

    stateRef.current.assembly = rangeProgress(p, 0.04, 0.72);
    stateRef.current.explosion = env.exitExplosion;
    stateRef.current.spin = -0.35 + rangeProgress(p, 0.68, 0.94) * 0.85;
  });

  return (
    <group ref={groupRef}>
      <WoodenBed species="teak" stateRef={stateRef} position={[0, -0.45, 0]} scale={0.96} />
    </group>
  );
}
