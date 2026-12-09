import * as THREE from 'three';
import {
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  lerp,
} from './assemblyTimeline';

export type Vec3Tuple = [number, number, number];

export interface WaypointPose {
  position: Vec3Tuple;
  rotation: Vec3Tuple;
}

export type ComponentCategory =
  | 'base'
  | 'frame'
  | 'walls'
  | 'reinforcement'
  | 'lid'
  | 'deck'
  | 'joinery'
  | 'hardware';

export interface AssemblyComponentSpec {
  id: string;
  label: string;
  category: ComponentCategory;
  /** Physical dimensions [width, height, depth] in meters — constant across assembly */
  size: Vec3Tuple;
  /** Phase 0 (0%): organized saw-milled staging pose on studio yard */
  rawPos: Vec3Tuple;
  rawRot: Vec3Tuple;
  /** Phase 1 (~15% / exploded preview): clearly separated pre-assembly bay */
  explodedPos: Vec3Tuple;
  explodedRot: Vec3Tuple;
  /** Validated assembled destination pose (zero unintended volume intersection) */
  finalPos: Vec3Tuple;
  finalRot: Vec3Tuple;
  /** Optional collision-safe clearance waypoints traversed within [startProgress..endProgress] */
  waypoints?: WaypointPose[];
  /** Normalized scroll window for assembly motion */
  startProgress: number;
  endProgress: number;
  /** End of raw->exploded lifting stage (default 0.15) */
  rawEnd?: number;
  /** Grain texture UV offset seed so adjacent boards never tile identically */
  uvShift?: number;
}

export interface EvaluatedComponentPose {
  id: string;
  label: string;
  size: Vec3Tuple;
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  rotationEuler: THREE.Euler;
}

export interface CollisionReportItem {
  idA: string;
  labelA: string;
  idB: string;
  labelB: string;
  /** Exact OBB overlap depth along separating axis of minimum penetration (meters) */
  penetrationDepth: number;
}

// Reusable math scratch objects (never allocate during R3F useFrame loops)
const _eulerA = new THREE.Euler(0, 0, 0, 'XYZ');
const _eulerB = new THREE.Euler(0, 0, 0, 'XYZ');
const _quatA = new THREE.Quaternion();
const _quatB = new THREE.Quaternion();
const _quatExploded = new THREE.Quaternion();
const _posA = new THREE.Vector3();
const _posB = new THREE.Vector3();
const _posExploded = new THREE.Vector3();

function scaledExplodedPos(
  spec: AssemblyComponentSpec,
  spreadScale: number,
  out: THREE.Vector3
): THREE.Vector3 {
  // Keep vertical clearance intact while scaling horizontal spread to fit narrow mobile viewports
  const s = clamp01(spreadScale <= 0 ? 1 : spreadScale);
  const hx = lerp(spec.finalPos[0], spec.explodedPos[0], s);
  const hz = lerp(spec.finalPos[2], spec.explodedPos[2], s);
  const hy = spec.explodedPos[1];
  return out.set(hx, hy, hz);
}

/**
 * Deterministically evaluates position and quaternion rotation for one component.
 * Identical (progress, explosionFactor, spreadScale) always produces bit-identical transforms.
 */
