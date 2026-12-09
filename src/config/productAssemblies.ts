import {
  computeAssembledBounds,
  type AssemblyComponentSpec,
  type Vec3Tuple,
} from '../animations/deterministicAssembly';
import type { ModelType } from '../types';

// ============================================================================
// 1. WOODEN PACKAGING BOX (Hollow Industrial Box with Skids, Corner Posts,
//    External Battens, Open-Box Showcase Window 75-85%, and Removable Lid)
// ============================================================================
export function createPackagingBoxSpecs(): AssemblyComponentSpec[] {
  const L = 2.0;
  const W = 1.24;
  const beamH = 0.08;
  const beamW = 0.09;
  const baseT = 0.032;
  const wallT = 0.032;
  const wallH = 0.96;
  const postS = 0.065;
  const cleatT = 0.028;
  const cleatH = 0.068;
  const lidT = 0.032;
  const lidBattenH = 0.05;

  const yFloorTop = beamH + baseT; // 0.112
  const yWallMid = yFloorTop + wallH / 2; // 0.592
  const yWallTop = yFloorTop + wallH; // 1.072

  const specs: AssemblyComponentSpec[] = [];

  // 1a. 3 Base Skid Beams along X (Raw: central skids bay z in [-0.55..+0.55])
  const skidZs = [-(W / 2 - beamW / 2), 0, W / 2 - beamW / 2]; // [-0.575, 0, 0.575]
  skidZs.forEach((z, idx) => {
    const rawZ = (idx - 1) * 0.42;
    specs.push({
      id: `box-skid-${idx}`,
      label: `Base Skid Beam ${idx + 1}`,
      category: 'base',
      size: [L, beamH, beamW],
      rawPos: [0, beamH / 2, rawZ],
      rawRot: [0, 0, 0],
      explodedPos: [0, beamH / 2 + 0.02, z * 1.15],
      explodedRot: [0, 0, 0],
      waypoints: [
        { position: [0, beamH / 2 + 0.05, z], rotation: [0, 0, 0] },
      ],
      finalPos: [0, beamH / 2, z],
      finalRot: [0, 0, 0],
      startProgress: 0.15 + idx * 0.014,
      endProgress: 0.23 + idx * 0.01,
      uvShift: idx * 0.17,
    });
  });

  // 1b. 5 Bottom Base Planks (Raw: neat stacked timber pack at z=+1.35 within compact bay)
  const numBase = 5;
  const baseGap = 0.006;
  const basePlankW = (L - (numBase - 1) * baseGap) / numBase; // 0.3952
  for (let i = 0; i < numBase; i++) {
    const x = -L / 2 + basePlankW / 2 + i * (basePlankW + baseGap);
    const ty = beamH + baseT / 2;
    const rawX = (i - 2) * 0.50;
    specs.push({
      id: `box-base-plank-${i}`,
      label: `Bottom Deck Plank ${i + 1}`,
      category: 'base',
      size: [basePlankW, baseT, W],
      rawPos: [rawX, baseT / 2, 1.38],
      rawRot: [0, 0, 0],
      // Exploded strictly above skids inside center core (y = 0.42, z = 0)
      explodedPos: [x * 1.18, 0.42, 0],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [x, ty + 0.14, 0], rotation: [0, 0, 0] }],
      finalPos: [x, ty, 0],
      finalRot: [0, 0, 0],
      startProgress: 0.21 + i * 0.012,
      endProgress: 0.29 + i * 0.005,
      uvShift: 0.3 + i * 0.11,
    });
  }

  // 2. Front (+Z) and Rear (-Z) Full-Length Wall Panels (compact yard bay z=±1.38 stacked height)
  const frontRearZ = [W / 2 - wallT / 2, -(W / 2 - wallT / 2)]; // [+0.604, -0.604]
  frontRearZ.forEach((z, idx) => {
    const sign = idx === 0 ? 1 : -1;
    const label = idx === 0 ? 'Front Wall Panel (+Z)' : 'Rear Wall Panel (-Z)';
    specs.push({
      id: `box-wall-${idx === 0 ? 'front' : 'rear'}`,
      label,
      category: 'walls',
      size: [L, wallH, wallT],
      rawPos: [0, wallT / 2 + (sign > 0 ? 0.12 : 0), sign * 1.42],
      rawRot: [-sign * Math.PI / 2, 0, 0],
      explodedPos: [0, yWallMid + 0.08, sign * 1.68],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [0, yWallMid + 0.04, sign * 0.96], rotation: [0, 0, 0] }],
      finalPos: [0, yWallMid, z],
      finalRot: [0, 0, 0],
      startProgress: 0.3 + idx * 0.025,
      endProgress: 0.43 + idx * 0.02,
      uvShift: 0.55 + idx * 0.21,
    });
  });

  // 3. Left (-X) and Right (+X) Side Wall Panels (Raw: outer X flanks x=±1.72)
  const innerSideSpanZ = W - wallT * 2; // 1.176
  const leftRightX = [-(L / 2 - wallT / 2), L / 2 - wallT / 2]; // [-0.984, +0.984]
  leftRightX.forEach((x, idx) => {
    const sign = idx === 0 ? -1 : 1;
    const label = idx === 0 ? 'Left Side Wall (-X)' : 'Right Side Wall (+X)';
    specs.push({
      id: `box-wall-${idx === 0 ? 'left' : 'right'}`,
      label,
      category: 'walls',
      size: [wallT, wallH, innerSideSpanZ],
      rawPos: [sign * 2.05, wallT / 2, 0],
      rawRot: [0, 0, sign * Math.PI / 2],
      explodedPos: [sign * 1.98, yWallMid + 0.08, 0],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [sign * 1.25, yWallMid + 0.04, 0], rotation: [0, 0, 0] }],
      finalPos: [x, yWallMid, 0],
      finalRot: [0, 0, 0],
      startProgress: 0.45 + idx * 0.025,
      endProgress: 0.58 + idx * 0.02,
      uvShift: 0.72 + idx * 0.19,
    });
  });

  // 4a. 4 Interior Corner Posts (Raw: compact outer corners x=±1.68, z=±1.05)
  const postX = L / 2 - wallT - postS / 2; // 0.9355
  const postZ = W / 2 - wallT - postS / 2; // 0.5555
  const postCoords: [number, number][] = [
    [-postX, -postZ],
    [postX, -postZ],
    [-postX, postZ],
    [postX, postZ],
  ];
  postCoords.forEach(([px, pz], idx) => {
    const sx = px < 0 ? -1 : 1;
    const sz = pz < 0 ? -1 : 1;
    specs.push({
      id: `box-post-${idx}`,
      label: `Corner Support Post ${idx + 1}`,
      category: 'reinforcement',
      size: [postS, wallH, postS],
      rawPos: [sx * 2.15, postS / 2 + 0.06, sz * 1.25],
      rawRot: [0, 0, Math.PI / 2],
      explodedPos: [sx * 1.56, 1.56, sz * 1.16],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [px, 1.56, pz], rotation: [0, 0, 0] }],
      finalPos: [px, yWallMid, pz],
      finalRot: [0, 0, 0],
      startProgress: 0.6 + idx * 0.012,
      endProgress: 0.66 + idx * 0.008,
      uvShift: 0.12 + idx * 0.14,
    });
  });

  // 4b. Top Rim Cleats & External Vertical Battens (Raw: compact perimeter <=2.2m)
  const yCleat = yWallTop - cleatH / 2; // 1.038
  const frontRearCleatZ = W / 2 + cleatT / 2; // 0.634
  [-1, 1].forEach((sign, idx) => {
    specs.push({
      id: `box-cleat-${idx === 0 ? 'rear' : 'front'}`,
      label: `${idx === 0 ? 'Rear' : 'Front'} Top Rim Cleat`,
      category: 'reinforcement',
      size: [L, cleatH, cleatT],
      rawPos: [0, cleatH / 2, sign * 2.35],
      rawRot: [0, 0, 0],
      explodedPos: [0, yCleat + 0.25, sign * 2.02],
      explodedRot: [0, 0, 0],
      waypoints: [
        { position: [0, yCleat, sign * (frontRearCleatZ + 0.18)], rotation: [0, 0, 0] },
      ],
      finalPos: [0, yCleat, sign * frontRearCleatZ],
      finalRot: [0, 0, 0],
      startProgress: 0.66 + idx * 0.012,
      endProgress: 0.72 + idx * 0.008,
      uvShift: 0.41 + idx * 0.11,
    });
  });

  const leftRightCleatX = L / 2 + cleatT / 2; // 1.014
  [-1, 1].forEach((sign, idx) => {
    specs.push({
      id: `box-cleat-${idx === 0 ? 'left' : 'right'}`,
      label: `${idx === 0 ? 'Left' : 'Right'} Top Rim Cleat`,
      category: 'reinforcement',
      size: [cleatT, cleatH, W],
      rawPos: [sign * 2.72, cleatH / 2, 0],
      rawRot: [0, 0, 0],
      explodedPos: [sign * 2.38, yCleat + 0.25, 0],
      explodedRot: [0, 0, 0],
      waypoints: [
        { position: [sign * (leftRightCleatX + 0.18), yCleat, 0], rotation: [0, 0, 0] },
      ],
      finalPos: [sign * leftRightCleatX, yCleat, 0],
      finalRot: [0, 0, 0],
      startProgress: 0.68 + idx * 0.012,
      endProgress: 0.73 + idx * 0.008,
      uvShift: 0.62 + idx * 0.13,
    });
  });

  const extBattenH = wallH - cleatH; // 0.892
  const extBattenY = yFloorTop + extBattenH / 2; // 0.558
  [-1, 1].forEach((zSign, zIdx) => {
    [-0.52, 0.52].forEach((bx, xIdx) => {
      const i = zIdx * 2 + xIdx;
      specs.push({
        id: `box-ext-batten-${i}`,
        label: `Vertical Exterior Batten ${i + 1}`,
        category: 'reinforcement',
        size: [0.068, extBattenH, cleatT],
        rawPos: [bx * 1.15, cleatT / 2 + 0.22, zSign * 2.65],
        rawRot: [Math.PI / 2, 0, 0],
        explodedPos: [bx, extBattenY + 0.08, zSign * 2.02],
        explodedRot: [0, 0, 0],
        waypoints: [
          { position: [bx, extBattenY, zSign * (frontRearCleatZ + 0.18)], rotation: [0, 0, 0] },
        ],
        finalPos: [bx, extBattenY, zSign * frontRearCleatZ],
        finalRot: [0, 0, 0],
        startProgress: 0.69 + i * 0.008,
        endProgress: 0.742 + i * 0.002,
        uvShift: 0.25 + i * 0.09,
      });
    });
  });

  // 5. Open-Box Hold (0.75 -> 0.85)
  // 6. Removable Top Lid Planks (Raw: neat elevated lid rack at z = -1.35 + i*0.35, y = 0.25..0.45)
  const numLid = 4;
  const lidGap = 0.004;
  const lidPlankD = (W - (numLid - 1) * lidGap) / numLid; // 0.307
  const yLidPlank = yWallTop + lidT / 2; // 1.088
  for (let i = 0; i < numLid; i++) {
    const tz = -W / 2 + lidPlankD / 2 + i * (lidPlankD + lidGap);
    specs.push({
      id: `box-lid-plank-${i}`,
      label: `Top Lid Board ${i + 1}`,
      category: 'lid',
      size: [L, lidT, lidPlankD],
      rawPos: [0, 0.28 + i * 0.055, tz * 0.9 - 1.15],
      rawRot: [0, 0, 0],
      explodedPos: [0, 2.22, tz * 1.25],
      explodedRot: [0, 0, 0],
      waypoints: [
        { position: [0, yLidPlank + 0.34, tz], rotation: [0, 0, 0] },
        { position: [0, yLidPlank + 0.07, tz], rotation: [0, 0, 0] },
      ],
      finalPos: [0, yLidPlank, tz],
      finalRot: [0, 0, 0],
      startProgress: 0.85 + i * 0.008,
      endProgress: 0.895 + i * 0.004,
      uvShift: 0.14 + i * 0.23,
    });
  }

  // 7. 3 Cross Lid Battens (Raw: neat parallel bundle on Left X bay at x=-2.45+i*0.18, y=0.28)
  const lidBattenXs = [-0.68, 0, 0.68];
  const yLidBatten = yWallTop + lidT + lidBattenH / 2; // 1.129
  lidBattenXs.forEach((bx, idx) => {
    specs.push({
      id: `box-lid-batten-${idx}`,
      label: `Lid Cross Batten ${idx + 1}`,
      category: 'lid',
      size: [0.08, lidBattenH, W],
      rawPos: [-2.68 + idx * 0.22, 0.28, 0],
      rawRot: [0, 0, 0],
      explodedPos: [bx * 1.15, 2.58, 0],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [bx, yLidBatten + 0.28, 0], rotation: [0, 0, 0] }],
      finalPos: [bx, yLidBatten, 0],
      finalRot: [0, 0, 0],
      startProgress: 0.885 + idx * 0.007,
      endProgress: 0.918,
      uvShift: 0.44 + idx * 0.17,
    });
  });

  return specs;
}

