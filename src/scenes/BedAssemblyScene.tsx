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
  const stateRef = useRef<BedAnimState>({ assembly: 0, explosion: 0, spin: 0 });

  useFrame(() => {
    const env = envelopeRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = env.weight > 0.005;
    if (!groupRef.current.visible) return;

    const p = env.localProgress;
    stateRef.current.assembly = rangeProgress(p, 0.02, 0.80);
    stateRef.current.explosion = env.exitExplosion;
    stateRef.current.spin = -0.35 + rangeProgress(p, 0.72, 1.0) * 0.95;
  });

  return (
    <group ref={groupRef}>
      <WoodenBed species="teak" stateRef={stateRef} position={[0, -0.45, 0]} scale={0.96} />
    </group>
  );
}
