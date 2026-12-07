import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getBeveledTimberGeometry } from './BeveledWoodGeometry';
import { useWoodMaterial } from '../materials/WoodMaterial';
import { getBrushedBrassMaterial } from '../materials/WoodTextureGenerator';
import { easeOutCubic, lerp } from '../animations/assemblyTimeline';
import type { WoodSpeciesId } from '../types';

export interface BrandSymbolState {
  assembly: number;
  spin: number;
}

interface BrandSymbolProps {
  species?: WoodSpeciesId;
  assemblyProgress?: number;
  stateRef?: React.MutableRefObject<BrandSymbolState>;
  position?: [number, number, number];
  scale?: number;
}

/**
 * Architectural 3D interlocking timber emblem & walnut signage plaque
 * assembled from layered wooden blocks and brushed brass inlays.
 */
export function BrandSymbol({
  species = 'hardwood',
  assemblyProgress = 1,
  stateRef,
  position = [0, 0, 0],
  scale = 1,
}: BrandSymbolProps) {
  const { faceMaterial: darkWood } = useWoodMaterial(species);
  const { faceMaterial: teakWood } = useWoodMaterial('teak');
  const brassMat = useMemo(() => getBrushedBrassMaterial(), []);

  const rootRef = useRef<THREE.Group>(null);
  const blockRefs = useRef<(THREE.Mesh | null)[]>([]);

  const pieces = useMemo(
    () => [
      // Outer architectural frame slats
      {
        geo: getBeveledTimberGeometry(3.4, 0.14, 0.16, 0.012, 0.1),
        mat: darkWood,
        target: [0, 0.96, 0] as [number, number, number],
        scatter: [-2.6, 2.1, -1.2] as [number, number, number],
      },
      {
        geo: getBeveledTimberGeometry(3.4, 0.14, 0.16, 0.012, 0.35),
        mat: darkWood,
        target: [0, -0.96, 0] as [number, number, number],
        scatter: [2.6, -2.1, -1.1] as [number, number, number],
      },
      {
        geo: getBeveledTimberGeometry(0.14, 1.78, 0.16, 0.012, 0.55),
        mat: darkWood,
        target: [-1.63, 0, 0] as [number, number, number],
        scatter: [-3.1, -0.6, 1.3] as [number, number, number],
      },
      {
        geo: getBeveledTimberGeometry(0.14, 1.78, 0.16, 0.012, 0.75),
        mat: darkWood,
        target: [1.63, 0, 0] as [number, number, number],
        scatter: [3.1, 0.6, 1.3] as [number, number, number],
      },
      // Horizontal slatted backing plaque
      {
        geo: getBeveledTimberGeometry(3.04, 0.48, 0.08, 0.01, 0.2),
        mat: darkWood,
        target: [0, 0.52, -0.05] as [number, number, number],
        scatter: [0, 2.3, -2.1] as [number, number, number],
      },
      {
        geo: getBeveledTimberGeometry(3.04, 0.48, 0.08, 0.01, 0.65),
        mat: teakWood,
        target: [0, 0, -0.05] as [number, number, number],
        scatter: [-2.2, 0.2, -2.4] as [number, number, number],
      },
      {
        geo: getBeveledTimberGeometry(3.04, 0.48, 0.08, 0.01, 0.9),
        mat: darkWood,
        target: [0, -0.52, -0.05] as [number, number, number],
        scatter: [2.2, -0.2, -2.4] as [number, number, number],
      },
      // Center interlocking architectural 'ST' / timber joinery geometric emblem
      {
        geo: getBeveledTimberGeometry(0.62, 0.12, 0.18, 0.01, 0.12),
        mat: teakWood,
        target: [-0.42, 0.34, 0.12] as [number, number, number],
        scatter: [-1.8, 1.7, 1.8] as [number, number, number],
      },
      {
        geo: getBeveledTimberGeometry(0.62, 0.12, 0.18, 0.01, 0.42),
        mat: teakWood,
        target: [-0.42, -0.34, 0.12] as [number, number, number],
        scatter: [-1.4, -1.7, 1.8] as [number, number, number],
      },
      {
        geo: getBeveledTimberGeometry(0.14, 0.675, 0.18, 0.01, 0.62),
        mat: teakWood,
        target: [0.42, -0.072, 0.12] as [number, number, number],
        scatter: [1.8, 1.5, 1.7] as [number, number, number],
      },
      {
        geo: getBeveledTimberGeometry(0.76, 0.13, 0.18, 0.01, 0.82),
        mat: teakWood,
        target: [0.42, 0.34, 0.12] as [number, number, number],
        scatter: [1.6, -1.5, 1.7] as [number, number, number],
      },
      // Brushed brass architectural accent strips
      {
        geo: new THREE.BoxGeometry(2.85, 0.018, 0.03),
        mat: brassMat,
        target: [0, 0.78, 0.06] as [number, number, number],
        scatter: [0, 2.6, 1.5] as [number, number, number],
      },
      {
        geo: new THREE.BoxGeometry(2.85, 0.018, 0.03),
        mat: brassMat,
        target: [0, -0.78, 0.06] as [number, number, number],
        scatter: [0, -2.6, 1.5] as [number, number, number],
      },
    ],
    [darkWood, teakWood, brassMat]
  );

  const apply = (assembly: number, spin: number) => {
    if (rootRef.current) {
      rootRef.current.rotation.y = spin;
    }
    const p = easeOutCubic(assembly);
    pieces.forEach((piece, i) => {
      const m = blockRefs.current[i];
      if (!m) return;
      m.position.set(
        lerp(piece.scatter[0], piece.target[0], p),
        lerp(piece.scatter[1], piece.target[1], p),
        lerp(piece.scatter[2], piece.target[2], p)
      );
      m.rotation.set(
        lerp((i % 2 === 0 ? 0.55 : -0.55), 0, p),
        lerp((i % 3 - 1) * 0.65, 0, p),
        lerp((i % 2 === 0 ? -0.3 : 0.3), 0, p)
      );
    });
  };

  useEffect(() => {
    if (!stateRef) {
      apply(assemblyProgress, 0);
    }
  });

  useFrame(() => {
    const s = stateRef?.current;
    if (s) {
      apply(s.assembly, s.spin);
    }
  });

  return (
    <group ref={rootRef} position={position} scale={scale}>
      {pieces.map((piece, i) => (
        <mesh
          key={i}
          ref={(el) => {
            blockRefs.current[i] = el;
          }}
          geometry={piece.geo}
          material={piece.mat}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}