// ============================================================================
// 2. THREE-SIDED INDIAN DOOR FRAME (CHAUKHAT) — STRICTLY NO DOOR SHUTTER
// ============================================================================
export function createDoorFrameSpecs(): AssemblyComponentSpec[] {
  const frameH = 2.06;
  const openHalfW = 0.43;
  const mainJambW = 0.068;
  const rabbetW = 0.032;
  const fullD = 0.075;
  const rabbetRearD = 0.043;
  const headH = 0.1;
  const headHornSpan = 1.32;
  const headFrontFasciaH = 0.068;
  const headFrontD = fullD - rabbetRearD; // 0.032

  const mainJambX = openHalfW + rabbetW + mainJambW / 2; // 0.496
  const rabbetJambX = openHalfW + rabbetW / 2; // 0.446
  const rearZ = -fullD / 2 + rabbetRearD / 2; // -0.016
  const frontZ = fullD / 2 - headFrontD / 2; // +0.0215

  const specs: AssemblyComponentSpec[] = [];

  [-1, 1].forEach((sign, idx) => {
    const label = idx === 0 ? 'Left Main Jamb (Vertical)' : 'Right Main Jamb (Vertical)';
    specs.push({
      id: `chaukhat-jamb-${idx === 0 ? 'left' : 'right'}`,
      label,
      category: 'frame',
      size: [mainJambW, frameH, fullD],
      rawPos: [sign * 1.15, fullD / 2, 0],
      rawRot: [Math.PI / 2, 0, 0],
      explodedPos: [sign * 0.92, frameH / 2 + 0.18, 0],
      explodedRot: [0, 0, 0],
      waypoints: [
        { position: [sign * 0.72, frameH / 2 + 0.04, 0], rotation: [0, 0, 0] },
        { position: [sign * (mainJambX + 0.08), frameH / 2, 0], rotation: [0, 0, 0] },
      ],
      finalPos: [sign * mainJambX, frameH / 2, 0],
      finalRot: [0, 0, 0],
      startProgress: 0.22 + idx * 0.03,
      endProgress: 0.46 + idx * 0.03,
      uvShift: idx * 0.22,
    });
  });

  [-1, 1].forEach((sign, idx) => {
    specs.push({
      id: `chaukhat-rebate-${idx === 0 ? 'left' : 'right'}`,
      label: `${idx === 0 ? 'Left' : 'Right'} Rebate Pocket Profile`,
      category: 'joinery',
      size: [rabbetW, frameH, rabbetRearD],
      rawPos: [sign * 0.85, rabbetRearD / 2, 0],
      rawRot: [Math.PI / 2, 0, 0],
      explodedPos: [sign * 0.34, frameH / 2 + 0.14, -0.52],
      explodedRot: [0, 0, 0],
      waypoints: [
        { position: [sign * rabbetJambX, frameH / 2, -0.22], rotation: [0, 0, 0] },
        { position: [sign * rabbetJambX, frameH / 2, rearZ - 0.04], rotation: [0, 0, 0] },
      ],
      finalPos: [sign * rabbetJambX, frameH / 2, rearZ],
      finalRot: [0, 0, 0],
      startProgress: 0.46 + idx * 0.025,
      endProgress: 0.6 + idx * 0.02,
      uvShift: 0.35 + idx * 0.15,
    });
  });

  specs.push({
    id: 'chaukhat-head-rear',
    label: 'Top Horned Head Beam (Rear Rebate Half)',
    category: 'frame',
    size: [headHornSpan, headH, rabbetRearD],
    rawPos: [0, rabbetRearD / 2, -1.35],
    rawRot: [Math.PI / 2, 0, 0],
    explodedPos: [0, frameH + 0.62, -0.22],
    explodedRot: [0, 0, 0],
    waypoints: [
      { position: [0, frameH + 0.34, rearZ], rotation: [0, 0, 0] },
      { position: [0, frameH + headH / 2 + 0.08, rearZ], rotation: [0, 0, 0] },
    ],
    finalPos: [0, frameH + headH / 2, rearZ],
    finalRot: [0, 0, 0],
    startProgress: 0.58,
    endProgress: 0.72,
    uvShift: 0.62,
  });

  specs.push({
    id: 'chaukhat-head-front',
    label: 'Top Head Fascia Step (+Z)',
    category: 'joinery',
    size: [headHornSpan, headFrontFasciaH, headFrontD],
    rawPos: [0, headFrontD / 2, 1.35],
    rawRot: [-Math.PI / 2, 0, 0],
    explodedPos: [0, frameH + 0.62, 0.36],
    explodedRot: [0, 0, 0],
    waypoints: [
      {
        position: [0, frameH + headH - headFrontFasciaH / 2 + 0.18, frontZ + 0.14],
        rotation: [0, 0, 0],
      },
      { position: [0, frameH + headH - headFrontFasciaH / 2, frontZ + 0.05], rotation: [0, 0, 0] },
    ],
    finalPos: [0, frameH + headH - headFrontFasciaH / 2, frontZ],
    finalRot: [0, 0, 0],
    startProgress: 0.64,
    endProgress: 0.77,
    uvShift: 0.78,
  });

  const holdfastYs = [0.36, 1.03, 1.7];
  const lugW = 0.11;
  const lugX = openHalfW + rabbetW + mainJambW + lugW / 2; // 0.585
  [-1, 1].forEach((sign, sIdx) => {
    holdfastYs.forEach((hy, yIdx) => {
      const i = sIdx * 3 + yIdx;
      specs.push({
        id: `chaukhat-holdfast-${i}`,
        label: `Masonry Holdfast Lug ${i + 1}`,
        category: 'hardware',
        size: [lugW, 0.042, 0.028],
        rawPos: [sign * 1.48, 0.014, -0.5 + yIdx * 0.5],
        rawRot: [0, 0, 0],
        explodedPos: [sign * 1.18, hy, 0.18],
        explodedRot: [0, 0, 0],
        waypoints: [{ position: [sign * (lugX + 0.14), hy, 0], rotation: [0, 0, 0] }],
        finalPos: [sign * lugX, hy, 0],
        finalRot: [0, 0, 0],
        startProgress: 0.76 + yIdx * 0.02 + sIdx * 0.01,
        endProgress: 0.86 + yIdx * 0.012,
        uvShift: 0.9,
      });
    });
  });

  return specs;
}