export function evaluateComponentPose(
  spec: AssemblyComponentSpec,
  progress: number,
  explosionFactor = 0,
  spreadScale = 1,
  outPos = new THREE.Vector3(),
  outQuat = new THREE.Quaternion()
): void {
  const p = clamp01(progress);
  const rawEnd = spec.rawEnd ?? 0.15;
  const spread = Math.max(0.65, Math.min(1.15, spreadScale));

  scaledExplodedPos(spec, spread, _posExploded);
  _eulerA.set(spec.explodedRot[0], spec.explodedRot[1], spec.explodedRot[2], 'XYZ');
  _quatExploded.setFromEuler(_eulerA);

  if (p <= 0) {
    outPos.set(
      lerp(0, spec.rawPos[0], Math.max(0.84, spread)),
      spec.rawPos[1],
      lerp(0, spec.rawPos[2], Math.max(0.84, spread))
    );
    _eulerA.set(spec.rawRot[0], spec.rawRot[1], spec.rawRot[2], 'XYZ');
    outQuat.setFromEuler(_eulerA);
  } else if (p < rawEnd) {
    const t = easeInOutCubic(clamp01(p / Math.max(1e-5, rawEnd)));
    _posA.set(
      lerp(0, spec.rawPos[0], Math.max(0.84, spread)),
      spec.rawPos[1],
      lerp(0, spec.rawPos[2], Math.max(0.84, spread))
    );
    _eulerA.set(spec.rawRot[0], spec.rawRot[1], spec.rawRot[2], 'XYZ');
    _quatA.setFromEuler(_eulerA);

    outPos.lerpVectors(_posA, _posExploded, t);
    outQuat.slerpQuaternions(_quatA, _quatExploded, t);
  } else if (p < spec.startProgress) {
    outPos.copy(_posExploded);
    outQuat.copy(_quatExploded);
  } else if (p < spec.endProgress) {
    const u = clamp01(
      (p - spec.startProgress) / Math.max(1e-5, spec.endProgress - spec.startProgress)
    );
    const waypoints = spec.waypoints;
    const numSegments = (waypoints?.length ?? 0) + 1;
    const rawSegPos = u * numSegments;
    const segIdx = Math.min(numSegments - 1, Math.floor(rawSegPos));
    const localU = rawSegPos - segIdx;
    // Soft landing curve with zero overshoot on seating into joints
    const easedT =
      segIdx === numSegments - 1 ? easeOutCubic(localU) : easeInOutCubic(localU);

    if (segIdx === 0) {
      _posA.copy(_posExploded);
      _quatA.copy(_quatExploded);
    } else {
      const wpPrev = waypoints![segIdx - 1];
      _posA.set(
        lerp(spec.finalPos[0], wpPrev.position[0], spread),
        wpPrev.position[1],
        lerp(spec.finalPos[2], wpPrev.position[2], spread)
      );
      _eulerA.set(wpPrev.rotation[0], wpPrev.rotation[1], wpPrev.rotation[2], 'XYZ');
      _quatA.setFromEuler(_eulerA);
    }

    if (segIdx === numSegments - 1) {
      _posB.set(spec.finalPos[0], spec.finalPos[1], spec.finalPos[2]);
      _eulerB.set(spec.finalRot[0], spec.finalRot[1], spec.finalRot[2], 'XYZ');
      _quatB.setFromEuler(_eulerB);
    } else {
      const wpNext = waypoints![segIdx];
      _posB.set(
        lerp(spec.finalPos[0], wpNext.position[0], spread),
        wpNext.position[1],
        lerp(spec.finalPos[2], wpNext.position[2], spread)
      );
      _eulerB.set(wpNext.rotation[0], wpNext.rotation[1], wpNext.rotation[2], 'XYZ');
      _quatB.setFromEuler(_eulerB);
    }

    outPos.lerpVectors(_posA, _posB, easedT);
    outQuat.slerpQuaternions(_quatA, _quatB, easedT);
  } else {
    outPos.set(spec.finalPos[0], spec.finalPos[1], spec.finalPos[2]);
    _eulerA.set(spec.finalRot[0], spec.finalRot[1], spec.finalRot[2], 'XYZ');
    outQuat.setFromEuler(_eulerA);
  }

  // Reversible exploded view override (used by 360° viewer toggle & smooth scene exit)
  if (explosionFactor > 0.0005) {
    const expT = easeOutCubic(clamp01(explosionFactor));
    outPos.lerp(_posExploded, expT);
    outQuat.slerp(_quatExploded, expT);
  }
}

/**
 * Convenience helper applying deterministic evaluation directly onto a Three.js Object3D mesh ref.
 */
export function applySpecTransformToMesh(
  mesh: THREE.Object3D | null | undefined,
  spec: AssemblyComponentSpec,
  progress: number,
  explosionFactor = 0,
  spreadScale = 1
): void {
  if (!mesh) return;
  evaluateComponentPose(
    spec,
    progress,
    explosionFactor,
    spreadScale,
    mesh.position,
    mesh.quaternion
  );
}

// --- Exact 3D OBB Separating Axis Theorem (SAT) Collision Detection ---

interface OBBData {
  id: string;
  label: string;
  center: THREE.Vector3;
  axes: [THREE.Vector3, THREE.Vector3, THREE.Vector3];
  half: [number, number, number];
}

const _satDiff = new THREE.Vector3();
const _satAxis = new THREE.Vector3();

function buildOBB(
  spec: AssemblyComponentSpec,
  progress: number,
  explosionFactor: number,
  spreadScale: number
): OBBData {
  const center = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  evaluateComponentPose(spec, progress, explosionFactor, spreadScale, center, quat);

  const ax = new THREE.Vector3(1, 0, 0).applyQuaternion(quat).normalize();
  const ay = new THREE.Vector3(0, 1, 0).applyQuaternion(quat).normalize();
  const az = new THREE.Vector3(0, 0, 1).applyQuaternion(quat).normalize();

  return {
    id: spec.id,
    label: spec.label,
    center,
    axes: [ax, ay, az],
    half: [spec.size[0] * 0.5, spec.size[1] * 0.5, spec.size[2] * 0.5],
  };
}

