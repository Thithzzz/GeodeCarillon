/**
 * High-level audio manager subscribing to EventBus gameplay events and
 * managing continuous magnetic field hum and mechanical winch foley.
 */

import { EVENTS, MINERALS, POLARITY } from '../core/constants.js';
import { CarillonSynth } from './synth.js';

export class AudioManager {
  #synth;
  #events;
  #unsubs = [];
  #humOsc = null;
  #humGain = null;
  #winchAccum = 0;

  constructor(events, synth = new CarillonSynth()) {
    this.#events = events;
    this.#synth = synth;
    this.#bindEvents();
  }

  get synth() {
    return this.#synth;
  }

  get muted() {
    return this.#synth.muted;
  }

  unlock() {
    const ok = this.#synth.unlock();
    if (ok) this.#ensureHumNode();
    return ok;
  }

  toggleMute() {
    this.#synth.setMuted(!this.#synth.muted);
    return this.#synth.muted;
  }

  setMuted(muted) {
    this.#synth.setMuted(muted);
  }

  setVolume(vol) {
    this.#synth.setVolume(vol);
  }

  updateContinuous(crane) {
    const ctx = this.#synth.getContext();
    if (!ctx || !this.#humOsc || !this.#humGain) return;

    const now = ctx.currentTime;
    if (this.#synth.muted || !crane.magnetOn) {
      this.#humGain.gain.setTargetAtTime(0.0001, now, 0.05);
    } else {
      const intensity = Math.max(0.18, crane.lastFluxIntensity);
      const baseHz = crane.polarity === POLARITY.NORTH
        ? 112
        : crane.polarity === POLARITY.SOUTH
          ? 88
          : 98;
      this.#humOsc.frequency.setTargetAtTime(baseHz + intensity * 26, now, 0.06);
      this.#humGain.gain.setTargetAtTime(0.012 + intensity * 0.028, now, 0.06);
    }

    // Subtle mechanical brass winch clicks while extending/retracting cable.
    this.#winchAccum += crane.winchDelta;
    if (this.#winchAccum >= 26) {
      this.#winchAccum = 0;
      this.#synth.playNoiseBurst(0.032, 1850, 0.03);
    }
  }

  dispose() {
    for (const off of this.#unsubs) off();
    this.#unsubs = [];
    if (this.#humOsc) {
      try {
        this.#humOsc.stop();
      } catch {
        // Already stopped
      }
      this.#humOsc = null;
      this.#humGain = null;
    }
  }

  #ensureHumNode() {
    if (this.#humOsc) return;
    const ctx = this.#synth.getContext();
    const master = this.#synth.getMasterNode();
    if (!ctx || !master) return;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 98;
    filter.type = 'lowpass';
    filter.frequency.value = 260;
    gain.gain.value = 0.0001;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    osc.start();

    this.#humOsc = osc;
    this.#humGain = gain;
  }

  #bindEvents() {
    if (!this.#events) return;

    this.#unsubs.push(
      this.#events.on(EVENTS.CHIME_HIT, ({ noteIndex, intensity }) => {
        this.#synth.playBell(noteIndex, intensity, 2.8);
      }),
      this.#events.on(EVENTS.PEDESTAL_LOCKED, ({ noteIndex }) => {
        this.#synth.playResonanceChord(noteIndex);
      }),
      this.#events.on(EVENTS.LEVEL_WON, () => {
        this.#synth.playVictoryArpeggio();
      }),
      this.#events.on(EVENTS.COLLISION, ({ a, impactSpeed }) => {
        if (impactSpeed < 105) return;
        const mineral = MINERALS[a.mineral];
        const intensity = Math.min(0.45, (impactSpeed - 80) / 520);
        if (mineral) {
          this.#synth.playBell(mineral.noteIndex, intensity * 0.55, 0.75);
        }
        this.#synth.playNoiseBurst(0.06, 520, intensity * 0.14);
      }),
      this.#events.on(EVENTS.BUMPER_HIT, ({ intensity }) => {
        this.#synth.playBell(4, intensity * 0.65, 0.9);
      }),
      this.#events.on(EVENTS.SHALE_CRACK, () => {
        this.#synth.playNoiseBurst(0.11, 780, 0.14);
      }),
      this.#events.on(EVENTS.SHALE_SHATTER, () => {
        this.#synth.playNoiseBurst(0.28, 620, 0.24);
        this.#synth.playBell(1, 0.35, 1.1);
      }),
      this.#events.on(EVENTS.GATE_STATE, ({ isOpen }) => {
        this.#synth.playNoiseBurst(0.32, isOpen ? 310 : 210, 0.12);
      }),
      this.#events.on(EVENTS.PLATE_STATE, ({ active }) => {
        this.#synth.playBell(active ? 5 : 2, 0.26, 0.5);
      }),
      this.#events.on(EVENTS.CRANE_CAPTURE, () => {
        this.#synth.playBell(6, 0.3, 0.45);
      }),
      this.#events.on(EVENTS.CRANE_RELEASE, () => {
        this.#synth.playNoiseBurst(0.05, 1400, 0.055);
      }),
      this.#events.on(EVENTS.CRANE_POLARITY, ({ polarity }) => {
        const note = polarity === POLARITY.NORTH ? 7 : polarity === POLARITY.SOUTH ? 3 : 4;
        this.#synth.playBell(note, 0.22, 0.35);
      }),
      this.#events.on(EVENTS.LEVEL_FAILED, () => {
        this.#synth.playBell(0, 0.45, 1.6);
        this.#synth.playNoiseBurst(0.4, 240, 0.18);
      }),
    );
  }
}
