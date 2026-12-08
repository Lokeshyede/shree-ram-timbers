import * as THREE from 'three';
import { TIMBER_MAP } from '../config/timberConfig';
import type { WoodSpeciesId } from '../types';

interface WoodTextureSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  endGrainMap: THREE.CanvasTexture;
}

const textureCache = new Map<string, WoodTextureSet>();
let barkCache: {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
} | null = null;
let brushedBrassMaterial: THREE.MeshStandardMaterial | null = null;

function hash2D(ix: number, iy: number, seed: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise2D(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy, seed);
  const b = hash2D(ix + 1, iy, seed);
  const c = hash2D(ix, iy + 1, seed);
  const d = hash2D(ix + 1, iy + 1, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, seed: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * smoothNoise2D(x * freq, y * freq, seed + i * 19);
    freq *= 2.02;
    amp *= 0.5;
  }
  return value;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lerpChannel(a: number, b: number, t: number): number {
  return Math.max(0, Math.min(255, Math.round(a + (b - a) * t)));
}

/**
 * Generates a tangent-space normal map from a scalar height buffer [0..1]
 * using Sobel finite differences for crisp directional lighting highlights.
 */
function buildNormalCanvasFromHeight(
  heightField: Float32Array,
  size: number,
  strength: number
): HTMLCanvasElement {
  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = size;
  normalCanvas.height = size;
  const nCtx = normalCanvas.getContext('2d')!;
  const nData = nCtx.createImageData(size, size);

  const sampleH = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return heightField[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const tl = sampleH(x - 1, y - 1);
      const t = sampleH(x, y - 1);
      const tr = sampleH(x + 1, y - 1);
      const l = sampleH(x - 1, y);
      const r = sampleH(x + 1, y);
      const bl = sampleH(x - 1, y + 1);
      const b = sampleH(x, y + 1);
      const br = sampleH(x + 1, y + 1);

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;

      let nx = -dX;
      let ny = -dY;
      let nz = 1.0;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
      nx /= len;
      ny /= len;
      nz /= len;

      nData.data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      nData.data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      nData.data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      nData.data[idx + 3] = 255;
    }
  }

  nCtx.putImageData(nData, 0, 0);
  return normalCanvas;
}

const SPECIES_SEED: Record<WoodSpeciesId, number> = {
  teak: 11.3,
  sal: 27.9,
  pine: 43.1,
  hardwood: 61.7,
  softwood: 89.4,
};

