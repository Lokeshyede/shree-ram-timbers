import type { MutableRefObject } from 'react';
import {
  DeterministicTimberModel,
  type DeterministicModelAnimState,
} from './DeterministicTimberModel';
import { PRODUCT_ASSEMBLY_SPECS } from '../config/productAssemblies';
import type { WoodSpeciesId } from '../types';

export type WoodenPalletAnimState = DeterministicModelAnimState;

interface WoodenPalletProps {
  species?: WoodSpeciesId;
  assemblyProgress?: number;
  explosionFactor?: number;
  explodePreview?: boolean;
  stateRef?: MutableRefObject<WoodenPalletAnimState>;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  showDebugBounds?: boolean;
}

export function WoodenPallet({
  species = 'pine',
  assemblyProgress = 1,
  explosionFactor = 0,
  explodePreview = false,
  stateRef,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  showDebugBounds = false,
}: WoodenPalletProps) {
  return (
    <DeterministicTimberModel
      specs={PRODUCT_ASSEMBLY_SPECS['wooden-pallet']}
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
