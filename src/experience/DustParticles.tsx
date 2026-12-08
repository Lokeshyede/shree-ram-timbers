import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface DustParticlesProps {
  count: number;
  reducedMotion: boolean;
}

export function DustParticles({ count, reducedMotion }: DustParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = ((Math.sin(i * 12.9898) * 43758.5453) % 1 - 0.5) * 14;
      pos[i * 3 + 1] = (((Math.sin(i * 78.233) * 19341.123) % 1) + 0.5) * 6 - 1.5;
      pos[i * 3 + 2] = ((Math.sin(i * 39.425) * 28412.871) % 1 - 0.5) * 10;
      spd[i] = 0.08 + (i % 7) * 0.03;
    }
    return { positions: pos, speeds: spd };
  }, [count]);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, [positions]);

  useFrame(({ clock }, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    const t = clock.getElapsedTime();
    const attr = geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      arr[idx + 1] += speeds[i] * delta * 0.32;
      arr[idx] += Math.sin(t * 0.4 + i) * delta * 0.035;
      if (arr[idx + 1] > 4.8) arr[idx + 1] = -1.2;
    }
    attr.needsUpdate = true;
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