export function getWoodTextureSet(
  species: WoodSpeciesId,
  size = 512
): WoodTextureSet {
  const cacheKey = `${species}-${size}`;
  const cached = textureCache.get(cacheKey);
  if (cached) return cached;

  const spec = TIMBER_MAP[species];
  const seed = SPECIES_SEED[species];
  const baseRgb = hexToRgb(spec.baseColor);
  const grainRgb = hexToRgb(spec.grainColor);
  const sapRgb = hexToRgb(spec.sapwoodColor);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const albedoCtx = albedoCanvas.getContext('2d')!;
  const albedoData = albedoCtx.createImageData(size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughData = roughCtx.createImageData(size, size);

  const heightField = new Float32Array(size * size);

  const ringFreq =
    species === 'pine' ? 17 : species === 'softwood' ? 21 : species === 'sal' ? 14 : 15;
  const knotCenterX = species === 'pine' ? 0.68 : 0.28;
  const knotCenterY = species === 'pine' ? 0.42 : 0.72;
  const hasVisibleKnot = species === 'pine' || species === 'softwood';

  for (let y = 0; y < size; y++) {
    const ny = y / size;
    for (let x = 0; x < size; x++) {
      const nx = x / size;
      const idx = (y * size + x) * 4;

      // Multi-scale longitudinal fiber warping & medullary rays
      const warp = fbm(nx * 6.2, ny * 1.35, seed, 4);
      const broadTone = fbm(nx * 2.1, ny * 0.75, seed + 23, 3);
      const fineFiber = smoothNoise2D(nx * 145, ny * 16, seed + 7);
      const microPore = smoothNoise2D(nx * 255, ny * 44, seed + 13);

      let knotDistortion = 0;
      let knotDarkening = 0;
      if (hasVisibleKnot) {
        const dx = (nx - knotCenterX) * 2.2;
        const dy = (ny - knotCenterY) * 0.65;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 0.25) {
          knotDistortion = Math.exp(-d * 14) * 0.42;
          knotDarkening = Math.exp(-d * 20) * 0.68;
        }
      }

      // Sinusoidal cathedral growth rings
      const radialCoord = Math.abs(nx - 0.5) * 1.68 + warp * 0.48 + knotDistortion;
      const ringWave = Math.sin(radialCoord * ringFreq * Math.PI * 2);
      const ringSharp = Math.pow((ringWave + 1) * 0.5, species === 'pine' ? 2.7 : 1.75);

      const edgeHighlight = Math.pow(Math.abs(nx - 0.5) * 1.8, 2.4) * 0.26;
      const grainBlend = Math.min(
        1,
        ringSharp * 0.68 + microPore * 0.14 + (broadTone - 0.5) * 0.18 + knotDarkening
      );

      let r = lerpChannel(baseRgb[0], grainRgb[0], grainBlend);
      let g = lerpChannel(baseRgb[1], grainRgb[1], grainBlend);
      let b = lerpChannel(baseRgb[2], grainRgb[2], grainBlend);

      r = lerpChannel(r, sapRgb[0], edgeHighlight * (1 - knotDarkening));
      g = lerpChannel(g, sapRgb[1], edgeHighlight * (1 - knotDarkening));
      b = lerpChannel(b, sapRgb[2], edgeHighlight * (1 - knotDarkening));

      const vesselShift = (fineFiber - 0.5) * 20;
      albedoData.data[idx] = Math.max(0, Math.min(255, r + vesselShift));
      albedoData.data[idx + 1] = Math.max(0, Math.min(255, g + vesselShift * 0.85));
      albedoData.data[idx + 2] = Math.max(0, Math.min(255, b + vesselShift * 0.65));
      albedoData.data[idx + 3] = 255;

      // Roughness map: open vessel pores rougher, dense latewood smoother
      const baseRoughByte = Math.round(spec.roughness * 255);
      const roughVal = Math.max(
        58,
        Math.min(242, baseRoughByte + Math.round((ringSharp - 0.5) * 48 + (microPore - 0.5) * 38))
      );
      roughData.data[idx] = roughVal;
      roughData.data[idx + 1] = roughVal;
      roughData.data[idx + 2] = roughVal;
      roughData.data[idx + 3] = 255;

      // Scalar height field for Sobel normal map
      heightField[y * size + x] =
        0.5 + (fineFiber - 0.5) * 0.38 - ringSharp * 0.26 - (microPore > 0.72 ? 0.14 : 0);
    }
  }

  albedoCtx.putImageData(albedoData, 0, 0);
  roughCtx.putImageData(roughData, 0, 0);
  const normalCanvas = buildNormalCanvasFromHeight(heightField, size, 1.35);

  // End-grain concentric growth rings with natural pith core and radial rays
  const endSize = Math.min(512, size);
  const endCanvas = document.createElement('canvas');
  endCanvas.width = endSize;
  endCanvas.height = endSize;
  const endCtx = endCanvas.getContext('2d')!;
  const endData = endCtx.createImageData(endSize, endSize);

  for (let y = 0; y < endSize; y++) {
    const dy = (y / endSize - 0.5) * 2;
    for (let x = 0; x < endSize; x++) {
      const dx = (x / endSize - 0.5) * 2;
      const idx = (y * endSize + x) * 4;

      const angle = Math.atan2(dy, dx);
      const dist = Math.sqrt(dx * dx + dy * dy);
      const organicWobble = fbm(dx * 3.5 + 10, dy * 3.5 + 10, seed + 41, 3) * 0.08;
      const rDist = dist + organicWobble;

      const rings = Math.pow((Math.sin(rDist * 46) + 1) * 0.5, 2.2);
      const heartMask = Math.max(0, Math.min(1, (rDist - 0.58) * 3.0));
      const pithDark = Math.exp(-rDist * 9.5) * 0.45;
      const ray =
        Math.pow(
          Math.abs(Math.sin(angle * 21 + smoothNoise2D(dx * 6, dy * 6, seed) * 2)),
          14
        ) * 0.22;

      let r = lerpChannel(baseRgb[0], sapRgb[0], heartMask);
      let g = lerpChannel(baseRgb[1], sapRgb[1], heartMask);
      let b = lerpChannel(baseRgb[2], sapRgb[2], heartMask);

      const darken = Math.min(1, rings * 0.65 + ray + pithDark);
      r = lerpChannel(r, grainRgb[0], darken);
      g = lerpChannel(g, grainRgb[1], darken);
      b = lerpChannel(b, grainRgb[2], darken);

      endData.data[idx] = r;
      endData.data[idx + 1] = g;
      endData.data[idx + 2] = b;
      endData.data[idx + 3] = 255;
    }
  }
  endCtx.putImageData(endData, 0, 0);

  const configureTex = (canvas: HTMLCanvasElement, isColor: boolean, repeatWrap = true) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = repeatWrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.wrapT = repeatWrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  };

  const set: WoodTextureSet = {
    map: configureTex(albedoCanvas, true),
    roughnessMap: configureTex(roughCanvas, false),
    normalMap: configureTex(normalCanvas, false),
    endGrainMap: configureTex(endCanvas, true, false),
  };

  textureCache.set(cacheKey, set);
  return set;
}

