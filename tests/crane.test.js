import test from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/events.js';
import { POLARITY } from '../src/core/constants.js';
import { createGeode } from '../src/physics/body.js';
import { MagneticCrane } from '../src/physics/crane.js';

test('MagneticCrane moves carriage, adjusts winch, and swings as pendulum', () => {
  const crane = new MagneticCrane({ x: 400, cableLength: 160 });
  for (let i = 0; i < 30; i++) {
    crane.step(1 / 60, { move: 1, winch: 1 }, []);
  }
  assert.ok(crane.x > 460);
  assert.ok(crane.cableLength > 200);
  assert.ok(crane.swingAngle < 0); // lags behind rightward acceleration
});

test('MagneticCrane captures compatible geode and releases on toggle', () => {
  const bus = new EventBus();
  let captures = 0;
  let releases = 0;
  bus.on('crane:capture', () => { captures += 1; });
  bus.on('crane:release', () => { releases += 1; });

  const crane = new MagneticCrane({ x: 300, cableLength: 120, polarity: POLARITY.ATTRACT }, bus);
  const geode = createGeode({ id: 'g1', x: 300, y: crane.headY + 34, radius: 22, polarity: POLARITY.IRON });
  crane.step(1 / 60, { move: 0, winch: 0 }, [geode]);

  assert.equal(crane.attachedGeodeId, 'g1');
  assert.equal(geode.attached, true);
  assert.equal(captures, 1);

  crane.toggleMagnet([geode]);
  assert.equal(crane.attachedGeodeId, null);
  assert.equal(geode.attached, false);
  assert.equal(releases, 1);
});

test('MagneticCrane switching to same polarity repels and detaches held polar geode', () => {
  const crane = new MagneticCrane({ x: 300, cableLength: 120, polarity: POLARITY.ATTRACT });
  const north = createGeode({ id: 'gn', x: 300, y: crane.headY + 25, radius: 22, polarity: POLARITY.NORTH });
  crane.step(1 / 60, {}, [north]);
  assert.equal(crane.attachedGeodeId, 'gn');

  crane.setPolarity(POLARITY.NORTH, [north]);
  assert.equal(crane.attachedGeodeId, null);
  assert.equal(north.attached, false);
});