// ============================================================================
// 3. INDUSTRIAL WOODEN CRATE (Full 4-Wall Ventilated Crate + Top Collar)
// ============================================================================
export function createIndustrialCrateSpecs(): AssemblyComponentSpec[] {
  const L = 1.68;
  const W = 1.12;
  const beamH = 0.07;
  const beamW = 0.08;
  const deckT = 0.03;
  const postS = 0.06;
  const topRailH = 0.06;
  const slatT = 0.022;
  const slatH = 0.11;

  const yFloorTop = beamH + deckT; // 0.100
  const postH = 0.84;
  const yPostMid = yFloorTop + postH / 2; // 0.520
  const yTopRailMid = yFloorTop + postH + topRailH / 2; // 0.970

  const specs: AssemblyComponentSpec[] = [];

  // 1. 3 Bottom Skid Runners (Raw: center strip z in [-0.45..+0.45])
  const skidZs = [-(W / 2 - beamW / 2), 0, W / 2 - beamW / 2];
  skidZs.forEach((z, idx) => {
    specs.push({
      id: `crate-skid-${idx}`,
      label: `Crate Skid Beam ${idx + 1}`,
      category: 'base',
      size: [L, beamH, beamW],
      rawPos: [0, beamH / 2, (idx - 1) * 0.36],
      rawRot: [0, 0, 0],
      explodedPos: [0, beamH / 2 + 0.02, z * 1.18],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [0, beamH / 2 + 0.06, z], rotation: [0, 0, 0] }],
      finalPos: [0, beamH / 2, z],
      finalRot: [0, 0, 0],
      startProgress: 0.15 + idx * 0.015,
      endProgress: 0.24 + idx * 0.01,
      uvShift: idx * 0.16,
    });
  });

  // 2. 5 Floor Deck Boards (Raw: zCenter=+1.35 -> [0.79..1.91]; Exploded: z=0, y=0.38 above skids)
  const numDeck = 5;
  const dGap = 0.012;
  const deckW = (L - (numDeck - 1) * dGap) / numDeck; // 0.3264
  for (let i = 0; i < numDeck; i++) {
    const x = -L / 2 + deckW / 2 + i * (deckW + dGap);
    const ty = beamH + deckT / 2;
    specs.push({
      id: `crate-deck-${i}`,
      label: `Crate Base Deck Board ${i + 1}`,
      category: 'base',
      size: [deckW, deckT, W],
      rawPos: [(i - 2) * 0.4, deckT / 2, 1.35],
      rawRot: [0, 0, 0],
      explodedPos: [x * 1.24, 0.38, 0],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [x, ty + 0.12, 0], rotation: [0, 0, 0] }],
      finalPos: [x, ty, 0],
      finalRot: [0, 0, 0],
      startProgress: 0.22 + i * 0.012,
      endProgress: 0.31 + i * 0.008,
      uvShift: 0.2 + i * 0.13,
    });
  }

  // 3. 4 Vertical Corner Posts (Raw: laid at outer x=±1.72, z=±0.85; Exploded: clear corner towers)
  const postX = L / 2 - postS / 2; // 0.81
  const postZ = W / 2 - postS / 2; // 0.53
  const corners: [number, number][] = [
    [-postX, -postZ],
    [postX, -postZ],
    [-postX, postZ],
    [postX, postZ],
  ];
  corners.forEach(([px, pz], idx) => {
    const sx = px < 0 ? -1 : 1;
    const sz = pz < 0 ? -1 : 1;
    specs.push({
      id: `crate-post-${idx}`,
      label: `Corner Vertical Post ${idx + 1}`,
      category: 'frame',
      size: [postS, postH, postS],
      rawPos: [sx * 1.68, postS / 2, sz * 0.85],
      rawRot: [0, 0, Math.PI / 2],
      explodedPos: [sx * 1.24, yPostMid + 0.15, sz * 0.88],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [px, yPostMid + 0.12, pz], rotation: [0, 0, 0] }],
      finalPos: [px, yPostMid, pz],
      finalRot: [0, 0, 0],
      startProgress: 0.33 + idx * 0.018,
      endProgress: 0.44 + idx * 0.015,
      uvShift: 0.45 + idx * 0.11,
    });
  });

  // 4. 4 Top Collar Frame Beams (Raw: outside Z walls; Exploded: y=1.52 clear above deck & slats!)
  [-1, 1].forEach((zSign, idx) => {
    specs.push({
      id: `crate-top-z-${idx}`,
      label: `Top ${zSign > 0 ? 'Front' : 'Rear'} Collar Rail`,
      category: 'frame',
      size: [L, topRailH, postS],
      rawPos: [0, topRailH / 2, zSign > 0 ? 2.18 : -1.08],
      rawRot: [0, 0, 0],
      explodedPos: [0, 1.56, zSign * 0.82],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [0, yTopRailMid + 0.18, zSign * postZ], rotation: [0, 0, 0] }],
      finalPos: [0, yTopRailMid, zSign * postZ],
      finalRot: [0, 0, 0],
      startProgress: 0.46 + idx * 0.018,
      endProgress: 0.56 + idx * 0.015,
      uvShift: 0.33 + idx * 0.18,
    });
  });

  [-1, 1].forEach((xSign, idx) => {
    specs.push({
      id: `crate-top-x-${idx}`,
      label: `Top ${xSign > 0 ? 'Right' : 'Left'} Collar Rail`,
      category: 'frame',
      size: [postS, topRailH, W - postS * 2],
      rawPos: [xSign * 1.48, topRailH / 2, 0],
      rawRot: [0, 0, 0],
      explodedPos: [xSign * 1.18, 1.56, 0],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [xSign * postX, yTopRailMid + 0.18, 0], rotation: [0, 0, 0] }],
      finalPos: [xSign * postX, yTopRailMid, 0],
      finalRot: [0, 0, 0],
      startProgress: 0.5 + idx * 0.018,
      endProgress: 0.59 + idx * 0.015,
      uvShift: 0.61 + idx * 0.12,
    });
  });

  // 5. All 4 Exterior Ventilated Slat Walls (non-overlapping in raw & exploded bays!)
  const slatYs = [0.21, 0.42, 0.63, 0.84];
  const fbSlatZ = W / 2 + slatT / 2; // 0.571
  const lrSlatX = L / 2 + slatT / 2; // 0.851

  // Front (+Z: raw z in 2.48..3.15) and Rear (-Z: raw z in -1.35..-2.05)
  [-1, 1].forEach((zSign, sideIdx) => {
    slatYs.forEach((sy, yIdx) => {
      const rawZ = zSign > 0 ? 2.48 + yIdx * 0.19 : -1.35 - yIdx * 0.19;
      specs.push({
        id: `crate-slat-z-${sideIdx}-${yIdx}`,
        label: `${zSign > 0 ? 'Front' : 'Rear'} Slat ${yIdx + 1}`,
        category: 'walls',
        size: [L, slatH, slatT],
        rawPos: [0, slatT / 2, rawZ],
        rawRot: [Math.PI / 2, 0, 0],
        explodedPos: [0, sy, zSign * 1.42],
        explodedRot: [0, 0, 0],
        waypoints: [{ position: [0, sy, zSign * (fbSlatZ + 0.2)], rotation: [0, 0, 0] }],
        finalPos: [0, sy, zSign * fbSlatZ],
        finalRot: [0, 0, 0],
        startProgress: 0.58 + yIdx * 0.02 + sideIdx * 0.015,
        endProgress: 0.72 + yIdx * 0.015 + sideIdx * 0.01,
        uvShift: 0.1 + yIdx * 0.21 + sideIdx * 0.07,
      });
    });
  });

  // Left (-X: raw x in -2.35..-3.05) and Right (+X: raw x in +2.35..+3.05)
  [-1, 1].forEach((xSign, sideIdx) => {
    slatYs.forEach((sy, yIdx) => {
      specs.push({
        id: `crate-slat-x-${sideIdx}-${yIdx}`,
        label: `${xSign > 0 ? 'Right' : 'Left'} Slat ${yIdx + 1}`,
        category: 'walls',
        size: [slatT, slatH, W],
        rawPos: [xSign * (2.35 + yIdx * 0.19), slatT / 2, 0],
        rawRot: [0, 0, Math.PI / 2],
        explodedPos: [xSign * 1.62, sy, 0],
        explodedRot: [0, 0, 0],
        waypoints: [{ position: [xSign * (lrSlatX + 0.2), sy, 0], rotation: [0, 0, 0] }],
        finalPos: [xSign * lrSlatX, sy, 0],
        finalRot: [0, 0, 0],
        startProgress: 0.68 + yIdx * 0.02 + sideIdx * 0.015,
        endProgress: 0.84 + yIdx * 0.012 + sideIdx * 0.01,
        uvShift: 0.18 + yIdx * 0.19 + sideIdx * 0.09,
      });
    });
  });

  return specs;
}

