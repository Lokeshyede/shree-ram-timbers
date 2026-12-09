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
    title: 'Strong Foundations. Reliable Solutions.',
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
    id: 'packaging-box',
    indexLabel: '04',
    navLabel: 'Packaging Box',
    title: 'Industrial Wooden Packaging Box',
    cardSide: 'left',
    bounds: { w: 4.8, h: 2.65, d: 4.2, cy: 0.25 },
    cameraPosition: [2.85, 2.25, 5.2],
    cameraTarget: [0, 0.32, 0],
    bgColor: '#f8f7f4',
    ambientIntensity: 0.85,
    keyLightIntensity: 2.15,
    keyLightPosition: [6, 9, 5],
    keyLightColor: '#fff7ee',
  },
  {
    id: 'industrial-crate',
    indexLabel: '05',
    navLabel: 'Industrial Crate',
    title: 'Open-Slatted Industrial Wooden Crate',
    cardSide: 'right',
    bounds: { w: 4.2, h: 2.2, d: 3.6, cy: 0.2 },
    cameraPosition: [-2.55, 1.85, 4.7],
    cameraTarget: [0, 0.35, 0],
    bgColor: '#ffffff',
    ambientIntensity: 0.85,
    keyLightIntensity: 2.05,
    keyLightPosition: [-5, 7, 5],
    keyLightColor: '#fff7ee',
  },
  {
    id: 'wooden-pallet',
    indexLabel: '06',
    navLabel: 'Wooden Pallet',
    title: 'Heavy-Duty Wooden Pallet',
    cardSide: 'left',
    bounds: { w: 2.85, h: 1.45, d: 2.65, cy: 0.2 },
    cameraPosition: [1.65, 2.15, 3.85],
    cameraTarget: [0, 0.12, 0],
    bgColor: '#f8f7f4',
    ambientIntensity: 0.85,
    keyLightIntensity: 2.1,
    keyLightPosition: [4, 8, 7],
    keyLightColor: '#fff7ee',
  },
  {
    id: 'door-frame',
    indexLabel: '07',
    navLabel: 'Door Frame (Chaukhat)',
    title: 'Traditional Wooden Door Frame',
    cardSide: 'left',
    bounds: { w: 2.9, h: 2.85, d: 1.5, cy: 0.12 },
    cameraPosition: [2.05, 1.05, 4.75],
    cameraTarget: [0, 0.08, 0],
    bgColor: '#ffffff',
    ambientIntensity: 0.85,
    keyLightIntensity: 2.05,
    keyLightPosition: [5, 8, 6],
    keyLightColor: '#fff9f2',
  },
  {
    id: 'window-frame',
    indexLabel: '08',
    navLabel: 'Window Frame',
    title: 'Wooden Window Frame',
    cardSide: 'right',
    bounds: { w: 2.9, h: 2.2, d: 1.6, cy: 0.18 },
    cameraPosition: [-1.95, 1.25, 4.35],
    cameraTarget: [0, 0.15, 0],
    bgColor: '#f8f7f4',
    ambientIntensity: 0.88,
    keyLightIntensity: 2.1,
    keyLightPosition: [-4, 8, 6],
    keyLightColor: '#fffaf4',
  },
  {
    id: 'custom-packaging',
    indexLabel: '09',
    navLabel: 'Custom Packaging',
    title: 'Custom Industrial Wooden Packaging',
    cardSide: 'left',
    bounds: { w: 4.9, h: 2.65, d: 4.4, cy: 0.28 },
    cameraPosition: [2.85, 2.25, 5.4],
    cameraTarget: [0, 0.2, 0],
    bgColor: '#ffffff',
    ambientIntensity: 0.85,
    keyLightIntensity: 2.0,
    keyLightPosition: [5, 7, 5],
    keyLightColor: '#fff7ee',
  },
  {
    id: 'craftsmanship',
    indexLabel: '10',
    navLabel: 'Craftsmanship',
    title: 'From Raw Form to Industrial Precision',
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
    indexLabel: '11',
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
    indexLabel: '12',
    navLabel: 'Catalogue',
    title: 'Timber & Industrial Packaging Collection',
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
    indexLabel: '13',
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
    indexLabel: '14',
    navLabel: 'Contact',
    title: "Let's Build Reliable Solutions.",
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