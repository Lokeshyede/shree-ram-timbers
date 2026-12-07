import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimberLog } from '../models/TimberLog';
import { WoodPlank } from '../models/WoodPlank';
import { easeInOutCubic, lerp, rangeProgress } from '../animations/assemblyTimeline';
import type { SceneWeightEnvelope } from '../animations/transformationTimeline';
import { timelineState } from '../animations/scrollController';

interface HeroTimberSceneProps {
  envelopeRef: React.MutableRefObject<SceneWeightEnvelope>;
}

const HERO_ITEMS = [
  { type: 'log', pos: [-1.42, 0.26, 0.25], rot: [0.35, 0.2, 1.15], species: 'teak', radius: 0.31, len: 2.25, scatter: [-2.95, 1.45, -1.2] },
  { type: 'log', pos: [1.38, 0.06, -0.45], rot: [-0.25, 0.5, -0.95], species: 'sal', radius: 0.29, len: 2.05, scatter: [3.05, 0.55, -0.95] },
  { type: 'log', pos: [0.08, 0.96, -1.2], rot: [0.15, 0.1, 1.52], species: 'hardwood', radius: 0.24, len: 2.35, scatter: [0.18, 2.35, -1.95] },
  { type: 'plank', pos: [-0.88, -0.22, 0.88], rot: [0.18, 0.42, -0.14], species: 'pine', dim: [1.95, 0.085, 0.34], scatter: [-2.65, -0.22, 1.7] },
  { type: 'plank', pos: [1.02, 0.65, 0.58], rot: [-0.22, -0.35, 0.24], species: 'teak', dim: [1.85, 0.08, 0.32], scatter: [2.7, 1.85, 1.45] },
  { type: 'plank', pos: [0.18, 0.08, 1.15], rot: [0.08, -0.18, 0.09], species: 'hardwood', dim: [1.6, 0.11, 0.27], scatter: [1.25, -0.18, 2.2] },
] as const;

export function HeroTimberScene({ envelopeRef }: HeroTimberSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const itemsRef = useRef<(THREE.Group | null)[]>([]);

  useFrame(() => {
    const env = envelopeRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = env.weight > 0.005;
    if (!groupRef.current.visible) return;

    const p = env.localProgress;
    // 0.00..0.06 gentle settled presentation -> 0.06..0.90 scroll-driven separation & architectural grain turn -> 0.90..1.00 exit taper
    const scrollBreak = easeInOutCubic(rangeProgress(p, 0.04, 0.9));
    const exitScale = Math.max(0.001, env.scale);
    const sp = timelineState.explodeSpreadScale;

    groupRef.current.scale.setScalar(exitScale);
    groupRef.current.position.y = env.stageDriftY * 0.55;

    itemsRef.current.forEach((item, idx) => {
      if (!item) return;
      const cfg = HERO_ITEMS[idx];
      const arcLift = Math.sin(scrollBreak * Math.PI) * (idx % 2 === 0 ? 0.16 : -0.1);

      item.position.set(
        lerp(cfg.pos[0] * sp, cfg.scatter[0] * sp, scrollBreak),
        lerp(cfg.pos[1], cfg.scatter[1], scrollBreak) + arcLift,
        lerp(cfg.pos[2], cfg.scatter[2], scrollBreak)
      );
      item.rotation.set(
        cfg.rot[0] + scrollBreak * (idx % 2 === 0 ? 0.42 : -0.35),
        cfg.rot[1] + scrollBreak * (idx % 2 === 0 ? 0.72 : -0.68),
        cfg.rot[2] + scrollBreak * 0.3
      );
    });
  });

  return (
    <group ref={groupRef}>
      {HERO_ITEMS.map((cfg, i) => (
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
