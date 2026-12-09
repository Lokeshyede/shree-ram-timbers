export type WoodSpeciesId = 'teak' | 'sal' | 'pine' | 'hardwood' | 'softwood';

export type SceneId =
  | 'hero'
  | 'about'
  | 'collection'
  | 'packaging-box'
  | 'industrial-crate'
  | 'wooden-pallet'
  | 'door-frame'
  | 'window-frame'
  | 'custom-packaging'
  | 'craftsmanship'
  | 'showroom'
  | 'catalogue'
  | 'gallery'
  | 'contact';

export type ProductCategory =
  | 'All'
  | 'Timber'
  | 'Packaging Boxes'
  | 'Industrial Crates'
  | 'Pallets'
  | 'Door Frames'
  | 'Window Frames'
  | 'Custom Packaging';

export type ModelType =
  | 'timber-block'
  | 'packaging-box'
  | 'industrial-crate'
  | 'wooden-pallet'
  | 'door-frame'
  | 'window-frame'
  | 'custom-packaging';

export interface TimberSpeciesSpec {
  id: WoodSpeciesId;
  name: string;
  tag: string;
  toneName: string;
  baseColor: string;
  grainColor: string;
  sapwoodColor: string;
  roughness: number;
  summary: string;
  sampleNotes: string[];
  isSampleCategory: boolean;
}

export interface ProductItem {
  id: string;
  slug: string;
  name: string;
  category: Exclude<ProductCategory, 'All'>;
  species: WoodSpeciesId;
  modelType: ModelType;
  /** Optional relative path inside public/models/*.glb to override procedural geometry */
  glbPath?: string;
  shortTagline: string;
  description: string;
  dimensionsLabel: string;
  finishNote: string;
  highlights: string[];
  isSampleDesign: boolean;
}

export interface CraftsmanshipStage {
  stepNumber: string;
  title: string;
  subtitle: string;
  description: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  species: WoodSpeciesId;
  caption: string;
  aspect: 'portrait' | 'landscape' | 'square';
  visualVariant:
    | 'endgrain'
    | 'teak-planks'
    | 'box-joinery'
    | 'chaukhat-mortise'
    | 'crate-slats'
    | 'custom-bracing';
}

export interface ShowroomHotspot {
  id: string;
  productId: string;
  title: string;
  category: string;
  position3D: [number, number, number];
  summary: string;
}
