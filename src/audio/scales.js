/**
 * Tuned musical scale definitions (F-Lydian carillon palette) and helpers
 * for mapping mineral notes and chime indices to exact frequencies.
 */

export const F_LYDIAN_CARILLON = Object.freeze([
  349.23, // 0: F4
  392.00, // 1: G4
  440.00, // 2: A4
  493.88, // 3: B4
  523.25, // 4: C5
  587.33, // 5: D5
  659.25, // 6: E5
  698.46, // 7: F5
  783.99, // 8: G5
  880.00, // 9: A5
]);

export function getCarillonFrequency(index, octaveShift = 0) {
  const len = F_LYDIAN_CARILLON.length;
  const safe = ((Math.round(index) % len) + len) % len;
  return F_LYDIAN_CARILLON[safe] * Math.pow(2, octaveShift);
}

export function getResonanceChord(rootIndex) {
  return [
    getCarillonFrequency(rootIndex, -1),
    getCarillonFrequency(rootIndex, 0),
    getCarillonFrequency(rootIndex + 2, 0),
    getCarillonFrequency(rootIndex + 4, 0),
  ];
}

export function velocityToGain(intensity, minGain = 0.04, maxGain = 0.28) {
  const clamped = Math.max(0, Math.min(1, intensity));
  return minGain + (maxGain - minGain) * Math.pow(clamped, 1.35);
}
