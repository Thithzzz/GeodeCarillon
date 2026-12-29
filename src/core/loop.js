/**
 * Fixed-timestep accumulator loop suitable for browser rAF or headless stepping.
 */

import { PHYSICS } from './constants.js';

export class FixedTimestepLoop {
  #fixedDt;
  #maxFrameDt;
  #onUpdate;
  #onRender;
  #accumulator = 0;
  #running = false;
  #rafId = null;
  #lastTimestamp = null;
  #requestFrame;
  #cancelFrame;

  constructor({
    fixedDt = PHYSICS.FIXED_DT,
    maxFrameDt = PHYSICS.MAX_FRAME_DT,
    onUpdate,
    onRender = () => {},
    requestFrame,
    cancelFrame,
  }) {
    if (typeof onUpdate !== 'function') {
      throw new TypeError('onUpdate callback must be a function');
    }
    this.#fixedDt = fixedDt;
    this.#maxFrameDt = maxFrameDt;
    this.#onUpdate = onUpdate;
    this.#onRender = onRender;
    this.#requestFrame = requestFrame ?? ((cb) => globalThis.requestAnimationFrame(cb));
    this.#cancelFrame = cancelFrame ?? ((id) => globalThis.cancelAnimationFrame(id));
  }

  get running() {
    return this.#running;
  }

  get fixedDt() {
    return this.#fixedDt;
  }

  start() {
    if (this.#running) return;
    this.#running = true;
    this.#lastTimestamp = null;
    this.#schedule();
  }

  stop() {
    this.#running = false;
    this.#lastTimestamp = null;
    if (this.#rafId !== null) {
      this.#cancelFrame(this.#rafId);
      this.#rafId = null;
    }
  }

  advance(elapsedSeconds) {
    const clamped = Math.max(0, Math.min(elapsedSeconds, this.#maxFrameDt));
    this.#accumulator += clamped;
    let steps = 0;
    while (this.#accumulator >= this.#fixedDt) {
      this.#onUpdate(this.#fixedDt);
      this.#accumulator -= this.#fixedDt;
      steps += 1;
    }
    const alpha = this.#accumulator / this.#fixedDt;
    this.#onRender(alpha, clamped);
    return steps;
  }

  resetAccumulator() {
    this.#accumulator = 0;
  }

  #schedule() {
    this.#rafId = this.#requestFrame((timestamp) => {
      if (!this.#running) return;
      if (this.#lastTimestamp === null) {
        this.#lastTimestamp = timestamp;
      }
      const deltaSec = (timestamp - this.#lastTimestamp) / 1000;
      this.#lastTimestamp = timestamp;
      this.advance(deltaSec);
      if (this.#running) {
        this.#schedule();
      }
    });
  }
}
