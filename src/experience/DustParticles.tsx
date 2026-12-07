import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { timelineState } from '../animations/scrollController';

interface DustParticlesProps {
  count: number;
  reducedMotion: boolean;
}

export function DustParticles({ count, reducedMotion }: DustParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = ((Math.sin(i * 12.9898) * 43758.5453) % 1 - 0.5) * 14;
      pos[i * 3 + 1] = (((Math.sin(i * 78.233) * 19341.123) % 1) + 0.5) * 6 - 1.5;
      pos[i * 3 + 2] = ((Math.sin(i * 39.425) * 28412.871) % 1 - 0.5) * 10;
    }
    return pos;
  }, [count]);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, [positions]);

  // Deterministic scroll-coupled gentle studio atmosphere (halts cleanly when scrolling stops)
  useFrame(() => {
    if (reducedMotion || !pointsRef.current) return;
    const p = timelineState.masterProgress;
    pointsRef.current.rotation.y = p * 1.4;
    pointsRef.current.position.y = Math.sin(p * Math.PI * 6) * 0.25;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.026}
        color="#a67c52"
        transparent
        opacity={0.28}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}
