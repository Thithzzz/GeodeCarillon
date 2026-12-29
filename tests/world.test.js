import test from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/events.js';
import { EVENTS, POLARITY } from '../src/core/constants.js';
import { PhysicsWorld } from '../src/physics/world.js';

test('PhysicsWorld resolves geode bounce on floor and emits collision events', () => {
  const bus = new EventBus();
  let collisions = 0;
  bus.on(EVENTS.COLLISION, () => { collisions += 1; });

  const world = new PhysicsWorld(bus);
  world.load({
    platforms: [{ x: 200, y: 500, w: 400, h: 30 }],
    geodes: [{ id: 'g1', x: 400, y: 300, radius: 24, restitution: 0.4 }],
    crane: { x: 900, magnetOn: false },
  });

  for (let i = 0; i < 90; i++) {
    world.step(1 / 60);
  }

  assert.ok(world.geodes[0].y <= 478);
  assert.ok(collisions >= 1);
});

test('PhysicsWorld applies polar repulsion between two like-charged geodes', () => {
  const world = new PhysicsWorld();
  world.load({
    gravity: 0,
    crane: { x: 1000, magnetOn: false },
    geodes: [
      { id: 'a', x: 400, y: 350, radius: 22, polarity: POLARITY.NORTH },
      { id: 'b', x: 465, y: 350, radius: 22, polarity: POLARITY.NORTH },
    ],
  });

  for (let i = 0; i < 20; i++) {
    world.step(1 / 60);
  }

  assert.ok(world.geodes[0].x < 400);
  assert.ok(world.geodes[1].x > 465);
});

test('PhysicsWorld fails level when required geode falls into hazard chasm', () => {
  const bus = new EventBus();
  let failed = false;
  bus.on(EVENTS.LEVEL_FAILED, () => { failed = true; });

  const world = new PhysicsWorld(bus);
  world.load({
    hazardY: 600,
    crane: { x: 100, magnetOn: false },
    geodes: [{ id: 'g1', x: 600, y: 560, radius: 20, required: true }],
  });

  for (let i = 0; i < 40; i++) {
    world.step(1 / 60);
  }

  assert.equal(world.failed, true);
  assert.equal(failed, true);
});
