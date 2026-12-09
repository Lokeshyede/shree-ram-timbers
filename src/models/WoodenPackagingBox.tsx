import type { MutableRefObject } from 'react';
import {
  DeterministicTimberModel,
  type DeterministicModelAnimState,
} from './DeterministicTimberModel';
import { PRODUCT_ASSEMBLY_SPECS } from '../config/productAssemblies';
import type { WoodSpeciesId } from '../types';

export type PackagingBoxAnimState = DeterministicModelAnimState;

interface WoodenPackagingBoxProps {
  species?: WoodSpeciesId;
  assemblyProgress?: number;
  explosionFactor?: number;
  explodePreview?: boolean;
  stateRef?: MutableRefObject<PackagingBoxAnimState>;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  showDebugBounds?: boolean;
}

export function WoodenPackagingBox({
  species = 'pine',
  assemblyProgress = 1,
  explosionFactor = 0,
  explodePreview = false,
  stateRef,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  showDebugBounds = false,
}: WoodenPackagingBoxProps) {
  return (
    <DeterministicTimberModel
      specs={PRODUCT_ASSEMBLY_SPECS['packaging-box']}
      species={species}
      assemblyProgress={assemblyProgress}
      explosionFactor={explosionFactor}
      explodePreview={explodePreview}
      stateRef={stateRef}
      position={position}
      rotation={rotation}
      scale={scale}
      showDebugBounds={showDebugBounds}
    />
  );
}
