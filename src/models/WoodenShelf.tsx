import { useMemo } from 'react';
import { getBeveledTimberGeometry } from './BeveledWoodGeometry';
import { useWoodMaterial } from '../materials/WoodMaterial';
import type { WoodSpeciesId } from '../types';

interface WoodenShelfProps {
  species?: WoodSpeciesId;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

export function WoodenShelf({
  species = 'pine',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: WoodenShelfProps) {
  const { faceMaterial } = useWoodMaterial(species);

  const geos = useMemo(
    () => ({
      // Uprights at x = ±0.550 (width 0.048 -> inner faces at ±0.526)
      upright: getBeveledTimberGeometry(0.048, 1.88, 0.38, 0.008, 0.2),
      // Shelves width 1.048 (±0.524) fit cleanly between ±0.526 uprights; depth 0.33 leaves rear room for brace!
      shelf: getBeveledTimberGeometry(1.048, 0.038, 0.33, 0.007, 0.55),
      // Back braces width 1.048 sit at z = -0.178 behind shelves (-0.165) with zero overlap
      backBrace: getBeveledTimberGeometry(1.048, 0.09, 0.022, 0.004, 0.8),
    }),
    []
  );

  const shelfHeights = [0.22, 0.72, 1.22, 1.72];

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geos.upright} material={faceMaterial} position={[-0.55, 0.94, 0]} castShadow receiveShadow />
      <mesh geometry={geos.upright} material={faceMaterial} position={[0.55, 0.94, 0]} castShadow receiveShadow />
      {shelfHeights.map((y, idx) => (
        <mesh
          key={idx}
          geometry={geos.shelf}
          material={faceMaterial}
          position={[0, y, 0.015]}
          castShadow
          receiveShadow
        />
      ))}
      <mesh geometry={geos.backBrace} material={faceMaterial} position={[0, 1.48, -0.178]} castShadow />
      <mesh geometry={geos.backBrace} material={faceMaterial} position={[0, 0.48, -0.178]} castShadow />
    </group>
  );
}
