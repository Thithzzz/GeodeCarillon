import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLevel } from '../src/levels/schema.js';
import { LevelRegistry } from '../src/levels/registry.js';
import { PhysicsWorld } from '../src/physics/world.js';

const SAMPLE_LEVEL = {
  id: 'sample-1',
  order: 1,
  title: 'Sample Chamber',
  geodes: [{ id: 'g1', mineral: 'amethyst', x: 300, y: 400, radius: 24 }],
  pedestals: [{ id: 'p1', mineral: 'amethyst', x: 800, y: 480 }],
  platforms: [{ x: 200, y: 500, w: 700, h: 30 }],
  par: { drops: 2, time: 20 },
};

test('validateLevel accepts well-formed level and rejects broken references', () => {
  assert.equal(validateLevel(SAMPLE_LEVEL).valid, true);

  const bad = {
    ...SAMPLE_LEVEL,
    pedestals: [{ id: 'p1', mineral: 'emerald', x: 800, y: 480 }],
    gates: [{ id: 'gate1', x: 500, y: 300, w: 20, h: 80, requiredPlateIds: ['ghost'] }],
  };
  const result = validateLevel(bad);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('emerald')));
  assert.ok(result.errors.some((e) => e.includes('ghost')));
});

test('LevelRegistry registers, sorts, and hydrates PhysicsWorld', () => {
  const reg = new LevelRegistry();
  reg.register({ ...SAMPLE_LEVEL, id: 'two', order: 2 });
  reg.register({ ...SAMPLE_LEVEL, id: 'one', order: 1 });

  assert.equal(reg.count, 2);
  assert.equal(reg.getByIndex(0).id, 'one');
  assert.equal(reg.getIndexById('two'), 1);

  const world = new PhysicsWorld();
  reg.hydrateWorld(world, reg.getByIndex(0));
  assert.equal(world.geodes.length, 1);
  assert.equal(world.mechanisms.length, 1);
});
