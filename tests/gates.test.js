import test from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/events.js';
import { EVENTS } from '../src/core/constants.js';
import { PhysicsWorld } from '../src/physics/world.js';
import { attachStructuralMechanisms } from '../src/entities/structural.js';

test('BreakableShale cracks then shatters under high-speed impact', () => {
  const bus = new EventBus();
  let cracks = 0;
  let shatters = 0;
  bus.on(EVENTS.SHALE_CRACK, () => { cracks += 1; });
  bus.on(EVENTS.SHALE_SHATTER, () => { shatters += 1; });

  const world = new PhysicsWorld(bus);
  const def = {
    gravity: 0,
    crane: { x: 1000, magnetOn: false },
    geodes: [{ id: 'g1', x: 300, y: 300, vx: 360, radius: 22 }],
    shale: [{ id: 's1', x: 360, y: 240, w: 30, h: 120, hp: 2, threshold: 250 }],
  };
  world.load(def);
  attachStructuralMechanisms(world, def);

  for (let i = 0; i < 20; i++) world.step(1 / 60);
  const shale = world.mechanisms[0];
  assert.equal(cracks >= 1 || shatters === 1, true);
  assert.ok(shale.hp < 2);

  // Hit again if only cracked once
  if (!shale.broken) {
    world.geodes[0].x = 300;
    world.geodes[0].vx = 620;
    for (let i = 0; i < 20; i++) world.step(1 / 60);
  }
  assert.equal(shale.broken, true);
  assert.equal(shatters, 1);
});

test('PressurePlate activates and opens linked MovingGate', () => {
  const bus = new EventBus();
  let opened = false;
  bus.on(EVENTS.GATE_STATE, (e) => { if (e.isOpen) opened = true; });

  const world = new PhysicsWorld(bus);
  const def = {
    crane: { x: 1000, magnetOn: false },
    platforms: [{ x: 150, y: 500, w: 300, h: 24 }],
    geodes: [{ id: 'g1', x: 260, y: 472, radius: 24, mass: 4 }],
    plates: [{ id: 'pl1', x: 220, y: 490, w: 80, h: 12, targetGateId: 'gate1', minWeight: 2 }],
    gates: [{ id: 'gate1', x: 500, y: 380, w: 26, h: 120, openY: 220, requiredPlateIds: ['pl1'] }],
  };
  world.load(def);
  attachStructuralMechanisms(world, def);

  for (let i = 0; i < 60; i++) world.step(1 / 60);
  const gate = world.mechanisms.find((m) => m.kind === 'gate');
  assert.equal(opened, true);
  assert.ok(gate.y < 300);
});
