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
  const stateRef = useRef<TableAnimState>({ assembly: 0, explosion: 0, spin: 0, active: false });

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

    // 0.04..0.72: Sequential assembly -> 0.72..0.86: Showcase hold & gentle orbit -> 0.86..1.00: Disassembly
    stateRef.current.assembly = rangeProgress(p, 0.04, 0.72);
    stateRef.current.explosion = env.exitExplosion;
    stateRef.current.spin = rangeProgress(p, 0.68, 0.94) * 0.72;
  });

  return (
    <group ref={groupRef}>
      <WoodenTable species="teak" stateRef={stateRef} position={[0, -0.45, 0]} />
    </group>
  );
}
