import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimberLog } from '../models/TimberLog';
import { WoodPlank } from '../models/WoodPlank';
import { smoothStep, elasticSettle } from '../animations/assemblyTimeline';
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
    const exitScale = Math.max(0.001, env.scale);
    const sp = timelineState.explodeSpreadScale;

    groupRef.current.scale.setScalar(exitScale);
    groupRef.current.position.y = env.stageDriftY * 0.55;

    itemsRef.current.forEach((item, idx) => {
      if (!item) return;
      const cfg = HERO_ITEMS[idx];
      
      // Staggered timing per item
      const itemDelay = idx * 0.03;
      const localP = Math.max(0, p - itemDelay);
      
      const separationProg = elasticSettle(smoothStep(0.10 + itemDelay, 0.65 + itemDelay, localP), 0.15, 3);
      const rotationProg = smoothStep(0.35 + itemDelay, 0.85 + itemDelay, localP);
      const exitProg = smoothStep(0.85, 1.0, p);

      // Base positions
      const settledPos = new THREE.Vector3(...cfg.pos);
      const scatteredPos = new THREE.Vector3(...cfg.scatter).multiplyScalar(sp);
      const settledRot = new THREE.Euler(...cfg.rot);

      // Position: settled -> scattered with arc
      const arcHeight = Math.sin(separationProg * Math.PI) * (idx % 2 === 0 ? 0.25 : -0.18);
      const currentPos = new THREE.Vector3().lerpVectors(settledPos.clone().multiplyScalar(sp), scatteredPos, separationProg);
      currentPos.y += arcHeight;

      // Rotation: gentle grain reveal
      const rotX = settledRot.x + rotationProg * (idx % 2 === 0 ? 0.5 : -0.4);
      const rotY = settledRot.y + rotationProg * (idx % 2 === 0 ? 0.8 : -0.75);
      const rotZ = settledRot.z + rotationProg * 0.35;

      // Exit: continue outward
      const finalPos = currentPos.lerp(scatteredPos.clone().multiplyScalar(1.3), exitProg);
      finalPos.y += exitProg * (idx % 2 === 0 ? 0.3 : -0.2);

      item.position.copy(finalPos);
      item.rotation.set(rotX, rotY, rotZ);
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
