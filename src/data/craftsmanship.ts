import type { CraftsmanshipStage } from '../types';

/**
 * Conceptual stages of transforming natural timber into architectural woodwork.
 * Deliberately framed as general timber craft stages without claiming unconfirmed
 * in-house equipment or processes.
 */
export const CRAFTSMANSHIP_STAGES: CraftsmanshipStage[] = [
  {
    stepNumber: '01',
    title: 'Timber Selection',
    subtitle: 'Evaluating grain, density, and tone',
    description:
      'Every piece begins by matching raw timber character—color warmth, heartwood figure, and structural straightness—to its intended architectural purpose.',
  },
  {
    stepNumber: '02',
    title: 'Cutting & Preparation',
    subtitle: 'Squaring cants into balanced planks',
    description:
      'Raw logs are conceptually sectioned into uniform cants and flat-sawn planks, letting natural grain lines run cleanly along the length of each component.',
  },
  {
    stepNumber: '03',
    title: 'Shaping',
    subtitle: 'Bevels, tapers, and contoured profiles',
    description:
      'Structural beams and flat boards receive chamfers, subtle leg tapers, curved backrest rails, and recessed grooves for clean light reflection.',
  },
  {
    stepNumber: '04',
    title: 'Assembly',
    subtitle: 'Precision-aligned structural joinery',
    description:
      'Legs, aprons, stretchers, frames, and panels interlock squarely along aligned load paths so every joint feels cohesive and balanced.',
  },
  {
    stepNumber: '05',
    title: 'Finishing',
    subtitle: 'Surface smoothness & tactile sheen',
    description:
      'Careful surface preparation brings forward the wood’s natural depth—from warm satin teak luster to rich matte walnut tones.',
  },
  {
    stepNumber: '06',
    title: 'Finished Product',
    subtitle: 'Timeless architectural presence',
    description:
      'Raw forest material stands transformed into functional furniture and entryways designed to anchor everyday living spaces.',
  },
];
