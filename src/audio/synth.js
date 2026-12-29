/**
 * Procedural Web Audio crystal-bell & carillon synthesizer.
 * Zero external audio assets required; gracefully no-ops in headless environments.
 */

import { getCarillonFrequency, getResonanceChord, velocityToGain } from './scales.js';

export class CarillonSynth {
  #ctx = null;
  #master = null;
  #volume = 0.72;
  #muted = false;
  #noiseBuffer = null;

  get muted() {
    return this.#muted;
  }

  get volume() {
    return this.#volume;
  }

  get ready() {
    return Boolean(this.#ctx && this.#ctx.state === 'running');
  }

  unlock() {
    if (typeof globalThis.AudioContext === 'undefined' && typeof globalThis.webkitAudioContext === 'undefined') {
      return false;
    }
    if (!this.#ctx) {
      const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      this.#ctx = new AudioCtx();
      this.#master = this.#ctx.createGain();
      this.#master.gain.value = this.#muted ? 0 : this.#volume;
      this.#master.connect(this.#ctx.destination);
      this.#noiseBuffer = this.#createNoiseBuffer();
    }
    if (this.#ctx.state === 'suspended') {
      this.#ctx.resume().catch(() => {});
    }
    return true;
  }

  getContext() {
    return this.#ctx;
  }

  getMasterNode() {
    return this.#master;
  }

  setMuted(muted) {
    this.#muted = Boolean(muted);
    if (this.#master && this.#ctx) {
      this.#master.gain.setTargetAtTime(this.#muted ? 0 : this.#volume, this.#ctx.currentTime, 0.025);
    }
  }

  setVolume(vol) {
    this.#volume = Math.max(0, Math.min(1, vol));
    if (this.#master && this.#ctx && !this.#muted) {
      this.#master.gain.setTargetAtTime(this.#volume, this.#ctx.currentTime, 0.025);
    }
  }

  playBell(noteIndex, intensity = 0.7, decay = 2.4) {
    if (!this.#canPlay()) return;
    const now = this.#ctx.currentTime;
    const base = getCarillonFrequency(noteIndex);
    const gainLevel = velocityToGain(intensity, 0.035, 0.24);

    // Classic carillon partial ratios: fundamental, hum/octave, minor-third bell sheen.
    const partials = [
      { ratio: 1.0, amp: 1.0, dur: decay },
      { ratio: 2.0, amp: 0.42, dur: decay * 0.72 },
      { ratio: 2.756, amp: 0.2, dur: decay * 0.45 },
      { ratio: 4.07, amp: 0.12, dur: decay * 0.25 },
    ];

    for (const p of partials) {
      const osc = this.#ctx.createOscillator();
      const env = this.#ctx.createGain();
      osc.type = p.ratio === 1 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(base * p.ratio, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gainLevel * p.amp, now + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);

      osc.connect(env);
      env.connect(this.#master);
      osc.start(now);
      osc.stop(now + p.dur + 0.05);
    }
  }

  playResonanceChord(noteIndex = 0) {
    if (!this.#canPlay()) return;
    const now = this.#ctx.currentTime;
    const freqs = getResonanceChord(noteIndex);
    freqs.forEach((freq, i) => {
      const start = now + i * 0.055;
      const osc = this.#ctx.createOscillator();
      const env = this.#ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(i === 0 ? 0.12 : 0.085, start + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 2.6);
      osc.connect(env);
      env.connect(this.#master);
      osc.start(start);
      osc.stop(start + 2.7);
    });
  }

  playVictoryArpeggio() {
    if (!this.#canPlay()) return;
    const notes = [0, 2, 4, 5, 7, 9];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playBell(n, 0.72, 2.8), idx * 105);
    });
  }

  playNoiseBurst(duration = 0.22, cutoffHz = 900, gain = 0.16) {
    if (!this.#canPlay() || !this.#noiseBuffer) return;
    const now = this.#ctx.currentTime;
    const src = this.#ctx.createBufferSource();
    src.buffer = this.#noiseBuffer;

    const filter = this.#ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cutoffHz, now);
    filter.Q.setValueAtTime(1.1, now);

    const env = this.#ctx.createGain();
    env.gain.setValueAtTime(gain, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.#master);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  #canPlay() {
    return Boolean(this.#ctx && this.#master && !this.#muted && this.#ctx.state === 'running');
  }

  #createNoiseBuffer() {
    const length = Math.floor(this.#ctx.sampleRate * 0.5);
    const buffer = this.#ctx.createBuffer(1, length, this.#ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }
}
