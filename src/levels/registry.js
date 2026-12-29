/**
 * Central campaign registry connecting level definitions with PhysicsWorld hydration.
 */

import { attachBaseMechanisms } from '../entities/mechanisms.js';
import { attachStructuralMechanisms } from '../entities/structural.js';
import { attachFieldEntities } from '../entities/fields.js';
import { assertValidLevel } from './schema.js';

export class LevelRegistry {
  #levels = [];

  constructor(initialLevels = []) {
    for (const lvl of initialLevels) {
      this.register(lvl);
    }
  }

  register(level) {
    assertValidLevel(level);
    if (this.#levels.some((l) => l.id === level.id)) {
      throw new Error(`Level id already registered: ${level.id}`);
    }
    this.#levels.push(level);
    this.#levels.sort((a, b) => a.order - b.order);
  }

  getAll() {
    return [...this.#levels];
  }

  get count() {
    return this.#levels.length;
  }

  getById(id) {
    return this.#levels.find((l) => l.id === id) ?? null;
  }

  getByIndex(index) {
    return this.#levels[index] ?? null;
  }

  getIndexById(id) {
    return this.#levels.findIndex((l) => l.id === id);
  }

  hydrateWorld(world, levelDef) {
    world.load(levelDef);
    attachBaseMechanisms(world, levelDef);
    attachStructuralMechanisms(world, levelDef);
    attachFieldEntities(world, levelDef);
    return world;
  }
}
