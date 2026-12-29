import test from 'node:test';
import assert from 'node:assert/strict';
import { createGeode, createPlatform, createSegment } from '../src/physics/body.js';
import { resolveCircleAABB, resolveCircleSegment, resolveCircleCircle } from '../src/physics/collision.js';

test('resolveCircleAABB pushes geode out of floor and rebounds', () => {
  const g = createGeode({ x: 100, y: 185, radius: 20, vy: 200, restitution: 0.5 });
  const floor = createPlatform({ x: 0, y: 200, w: 300, h: 30, restitution: 0.5 });
  const contact = resolveCircleAABB(g, floor);
  assert.ok(contact);
  assert.equal(contact.ny, -1);
  assert.ok(g.vy < 0);
  assert.ok(g.y <= 185);
});

test('resolveCircleAABB returns null when separated', () => {
  const g = createGeode({ x: 100, y: 100, radius: 20 });
  const floor = createPlatform({ x: 0, y: 200, w: 300, h: 30 });
  assert.equal(resolveCircleAABB(g, floor), null);
});

test('resolveCircleSegment deflects geode along angled ramp', () => {
  const g = createGeode({ x: 50, y: 40, radius: 18, vx: 0, vy: 250, restitution: 0.4 });
  const ramp = createSegment({ x1: 0, y1: 0, x2: 100, y2: 100, thickness: 10 });
  const contact = resolveCircleSegment(g, ramp);
  assert.ok(contact);
  assert.ok(g.vx > 0);
});

test('resolveCircleCircle exchanges momentum between two geodes', () => {
  const a = createGeode({ x: 100, y: 100, radius: 20, mass: 2, vx: 200, vy: 0, restitution: 1 });
  const b = createGeode({ x: 130, y: 100, radius: 20, mass: 2, vx: 0, vy: 0, restitution: 1 });
  const contact = resolveCircleCircle(a, b);
  assert.ok(contact);
  assert.ok(contact.impactSpeed > 150);
  assert.ok(b.vx > 150);
  assert.ok(a.vx < 50);
});