// ============================================================================
// 4. WOODEN PALLET (Flat Horizontal Top Deck + 3 Perpendicular Stringers + Bottom Skids)
// ============================================================================
export function createWoodenPalletSpecs(): AssemblyComponentSpec[] {
  const L = 1.2;
  const W = 1.0;
  const deckT = 0.022;
  const stringerH = 0.1;
  const stringerW = 0.075;
  const bottomW = 0.11;
  const leadD = 0.12;
  const innerD = 0.095;

  const yBotDeck = deckT / 2; // 0.011
  const yStringer = deckT + stringerH / 2; // 0.072
  const yTopDeck = deckT + stringerH + deckT / 2; // 0.133 (ALL FLAT!)

  const specs: AssemblyComponentSpec[] = [];

  // 1. 3 Bottom Skid Deck Boards along X (raw: z = -0.36..+0.36? Shift cleanly to z = -0.70, -0.50, -0.30)
  const botZs = [-(W / 2 - bottomW / 2), 0, W / 2 - bottomW / 2]; // [-0.445, 0, 0.445]
  botZs.forEach((bz, idx) => {
    specs.push({
      id: `pallet-bot-${idx}`,
      label: `Bottom Runner Board ${idx + 1}`,
      category: 'base',
      size: [L, deckT, bottomW],
      rawPos: [0, deckT / 2, -0.52 + idx * 0.22],
      rawRot: [0, 0, 0],
      explodedPos: [0, yBotDeck + 0.02, bz * 1.35],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [0, yBotDeck + 0.03, bz], rotation: [0, 0, 0] }],
      finalPos: [0, yBotDeck, bz],
      finalRot: [0, 0, 0],
      startProgress: 0.15 + idx * 0.015,
      endProgress: 0.27 + idx * 0.015,
      uvShift: idx * 0.23,
    });
  });

  // 2. 3 Load-Bearing Stringers along Z (Raw: +Z deck bay z = +0.68 -> span [+0.18..+1.18])
  const stringerXs = [-(L / 2 - stringerW / 2), 0, L / 2 - stringerW / 2];
  stringerXs.forEach((sx, idx) => {
    specs.push({
      id: `pallet-stringer-${idx}`,
      label: `Structural Stringer ${idx + 1}`,
      category: 'frame',
      size: [stringerW, stringerH, W],
      rawPos: [-0.45 + idx * 0.45, stringerH / 2, 0.68],
      rawRot: [0, 0, 0],
      explodedPos: [sx * 1.35, 0.34, 0],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [sx, yStringer + 0.09, 0], rotation: [0, 0, 0] }],
      finalPos: [sx, yStringer, 0],
      finalRot: [0, 0, 0],
      startProgress: 0.3 + idx * 0.025,
      endProgress: 0.46 + idx * 0.02,
      uvShift: 0.42 + idx * 0.15,
    });
  });

  // 3. 5 Inner Top Deck Boards along X — ALL FLAT ON yTopDeck = 0.133!
  // Raw: well clear behind bottom runners (z in -1.75..-1.05)
  const innerZs = [-0.28, -0.14, 0, 0.14, 0.28];
  innerZs.forEach((tz, idx) => {
    specs.push({
      id: `pallet-top-inner-${idx}`,
      label: `Top Deck Plank ${idx + 1}`,
      category: 'deck',
      size: [L, deckT, innerD],
      rawPos: [0, deckT / 2, -1.75 + idx * 0.16],
      rawRot: [0, 0, 0],
      explodedPos: [0, 0.62, tz * 1.48],
      explodedRot: [0, 0, 0],
      waypoints: [
        { position: [0, yTopDeck + 0.18, tz], rotation: [0, 0, 0] },
        { position: [0, yTopDeck + 0.04, tz], rotation: [0, 0, 0] },
      ],
      finalPos: [0, yTopDeck, tz],
      finalRot: [0, 0, 0],
      startProgress: 0.48 + idx * 0.022,
      endProgress: 0.68 + idx * 0.015,
      uvShift: 0.15 + idx * 0.19,
    });
  });

  // 4. 2 Wider Lead Edge Top Boards (Raw: z = +1.45 & -2.05)
  const leadZs = [-(W / 2 - leadD / 2), W / 2 - leadD / 2]; // [-0.44, +0.44]
  leadZs.forEach((lz, idx) => {
    specs.push({
      id: `pallet-top-lead-${idx}`,
      label: `Chamfered Lead Edge Board ${idx + 1}`,
      category: 'deck',
      size: [L, deckT, leadD],
      rawPos: [0, deckT / 2, idx === 0 ? -2.05 : 1.55],
      rawRot: [0, 0, 0],
      explodedPos: [0, 0.72, lz * 1.65],
      explodedRot: [0, 0, 0],
      waypoints: [
        { position: [0, yTopDeck + 0.14, lz * 1.12], rotation: [0, 0, 0] },
      ],
      finalPos: [0, yTopDeck, lz],
      finalRot: [0, 0, 0],
      startProgress: 0.72 + idx * 0.03,
      endProgress: 0.86 + idx * 0.02,
      uvShift: 0.77 + idx * 0.11,
    });
  });

  return specs;
}

