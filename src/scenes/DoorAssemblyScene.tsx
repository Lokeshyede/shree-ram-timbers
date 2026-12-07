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
  const stateRef = useRef<DoorAnimState>({
    assembly: 0,
    openProgress: 0,
    explosion: 0,
    active: false,
  });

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

    // 0.04..0.64: Jamb, stile, panel & brass hardware assembly
    // 0.64..0.82: Smooth hinge swing open; 0.82..0.86: Showcase hold; 0.86..1.00: Disassembly
    stateRef.current.assembly = rangeProgress(p, 0.04, 0.64);
    stateRef.current.openProgress = rangeProgress(p, 0.64, 0.82);
    stateRef.current.explosion = env.exitExplosion;
  });

  return (
    <group ref={groupRef}>
      <WoodenDoor species="sal" stateRef={stateRef} position={[0, -0.45, 0]} scale={1.08} />
    </group>
  );
}
