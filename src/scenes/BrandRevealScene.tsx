import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BrandSymbol, type BrandSymbolState } from '../models/BrandSymbol';
import { easeInOutCubic, rangeProgress } from '../animations/assemblyTimeline';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

export function BrandRevealScene({
  envelopeRef,
}: {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const stateRef = useRef<BrandSymbolState>({ assembly: 0, spin: 0 });

  useFrame(() => {
    const env = envelopeRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = env.weight > 0.005;
    if (!groupRef.current.visible) return;

    const p = env.localProgress;
    const envelopeScale = Math.max(0.001, env.scale);
    groupRef.current.scale.setScalar(envelopeScale);
    groupRef.current.position.y = 0.22 + env.stageDriftY * 0.4;

    stateRef.current.assembly = rangeProgress(p, 0.02, 0.65);
    // Deterministic gentle architectural showcase presentation angle when assembled
    const holdSweep = easeInOutCubic(rangeProgress(p, 0.65, 1.0));
    stateRef.current.spin = (holdSweep - 0.35) * 0.32;
  });

  return (
    <group ref={groupRef} position={[0, 0.22, 0]}>
      <BrandSymbol species="hardwood" stateRef={stateRef} scale={0.76} />
    </group>
  );
}
