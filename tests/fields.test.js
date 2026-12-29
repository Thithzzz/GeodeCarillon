import test from 'node:test';
import assert from 'node:assert/strict';
import { POLARITY } from '../src/core/constants.js';
import { PhysicsWorld } from '../src/physics/world.js';
import { attachFieldEntities } from '../src/entities/fields.js';

test('FieldCoil repels like-polarized geode and attracts opposite-polarized geode', () => {
  const world = new PhysicsWorld();
  const def = {
    gravity: 0,
    crane: { x: 1000, magnetOn: false },
    geodes: [
      { id: 'n', x: 300, y: 300, polarity: POLARITY.NORTH, radius: 20 },
      { id: 's', x: 500, y: 300, polarity: POLARITY.SOUTH, radius: 20 },
    ],
    coils: [{ id: 'c1', x: 400, y: 300, polarity: POLARITY.NORTH, range: 220, strength: 10000000 }],
  };
  world.load(def);
  attachFieldEntities(world, def);

  for (let i = 0; i < 20; i++) world.step(1 / 60);
  assert.ok(world.geodes[0].x < 300); // repelled left
  assert.ok(world.geodes[1].x < 500); // attracted left
});

test('HarmonicUpdraft lifts airborne geode against gravity', () => {
  const world = new PhysicsWorld();
  const def = {
    crane: { x: 1000, magnetOn: false },
    geodes: [{ id: 'g1', x: 400, y: 480, radius: 20 }],
    updrafts: [{ id: 'u1', x: 340, y: 260, w: 120, h: 280, forceX: 0, forceY: -1200 }],
  };
  world.load(def);
  attachFieldEntities(world, def);

  for (let i = 0; i < 30; i++) world.step(1 / 60);
  assert.ok(world.geodes[0].y < 440);
});
