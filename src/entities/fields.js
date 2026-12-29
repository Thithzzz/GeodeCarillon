/**
 * Environmental force fields:
 * - FieldCoil: static cavern electromagnet (attractor, repulsor, or pulsed)
 * - HarmonicUpdraft: directional resonance stream lifting airborne geodes
 */

import { POLARITY } from '../core/constants.js';
import { applyForce } from '../physics/body.js';
import { computeMagneticForce } from '../physics/magnetism.js';

export class FieldCoil {
  constructor(def) {
    this.id = def.id;
    this.kind = 'coil';
    this.x = def.x;
    this.y = def.y;
    this.radius = def.radius ?? 26;
    this.polarity = def.polarity ?? POLARITY.NORTH;
    this.range = def.range ?? 210;
    this.strength = def.strength ?? 9500000;
    this.pulseRate = def.pulseRate ?? 0; // Hz; 0 = constant
    this.activePower = 1;
  }

  apply(geodes, _dt, time) {
    this.activePower = this.pulseRate > 0
      ? 0.5 + 0.5 * Math.sin(time * Math.PI * 2 * this.pulseRate)
      : 1;

    const scaledStrength = this.strength * this.activePower;
    for (const geode of geodes) {
      if (geode.lost || geode.attached) continue;
      const res = computeMagneticForce(
        {
          x: this.x,
          y: this.y,
          polarity: this.polarity,
          range: this.range,
          strength: scaledStrength,
        },
        geode,
        { maxForce: 1500 },
      );
      if (res.magnitude > 0) {
        applyForce(geode, res.fx, res.fy);
      }
    }
  }
}

export class HarmonicUpdraft {
  constructor(def) {
    this.id = def.id;
    this.kind = 'updraft';
    this.x = def.x;
    this.y = def.y;
    this.w = def.w ?? 120;
    this.h = def.h ?? 240;
    this.forceX = def.forceX ?? 0;
    this.forceY = def.forceY ?? -1350;
  }

  apply(geodes) {
    for (const geode of geodes) {
      if (geode.lost || geode.attached) continue;
      const inside =
        geode.x >= this.x - geode.radius * 0.4 &&
        geode.x <= this.x + this.w + geode.radius * 0.4 &&
        geode.y >= this.y - geode.radius * 0.4 &&
        geode.y <= this.y + this.h + geode.radius * 0.4;
      if (inside) {
        // Gentle turbulence shimmer keeps floating geodes alive visually.
        const centerFactor = 1 - Math.abs((geode.x - (this.x + this.w * 0.5)) / (this.w * 0.65));
        const scale = Math.max(0.45, Math.min(1, centerFactor));
        applyForce(geode, this.forceX * geode.mass * scale, this.forceY * geode.mass * scale);
      }
    }
  }
}

export function attachFieldEntities(world, levelDef) {
  for (const c of levelDef.coils ?? []) {
    world.fieldSources.push(new FieldCoil(c));
  }
  for (const u of levelDef.updrafts ?? []) {
    world.updrafts.push(new HarmonicUpdraft(u));
  }
}
