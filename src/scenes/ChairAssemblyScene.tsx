import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WoodenChair, type ChairAnimState } from '../models/WoodenChair';
import { rangeProgress } from '../animations/assemblyTimeline';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

export function ChairAssemblyScene({
  envelopeRef,
}: {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const stateRef = useRef<ChairAnimState>({ assembly: 0, explosion: 0, spin: 0 });

  useFrame(() => {
    const env = envelopeRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = env.weight > 0.005;
    if (!groupRef.current.visible) return;

    const p = env.localProgress;
    stateRef.current.assembly = rangeProgress(p, 0.04, 0.82);
    stateRef.current.explosion = env.exitExplosion;
    stateRef.current.spin = 0.45 + rangeProgress(p, 0.7, 1.0) * 1.15;
  });

  return (
    <group ref={groupRef}>
      <WoodenChair
        species="hardwood"
        stateRef={stateRef}
        position={[0.45, -0.45, 0]}
        scale={1.55}
      />
    </group>
  );
}
