/**
 * Lightweight typed-friendly publish/subscribe event bus for decoupling
 * physics simulation, audio synthesis, particle effects, and UI updates.
 */

export class EventBus {
  #listeners = new Map();

  on(eventName, handler) {
    if (typeof handler !== 'function') {
      throw new TypeError(`Event handler for "${eventName}" must be a function`);
    }
    let set = this.#listeners.get(eventName);
    if (!set) {
      set = new Set();
      this.#listeners.set(eventName, set);
    }
    set.add(handler);
    return () => this.off(eventName, handler);
  }

  once(eventName, handler) {
    const unsubscribe = this.on(eventName, (payload) => {
      unsubscribe();
      handler(payload);
    });
    return unsubscribe;
  }

  off(eventName, handler) {
    const set = this.#listeners.get(eventName);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) {
      this.#listeners.delete(eventName);
    }
  }

  emit(eventName, payload) {
    const set = this.#listeners.get(eventName);
    if (!set) return;
    for (const handler of [...set]) {
      handler(payload);
    }
  }

  listenerCount(eventName) {
    const set = this.#listeners.get(eventName);
    return set ? set.size : 0;
  }

  clear(eventName) {
    if (eventName === undefined) {
      this.#listeners.clear();
    } else {
      this.#listeners.delete(eventName);
    }
  }
}
