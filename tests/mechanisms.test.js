import test from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/events.js';
import { EVENTS } from '../src/core/constants.js';
import { PhysicsWorld } from '../src/physics/world.js';
import { attachBaseMechanisms } from '../src/entities/mechanisms.js';

test('CarillonPedestal locks matching geode and triggers level win', () => {
  const bus = new EventBus();
  let locked = false;
  bus.on(EVENTS.PEDESTAL_LOCKED, () => { locked = true; });

  const world = new PhysicsWorld(bus);
  const def = {
    crane: { x: 900, magnetOn: false },
    platforms: [{ x: 300, y: 500, w: 200, h: 24 }],
    geodes: [{ id: 'g1', mineral: 'amethyst', x: 400, y: 472, radius: 22 }],
    pedestals: [{ id: 'p1', x: 400, y: 476, mineral: 'amethyst', lockDuration: 0.4 }],
  };
  world.load(def);
  attachBaseMechanisms(world, def);

  for (let i = 0; i < 60; i++) {
    world.step(1 / 60);
  }

  assert.equal(locked, true);
  assert.equal(world.won, true);
});

test('CarillonPedestal rejects mismatched mineral geode', () => {
  const world = new PhysicsWorld();
  const def = {
    crane: { x: 900, magnetOn: false },
    platforms: [{ x: 300, y: 500, w: 200, h: 24 }],
    geodes: [{ id: 'g1', mineral: 'citrine', x: 400, y: 472, radius: 22 }],
    pedestals: [{ id: 'p1', x: 400, y: 476, mineral: 'emerald', lockDuration: 0.3 }],
  };
  world.load(def);
  attachBaseMechanisms(world, def);

  for (let i = 0; i < 40; i++) {
    world.step(1 / 60);
  }

  assert.equal(world.mechanisms[0].locked, false);
  assert.equal(world.won, false);
});

test('ChimeBell rings and rebounds struck geode', () => {
  const bus = new EventBus();
  let chimeEvents = 0;
  bus.on(EVENTS.CHIME_HIT, () => { chimeEvents += 1; });

  const world = new PhysicsWorld(bus);
  const def = {
    gravity: 0,
    crane: { x: 900, magnetOn: false },
    geodes: [{ id: 'g1', x: 300, y: 300, vx: 260, vy: 0, radius: 20 }],
    chimes: [{ id: 'c1', x: 360, y: 300, radius: 22, noteIndex: 3 }],
  };
  world.load(def);
  attachBaseMechanisms(world, def);

  for (let i = 0; i < 25; i++) {
    world.step(1 / 60);
  }

  assert.ok(chimeEvents >= 1);
  assert.ok(world.geodes[0].vx < 0);
});

test('BumperPad boosts geode bounce speed', () => {
  const bus = new EventBus();
  let hits = 0;
  bus.on(EVENTS.BUMPER_HIT, () => { hits += 1; });

  const world = new PhysicsWorld(bus);
  const def = {
    crane: { x: 900, magnetOn: false },
    geodes: [{ id: 'g1', x: 400, y: 380, vy: 180, radius: 20 }],
    bumpers: [{ id: 'b1', x: 340, y: 420, w: 120, h: 22, boost: 1.3 }],
  };
  world.load(def);
  attachBaseMechanisms(world, def);

  let minVy = Infinity;
  for (let i = 0; i < 20; i++) {
    world.step(1 / 60);
    if (world.geodes[0].vy < minVy) minVy = world.geodes[0].vy;
  }

  assert.ok(hits >= 1);
  assert.ok(minVy < -220);
});