// ============================================================================
// 5. WOODEN WINDOW FRAME (Casement Horned Frame with Glazing Rebate & Mullion)
// ============================================================================
export function createWindowFrameSpecs(): AssemblyComponentSpec[] {
  const sillH = 0.08;
  const fullD = 0.07;
  const rearD = 0.045;
  const frontD = fullD - rearD; // 0.025
  const fasciaH = 0.056;
  const spanHorn = 1.42;
  const openingInnerH = 1.08;
  const jambMainW = 0.056;
  const jambRabbetW = 0.024;
  const jambOuterX = 0.6;
  const mullionCoreW = 0.036;
  const mullionStopW = 0.016;

  const rearZ = -fullD / 2 + rearD / 2; // -0.0125
  const frontZ = fullD / 2 - frontD / 2; // +0.0225
  const yJambMid = sillH + openingInnerH / 2; // 0.62
  const yHeadBase = sillH + openingInnerH; // 1.16

  const specs: AssemblyComponentSpec[] = [];

  specs.push({
    id: 'win-sill-rear',
    label: 'Bottom Sill Beam (Rear Pocket)',
    category: 'base',
    size: [spanHorn, sillH, rearD],
    rawPos: [0, rearD / 2, -0.78],
    rawRot: [Math.PI / 2, 0, 0],
    explodedPos: [0, 0.05, -0.82],
    explodedRot: [0, 0, 0],
    waypoints: [{ position: [0, sillH / 2 + 0.06, rearZ], rotation: [0, 0, 0] }],
    finalPos: [0, sillH / 2, rearZ],
    finalRot: [0, 0, 0],
    startProgress: 0.16,
    endProgress: 0.3,
    uvShift: 0.1,
  });

  specs.push({
    id: 'win-sill-front',
    label: 'Front Sloped Drip Lip (+Z)',
    category: 'joinery',
    size: [spanHorn, fasciaH, frontD],
    rawPos: [0, frontD / 2, 0.85],
    rawRot: [-Math.PI / 2, 0, 0],
    explodedPos: [0, 0.1, 0.42],
    explodedRot: [0, 0, 0],
    waypoints: [{ position: [0, fasciaH / 2, frontZ + 0.12], rotation: [0, 0, 0] }],
    finalPos: [0, fasciaH / 2, frontZ],
    finalRot: [0, 0, 0],
    startProgress: 0.22,
    endProgress: 0.35,
    uvShift: 0.24,
  });

  const mainJambX = jambOuterX - jambMainW / 2; // 0.572
  const rabbetJambX = jambOuterX - jambMainW - jambRabbetW / 2; // 0.532
  [-1, 1].forEach((sign, idx) => {
    specs.push({
      id: `win-jamb-${idx}`,
      label: `${sign < 0 ? 'Left' : 'Right'} Casement Jamb`,
      category: 'frame',
      size: [jambMainW, openingInnerH, fullD],
      rawPos: [sign * 1.15, fullD / 2, 0],
      rawRot: [Math.PI / 2, 0, 0],
      explodedPos: [sign * 0.92, yJambMid + 0.16, 0],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [sign * (mainJambX + 0.12), yJambMid, 0], rotation: [0, 0, 0] }],
      finalPos: [sign * mainJambX, yJambMid, 0],
      finalRot: [0, 0, 0],
      startProgress: 0.34 + idx * 0.03,
      endProgress: 0.5 + idx * 0.03,
      uvShift: 0.38 + idx * 0.14,
    });

    specs.push({
      id: `win-jamb-rebate-${idx}`,
      label: `${sign < 0 ? 'Left' : 'Right'} Glazing Rebate`,
      category: 'joinery',
      size: [jambRabbetW, openingInnerH, rearD],
      rawPos: [sign * 0.92, rearD / 2, 0],
      rawRot: [Math.PI / 2, 0, 0],
      // Keep above sill & outside rear sill pocket!
      explodedPos: [sign * 0.56, yJambMid + 0.2, -0.42],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [sign * rabbetJambX, yJambMid, rearZ - 0.12], rotation: [0, 0, 0] }],
      finalPos: [sign * rabbetJambX, yJambMid, rearZ],
      finalRot: [0, 0, 0],
      startProgress: 0.46 + idx * 0.025,
      endProgress: 0.6 + idx * 0.02,
      uvShift: 0.52 + idx * 0.16,
    });
  });

  specs.push({
    id: 'win-mullion-core',
    label: 'Center Vertical Mullion Stile',
    category: 'frame',
    size: [mullionCoreW, openingInnerH, fullD],
    rawPos: [0, fullD / 2, 0],
    rawRot: [Math.PI / 2, 0, 0],
    explodedPos: [0, yJambMid + 0.24, 0.38],
    explodedRot: [0, 0, 0],
    waypoints: [{ position: [0, yJambMid, 0.18], rotation: [0, 0, 0] }],
    finalPos: [0, yJambMid, 0],
    finalRot: [0, 0, 0],
    startProgress: 0.54,
    endProgress: 0.68,
    uvShift: 0.69,
  });

  [-1, 1].forEach((sign, idx) => {
    const sx = sign * (mullionCoreW / 2 + mullionStopW / 2); // ±0.026
    specs.push({
      id: `win-mullion-stop-${idx}`,
      label: `Mullion ${sign < 0 ? 'Left' : 'Right'} Glazing Stop`,
      category: 'joinery',
      size: [mullionStopW, openingInnerH, rearD],
      rawPos: [sign * 0.25, rearD / 2, 0],
      rawRot: [Math.PI / 2, 0, 0],
      explodedPos: [sx * 4, yJambMid + 0.2, -0.42],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [sx, yJambMid, rearZ - 0.12], rotation: [0, 0, 0] }],
      finalPos: [sx, yJambMid, rearZ],
      finalRot: [0, 0, 0],
      startProgress: 0.6 + idx * 0.02,
      endProgress: 0.72 + idx * 0.015,
      uvShift: 0.78 + idx * 0.1,
    });
  });

  specs.push({
    id: 'win-head-rear',
    label: 'Top Horned Head Beam (Rear)',
    category: 'frame',
    size: [spanHorn, sillH, rearD],
    rawPos: [0, rearD / 2, -1.08],
    rawRot: [Math.PI / 2, 0, 0],
    explodedPos: [0, yHeadBase + 0.48, -0.22],
    explodedRot: [0, 0, 0],
    waypoints: [{ position: [0, yHeadBase + sillH / 2 + 0.12, rearZ], rotation: [0, 0, 0] }],
    finalPos: [0, yHeadBase + sillH / 2, rearZ],
    finalRot: [0, 0, 0],
    startProgress: 0.68,
    endProgress: 0.8,
    uvShift: 0.84,
  });

  specs.push({
    id: 'win-head-front',
    label: 'Top Head Glazing Fascia (+Z)',
    category: 'joinery',
    size: [spanHorn, fasciaH, frontD],
    rawPos: [0, frontD / 2, 1.15],
    rawRot: [-Math.PI / 2, 0, 0],
    explodedPos: [0, yHeadBase + 0.48, 0.34],
    explodedRot: [0, 0, 0],
    waypoints: [
      { position: [0, yHeadBase + sillH - fasciaH / 2, frontZ + 0.14], rotation: [0, 0, 0] },
    ],
    finalPos: [0, yHeadBase + sillH - fasciaH / 2, frontZ],
    finalRot: [0, 0, 0],
    startProgress: 0.73,
    endProgress: 0.85,
    uvShift: 0.91,
  });

  // Sill Drainage Weep Blocks cleanly forward/lower of mullion exploded zone (z = +0.74, y = 0.06)
  [-0.42, 0, 0.42].forEach((wx, idx) => {
    specs.push({
      id: `win-weep-${idx}`,
      label: `Sill Drainage Weep Block ${idx + 1}`,
      category: 'hardware',
      size: [0.06, 0.014, 0.016],
      rawPos: [wx, 0.007, 1.42],
      rawRot: [0, 0, 0],
      explodedPos: [wx, 0.063, 0.72],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [wx, fasciaH + 0.05, frontZ + 0.15], rotation: [0, 0, 0] }],
      finalPos: [wx, fasciaH + 0.007, frontZ],
      finalRot: [0, 0, 0],
      startProgress: 0.8 + idx * 0.02,
      endProgress: 0.89 + idx * 0.01,
      uvShift: 0.95,
    });
  });

  return specs;
}

