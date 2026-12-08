import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimberLog } from '../models/TimberLog';
import { WoodPlank } from '../models/WoodPlank';
import { easeInOutCubic, lerp } from '../animations/assemblyTimeline';
import { timelineState } from '../animations/scrollController';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';

interface HeroTimberSceneProps {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
  reducedMotion: boolean;
}

export function HeroTimberScene({ envelopeRef, reducedMotion }: HeroTimberSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const itemsRef = useRef<(THREE.Group | null)[]>([]);

  const heroItems = [
    { type: 'log', pos: [-2.1, 0.45, 0.3], rot: [0.35, 0.2, 1.15], species: 'teak', radius: 0.34, len: 2.8, scatter: [-4.5, 1.9, -1.5] },
    { type: 'log', pos: [1.95, 0.15, -0.6], rot: [-0.25, 0.5, -0.95], species: 'sal', radius: 0.31, len: 2.5, scatter: [4.8, 0.6, -1.2] },
    { type: 'log', pos: [0.15, 1.45, -1.6], rot: [0.15, 0.1, 1.52], species: 'hardwood', radius: 0.26, len: 3.1, scatter: [0.2, 3.9, -2.5] },
    { type: 'plank', pos: [-1.25, -0.15, 1.1], rot: [0.18, 0.42, -0.14], species: 'pine', dim: [2.4, 0.09, 0.36], scatter: [-3.8, -0.35, 2.2] },
    { type: 'plank', pos: [1.45, 0.95, 0.75], rot: [-0.22, -0.35, 0.24], species: 'teak', dim: [2.2, 0.08, 0.34], scatter: [3.9, 2.6, 1.8] },
    { type: 'plank', pos: [0.35, 0.25, 1.45], rot: [0.08, -0.18, 0.09], species: 'hardwood', dim: [1.85, 0.12, 0.28], scatter: [1.8, -0.3, 3.2] },
  ] as const;

  useFrame(({ clock }) => {
    const env = envelopeRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = env.weight > 0.005;
    if (!groupRef.current.visible) return;

    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const scrollBreak = easeInOutCubic(env.localProgress);
    const sp = timelineState.explodeSpreadScale;

    itemsRef.current.forEach((item, idx) => {
      if (!item) return;
      const cfg = heroItems[idx];
      const floatY = Math.sin(t * 0.55 + idx * 1.3) * 0.11;
      const floatRot = Math.cos(t * 0.35 + idx) * 0.08;

      item.position.set(
        lerp(cfg.pos[0] * sp, cfg.scatter[0] * sp, scrollBreak),
        lerp(cfg.pos[1] + floatY, cfg.scatter[1], scrollBreak),
        lerp(cfg.pos[2], cfg.scatter[2], scrollBreak)
      );
      item.rotation.set(
        cfg.rot[0] + floatRot * 0.5 + scrollBreak * 0.45,
        cfg.rot[1] + (reducedMotion ? 0 : t * 0.08 * (idx % 2 === 0 ? 1 : -1)) + scrollBreak * 0.6,
        cfg.rot[2] + scrollBreak * 0.3
      );
    });
  });

  return (
    <group ref={groupRef}>
      {heroItems.map((cfg, i) => (
        <group
          key={i}
          ref={(el) => {
            itemsRef.current[i] = el;
          }}
        >
          {cfg.type === 'log' ? (
            <TimberLog
              species={cfg.species}
              radius={cfg.radius}
              length={cfg.len}
              barkEnabled
            />
          ) : (
            <WoodPlank
              species={cfg.species}
              dimensions={cfg.dim as [number, number, number]}
              uvShift={i * 0.27}
            />
          )}
        </group>
      ))}
    </group>
  );
}
