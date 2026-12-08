import type { ProductItem, ShowroomHotspot } from '../types';

/**
 * Sample product catalogue pending Shreeram Timbers inventory & specification confirmation.
 * To replace any procedural 3D model with a Blender GLB file, place the .glb under public/models/
 * and set `glbPath: '/models/your-file.glb'`. See docs/MODEL_REPLACEMENT_GUIDE.md.
 */
export const PRODUCTS: ProductItem[] = [
  {
    id: 'prod-teak-beams',
    slug: 'seasoned-teak-timber-sections',
    name: 'Architectural Teak Sections',
    category: 'Timber',
    species: 'teak',
    modelType: 'timber-block',
    shortTagline: 'Sample seasoned plank & beam profiles',
    description:
      'Conceptual showcase of straight-grain golden teak sections prepared for custom architectural millwork, door frames, and furniture joinery.',
    dimensionsLabel: 'Configurable lengths & custom plank cuts',
    finishNote: 'Raw planed or natural oil-rubbed sample finish',
    highlights: [
      'Sample timber profile pending stock confirmation',
      'Aligned longitudinal face-grain & concentric end-grain',
      'Custom cut sizing available on enquiry',
    ],
    isSampleDesign: true,
  },
  {
    id: 'prod-dining-table',
    slug: 'kaveri-solid-timber-dining-table',
    name: 'Sovereign Plank Dining Table',
    category: 'Tables',
    species: 'teak',
    modelType: 'table',
    shortTagline: 'Multi-plank chamfered top with H-stretcher frame',
    description:
      'Sample solid-timber dining table concept featuring book-matched beveled top planks, recessed apron rails, and mortised tapered legs.',
    dimensionsLabel: 'Sample concept · 6 to 8 seater proportions',
    finishNote: 'Hand-rubbed satin matte natural oil',
    highlights: [
      'Multi-plank solid wood top composition',
      'Reinforced under-table apron and cross-stretcher joinery',
      'Available across Teak or Hardwood species on enquiry',
    ],
    isSampleDesign: true,
  },
  {
    id: 'prod-dining-chair',
    slug: 'aranya-slatted-dining-chair',
    name: 'Aranya Timber Chair',
    category: 'Chairs',
    species: 'hardwood',
    modelType: 'chair',
    shortTagline: 'Sculpted slatted backrest & tapered dark-grain frame',
    description:
      'Sample ergonomic timber dining chair balancing clean angled rear stiles, sculpted backrest rails, and a beveled solid wood seat.',
    dimensionsLabel: 'Sample concept · Dining & accent seating',
    finishNote: 'Low-lustre walnut wax finish',
    highlights: [
      'Angled rear stiles for natural posture support',
      'Contoured backrest slats and recessed side rails',
      'Paired finish compatibility with Sovereign Table',
    ],
    isSampleDesign: true,
  },
  {
    id: 'prod-panel-door',
    slug: 'vedant-solid-panel-entry-door',
    name: 'Vedant Raised-Panel Door',
    category: 'Doors',
    species: 'sal',
    modelType: 'door',
    shortTagline: 'Full-frame solid stiles, twin raised panels & brass hardware',
    description:
      'Conceptual architectural entrance door built around heavy stiles, deep recessed beveled panels, outer jamb frame, and brushed brass hardware.',
    dimensionsLabel: 'Sample concept · Standard & double-height openings',
    finishNote: 'Deep umber exterior-grade satin seal',
    highlights: [
      'Heavy-section outer frame jambs and threshold header',
      'Twin raised solid wood panels with chamfered trim',
      'Compatible with Sal or Teak frame requests',
    ],
    isSampleDesign: true,
  },
  {
    id: 'prod-platform-bed',
    slug: 'vanam-slatted-platform-bed',
    name: 'Vanam Timber Platform Bed',
    category: 'Beds',
    species: 'teak',
    modelType: 'bed',
    shortTagline: 'Paneled timber headboard with reinforced slatted deck',
    description:
      'Sample solid-wood bed frame concept built with corner posts, central spine beam, twelve load-distributing slats, and a warm slatted headboard.',
    dimensionsLabel: 'Sample concept · Queen & King custom sizing',
    finishNote: 'Warm honey satin natural finish',
    highlights: [
      '12-slat ventilated timber mattress deck',
      'Central structural beam with center support post',
      'Framed horizontal paneled headboard',
    ],
    isSampleDesign: true,
  },
  {
    id: 'prod-fluted-wardrobe',
    slug: 'shilpa-fluted-timber-wardrobe',
    name: 'Shilpa Two-Door Wardrobe',
    category: 'Storage',
    species: 'hardwood',
    modelType: 'wardrobe',
    shortTagline: 'Sample storage cabinet with fluted doors & twin lower drawers',
    description:
      'Sample architectural storage cabinet displaying solid gable sides, internal shelving, hanging rail, twin pull-out drawers, and fluted doors.',
    dimensionsLabel: 'Sample concept · Custom alcove & freestanding widths',
    finishNote: 'Dark walnut satin sheen with brass pulls',
    highlights: [
      'Internal multi-shelf compartment and brass hanging bar',
      'Twin base drawer boxes with recessed pulls',
      'Sample design pending custom millwork dimensions',
    ],
    isSampleDesign: true,
  },
  {
    id: 'prod-display-shelf',
    slug: 'prana-open-timber-bookshelf',
    name: 'Prana Open Timber Shelving',
    category: 'Storage',
    species: 'pine',
    modelType: 'shelf',
    shortTagline: 'Minimalist vertical stiles with 4 floating chamfered shelves',
    description:
      'Sample open architectural shelving unit highlighting warm light-toned wood grain, crisp vertical uprights, and balanced display tiers.',
    dimensionsLabel: 'Sample concept · Modular multi-tier proportions',
    finishNote: 'Natural clear matte pine seal',
    highlights: [
      'Open-back architectural timber frame',
      'Chamfered shelves with concealed joinery lines',
      'Customizable across light or dark wood tones',
    ],
    isSampleDesign: true,
  },
];

