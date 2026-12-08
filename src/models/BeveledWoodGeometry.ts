import * as THREE from 'three';

const geometryCache = new Map<string, THREE.BufferGeometry>();

/**
 * Generates a beveled timber block/plank geometry with wood grain UVs
 * automatically aligned along the longest dimension of the piece.
 */
export function getBeveledTimberGeometry(
  width: number,
  height: number,
  depth: number,
  bevelSize = 0.012,
  uvShift = 0
): THREE.BufferGeometry {
  const w = Math.max(0.02, width);
  const h = Math.max(0.02, height);
  const d = Math.max(0.02, depth);
  const b = Math.min(bevelSize, w * 0.22, h * 0.22, d * 0.22);

  const key = `box-${w.toFixed(3)}-${h.toFixed(3)}-${d.toFixed(3)}-${b.toFixed(3)}-${uvShift.toFixed(2)}`;
  const cached = geometryCache.get(key);
  if (cached) return cached;

  // Extrude a rounded rectangle along Z, then center at origin
  const innerW = Math.max(0.004, w - b * 2);
  const innerH = Math.max(0.004, h - b * 2);
  const hw = innerW / 2;
  const hh = innerH / 2;

  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const extrudeDepth = Math.max(0.004, d - b * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: b,
    bevelThickness: b,
  });

  geo.center();
  alignWoodGrainUVs(geo, w, h, d, uvShift);
  geo.computeVertexNormals();

  geometryCache.set(key, geo);
  return geo;
}

/**
 * Recomputes box-projected UVs so that the texture V coordinate (vertical grain)
 * ALWAYS follows the longest axis of the wooden component.
 */
function alignWoodGrainUVs(
  geo: THREE.BufferGeometry,
  w: number,
  h: number,
  d: number,
  uvShift: number
): void {
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  if (!pos || !norm || !uv) return;

  const longest = w >= h && w >= d ? 'x' : h >= w && h >= d ? 'y' : 'z';

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));

    let u = 0;
    let v = 0;

    if (longest === 'x') {
      v = x * 0.48 + uvShift;
      u = ny > nz ? z * 0.8 + 0.5 : y * 0.8 + 0.5;
    } else if (longest === 'y') {
      v = y * 0.48 + uvShift;
      u = nx > nz ? z * 0.8 + 0.5 : x * 0.8 + 0.5;
    } else {
      v = z * 0.48 + uvShift;
      u = nx > ny ? y * 0.8 + 0.5 : x * 0.8 + 0.5;
    }

    uv.setXY(i, u + uvShift * 0.37, v);
  }

  uv.needsUpdate = true;
}

export function getTaperedLegGeometry(
  topWidth: number,
  bottomWidth: number,
  height: number,
  uvShift = 0
): THREE.BufferGeometry {
  const key = `taper-${topWidth.toFixed(3)}-${bottomWidth.toFixed(3)}-${height.toFixed(3)}-${uvShift.toFixed(2)}`;
  const cached = geometryCache.get(key);
  if (cached) return cached;

  const geo = new THREE.CylinderGeometry(
    topWidth * 0.68,
    bottomWidth * 0.68,
    height,
    8,
    1
  );
  // Rotate cylinder so flat faces align cleanly at 45° octagonal-square bevel
  geo.rotateY(Math.PI / 8);
  alignWoodGrainUVs(geo, topWidth, height, topWidth, uvShift);
  geo.computeVertexNormals();

  geometryCache.set(key, geo);
  return geo;
}

export function disposeCachedGeometries(): void {
  geometryCache.forEach((g) => g.dispose());
  geometryCache.clear();
}
