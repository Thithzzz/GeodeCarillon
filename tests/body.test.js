import test from 'node:test';
import assert from 'node:assert/strict';
import { createGeode, createPlatform, createSegment, applyForce, integrateBody } from '../src/physics/body.js';
import { FixedTimestepLoop } from '../src/core/loop.js';
import { POLARITY } from '../src/core/constants.js';

test('createGeode derives mass, inertia, and mineral defaults', () => {
  const g = createGeode({ id: 'g1', mineral: 'citrine', x: 100, y: 200, radius: 25, polarity: POLARITY.NORTH });
  assert.equal(g.mineral, 'citrine');
  assert.equal(g.polarity, POLARITY.NORTH);
  assert.ok(g.mass > 1);
  assert.ok(Math.abs(g.invMass - 1 / g.mass) < 1e-9);
  assert.equal(g.attached, false);
});

test('integrateBody applies gravity, external forces, and velocity clamping', () => {
  const g = createGeode({ x: 0, y: 0, radius: 20, mass: 2 });
  applyForce(g, 200, 0);
  integrateBody(g, 0.1, 100, 0, 0, 500);
  assert.ok(Math.abs(g.vx - 10) < 1e-6);
  assert.ok(Math.abs(g.vy - 10) < 1e-6);
  assert.ok(Math.abs(g.x - 1) < 1e-6);
  assert.ok(Math.abs(g.y - 1) < 1e-6);

  applyForce(g, 100000, 0);
  integrateBody(g, 0.1, 0, 0, 0, 250);
  assert.ok(Math.hypot(g.vx, g.vy) <= 250.001);
});

test('createPlatform and createSegment compute valid geometry', () => {
  const p = createPlatform({ x: 10, y: 20, w: 200, h: 30 });
  assert.equal(p.w, 200);
  const s = createSegment({ x1: 0, y1: 0, x2: 100, y2: 0 });
  assert.equal(s.nx, -0);
  assert.equal(s.ny, 1);
});

test('FixedTimestepLoop accumulates deterministically and clamps spikes', () => {
  let updates = 0;
  let renderedAlpha = 0;
  const loop = new FixedTimestepLoop({
    fixedDt: 0.01,
    maxFrameDt: 0.05,
    onUpdate: () => { updates += 1; },
    onRender: (alpha) => { renderedAlpha = alpha; },
  });

  assert.equal(loop.advance(0.025), 2);
  assert.equal(updates, 2);
  assert.ok(Math.abs(renderedAlpha - 0.5) < 1e-6);

  assert.equal(loop.advance(1.0), 5);
  assert.equal(updates, 7);
});