function testSATOverlap(a: OBBData, b: OBBData): number {
  _satDiff.subVectors(b.center, a.center);
  let minOverlap = Number.POSITIVE_INFINITY;

  const checkAxis = (axis: THREE.Vector3): boolean => {
    const lenSq = axis.lengthSq();
    if (lenSq < 1e-8) return true; // Parallel edge cross-product is degenerate, skip
    _satAxis.copy(axis).divideScalar(Math.sqrt(lenSq));

    const dist = Math.abs(_satDiff.dot(_satAxis));
    const projA =
      a.half[0] * Math.abs(a.axes[0].dot(_satAxis)) +
      a.half[1] * Math.abs(a.axes[1].dot(_satAxis)) +
      a.half[2] * Math.abs(a.axes[2].dot(_satAxis));
    const projB =
      b.half[0] * Math.abs(b.axes[0].dot(_satAxis)) +
      b.half[1] * Math.abs(b.axes[1].dot(_satAxis)) +
      b.half[2] * Math.abs(b.axes[2].dot(_satAxis));

    const overlap = projA + projB - dist;
    if (overlap <= 0) return false; // Separated on this axis
    if (overlap < minOverlap) minOverlap = overlap;
    return true;
  };

  for (let i = 0; i < 3; i++) {
    if (!checkAxis(a.axes[i])) return 0;
  }
  for (let j = 0; j < 3; j++) {
    if (!checkAxis(b.axes[j])) return 0;
  }
  const cross = new THREE.Vector3();
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      cross.crossVectors(a.axes[i], b.axes[j]);
      if (!checkAxis(cross)) return 0;
    }
  }

  return Number.isFinite(minOverlap) ? minOverlap : 0;
}

/**
 * Checks every component pair for unintended 3D intersection using Oriented Bounding Boxes (SAT).
 * Intentional flush timber contact (<= contactTolerance, default 2.5mm) is permitted;
 * deeper penetration is reported in meters.
 */
export function detectAssemblyCollisions(
  specs: AssemblyComponentSpec[],
  progress: number,
  explosionFactor = 0,
  spreadScale = 1,
  contactTolerance = 0.0025
): CollisionReportItem[] {
  const obbs = specs.map((spec) =>
    buildOBB(spec, progress, explosionFactor, spreadScale)
  );
  const collisions: CollisionReportItem[] = [];

  for (let i = 0; i < obbs.length; i++) {
    for (let j = i + 1; j < obbs.length; j++) {
      const penetration = testSATOverlap(obbs[i], obbs[j]);
      if (penetration > contactTolerance) {
        collisions.push({
          idA: obbs[i].id,
          labelA: obbs[i].label,
          idB: obbs[j].id,
          labelB: obbs[j].label,
          penetrationDepth: Number(penetration.toFixed(4)),
        });
      }
    }
  }

  return collisions;
}

/**
 * Evaluates all component poses for debug inspection / 3D wireframe bounding boxes.
 */
export function evaluateAllComponentPoses(
  specs: AssemblyComponentSpec[],
  progress: number,
  explosionFactor = 0,
  spreadScale = 1
): EvaluatedComponentPose[] {
  return specs.map((spec) => {
    const position = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    evaluateComponentPose(
      spec,
      progress,
      explosionFactor,
      spreadScale,
      position,
      quaternion
    );
    const rotationEuler = new THREE.Euler(0, 0, 0, 'XYZ').setFromQuaternion(quaternion);
    return {
      id: spec.id,
      label: spec.label,
      size: spec.size,
      position,
      quaternion,
      rotationEuler,
    };
  });
}

/**
 * Computes exact tight world bounding box [min, max, size, center] of a finished static product (progress = 1).
 */
export function computeAssembledBounds(specs: AssemblyComponentSpec[]): {
  size: Vec3Tuple;
  center: Vec3Tuple;
  min: Vec3Tuple;
  max: Vec3Tuple;
} {
  const box = new THREE.Box3();
  const temp = new THREE.Box3();
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();

  for (const spec of specs) {
    const obb = buildOBB(spec, 1, 0, 1);
    const hx =
      obb.half[0] * Math.abs(obb.axes[0].x) +
      obb.half[1] * Math.abs(obb.axes[1].x) +
      obb.half[2] * Math.abs(obb.axes[2].x);
    const hy =
      obb.half[0] * Math.abs(obb.axes[0].y) +
      obb.half[1] * Math.abs(obb.axes[1].y) +
      obb.half[2] * Math.abs(obb.axes[2].y);
    const hz =
      obb.half[0] * Math.abs(obb.axes[0].z) +
      obb.half[1] * Math.abs(obb.axes[1].z) +
      obb.half[2] * Math.abs(obb.axes[2].z);

    temp.min.set(obb.center.x - hx, obb.center.y - hy, obb.center.z - hz);
    temp.max.set(obb.center.x + hx, obb.center.y + hy, obb.center.z + hz);
    box.union(temp);
  }

  box.getSize(size);
  box.getCenter(center);

  return {
    size: [Number(size.x.toFixed(3)), Number(size.y.toFixed(3)), Number(size.z.toFixed(3))],
    center: [
      Number(center.x.toFixed(3)),
      Number(center.y.toFixed(3)),
      Number(center.z.toFixed(3)),
    ],
    min: [
      Number(box.min.x.toFixed(3)),
      Number(box.min.y.toFixed(3)),
      Number(box.min.z.toFixed(3)),
    ],
    max: [
      Number(box.max.x.toFixed(3)),
      Number(box.max.y.toFixed(3)),
      Number(box.max.z.toFixed(3)),
    ],
  };
}
