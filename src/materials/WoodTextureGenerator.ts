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
let brushedBrassMaterial: THREE.MeshPhysicalMaterial | null = null;

// --- Noise Functions ---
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

// --- Advanced Wood Grain Generation ---

interface GrainParams {
  ringFreq: number;
  rayAngleFreq: number;
  raySharpness: number;
  knotCenterX: number;
  knotCenterY: number;
  hasKnot: boolean;
  knotRadius: number;
  vesselScale: number;
  latewoodContrast: number;
  earlywoodWidth: number;
  medullaryRayProminence: number;
  species: WoodSpeciesId;
}

const SPECIES_GRAIN_PARAMS: Record<WoodSpeciesId, GrainParams> = {
  teak: {
    ringFreq: 15,
    rayAngleFreq: 21,
    raySharpness: 14,
    knotCenterX: 0.28,
    knotCenterY: 0.72,
    hasKnot: false,
    knotRadius: 0,
    vesselScale: 1.0,
    latewoodContrast: 0.68,
    earlywoodWidth: 0.52,
    medullaryRayProminence: 0.18,
    species: 'teak',
  },
  sal: {
    ringFreq: 14,
    rayAngleFreq: 18,
    raySharpness: 12,
    knotCenterX: 0.32,
    knotCenterY: 0.68,
    hasKnot: false,
    knotRadius: 0,
    vesselScale: 1.15,
    latewoodContrast: 0.78,
    earlywoodWidth: 0.45,
    medullaryRayProminence: 0.22,
    species: 'sal',
  },
  pine: {
    ringFreq: 17,
    rayAngleFreq: 24,
    raySharpness: 16,
    knotCenterX: 0.68,
    knotCenterY: 0.42,
    hasKnot: true,
    knotRadius: 0.25,
    vesselScale: 0.85,
    latewoodContrast: 0.58,
    earlywoodWidth: 0.6,
    medullaryRayProminence: 0.12,
    species: 'pine',
  },
  hardwood: {
    ringFreq: 13,
    rayAngleFreq: 19,
    raySharpness: 15,
    knotCenterX: 0.22,
    knotCenterY: 0.75,
    hasKnot: false,
    knotRadius: 0,
    vesselScale: 1.2,
    latewoodContrast: 0.72,
    earlywoodWidth: 0.48,
    medullaryRayProminence: 0.25,
    species: 'hardwood',
  },
  softwood: {
    ringFreq: 21,
    rayAngleFreq: 28,
    raySharpness: 18,
    knotCenterX: 0.72,
    knotCenterY: 0.38,
    hasKnot: true,
    knotRadius: 0.22,
    vesselScale: 0.9,
    latewoodContrast: 0.52,
    earlywoodWidth: 0.65,
    medullaryRayProminence: 0.1,
    species: 'softwood',
  },
};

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
  const params = SPECIES_GRAIN_PARAMS[species];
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

  for (let y = 0; y < size; y++) {
    const ny = y / size;
    for (let x = 0; x < size; x++) {
      const nx = x / size;
      const idx = (y * size + x) * 4;

      // --- Multi-scale longitudinal fiber warping ---
      const warpLarge = fbm(nx * 4.5, ny * 0.9, seed, 3);
      const warpMedium = fbm(nx * 12, ny * 1.8, seed + 7, 3);
      const warpFine = smoothNoise2D(nx * 48, ny * 4, seed + 13);
      const totalWarp = warpLarge * 0.5 + warpMedium * 0.3 + warpFine * 0.2;

      // --- Cathedral growth rings with organic variation ---
      const radialCoord = Math.abs(nx - 0.5) * 1.8 + totalWarp * 0.5;
      const ringWave = Math.sin(radialCoord * params.ringFreq * Math.PI * 2);
      
      // Earlywood/latewood differentiation
      const earlywoodMask = Math.max(0, 1 - Math.abs(ringWave) / params.earlywoodWidth);
      const latewoodIntensity = Math.pow(Math.max(0, Math.abs(ringWave) - params.earlywoodWidth * 0.3) / 0.7, 1.5);
      const ringSharp = earlywoodMask * 0.3 + latewoodIntensity * params.latewoodContrast;

      // --- Medullary rays (radial lines from center) ---
      const rayAngle = Math.atan2(ny - 0.5, nx - 0.5);
      const rayWave = Math.sin(rayAngle * params.rayAngleFreq + totalWarp * 3);
      const raySharp = Math.pow(Math.max(0, rayWave), params.raySharpness) * params.medullaryRayProminence;

      // --- Knot simulation ---
      let knotDarkening = 0;
      let knotRaySwirl = 0;
      if (params.hasKnot) {
        const dx = (nx - params.knotCenterX) * 2.2;
        const dy = (ny - params.knotCenterY) * 0.65;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < params.knotRadius) {
          const knotFactor = Math.exp(-d * 14);
          knotDarkening = knotFactor * 0.75;
          // Swirling grain around knot
          const knotAngle = Math.atan2(dy, dx);
          knotRaySwirl = Math.sin(knotAngle * 8 + d * 30) * knotFactor * 0.3;
        }
      }

      // --- Fine fiber texture & vessel pores ---
      const fineFiber = smoothNoise2D(nx * 180 * params.vesselScale, ny * 12, seed + 19);
      const microPore = smoothNoise2D(nx * 320, ny * 55, seed + 29);
      const vesselPore = smoothNoise2D(nx * 85, ny * 28, seed + 37);

      // --- Broad color variation ---
      const broadTone = fbm(nx * 2.5, ny * 0.85, seed + 43, 3);

      // --- Combine all grain features ---
      const grainBlend = Math.min(
        1,
        ringSharp * 0.7 +
        raySharp * 0.85 +
        knotRaySwirl * 0.4 +
        (broadTone - 0.5) * 0.15 +
        knotDarkening
      );

      // --- Sapwood edge highlighting ---
      const edgeDist = Math.abs(nx - 0.5);
      const edgeHighlight = Math.pow(edgeDist * 2.0, 2.6) * 0.28 * (1 - knotDarkening);

      let r = lerpChannel(baseRgb[0], grainRgb[0], grainBlend);
      let g = lerpChannel(baseRgb[1], grainRgb[1], grainBlend);
      let b = lerpChannel(baseRgb[2], grainRgb[2], grainBlend);

      // Add sapwood color at edges
      r = lerpChannel(r, sapRgb[0], edgeHighlight);
      g = lerpChannel(g, sapRgb[1], edgeHighlight);
      b = lerpChannel(b, sapRgb[2], edgeHighlight);

      // Fine vessel shift for organic feel
      const vesselShift = (fineFiber - 0.5) * 18 + (vesselPore - 0.5) * 8;
      albedoData.data[idx] = Math.max(0, Math.min(255, r + vesselShift));
      albedoData.data[idx + 1] = Math.max(0, Math.min(255, g + vesselShift * 0.88));
      albedoData.data[idx + 2] = Math.max(0, Math.min(255, b + vesselShift * 0.7));
      albedoData.data[idx + 3] = 255;

      // --- Advanced Roughness Map ---
      // Latewood = smoother, earlywood = rougher, pores = rougher
      const baseRoughByte = Math.round(spec.roughness * 255);
      const earlywoodRough = earlywoodMask * 0.35;
      const poreRoughness = Math.max(0, vesselPore - 0.5) * 0.3;
      const raySmooth = raySharp * 0.15; // Rays are denser/smoother

      const roughVal = Math.max(
        48,
        Math.min(
          245,
          baseRoughByte +
            Math.round(
              (latewoodIntensity - 0.5) * 55 +
              earlywoodRough * 45 +
              poreRoughness * 40 -
              raySmooth * 30 +
              (microPore - 0.5) * 25
            )
        )
      );
      roughData.data[idx] = roughVal;
      roughData.data[idx + 1] = roughVal;
      roughData.data[idx + 2] = roughVal;
      roughData.data[idx + 3] = 255;

      // --- Height field for normal map ---
      heightField[y * size + x] =
        0.5 +
        (fineFiber - 0.5) * 0.42 +
        (vesselPore - 0.5) * 0.18 -
        ringSharp * 0.3 +
        raySharp * 0.15 -
        (microPore > 0.75 ? 0.12 : 0);
    }
  }

  albedoCtx.putImageData(albedoData, 0, 0);
  roughCtx.putImageData(roughData, 0, 0);
  const normalCanvas = buildNormalCanvasFromHeight(heightField, size, 1.45);

  // --- End-grain: Concentric growth rings with pith, rays, and organic variation ---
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
      const organicWobble = fbm(dx * 4 + 10, dy * 4 + 10, seed + 41, 3) * 0.1;
      const rDist = dist + organicWobble;

      // Growth rings with varying width (earlywood/latewood)
      const ringWave = Math.sin(rDist * 52);
      const earlyEndMask = Math.max(0, 1 - Math.abs(ringWave) / 0.45);
      const lateEndIntensity = Math.pow(Math.max(0, Math.abs(ringWave) - 0.3) / 0.7, 1.8);
      const rings = earlyEndMask * 0.25 + lateEndIntensity * 0.85;

      const heartMask = Math.max(0, Math.min(1, (rDist - 0.55) * 3.2));
      const pithDark = Math.exp(-rDist * 11) * 0.5;
      
      // Medullary rays in end grain
      const rayEnd =
        Math.pow(
          Math.abs(Math.sin(angle * params.rayAngleFreq * 0.7 + smoothNoise2D(dx * 7, dy * 7, seed) * 2.5)),
          params.raySharpness
        ) * params.medullaryRayProminence * 1.2;

      // Knot in end grain
      let knotEndDark = 0;
      if (params.hasKnot) {
        const kdx = (dx / 2 + 0.5 - params.knotCenterX) * 2.2;
        const kdy = (dy / 2 + 0.5 - params.knotCenterY) * 0.65;
        const kd = Math.sqrt(kdx * kdx + kdy * kdy);
        if (kd < params.knotRadius * 1.5) {
          knotEndDark = Math.exp(-kd * 8) * 0.6;
        }
      }

      let r = lerpChannel(baseRgb[0], sapRgb[0], heartMask);
      let g = lerpChannel(baseRgb[1], sapRgb[1], heartMask);
      let b = lerpChannel(baseRgb[2], sapRgb[2], heartMask);

      const darken = Math.min(1, rings * 0.7 + rayEnd + pithDark + knotEndDark);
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
    tex.anisotropy = 8;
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

