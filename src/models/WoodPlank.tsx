import { useMemo } from 'react';
import { getBeveledTimberGeometry } from './BeveledWoodGeometry';
import { useWoodMaterial } from '../materials/WoodMaterial';
import type { WoodSpeciesId } from '../types';

export interface WoodPlankProps {
  dimensions?: [number, number, number];
  species?: WoodSpeciesId;
  bevel?: number;
  uvShift?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
  emissiveIntensity?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

export function WoodPlank({
  dimensions = [2.2, 0.08, 0.34],
  species = 'teak',
  bevel = 0.012,
  uvShift = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
  emissiveIntensity = 0,
  castShadow = true,
  receiveShadow = true,
}: WoodPlankProps) {
  const { faceMaterial } = useWoodMaterial(species, { emissiveIntensity });

  const geometry = useMemo(
    () =>
      getBeveledTimberGeometry(
        dimensions[0],
        dimensions[1],
        dimensions[2],
        bevel,
        uvShift
      ),
    [dimensions, bevel, uvShift]
  );

  return (
    <mesh
      geometry={geometry}
      material={faceMaterial}
      position={position}
      rotation={rotation}
      scale={scale}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    />
  );
}
