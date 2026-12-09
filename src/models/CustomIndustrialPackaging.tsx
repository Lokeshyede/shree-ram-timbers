import type { MutableRefObject } from 'react';
import {
  DeterministicTimberModel,
  type DeterministicModelAnimState,
} from './DeterministicTimberModel';
import { PRODUCT_ASSEMBLY_SPECS } from '../config/productAssemblies';
import type { WoodSpeciesId } from '../types';

export type CustomPackagingAnimState = DeterministicModelAnimState;

interface CustomIndustrialPackagingProps {
  species?: WoodSpeciesId;
  assemblyProgress?: number;
  explosionFactor?: number;
  explodePreview?: boolean;
  stateRef?: MutableRefObject<CustomPackagingAnimState>;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  showDebugBounds?: boolean;
}

export function CustomIndustrialPackaging({
  species = 'hardwood',
  assemblyProgress = 1,
  explosionFactor = 0,
  explodePreview = false,
  stateRef,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  showDebugBounds = false,
}: CustomIndustrialPackagingProps) {
  return (
    <DeterministicTimberModel
      specs={PRODUCT_ASSEMBLY_SPECS['custom-packaging']}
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
