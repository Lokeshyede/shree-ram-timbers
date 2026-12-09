import type { CraftsmanshipStage } from '../types';

/**
 * Conceptual stages of transforming natural timber into industrial wooden products.
 * Deliberately framed as general timber craft stages without claiming unconfirmed
 * in-house equipment or processes.
 */
export const CRAFTSMANSHIP_STAGES: CraftsmanshipStage[] = [
  {
    stepNumber: '01',
    title: 'Timber Selection & Grading',
    subtitle: 'Evaluating grain, density, and structural integrity',
    description:
      'Every piece begins by matching raw timber character—color warmth, heartwood figure, straightness, and structural density—to its intended industrial application: packaging, crating, or architectural framing.',
  },
  {
    stepNumber: '02',
    title: 'Precision Sawmilling',
    subtitle: 'Squaring cants into dimensioned planks & beams',
    description:
      'Raw logs are conceptually sectioned into uniform cants and flat-sawn planks, letting natural grain lines run cleanly along the length of each structural component for maximum strength.',
  },
  {
    stepNumber: '03',
    title: 'Kiln Drying & Conditioning',
    subtitle: 'Controlled moisture reduction for stability',
    description:
      'Sectioned timber is stacked with precision stickers in controlled drying chambers, reducing moisture content to target levels for dimensional stability in packaging, crating, and framing applications.',
  },
  {
    stepNumber: '04',
    title: 'Precision Machining & Profiling',
    subtitle: 'Bevels, tongues, grooves & structural profiles',
    description:
      'Dried planks receive precision machining: tongue-and-groove profiles for crate slats, rebates for door frames, chamfers for packaging reinforcement, and custom profiles per specification.',
  },
  {
    stepNumber: '05',
    title: 'Industrial Joinery & Assembly',
    subtitle: 'Mortise-tenon, finger joints & reinforced corners',
    description:
      'Structural components interlock through precision joinery: mortise-and-tenon for door frames, finger joints for extended lengths, reinforced corner brackets for packaging boxes, and diagonal bracing for crate integrity.',
  },
  {
    stepNumber: '06',
    title: 'Quality Inspection & Treatment',
    subtitle: 'Surface finish, ISPM-15 compliance & load verification',
    description:
      'Finished components undergo dimensional inspection, surface preparation (natural oil, heat treatment for ISPM-15 export compliance, or primer-ready finish), and load-capacity validation per application requirements.',
  },
];