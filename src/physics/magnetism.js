/**
 * Magnetic dipole interaction model for crane head, polarized geodes, and coils.
 * Positive sign means attraction; negative sign means repulsion.
 */

import { CRANE_CONFIG, POLARITY } from '../core/constants.js';

export function getPolaritySign(sourcePolarity, targetPolarity) {
  if (
    sourcePolarity === POLARITY.OFF ||
    sourcePolarity === POLARITY.NEUTRAL ||
    targetPolarity === POLARITY.OFF ||
    targetPolarity === POLARITY.NEUTRAL
  ) {
    return 0;
  }

  if (sourcePolarity === POLARITY.ATTRACT) {
    return 1; // Universal electromagnet attracts iron, north, and south geodes.
  }

  if (targetPolarity === POLARITY.IRON) {
    return 1; // Ferrous ironstone is always attracted by any active magnet pole.
  }

  if (sourcePolarity === POLARITY.IRON) {
    return 1;
  }

  if (sourcePolarity === targetPolarity) {
    return -1; // Like poles repel.
  }

  return 1; // Opposite poles attract.
}

export function computeMagneticForce(source, target, options = {}) {
  const sign = getPolaritySign(source.polarity, target.polarity);
  if (sign === 0) {
    return { fx: 0, fy: 0, sign: 0, distance: Infinity, magnitude: 0 };
  }

  const dx = source.x - target.x;
  const dy = source.y - target.y;
  const distSq = dx * dx + dy * dy;
  const range = options.range ?? source.range ?? CRANE_CONFIG.MAGNET_RANGE;

  if (distSq > range * range || distSq < 1e-6) {
    return { fx: 0, fy: 0, sign, distance: Math.sqrt(distSq), magnitude: 0 };
  }

  const dist = Math.sqrt(distSq);
  const strength = (options.strength ?? source.strength ?? CRANE_CONFIG.MAGNET_STRENGTH)
    * (target.magneticStrength ?? 1);
  const softening = options.softening ?? CRANE_CONFIG.MAGNET_SOFTENING;
  const maxForce = options.maxForce ?? CRANE_CONFIG.MAX_MAGNET_FORCE;

  // Smooth falloff to zero at range boundary so forces never pop abruptly.
  const edgeFade = 1 - Math.pow(dist / range, 2);
  const rawMag = (strength * edgeFade) / (distSq + softening * softening);
  const magnitude = Math.min(rawMag, maxForce);

  const nx = dx / dist;
  const ny = dy / dist;
  return {
    fx: nx * magnitude * sign,
    fy: ny * magnitude * sign,
    sign,
    distance: dist,
    magnitude,
  };
}

export function canMagnetCapture(cranePolarity, geodePolarity) {
  return getPolaritySign(cranePolarity, geodePolarity) > 0;
}

export function sampleFieldVector(x, y, sources, probePolarity = POLARITY.NORTH) {
  let fx = 0;
  let fy = 0;
  for (const src of sources) {
    const res = computeMagneticForce(
      src,
      { x, y, polarity: probePolarity, magneticStrength: 1 },
      { range: src.range ?? CRANE_CONFIG.MAGNET_RANGE, strength: src.strength ?? CRANE_CONFIG.MAGNET_STRENGTH },
    );
    fx += res.fx;
    fy += res.fy;
  }
  return { fx, fy };
}