// ============================================================================
// 6. CUSTOM INDUSTRIAL PACKAGING (Heavy Machinery Braced Cage, Fork Sleeves & Lid)
// ============================================================================
export function createCustomPackagingSpecs(): AssemblyComponentSpec[] {
  const L = 2.2;
  const W = 1.4;
  const skidH = 0.09;
  const skidW = 0.12;
  const deckT = 0.035;
  const postS = 0.08;
  const postH = 1.04;
  const railH = 0.06;
  const panelT = 0.028;
  const braceT = 0.028;
  const lidT = 0.03;

  const yFloorTop = skidH + deckT; // 0.125
  const yPostMid = yFloorTop + postH / 2; // 0.645
  const yWallTop = yFloorTop + postH; // 1.165

  const specs: AssemblyComponentSpec[] = [];

  // 1. 3 Heavy Skids (Raw: central z in [-0.60..+0.60])
  const skidZs = [-(W / 2 - skidW / 2), 0, W / 2 - skidW / 2]; // [-0.64, 0, 0.64]
  skidZs.forEach((sz, idx) => {
    specs.push({
      id: `custom-skid-${idx}`,
      label: `Heavy Duty Base Skid ${idx + 1}`,
      category: 'base',
      size: [L, skidH, skidW],
      rawPos: [0, skidH / 2, (idx - 1) * 0.56],
      rawRot: [0, 0, 0],
      explodedPos: [0, skidH / 2 + 0.02, sz * 1.15],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [0, skidH / 2 + 0.06, sz], rotation: [0, 0, 0] }],
      finalPos: [0, skidH / 2, sz],
      finalRot: [0, 0, 0],
      startProgress: 0.15 + idx * 0.012,
      endProgress: 0.24 + idx * 0.01,
      uvShift: idx * 0.17,
    });
  });

  // 4 Forklift Entry Sleeves in exact open channels between skids (`z = ±0.28`)
  [-0.52, 0.52].forEach((fx, xi) => {
    [-0.28, 0.28].forEach((fz, zi) => {
      const i = xi * 2 + zi;
      specs.push({
        id: `custom-fork-sleeve-${i}`,
        label: `Forklift Entry Spacer ${i + 1}`,
        category: 'hardware',
        size: [0.16, skidH, 0.12],
        rawPos: [fx, skidH / 2, fz],
        rawRot: [0, 0, 0],
        explodedPos: [fx * 1.15, skidH / 2 + 0.16, fz * 1.2],
        explodedRot: [0, 0, 0],
        waypoints: [{ position: [fx, skidH / 2 + 0.05, fz * 1.14], rotation: [0, 0, 0] }],
        finalPos: [fx, skidH / 2, fz * (0.32 / 0.28)], // ±0.32
        finalRot: [0, 0, 0],
        startProgress: 0.2 + i * 0.01,
        endProgress: 0.28 + i * 0.008,
        uvShift: 0.85,
      });
    });
  });

  // 2. 6 Floor Deck Planks (Raw: zCenter=+1.65 -> z: [0.95..2.35]; Exploded: centered above skids at y=0.45)
  const numDeck = 6;
  const dGap = 0.006;
  const deckW = (L - (numDeck - 1) * dGap) / numDeck; // 0.3617
  for (let i = 0; i < numDeck; i++) {
    const x = -L / 2 + deckW / 2 + i * (deckW + dGap);
    const ty = skidH + deckT / 2;
    specs.push({
      id: `custom-deck-${i}`,
      label: `Machinery Deck Plank ${i + 1}`,
      category: 'base',
      size: [deckW, deckT, W],
      rawPos: [-1.15 + i * 0.46, deckT / 2, 1.65],
      rawRot: [0, 0, 0],
      explodedPos: [x * 1.18, 0.45, 0],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [x, ty + 0.12, 0], rotation: [0, 0, 0] }],
      finalPos: [x, ty, 0],
      finalRot: [0, 0, 0],
      startProgress: 0.25 + i * 0.01,
      endProgress: 0.34 + i * 0.008,
      uvShift: 0.2 + i * 0.11,
    });
  }

  // 3. 4 Corner Posts & 4 Perimeter Top Collar Rails
  const postX = L / 2 - postS / 2; // 1.06
  const postZ = W / 2 - postS / 2; // 0.66
  const corners: [number, number][] = [
    [-postX, -postZ],
    [postX, -postZ],
    [-postX, postZ],
    [postX, postZ],
  ];
  corners.forEach(([px, pz], idx) => {
    const sx = px < 0 ? -1 : 1;
    const sz = pz < 0 ? -1 : 1;
    specs.push({
      id: `custom-post-${idx}`,
      label: `Frame Upright Post ${idx + 1}`,
      category: 'frame',
      size: [postS, postH, postS],
      rawPos: [sx * 2.08, postS / 2, sz * 1.05],
      rawRot: [0, 0, Math.PI / 2],
      explodedPos: [sx * 1.52, yPostMid + 0.14, sz * 1.04],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [px, yPostMid + 0.12, pz], rotation: [0, 0, 0] }],
      finalPos: [px, yPostMid, pz],
      finalRot: [0, 0, 0],
      startProgress: 0.36 + idx * 0.014,
      endProgress: 0.46 + idx * 0.01,
      uvShift: 0.4 + idx * 0.12,
    });
  });

  const yRailTop = yWallTop - railH / 2; // 1.135
  [-1, 1].forEach((zSign, idx) => {
    specs.push({
      id: `custom-rail-z-${idx}`,
      label: `${zSign > 0 ? 'Front' : 'Rear'} Upper Frame Beam`,
      category: 'frame',
      size: [L - postS * 2, railH, postS],
      rawPos: [0, railH / 2, zSign > 0 ? 2.85 : -1.25],
      rawRot: [0, 0, 0],
      explodedPos: [0, 1.62, zSign * 0.88],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [0, yRailTop + 0.16, zSign * postZ], rotation: [0, 0, 0] }],
      finalPos: [0, yRailTop, zSign * postZ],
      finalRot: [0, 0, 0],
      startProgress: 0.47 + idx * 0.015,
      endProgress: 0.55 + idx * 0.01,
      uvShift: 0.55 + idx * 0.12,
    });
  });

  [-1, 1].forEach((xSign, idx) => {
    specs.push({
      id: `custom-rail-x-${idx}`,
      label: `${xSign > 0 ? 'Right' : 'Left'} Upper Frame Beam`,
      category: 'frame',
      size: [postS, railH, W - postS * 2],
      rawPos: [xSign * 1.72, railH / 2, 0],
      rawRot: [0, 0, 0],
      explodedPos: [xSign * 1.48, 1.62, 0],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [xSign * postX, yRailTop + 0.16, 0], rotation: [0, 0, 0] }],
      finalPos: [xSign * postX, yRailTop, 0],
      finalRot: [0, 0, 0],
      startProgress: 0.49 + idx * 0.015,
      endProgress: 0.57 + idx * 0.01,
      uvShift: 0.65 + idx * 0.12,
    });
  });

  // 4. Exterior Hollow Wall Sheathing Panels outside frame (|z|=1.78, |x|=2.05)
  const fbPanelZ = W / 2 + panelT / 2; // 0.714
  [-1, 1].forEach((zSign, idx) => {
    specs.push({
      id: `custom-wall-z-${idx}`,
      label: `${zSign > 0 ? 'Front' : 'Rear'} Machinery Panel`,
      category: 'walls',
      size: [L, postH, panelT],
      rawPos: [0, panelT / 2, zSign > 0 ? 3.55 : -1.95],
      rawRot: [-zSign * Math.PI / 2, 0, 0],
      explodedPos: [0, yPostMid + 0.08, zSign * 1.82],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [0, yPostMid, zSign * (fbPanelZ + 0.18)], rotation: [0, 0, 0] }],
      finalPos: [0, yPostMid, zSign * fbPanelZ],
      finalRot: [0, 0, 0],
      startProgress: 0.56 + idx * 0.02,
      endProgress: 0.66 + idx * 0.015,
      uvShift: 0.28 + idx * 0.18,
    });
  });

  const lrPanelX = L / 2 + panelT / 2; // 1.114
  [-1, 1].forEach((xSign, idx) => {
    specs.push({
      id: `custom-wall-x-${idx}`,
      label: `${xSign > 0 ? 'Right' : 'Left'} Machinery Panel`,
      category: 'walls',
      size: [panelT, postH, W],
      rawPos: [xSign * 2.55, panelT / 2, 0],
      rawRot: [0, 0, xSign * Math.PI / 2],
      explodedPos: [xSign * 2.08, yPostMid + 0.08, 0],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [xSign * (lrPanelX + 0.18), yPostMid, 0], rotation: [0, 0, 0] }],
      finalPos: [xSign * lrPanelX, yPostMid, 0],
      finalRot: [0, 0, 0],
      startProgress: 0.62 + idx * 0.02,
      endProgress: 0.72 + idx * 0.015,
      uvShift: 0.5 + idx * 0.18,
    });
  });

  // 5. External Chevron/Truss Diagonal Braces + Stiffener strictly outside walls in radial Z (|z|=2.35)
  const braceZ = W / 2 + panelT + braceT / 2; // 0.742
  const diagAngle = Math.atan2(0.84, 0.88);
  [-1, 1].forEach((zSign, zIdx) => {
    specs.push({
      id: `custom-stiffener-${zIdx}`,
      label: `${zSign > 0 ? 'Front' : 'Rear'} Center Stiffener`,
      category: 'reinforcement',
      size: [0.06, postH, braceT],
      rawPos: [0, braceT / 2, zSign > 0 ? 5.25 : -3.55],
      rawRot: [Math.PI / 2, 0, 0],
      explodedPos: [0, yPostMid + 0.08, zSign * 2.38],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [0, yPostMid, zSign * (braceZ + 0.18)], rotation: [0, 0, 0] }],
      finalPos: [0, yPostMid, zSign * braceZ],
      finalRot: [0, 0, 0],
      startProgress: 0.72 + zIdx * 0.01,
      endProgress: 0.79 + zIdx * 0.008,
      uvShift: 0.4 + zIdx * 0.1,
    });

    [-1, 1].forEach((xSign, xIdx) => {
      const i = zIdx * 2 + xIdx;
      const rotZ = xSign * diagAngle;
      specs.push({
        id: `custom-diag-brace-${i}`,
        label: `${zSign > 0 ? 'Front' : 'Rear'} Diagonal Brace ${xIdx + 1}`,
        category: 'reinforcement',
        size: [1.14, 0.055, braceT],
        rawPos: [xSign * 0.82, braceT / 2, zSign > 0 ? 6.15 : -4.45],
        rawRot: [Math.PI / 2, 0, rotZ],
        explodedPos: [xSign * 0.58, yPostMid + 0.08, zSign * 2.38],
        explodedRot: [0, 0, rotZ],
        waypoints: [
          { position: [xSign * 0.54, yPostMid, zSign * (braceZ + 0.2)], rotation: [0, 0, rotZ] },
        ],
        finalPos: [xSign * 0.54, yPostMid, zSign * braceZ],
        finalRot: [0, 0, rotZ],
        startProgress: 0.74 + i * 0.008,
        endProgress: 0.82 + i * 0.006,
        uvShift: 0.15 + i * 0.18,
      });
    });
  });

  // 6. Animated Heavy Machinery Top Lid
  const numLid = 4;
  const lidGap = 0.004;
  const lidD = (W - (numLid - 1) * lidGap) / numLid; // 0.347
  const yLid = yWallTop + lidT / 2; // 1.180
  for (let i = 0; i < numLid; i++) {
    const lz = -W / 2 + lidD / 2 + i * (lidD + lidGap);
    specs.push({
      id: `custom-lid-${i}`,
      label: `Machinery Top Lid Panel ${i + 1}`,
      category: 'lid',
      size: [L, lidT, lidD],
      rawPos: [0, lidT / 2, -6.55 + i * 0.44],
      rawRot: [0, 0, 0],
      explodedPos: [0, 2.02, lz * 1.25],
      explodedRot: [0, 0, 0],
      waypoints: [
        { position: [0, yLid + 0.28, lz], rotation: [0, 0, 0] },
        { position: [0, yLid + 0.06, lz], rotation: [0, 0, 0] },
      ],
      finalPos: [0, yLid, lz],
      finalRot: [0, 0, 0],
      startProgress: 0.82 + i * 0.012,
      endProgress: 0.895 + i * 0.006,
      uvShift: 0.12 + i * 0.2,
    });
  }

  // 7. 4 Corner Lifting Bracket Lugs (Raw: outer sides; Exploded: y = 2.42 above lid)
  const liftY = yWallTop + lidT + 0.025;
  corners.forEach(([lx, lz], idx) => {
    const sx = lx < 0 ? -1 : 1;
    const sz = lz < 0 ? -1 : 1;
    specs.push({
      id: `custom-lift-lug-${idx}`,
      label: `Corner Hoist Bracket ${idx + 1}`,
      category: 'hardware',
      size: [0.1, 0.05, 0.08],
      rawPos: [sx * 2.1, 0.025, sz * 1.85],
      rawRot: [0, 0, 0],
      explodedPos: [sx * 1.35, 2.42, sz * 0.92],
      explodedRot: [0, 0, 0],
      waypoints: [{ position: [lx, liftY + 0.16, lz], rotation: [0, 0, 0] }],
      finalPos: [lx, liftY, lz],
      finalRot: [0, 0, 0],
      startProgress: 0.88 + idx * 0.008,
      endProgress: 0.925,
      uvShift: 0.92,
    });
  });

  return specs;
}

