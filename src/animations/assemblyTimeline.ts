export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function rangeProgress(progress: number, start: number, end: number): number {
  if (end <= start) return progress >= end ? 1 : 0;
  return clamp01((progress - start) / (end - start));
}

export function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutBack(t: number): number {
  const c = clamp01(t);
  const c1 = 1.35;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

export function easeOutElastic(t: number): number {
  const c = clamp01(t);
  const c4 = (2 * Math.PI) / 3;
  return c === 0 ? 0 : c === 1 ? 1 : Math.pow(2, -10 * c) * Math.sin((c * 10 - 0.75) * c4) + 1;
}

export function easeInOutQuart(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 8 * c * c * c * c : 1 - Math.pow(-2 * c + 2, 4) / 2;
}

export function easeOutQuart(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 4);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpVec3(
  out: [number, number, number],
  from: [number, number, number],
  to: [number, number, number],
  t: number
): [number, number, number] {
  out[0] = from[0] + (to[0] - from[0]) * t;
  out[1] = from[1] + (to[1] - from[1]) * t;
  out[2] = from[2] + (to[2] - from[2]) * t;
  return out;
}

// --- Advanced interpolation for cinematic motion ---

/** Smooth step with configurable edge smoothness */
export function smoothStep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Smoother step (Ken Perlin's improved version) */
export function smootherStep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/** Cubic Hermite spline for ultra-smooth interpolation */
export function cubicHermite(t: number, p0: number, p1: number, m0: number, m1: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * p1 + (t3 - t2) * m1;
}

/** Staggered progress for sequential animations */
export function staggeredProgress(
  progress: number,
  index: number,
  total: number,
  start: number,
  end: number,
  overlap = 0.15
): number {
  const itemDuration = (end - start) / total;
  const itemStart = start + index * itemDuration * (1 - overlap);
  const itemEnd = itemStart + itemDuration;
  return rangeProgress(progress, itemStart, itemEnd);
}

/** Wave progress for organic secondary motion */
export function waveProgress(progress: number, frequency: number, phase = 0, amplitude = 1): number {
  return amplitude * Math.sin(progress * Math.PI * 2 * frequency + phase);
}

/** Elastic settle for natural overshoot */
export function elasticSettle(progress: number, overshoot = 0.15, frequency = 6): number {
  const c = clamp01(progress);
  if (c >= 1) return 1;
  const t = 1 - c;
  return 1 - Math.pow(t, 3) * (1 + overshoot * Math.sin(t * Math.PI * frequency));
}

export interface KeyframePoint {
  t: number;
  value: number;
  inTangent?: number;
  outTangent?: number;
}

/** Catmull-Rom spline for smooth keyframe interpolation */
export function catmullRom(keyframes: KeyframePoint[], t: number): number {
  if (keyframes.length < 2) return keyframes[0]?.value ?? 0;
  if (t <= keyframes[0].t) return keyframes[0].value;
  if (t >= keyframes[keyframes.length - 1].t) return keyframes[keyframes.length - 1].value;

  // Find segment
  let i = 0;
  while (i < keyframes.length - 1 && keyframes[i + 1].t < t) i++;

  const k0 = keyframes[Math.max(0, i - 1)];
  const k1 = keyframes[i];
  const k2 = keyframes[i + 1];
  const k3 = keyframes[Math.min(keyframes.length - 1, i + 2)];

  const dt = k2.t - k1.t;
  const localT = dt > 0 ? (t - k1.t) / dt : 0;

  // Catmull-Rom interpolation
  const t2 = localT * localT;
  const t3 = t2 * localT;

  return (
    0.5 *
    ((2 * k1.value) +
     (-k0.value + k2.value) * localT +
     (2 * k0.value - 5 * k1.value + 4 * k2.value - k3.value) * t2 +
     (-k0.value + 3 * k1.value - 3 * k2.value + k3.value) * t3)
  );
}
