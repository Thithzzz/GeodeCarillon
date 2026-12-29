import test from 'node:test';
import assert from 'node:assert/strict';
import {
  vec, add, sub, scale, dot, cross, length, distance,
  normalize, perpendicular, rotate, reflect, limit, closestPointOnSegment,
} from '../src/physics/vector.js';
import { clamp, lerp, smoothstep, damp, wrapAngle, createSeededRng, formatTime } from '../src/core/math.js';

test('vector basic arithmetic and products', () => {
  const a = vec(3, 4);
  const b = vec(1, -2);
  assert.deepEqual(add(a, b), { x: 4, y: 2 });
  assert.deepEqual(sub(a, b), { x: 2, y: 6 });
  assert.deepEqual(scale(a, 2), { x: 6, y: 8 });
  assert.equal(dot(a, b), -5);
  assert.equal(cross(a, b), -10);
  assert.equal(length(a), 5);
  assert.ok(Math.abs(distance(vec(0, 0), a) - 5) < 1e-9);
});

test('vector normalize, perpendicular, rotate, reflect, limit', () => {
  const n = normalize(vec(3, 4));
  assert.ok(Math.abs(n.x - 0.6) < 1e-9);
  assert.ok(Math.abs(n.y - 0.8) < 1e-9);
  assert.deepEqual(normalize(vec(0, 0)), { x: 0, y: 0 });
  assert.deepEqual(perpendicular(vec(1, 0)), { x: -0, y: 1 });

  const r = rotate(vec(1, 0), Math.PI / 2);
  assert.ok(Math.abs(r.x) < 1e-9);
  assert.ok(Math.abs(r.y - 1) < 1e-9);

  const refl = reflect(vec(1, -1), vec(0, 1));
  assert.deepEqual(refl, { x: 1, y: 1 });

  const clamped = limit(vec(6, 8), 5);
  assert.ok(Math.abs(length(clamped) - 5) < 1e-9);
  assert.deepEqual(limit(vec(2, 1), 5), { x: 2, y: 1 });
});

test('closestPointOnSegment handles interior and clamped endpoints', () => {
  const a = vec(0, 0);
  const b = vec(10, 0);
  assert.deepEqual(closestPointOnSegment(vec(4, 3), a, b), { x: 4, y: 0, t: 0.4 });
  assert.deepEqual(closestPointOnSegment(vec(-5, 2), a, b), { x: 0, y: 0, t: 0 });
  assert.deepEqual(closestPointOnSegment(vec(18, -1), a, b), { x: 10, y: 0, t: 1 });
});

test('scalar math utilities and deterministic PRNG', () => {
  assert.equal(clamp(12, 0, 10), 10);
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(lerp(10, 20, 0.25), 12.5);
  assert.equal(smoothstep(0, 10, 0), 0);
  assert.equal(smoothstep(0, 10, 10), 1);
  assert.ok(smoothstep(0, 10, 5) === 0.5);
  assert.ok(damp(0, 10, 5, 1 / 60) > 0);
  assert.ok(Math.abs(wrapAngle(Math.PI * 3) - Math.PI) < 1e-9);
  assert.equal(formatTime(75), '01:15');

  const rngA = createSeededRng(42);
  const rngB = createSeededRng(42);
  for (let i = 0; i < 10; i++) {
    assert.equal(rngA(), rngB());
  }
});