export const SHOWROOM_HOTSPOTS: ShowroomHotspot[] = [
  {
    id: 'hs-table',
    productId: 'prod-dining-table',
    title: 'Sovereign Plank Table',
    category: 'Dining Concept',
    position3D: [0, 0.92, 0.2],
    summary: 'Multi-plank bevel-edged tabletop with tapered H-stretcher legs.',
  },
  {
    id: 'hs-chair',
    productId: 'prod-dining-chair',
    title: 'Aranya Dining Chair',
    category: 'Seating Concept',
    position3D: [-1.55, 0.95, 0.4],
    summary: 'Angled slatted backrest chair scaled cleanly for dining sets.',
  },
  {
    id: 'hs-door',
    productId: 'prod-panel-door',
    title: 'Vedant Panel Door',
    category: 'Architectural Door',
    position3D: [-3.4, 1.55, -2.0],
    summary: 'Heavy stile-and-rail frame with twin raised solid panels.',
  },
  {
    id: 'hs-bed',
    productId: 'prod-platform-bed',
    title: 'Vanam Platform Bed',
    category: 'Bedroom Concept',
    position3D: [3.2, 0.95, -1.3],
    summary: 'Solid timber frame with 12 ventilated slats and paneled headboard.',
  },
  {
    id: 'hs-wardrobe',
    productId: 'prod-fluted-wardrobe',
    title: 'Shilpa Wardrobe',
    category: 'Storage Concept',
    position3D: [0.3, 1.8, -3.1],
    summary: 'Sample storage cabinet with interior shelves and twin drawers.',
  },
  {
    id: 'hs-shelf',
    productId: 'prod-display-shelf',
    title: 'Prana Display Shelf',
    category: 'Modular Storage',
    position3D: [-1.9, 1.5, -2.8],
    summary: 'Open architectural shelving framing natural pale grain.',
  },
];
