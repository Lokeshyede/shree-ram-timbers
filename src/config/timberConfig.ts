import type { TimberSpeciesSpec, WoodSpeciesId } from '../types';

/**
 * Sample timber categories pending confirmation from Shreeram Timbers.
 * Adjust tones, descriptions, and surface properties freely.
 */
export const TIMBER_SPECIES: TimberSpeciesSpec[] = [
  {
    id: 'teak',
    name: 'Teak',
    tag: 'Sample Category',
    toneName: 'Golden Honey to Rich Amber',
    baseColor: '#9c6739',
    grainColor: '#5b3618',
    sapwoodColor: '#c89b63',
    roughness: 0.44,
    summary:
      'Known for straight-to-interlocked natural grain, warm golden undertones, and high structural stability ideal for Chaukhat door frames, window frames, and precision industrial millwork.',
    sampleNotes: [
      'Natural oil-rich tactile sheen',
      'Balanced heartwood grain contrast',
      'Sample specification pending final yard confirmation',
    ],
    isSampleCategory: true,
  },
  {
    id: 'sal',
    name: 'Sal',
    tag: 'Sample Category',
    toneName: 'Deep Umber & Earthy Red-Brown',
    baseColor: '#764528',
    grainColor: '#3f2010',
    sapwoodColor: '#9e6945',
    roughness: 0.56,
    summary:
      'Dense, heavy timber character with interlocked dark veining, suited conceptually for structural door frames, heavy beams, and enduring joinery.',
    sampleNotes: [
      'Coarse natural texture with deep fibers',
      'High structural visual presence',
      'Sample specification pending final yard confirmation',
    ],
    isSampleCategory: true,
  },
  {
    id: 'pine',
    name: 'Pine',
    tag: 'Sample Category',
    toneName: 'Pale Cream to Warm Straw',
    baseColor: '#cfa775',
    grainColor: '#96683a',
    sapwoodColor: '#ebd2af',
    roughness: 0.52,
    summary:
      'Light-toned timber featuring distinct cathedral growth rings and occasional natural knots, bringing airy warmth to paneling and contemporary interiors.',
    sampleNotes: [
      'Pronounced seasonal growth-ring pattern',
      'Warm pale finish takes stains cleanly',
      'Sample specification pending final yard confirmation',
    ],
    isSampleCategory: true,
  },
  {
    id: 'hardwood',
    name: 'Hardwood',
    tag: 'Sample Category',
    toneName: 'Dark Walnut & Roasted Chestnut',
    baseColor: '#593622',
    grainColor: '#2a150b',
    sapwoodColor: '#875a3d',
    roughness: 0.42,
    summary:
      'Richly figured dense hardwood profile featuring deep heartwood waves and structural shear resistance engineered for heavy machinery bases, crates, and custom bracing.',
    sampleNotes: [
      'Fine closed-to-medium pore structure',
      'Refined low-lustre matte sheen',
      'Sample specification pending final yard confirmation',
    ],
    isSampleCategory: true,
  },
  {
    id: 'softwood',
    name: 'Softwood',
    tag: 'Sample Category',
    toneName: 'Muted Cedar & Natural Sand',
    baseColor: '#b58459',
    grainColor: '#7e5130',
    sapwoodColor: '#d9b58e',
    roughness: 0.58,
    summary:
      'Even-grained lightweight timber character offering clean workability for trim profiles, interior slats, shelving, and bespoke millwork concepts.',
    sampleNotes: [
      'Uniform linear fiber alignment',
      'Warm matte surface texture',
      'Sample specification pending final yard confirmation',
    ],
    isSampleCategory: true,
  },
];

export const TIMBER_MAP = Object.fromEntries(
  TIMBER_SPECIES.map((s) => [s.id, s])
) as Record<WoodSpeciesId, TimberSpeciesSpec>;