export type AssemblyProductModelType = Exclude<ModelType, 'timber-block'>;

export const PRODUCT_ASSEMBLY_SPECS: Record<
  AssemblyProductModelType,
  AssemblyComponentSpec[]
> = {
  'packaging-box': createPackagingBoxSpecs(),
  'industrial-crate': createIndustrialCrateSpecs(),
  'wooden-pallet': createWoodenPalletSpecs(),
  'door-frame': createDoorFrameSpecs(),
  'window-frame': createWindowFrameSpecs(),
  'custom-packaging': createCustomPackagingSpecs(),
};

export interface ProductBoundsSummary {
  size: Vec3Tuple;
  center: Vec3Tuple;
  min: Vec3Tuple;
  max: Vec3Tuple;
}

export const PRODUCT_ASSEMBLED_BOUNDS: Record<
  AssemblyProductModelType,
  ProductBoundsSummary
> = {
  'packaging-box': computeAssembledBounds(PRODUCT_ASSEMBLY_SPECS['packaging-box']),
  'industrial-crate': computeAssembledBounds(PRODUCT_ASSEMBLY_SPECS['industrial-crate']),
  'wooden-pallet': computeAssembledBounds(PRODUCT_ASSEMBLY_SPECS['wooden-pallet']),
  'door-frame': computeAssembledBounds(PRODUCT_ASSEMBLY_SPECS['door-frame']),
  'window-frame': computeAssembledBounds(PRODUCT_ASSEMBLY_SPECS['window-frame']),
  'custom-packaging': computeAssembledBounds(PRODUCT_ASSEMBLY_SPECS['custom-packaging']),
};