export function getBarkTextures(size = 512): {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
} {
  if (barkCache) return barkCache;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;
  const data = ctx.createImageData(size, size);

  const heightField = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const ny = y / size;
    for (let x = 0; x < size; x++) {
      const nx = x / size;
      const idx = (y * size + x) * 4;

      const fissure = fbm(nx * 24, ny * 3.2, 5.1, 4);
      const detail = smoothNoise2D(nx * 96, ny * 28, 17.3);
      const ridge = Math.pow(fissure, 1.35);

      const r = Math.round(52 + ridge * 64 + (detail - 0.5) * 18);
      const g = Math.round(37 + ridge * 46 + (detail - 0.5) * 14);
      const b = Math.round(26 + ridge * 31 + (detail - 0.5) * 10);

      data.data[idx] = Math.max(0, Math.min(255, r));
      data.data[idx + 1] = Math.max(0, Math.min(255, g));
      data.data[idx + 2] = Math.max(0, Math.min(255, b));
      data.data[idx + 3] = 255;

      heightField[y * size + x] = ridge * 0.8 + detail * 0.2;
    }
  }

  ctx.putImageData(data, 0, 0);
  const normalCanvas = buildNormalCanvasFromHeight(heightField, size, 2.2);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;

  barkCache = { map, normalMap };
  return barkCache;
}

export function getBrushedBrassMaterial(): THREE.MeshStandardMaterial {
  if (brushedBrassMaterial) return brushedBrassMaterial;
  brushedBrassMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#c8a363'),
    metalness: 0.85,
    roughness: 0.26,
  });
  return brushedBrassMaterial;
}

export function disposeAllWoodTextures(): void {
  textureCache.forEach((set) => {
    set.map.dispose();
    set.roughnessMap.dispose();
    set.normalMap.dispose();
    set.endGrainMap.dispose();
  });
  textureCache.clear();

  if (barkCache) {
    barkCache.map.dispose();
    barkCache.normalMap.dispose();
    barkCache = null;
  }

  if (brushedBrassMaterial) {
    brushedBrassMaterial.dispose();
    brushedBrassMaterial = null;
  }
}
