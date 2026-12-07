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
    { type: 'log', pos: [-1.42, 0.26, 0.25], rot: [0.35, 0.2, 1.15], species: 'teak', radius: 0.31, len: 2.25, scatter: [-3.4, 1.65, -1.4] },
    { type: 'log', pos: [1.38, 0.06, -0.45], rot: [-0.25, 0.5, -0.95], species: 'sal', radius: 0.29, len: 2.05, scatter: [3.6, 0.5, -1.1] },
    { type: 'log', pos: [0.08, 0.96, -1.2], rot: [0.15, 0.1, 1.52], species: 'hardwood', radius: 0.24, len: 2.35, scatter: [0.15, 3.2, -2.2] },
    { type: 'plank', pos: [-0.88, -0.22, 0.88], rot: [0.18, 0.42, -0.14], species: 'pine', dim: [1.95, 0.085, 0.34], scatter: [-3.0, -0.35, 1.9] },
    { type: 'plank', pos: [1.02, 0.65, 0.58], rot: [-0.22, -0.35, 0.24], species: 'teak', dim: [1.85, 0.08, 0.32], scatter: [3.1, 2.2, 1.6] },
    { type: 'plank', pos: [0.18, 0.08, 1.15], rot: [0.08, -0.18, 0.09], species: 'hardwood', dim: [1.6, 0.11, 0.27], scatter: [1.5, -0.3, 2.6] },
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