// --- Enhanced Bark Texture with 3D fissures ---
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

      // Deep bark fissures with vertical orientation
      const fissureLarge = fbm(nx * 18, ny * 2.5, 5.1, 4);
      const fissureMed = fbm(nx * 45, ny * 6, 13.7, 3);
      const fissureFine = smoothNoise2D(nx * 120, ny * 35, 29.3);
      
      // Horizontal cracking
      const crossCrack = smoothNoise2D(nx * 8, ny * 85, 41.2);
      
      const ridge = Math.pow(fissureLarge, 1.4) * 0.7 + Math.pow(fissureMed, 1.2) * 0.25 + fissureFine * 0.1;
      const cross = Math.pow(Math.max(0, crossCrack - 0.6), 2) * 0.3;

      const r = Math.round(42 + ridge * 72 + cross * 25 + (fissureFine - 0.5) * 15);
      const g = Math.round(28 + ridge * 52 + cross * 18 + (fissureFine - 0.5) * 11);
      const b = Math.round(18 + ridge * 35 + cross * 12 + (fissureFine - 0.5) * 8);

      data.data[idx] = Math.max(0, Math.min(255, r));
      data.data[idx + 1] = Math.max(0, Math.min(255, g));
      data.data[idx + 2] = Math.max(0, Math.min(255, b));
      data.data[idx + 3] = 255;

      heightField[y * size + x] = ridge * 0.9 + cross * 0.4 + fissureFine * 0.15;
    }
  }

  ctx.putImageData(data, 0, 0);
  const normalCanvas = buildNormalCanvasFromHeight(heightField, size, 2.5);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;

  barkCache = { map, normalMap };
  return barkCache;
}

export function getBrushedBrassMaterial(): THREE.MeshPhysicalMaterial {
  if (brushedBrassMaterial) return brushedBrassMaterial;
  brushedBrassMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#c8a363'),
    metalness: 0.88,
    roughness: 0.22,
    clearcoat: 0.15,
    clearcoatRoughness: 0.35,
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