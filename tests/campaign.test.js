import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN_LEVELS, createCampaignRegistry } from '../src/levels/index.js';
import { validateLevel } from '../src/levels/schema.js';
import { PhysicsWorld } from '../src/physics/world.js';

test('all 10 campaign levels pass schema validation and hydrate cleanly', () => {
  assert.equal(CAMPAIGN_LEVELS.length, 10);
  const registry = createCampaignRegistry();
  const seenIds = new Set();

  for (let i = 0; i < registry.count; i++) {
    const lvl = registry.getByIndex(i);
    assert.equal(lvl.order, i + 1);
    assert.equal(seenIds.has(lvl.id), false);
    seenIds.add(lvl.id);

    const validation = validateLevel(lvl);
    assert.equal(validation.valid, true, `${lvl.id}: ${validation.errors.join(', ')}`);

    const world = new PhysicsWorld();
    registry.hydrateWorld(world, lvl);
    // Simulate 15 frames idle to ensure no instant failure or NaN coordinates.
    for (let f = 0; f < 15; f++) {
      world.step(1 / 60);
    }
    assert.equal(world.failed, false, `Level ${lvl.id} should not fail immediately while idle`);
    for (const g of world.geodes) {
      assert.ok(Number.isFinite(g.x) && Number.isFinite(g.y));
    }
  }
});
