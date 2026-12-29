import test from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/events.js';
import { STAGE, POLARITY, MINERALS, CRANE_MODE_ORDER, EVENTS } from '../src/core/constants.js';

test('EventBus emits, unsubscribes, supports once, and clears cleanly', () => {
  const bus = new EventBus();
  const seen = [];

  const off = bus.on('ping', (v) => seen.push(`on:${v}`));
  bus.once('ping', (v) => seen.push(`once:${v}`));

  assert.equal(bus.listenerCount('ping'), 2);
  bus.emit('ping', 1);
  bus.emit('ping', 2);
  assert.deepEqual(seen, ['on:1', 'once:1', 'on:2']);

  off();
  assert.equal(bus.listenerCount('ping'), 0);
  bus.emit('ping', 3);
  assert.equal(seen.length, 3);

  bus.on('a', () => {});
  bus.on('b', () => {});
  bus.clear('a');
  assert.equal(bus.listenerCount('a'), 0);
  assert.equal(bus.listenerCount('b'), 1);
  bus.clear();
  assert.equal(bus.listenerCount('b'), 0);
});

test('EventBus throws for non-function handlers', () => {
  const bus = new EventBus();
  assert.throws(() => bus.on('oops', null), TypeError);
});

test('constants define consistent stage, polarity, minerals, and events', () => {
  assert.equal(STAGE.WIDTH, 1280);
  assert.equal(STAGE.HEIGHT, 720);
  assert.ok(STAGE.RAIL_MIN_X < STAGE.RAIL_MAX_X);
  assert.ok(CRANE_MODE_ORDER.includes(POLARITY.ATTRACT));
  assert.ok(CRANE_MODE_ORDER.includes(POLARITY.NORTH));
  assert.ok(CRANE_MODE_ORDER.includes(POLARITY.SOUTH));
  assert.ok(Object.keys(MINERALS).length >= 5);
  assert.equal(EVENTS.PEDESTAL_LOCKED, 'entity:pedestal_locked');
});
