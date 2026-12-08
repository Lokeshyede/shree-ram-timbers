import { useMemo } from 'react';
import * as THREE from 'three';
import { useBarkMaterial, useWoodMaterial } from '../materials/WoodMaterial';
import type { WoodSpeciesId } from '../types';

export interface TimberLogProps {
  radius?: number;
  length?: number;
  species?: WoodSpeciesId;
  barkEnabled?: boolean;
  radialSegments?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
}

/**
 * Realistic cylindrical timber log featuring outer furrowed bark shell,
 * organic natural taper, and concentric growth-ring end-grain cut faces.
 */
export function TimberLog({
  radius = 0.28,
  length = 2.6,
  species = 'teak',
  barkEnabled = true,
  radialSegments = 28,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
  castShadow = true,
  receiveShadow = true,
}: TimberLogProps) {
  const barkMat = useBarkMaterial();
  const { faceMaterial, endGrainMaterial } = useWoodMaterial(species);

  const materials = useMemo(() => {
    const sideMat = barkEnabled ? barkMat : faceMaterial;
    return [sideMat, endGrainMaterial, endGrainMaterial];
  }, [barkEnabled, barkMat, faceMaterial, endGrainMaterial]);

  const geometry = useMemo(() => {
    const geo = new THREE.CylinderGeometry(
      radius * 0.94,
      radius * 1.04,
      length,
      radialSegments,
      10,
      false
    );

    const pos = geo.attributes.position;
    const halfL = length * 0.485;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const r = Math.sqrt(x * x + z * z);

      if (r > 0.01) {
        const angle = Math.atan2(z, x);
        // Subtle organic non-circular cross-section + bark ripples along trunk
        const lobe = Math.sin(angle * 3 + 0.6) * 0.025 + Math.cos(angle * 5) * 0.012;
        const barkRipple =
          barkEnabled && Math.abs(y) < halfL
            ? Math.sin(angle * 9 + y * 2.4) * 0.018 + Math.cos(angle * 15 - y * 1.8) * 0.009
            : 0;
        const factor = 1 + lobe + barkRipple;
        pos.setX(i, x * factor);
        pos.setZ(i, z * factor);
      }
    }
    geo.computeVertexNormals();
    return geo;
  }, [radius, length, radialSegments, barkEnabled]);

  return (
    <mesh
      geometry={geometry}
      material={materials}
      position={position}
      rotation={rotation}
      scale={scale}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    />
  );
}
