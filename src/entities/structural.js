/**
 * Structural puzzle mechanisms:
 * - BreakableShale: brittle stone barrier shattered by high-impulse strikes
 * - PressurePlate: floor switch depressed by geode weight
 * - MovingGate: basalt barrier sliding open when linked plate(s) activate
 */

import { EVENTS, PHYSICS } from '../core/constants.js';
import { clamp, lerp } from '../core/math.js';
import { resolveCircleAABB } from '../physics/collision.js';

export class BreakableShale {
  constructor(def) {
    this.id = def.id;
    this.kind = 'shale';
    this.x = def.x;
    this.y = def.y;
    this.w = def.w ?? 36;
    this.h = def.h ?? 96;
    this.hp = def.hp ?? 2;
    this.maxHp = this.hp;
    this.threshold = def.threshold ?? PHYSICS.SHALE_DEFAULT_THRESHOLD;
    this.broken = false;
    this.flash = 0;
  }

  step(world, dt) {
    this.flash = Math.max(0, this.flash - dt * 3);
    if (this.broken) return;

    for (const geode of world.geodes) {
      if (geode.lost) continue;
      const contact = resolveCircleAABB(geode, this, { restitution: 0.28 });
      if (!contact) continue;
      if (contact.impactSpeed >= this.threshold) {
        const damage = contact.impactSpeed >= this.threshold * 1.6 ? 2 : 1;
        this.hp = Math.max(0, this.hp - damage);
        this.flash = 1;
        if (this.hp <= 0) {
          this.broken = true;
          world.stats.shaleBroken += 1;
          // Preserve a slice of momentum so heavy strikes burst cleanly through.
          geode.vx *= 0.65;
          world.events?.emit(EVENTS.SHALE_SHATTER, {
            shale: this,
            x: this.x + this.w * 0.5,
            y: this.y + this.h * 0.5,
          });
          break;
        }
        world.events?.emit(EVENTS.SHALE_CRACK, {
          shale: this,
          hp: this.hp,
          x: contact.x,
          y: contact.y,
        });
      }
    }
  }
}

export class PressurePlate {
  constructor(def) {
    this.id = def.id;
    this.kind = 'plate';
    this.x = def.x;
    this.y = def.y;
    this.w = def.w ?? 88;
    this.h = def.h ?? 14;
    this.targetGateId = def.targetGateId ?? null;
    this.minWeight = def.minWeight ?? 1;
    this.mineral = def.mineral ?? null;
    this.active = false;
    this.depress = 0;
  }

  step(world, dt) {
    let weight = 0;
    for (const geode of world.geodes) {
      if (geode.lost || geode.attached) continue;
      if (this.mineral && geode.mineral !== this.mineral) continue;
      const withinX = geode.x > this.x - 8 && geode.x < this.x + this.w + 8;
      const bottom = geode.y + geode.radius;
      const touchingY = bottom >= this.y - 12 && geode.y <= this.y + this.h + 8;
      if (withinX && touchingY) {
        weight += geode.mass;
      }
    }

    const nextActive = weight >= this.minWeight;
    if (nextActive !== this.active) {
      this.active = nextActive;
      world.events?.emit(EVENTS.PLATE_STATE, {
        plate: this,
        active: this.active,
        targetGateId: this.targetGateId,
        x: this.x + this.w * 0.5,
        y: this.y,
      });
    }
    const targetDepress = this.active ? 1 : 0;
    this.depress = clamp(lerp(this.depress, targetDepress, dt * 10), 0, 1);
  }
}

export class MovingGate {
  constructor(def) {
    this.id = def.id;
    this.kind = 'gate';
    this.closedX = def.x;
    this.closedY = def.y;
    this.openX = def.openX ?? def.x;
    this.openY = def.openY ?? def.y - (def.h ?? 120) - 10;
    this.x = this.closedX;
    this.y = this.closedY;
    this.w = def.w ?? 26;
    this.h = def.h ?? 120;
    this.requiredPlateIds = def.requiredPlateIds ?? [];
    this.speed = def.speed ?? 3.6;
    this.openAmount = 0;
    this.isOpen = false;
  }

  step(world, dt) {
    const plates = world.mechanisms.filter((m) => m.kind === 'plate');
    const shouldOpen = this.requiredPlateIds.length > 0
      ? this.requiredPlateIds.every((id) => plates.some((p) => p.id === id && p.active))
      : plates.some((p) => p.targetGateId === this.id && p.active);

    if (shouldOpen !== this.isOpen) {
      this.isOpen = shouldOpen;
      world.events?.emit(EVENTS.GATE_STATE, {
        gate: this,
        isOpen: this.isOpen,
        x: this.x + this.w * 0.5,
        y: this.y + this.h * 0.5,
      });
    }

    const target = this.isOpen ? 1 : 0;
    const stepAmt = dt * this.speed;
    if (this.openAmount < target) {
      this.openAmount = Math.min(target, this.openAmount + stepAmt);
    } else if (this.openAmount > target) {
      this.openAmount = Math.max(target, this.openAmount - stepAmt * 0.85);
    }

    this.x = lerp(this.closedX, this.openX, this.openAmount);
    this.y = lerp(this.closedY, this.openY, this.openAmount);

    // Collide geodes against gate body.
    for (const geode of world.geodes) {
      if (geode.lost) continue;
      resolveCircleAABB(geode, this, { restitution: 0.22 });
    }
  }
}

export function attachStructuralMechanisms(world, levelDef) {
  for (const s of levelDef.shale ?? []) {
    world.mechanisms.push(new BreakableShale(s));
  }
  for (const p of levelDef.plates ?? []) {
    world.mechanisms.push(new PressurePlate(p));
  }
  for (const g of levelDef.gates ?? []) {
    world.mechanisms.push(new MovingGate(g));
  }
}
