import type { MutableRefObject } from 'react';
import {
  DeterministicTimberModel,
  type DeterministicModelAnimState,
} from './DeterministicTimberModel';
import { PRODUCT_ASSEMBLY_SPECS } from '../config/productAssemblies';
import type { WoodSpeciesId } from '../types';

export type DoorFrameAnimState = DeterministicModelAnimState;

interface WoodenDoorFrameProps {
  species?: WoodSpeciesId;
  assemblyProgress?: number;
  explosionFactor?: number;
  explodePreview?: boolean;
  stateRef?: MutableRefObject<DoorFrameAnimState>;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  showDebugBounds?: boolean;
}

/** Three-sided Indian Chaukhat (left/right rebated jambs, horned head, masonry lugs; no door leaf). */
export function WoodenDoorFrame({
  species = 'teak',
  assemblyProgress = 1,
  explosionFactor = 0,
  explodePreview = false,
  stateRef,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  showDebugBounds = false,
}: WoodenDoorFrameProps) {
  return (
    <DeterministicTimberModel
      specs={PRODUCT_ASSEMBLY_SPECS['door-frame']}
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
