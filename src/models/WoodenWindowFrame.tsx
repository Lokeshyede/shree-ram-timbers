import type { MutableRefObject } from 'react';
import {
  DeterministicTimberModel,
  type DeterministicModelAnimState,
} from './DeterministicTimberModel';
import { PRODUCT_ASSEMBLY_SPECS } from '../config/productAssemblies';
import type { WoodSpeciesId } from '../types';

export type WindowFrameAnimState = DeterministicModelAnimState;

interface WoodenWindowFrameProps {
  species?: WoodSpeciesId;
  assemblyProgress?: number;
  explosionFactor?: number;
  explodePreview?: boolean;
  stateRef?: MutableRefObject<WindowFrameAnimState>;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  showDebugBounds?: boolean;
}

export function WoodenWindowFrame({
  species = 'sal',
  assemblyProgress = 1,
  explosionFactor = 0,
  explodePreview = false,
  stateRef,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  showDebugBounds = false,
}: WoodenWindowFrameProps) {
  return (
    <DeterministicTimberModel
      specs={PRODUCT_ASSEMBLY_SPECS['window-frame']}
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
