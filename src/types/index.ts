export type WoodSpeciesId = 'teak' | 'sal' | 'pine' | 'hardwood' | 'softwood';

export type SceneId =
  | 'hero'
  | 'about'
  | 'collection'
  | 'table'
  | 'chair'
  | 'door'
  | 'bed'
  | 'wardrobe'
  | 'craftsmanship'
  | 'showroom'
  | 'catalogue'
  | 'gallery'
  | 'contact';

export type ProductCategory =
  | 'All'
  | 'Timber'
  | 'Tables'
  | 'Chairs'
  | 'Doors'
  | 'Beds'
  | 'Storage';

export type ModelType =
  | 'timber-block'
  | 'table'
  | 'chair'
  | 'door'
  | 'bed'
  | 'wardrobe'
  | 'shelf';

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
    | 'table-joinery'
    | 'door-relief'
    | 'bed-slats'
    | 'wardrobe-fluted';
}

export interface ShowroomHotspot {
  id: string;
  productId: string;
  title: string;
  category: string;
  position3D: [number, number, number];
  summary: string;
}
