import type { SceneId } from '../types';

export interface SceneBoundingBox {
  /** Safe total width in world meters spanning assembled & exploded stages */
  w: number;
  /** Safe total height in world meters */
  h: number;
  /** Safe total depth in world meters */
  d: number;
  /** Vertical world center to focus inside the active viewport stage */
  cy: number;
}

export interface SceneMeta {
  id: SceneId;
  indexLabel: string;
  navLabel: string;
  title: string;
  cardSide: 'left' | 'right' | 'center' | 'split';
  bounds: SceneBoundingBox;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  bgColor: string;
  ambientIntensity: number;
  keyLightIntensity: number;
  keyLightPosition: [number, number, number];
  keyLightColor: string;
}

export const SCENE_SEQUENCE: SceneMeta[] = [
  {
    id: 'hero',
    indexLabel: '01',
    navLabel: 'Raw Timber',
    title: 'From Nature to Masterpiece.',
    cardSide: 'left',
    bounds: { w: 5.2, h: 2.6, d: 3.0, cy: 0.32 },
    cameraPosition: [0.35, 0.72, 7.2],
    cameraTarget: [0, 0.35, 0],
    bgColor: '#ffffff',
    ambientIntensity: 0.85,
    keyLightIntensity: 1.95,
    keyLightPosition: [5, 8, 6],
    keyLightColor: '#fff8ef',
  },
  {
    id: 'about',
    indexLabel: '02',
    navLabel: 'Nature to Timber',
    title: 'Rooted in Nature. Defined by Quality.',
    cardSide: 'left',
    bounds: { w: 3.1, h: 2.3, d: 1.8, cy: 0.22 },
    cameraPosition: [-1.45, 0.85, 5.8],
    cameraTarget: [0, 0.22, 0],
    bgColor: '#f8f7f4',
    ambientIntensity: 0.85,
    keyLightIntensity: 2.0,
    keyLightPosition: [-4, 7, 5],
    keyLightColor: '#fff6eb',
  },
  {
    id: 'collection',
    indexLabel: '03',
    navLabel: 'Timber Collection',
    title: 'Curated Timber Species',
    cardSide: 'right',
    bounds: { w: 3.1, h: 1.85, d: 1.8, cy: 0.12 },
    cameraPosition: [0.15, 0.62, 5.4],
    cameraTarget: [0, 0.12, 0],
    bgColor: '#ffffff',
    ambientIntensity: 0.88,
    keyLightIntensity: 2.1,
    keyLightPosition: [4, 6, 6],
    keyLightColor: '#ffffff',
  },
  {
    id: 'table',
    indexLabel: '04',
    navLabel: 'Wooden Table',
    title: 'Crafted from Nature.',
    cardSide: 'left',
    bounds: { w: 3.65, h: 2.55, d: 2.65, cy: 0.42 },
    cameraPosition: [2.85, 1.85, 4.9],
    cameraTarget: [0, 0.32, 0],
    bgColor: '#f8f7f4',
    ambientIntensity: 0.85,
    keyLightIntensity: 2.15,
    keyLightPosition: [6, 9, 5],
    keyLightColor: '#fff7ee',
  },
  {
    id: 'chair',
    indexLabel: '05',
    navLabel: 'Wooden Chair',
    title: 'Designed for Everyday Elegance.',
    cardSide: 'right',
    bounds: { w: 2.65, h: 2.35, d: 2.35, cy: 0.38 },
    cameraPosition: [-2.45, 1.45, 4.25],
    cameraTarget: [0, 0.35, 0],
    bgColor: '#ffffff',
    ambientIntensity: 0.85,
    keyLightIntensity: 2.05,
    keyLightPosition: [-5, 7, 5],
    keyLightColor: '#fff7ee',
  },
  {
    id: 'door',
    indexLabel: '06',
    navLabel: 'Wooden Door',
    title: 'Open the Door to Timeless Quality.',
    cardSide: 'left',
    bounds: { w: 2.85, h: 3.05, d: 2.05, cy: 0.68 },
    cameraPosition: [0.5, 0.92, 5.2],
    cameraTarget: [0, 0.65, 0],
    bgColor: '#f8f7f4',
    ambientIntensity: 0.85,
    keyLightIntensity: 2.1,
    keyLightPosition: [4, 8, 7],
    keyLightColor: '#fff7ee',
  },
  {
    id: 'bed',
    indexLabel: '07',
    navLabel: 'Wooden Bed',
    title: 'Built for Comfort. Made to Last.',
    cardSide: 'left',
    bounds: { w: 3.65, h: 2.45, d: 3.6, cy: 0.42 },
    cameraPosition: [3.2, 2.2, 5.3],
    cameraTarget: [0, 0.28, 0],
    bgColor: '#ffffff',
    ambientIntensity: 0.85,
    keyLightIntensity: 2.05,
    keyLightPosition: [5, 8, 6],
    keyLightColor: '#fff9f2',
  },
  {
    id: 'wardrobe',
    indexLabel: '08',
    navLabel: 'Wardrobe',
    title: 'Precision in Every Detail.',
    cardSide: 'right',
    bounds: { w: 3.35, h: 2.95, d: 2.35, cy: 0.72 },
    cameraPosition: [-2.55, 1.42, 5.2],
    cameraTarget: [0, 0.65, 0],
    bgColor: '#f8f7f4',
    ambientIntensity: 0.88,
    keyLightIntensity: 2.1,
    keyLightPosition: [-4, 8, 6],
    keyLightColor: '#fffaf4',
  },
  {
    id: 'craftsmanship',
    indexLabel: '09',
    navLabel: 'Craftsmanship',
    title: 'From Raw Form to Refined Joinery',
    cardSide: 'left',
    bounds: { w: 2.75, h: 1.85, d: 1.75, cy: 0.15 },
    cameraPosition: [0.2, 1.0, 4.9],
    cameraTarget: [0, 0.15, 0],
    bgColor: '#ffffff',
    ambientIntensity: 0.85,
    keyLightIntensity: 2.0,
    keyLightPosition: [5, 7, 5],
    keyLightColor: '#fff7ee',
  },
  {
    id: 'showroom',
    indexLabel: '10',
    navLabel: '3D Showroom',
    title: 'White Studio 3D Showroom',
    cardSide: 'center',
    bounds: { w: 6.4, h: 2.4, d: 4.5, cy: 0.55 },
    cameraPosition: [0, 2.45, 9.0],
    cameraTarget: [0, 0.55, 0],
    bgColor: '#f8f7f4',
    ambientIntensity: 0.92,
    keyLightIntensity: 2.15,
    keyLightPosition: [6, 10, 7],
    keyLightColor: '#fffaf3',
  },
  {
    id: 'catalogue',
    indexLabel: '11',
    navLabel: 'Catalogue',
    title: 'Timber & Furniture Collection',
    cardSide: 'center',
    bounds: { w: 6.4, h: 2.4, d: 4.5, cy: 0.5 },
    cameraPosition: [0, 2.9, 11.5],
    cameraTarget: [0, 0.5, 0],
    bgColor: '#ffffff',
    ambientIntensity: 0.9,
    keyLightIntensity: 1.8,
    keyLightPosition: [4, 7, 5],
    keyLightColor: '#ffffff',
  },
  {
    id: 'gallery',
    indexLabel: '12',
    navLabel: 'Gallery',
    title: 'Textures & Visual Studies',
    cardSide: 'center',
    bounds: { w: 5.5, h: 2.2, d: 3.5, cy: 0.4 },
    cameraPosition: [0, 1.6, 10.5],
    cameraTarget: [0, 0.4, 0],
    bgColor: '#f8f7f4',
    ambientIntensity: 0.9,
    keyLightIntensity: 1.75,
    keyLightPosition: [4, 6, 6],
    keyLightColor: '#ffffff',
  },
  {
    id: 'contact',
    indexLabel: '13',
    navLabel: 'Contact',
    title: "Let's Build Something Timeless.",
    cardSide: 'split',
    bounds: { w: 3.8, h: 2.2, d: 2.0, cy: 0.22 },
    cameraPosition: [0, 0.42, 5.8],
    cameraTarget: [0, 0.22, 0],
    bgColor: '#ffffff',
    ambientIntensity: 0.88,
    keyLightIntensity: 2.15,
    keyLightPosition: [3, 5, 7],
    keyLightColor: '#fff8ef',
  },
];

export const SCENE_MAP = Object.fromEntries(
  SCENE_SEQUENCE.map((scene) => [scene.id, scene])
) as Record<SceneId, SceneMeta>;
