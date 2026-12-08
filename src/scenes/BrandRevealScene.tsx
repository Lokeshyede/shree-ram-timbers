import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BrandSymbol, type BrandSymbolState } from '../models/BrandSymbol';
import { rangeProgress } from '../animations/assemblyTimeline';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

export function BrandRevealScene({
  envelopeRef,
  reducedMotion,
}: {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const stateRef = useRef<BrandSymbolState>({ assembly: 0, spin: 0 });

  useFrame(({ clock }) => {
    const env = envelopeRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = env.weight > 0.005;
    if (!groupRef.current.visible) return;

    const p = env.localProgress;
    stateRef.current.assembly = rangeProgress(p, 0.05, 0.72);
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    stateRef.current.spin = Math.sin(t * 0.4) * 0.14;
  });

  return (
    <group ref={groupRef} position={[-1.4, 0.35, -0.4]}>
      <BrandSymbol species="hardwood" stateRef={stateRef} scale={0.78} />
    </group>
  );
}
