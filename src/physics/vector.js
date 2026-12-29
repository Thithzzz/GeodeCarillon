/**
 * Immutable-friendly 2D vector arithmetic helpers.
 * All functions return fresh { x, y } objects unless explicitly suffixed with InPlace.
 */

export function vec(x = 0, y = 0) {
  return { x, y };
}

export function clone(v) {
  return { x: v.x, y: v.y };
}

export function add(a, b) {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function sub(a, b) {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function scale(v, s) {
  return { x: v.x * s, y: v.y * s };
}

export function addScaled(a, b, s) {
  return { x: a.x + b.x * s, y: a.y + b.y * s };
}

export function dot(a, b) {
  return a.x * b.x + a.y * b.y;
}

export function cross(a, b) {
  return a.x * b.y - a.y * b.x;
}

export function lengthSq(v) {
  return v.x * v.x + v.y * v.y;
}

export function length(v) {
  return Math.hypot(v.x, v.y);
}

export function distanceSq(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function normalize(v) {
  const len = Math.hypot(v.x, v.y);
  if (len <= 1e-9) {
    return { x: 0, y: 0 };
  }
  return { x: v.x / len, y: v.y / len };
}

export function perpendicular(v) {
  return { x: -v.y, y: v.x };
}

export function rotate(v, radians) {
  const c = Math.cos(radians);
  const s = Math.sin(radians);
  return {
    x: v.x * c - v.y * s,
    y: v.x * s + v.y * c,
  };
}

export function reflect(v, normal) {
  const d = 2 * dot(v, normal);
  return {
    x: v.x - d * normal.x,
    y: v.y - d * normal.y,
  };
}

export function lerpVec(a, b, t) {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

export function limit(v, maxLen) {
  const lenSq = v.x * v.x + v.y * v.y;
  if (lenSq <= maxLen * maxLen) {
    return { x: v.x, y: v.y };
  }
  const s = maxLen / Math.sqrt(lenSq);
  return { x: v.x * s, y: v.y * s };
}

export function closestPointOnSegment(p, a, b) {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const abLenSq = abx * abx + aby * aby;
  if (abLenSq <= 1e-9) {
    return { x: a.x, y: a.y, t: 0 };
  }
  const apx = p.x - a.x;
  const apy = p.y - a.y;
  const t = Math.max(0, Math.min(1, (apx * abx + apy * aby) / abLenSq));
  return { x: a.x + abx * t, y: a.y + aby * t, t };
}
