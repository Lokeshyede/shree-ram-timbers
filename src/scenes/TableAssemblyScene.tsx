import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WoodenTable, type TableAnimState } from '../models/WoodenTable';
import { rangeProgress } from '../animations/assemblyTimeline';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

export function TableAssemblyScene({
  envelopeRef,
}: {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const stateRef = useRef<TableAnimState>({ assembly: 0, explosion: 0, spin: 0 });

  useFrame(() => {
    const env = envelopeRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = env.weight > 0.005;
    if (!groupRef.current.visible) return;

    const p = env.localProgress;
    // Assembly happens across 0.0 -> 0.84; final 0.84 -> 1.0 seamlessly orbits & explodes into chair
    stateRef.current.assembly = rangeProgress(p, 0.02, 0.82);
    stateRef.current.explosion = env.exitExplosion;
    stateRef.current.spin = rangeProgress(p, 0.72, 0.98) * 0.85;
  });

  return (
    <group ref={groupRef}>
      <WoodenTable species="teak" stateRef={stateRef} position={[0, -0.45, 0]} />
    </group>
  );
}
