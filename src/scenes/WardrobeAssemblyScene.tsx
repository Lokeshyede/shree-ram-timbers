import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WoodenWardrobe, type WardrobeAnimState } from '../models/WoodenWardrobe';
import { rangeProgress } from '../animations/assemblyTimeline';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

export function WardrobeAssemblyScene({
  envelopeRef,
}: {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const stateRef = useRef<WardrobeAnimState>({
    assembly: 0,
    doorOpen: 0,
    explosion: 0,
    spin: 0,
  });

  useFrame(() => {
    const env = envelopeRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = env.weight > 0.005;
    if (!groupRef.current.visible) return;

    const p = env.localProgress;
    stateRef.current.assembly = rangeProgress(p, 0.02, 0.72);
    // Doors open cleanly from 0.70 to 0.92
    stateRef.current.doorOpen = rangeProgress(p, 0.70, 0.92);
    stateRef.current.explosion = env.exitExplosion;
    stateRef.current.spin = 0.25 - rangeProgress(p, 0.4, 0.95) * 0.35;
  });

  return (
    <group ref={groupRef}>
      <WoodenWardrobe
        species="hardwood"
        stateRef={stateRef}
        position={[0.4, -0.45, 0]}
        scale={1.06}
      />
    </group>
  );
}
