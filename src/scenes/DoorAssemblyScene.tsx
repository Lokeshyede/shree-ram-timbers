import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WoodenDoor, type DoorAnimState } from '../models/WoodenDoor';
import { rangeProgress } from '../animations/assemblyTimeline';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

export function DoorAssemblyScene({
  envelopeRef,
}: {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const stateRef = useRef<DoorAnimState>({ assembly: 0, openProgress: 0, explosion: 0 });

  useFrame(() => {
    const env = envelopeRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = env.weight > 0.005;
    if (!groupRef.current.visible) return;

    const p = env.localProgress;
    // 0 -> 0.72 builds door + frame + hardware; 0.72 -> 1.0 swings door smoothly open
    stateRef.current.assembly = rangeProgress(p, 0.02, 0.70);
    stateRef.current.openProgress = rangeProgress(p, 0.70, 0.96);
    stateRef.current.explosion = env.exitExplosion;
  });

  return (
    <group ref={groupRef}>
      <WoodenDoor species="sal" stateRef={stateRef} position={[0, -0.45, 0]} scale={1.08} />
    </group>
  );
}
