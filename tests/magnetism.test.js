import test from 'node:test';
import assert from 'node:assert/strict';
import { POLARITY } from '../src/core/constants.js';
import { getPolaritySign, computeMagneticForce, canMagnetCapture, sampleFieldVector } from '../src/physics/magnetism.js';

test('getPolaritySign handles attract, iron, north, south, neutral, and off', () => {
  assert.equal(getPolaritySign(POLARITY.ATTRACT, POLARITY.NORTH), 1);
  assert.equal(getPolaritySign(POLARITY.ATTRACT, POLARITY.IRON), 1);
  assert.equal(getPolaritySign(POLARITY.NORTH, POLARITY.NORTH), -1);
  assert.equal(getPolaritySign(POLARITY.SOUTH, POLARITY.SOUTH), -1);
  assert.equal(getPolaritySign(POLARITY.NORTH, POLARITY.SOUTH), 1);
  assert.equal(getPolaritySign(POLARITY.NORTH, POLARITY.IRON), 1);
  assert.equal(getPolaritySign(POLARITY.OFF, POLARITY.IRON), 0);
  assert.equal(getPolaritySign(POLARITY.NORTH, POLARITY.NEUTRAL), 0);
});

test('computeMagneticForce attracts opposite poles and repels like poles', () => {
  const source = { x: 100, y: 100, polarity: POLARITY.NORTH, range: 220, strength: 8000000 };
  const targetSouth = { x: 160, y: 100, polarity: POLARITY.SOUTH, magneticStrength: 1 };
  const targetNorth = { x: 160, y: 100, polarity: POLARITY.NORTH, magneticStrength: 1 };

  const attract = computeMagneticForce(source, targetSouth);
  const repel = computeMagneticForce(source, targetNorth);
  assert.ok(attract.fx < 0); // pulled left toward source at x=100
  assert.ok(repel.fx > 0);   // pushed right away from source
  assert.ok(attract.magnitude > 0);
  assert.equal(canMagnetCapture(POLARITY.NORTH, POLARITY.SOUTH), true);
  assert.equal(canMagnetCapture(POLARITY.NORTH, POLARITY.NORTH), false);
});

test('computeMagneticForce fades to zero outside range', () => {
  const source = { x: 0, y: 0, polarity: POLARITY.ATTRACT, range: 100 };
  const far = { x: 150, y: 0, polarity: POLARITY.IRON, magneticStrength: 1 };
  const res = computeMagneticForce(source, far);
  assert.equal(res.magnitude, 0);
  assert.equal(res.fx, 0);
});

test('sampleFieldVector sums multiple field sources', () => {
  const sources = [
    { x: 0, y: 0, polarity: POLARITY.SOUTH, range: 200, strength: 6000000 },
    { x: 200, y: 0, polarity: POLARITY.SOUTH, range: 200, strength: 6000000 },
  ];
  const center = sampleFieldVector(100, 0, sources, POLARITY.NORTH);
  assert.ok(Math.abs(center.fx) < 1e-6);
  assert.ok(Math.abs(center.fy) < 1e-6);
});
