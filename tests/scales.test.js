import test from 'node:test';
import assert from 'node:assert/strict';
import { F_LYDIAN_CARILLON, getCarillonFrequency, getResonanceChord, velocityToGain } from '../src/audio/scales.js';
import { CarillonSynth } from '../src/audio/synth.js';

test('scale utilities map indices deterministically and clamp gain', () => {
  assert.equal(getCarillonFrequency(0), F_LYDIAN_CARILLON[0]);
  assert.equal(getCarillonFrequency(F_LYDIAN_CARILLON.length), F_LYDIAN_CARILLON[0]);
  assert.ok(Math.abs(getCarillonFrequency(0, 1) - F_LYDIAN_CARILLON[0] * 2) < 1e-6);

  const chord = getResonanceChord(0);
  assert.equal(chord.length, 4);
  assert.ok(chord[0] < chord[1]);
  assert.ok(velocityToGain(0) >= 0.03);
  assert.ok(velocityToGain(1) <= 0.3);
});

test('CarillonSynth gracefully no-ops without browser AudioContext', () => {
  const synth = new CarillonSynth();
  assert.equal(synth.muted, false);
  synth.setMuted(true);
  assert.equal(synth.muted, true);
  synth.setVolume(0.5);
  assert.equal(synth.volume, 0.5);
  synth.playBell(0, 0.5);
  synth.playResonanceChord(2);
  synth.playNoiseBurst();
});
