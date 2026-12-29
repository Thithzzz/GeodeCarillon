/**
 * Interactive puzzle mechanisms:
 * - Carillon Pedestal (resonant lock-in goal socket)
 * - Chime Bell (tuned hanging harmonic bell)
 * - Bumper Pad (high-restitution quartz rebounder)
 */

import { EVENTS, MINERALS, PHYSICS } from '../core/constants.js';
import { clamp } from '../core/math.js';
import { resolveCircleAABB } from '../physics/collision.js';

export class CarillonPedestal {
  constructor(def) {
    this.id = def.id;
    this.kind = 'pedestal';
    this.x = def.x;
    this.y = def.y;
    this.radius = def.radius ?? 44;
    this.mineral = def.mineral ?? null; // null accepts any mineral
    this.polarity = def.polarity ?? null;
    this.lockDuration = def.lockDuration ?? PHYSICS.PEDESTAL_LOCK_DURATION;
    this.noteIndex = def.noteIndex ?? (def.mineral && MINERALS[def.mineral] ? MINERALS[def.mineral].noteIndex : 0);
    this.progress = 0;
    this.locked = false;
    this.occupantId = null;
    this.pulse = 0;
    this.rimFlash = 0;
  }

  matches(geode) {
    if (this.mineral && geode.mineral !== this.mineral) return false;
    if (this.polarity && geode.polarity !== this.polarity) return false;
    return true;
  }

  step(world, dt) {
    this.pulse = Math.max(0, this.pulse - dt * 1.8);
    this.rimFlash = Math.max(0, this.rimFlash - dt * 2.5);

    let candidate = null;
    for (const geode of world.geodes) {
      if (geode.lost || geode.attached) continue;
      if (!this.matches(geode)) continue;
      const dist = Math.hypot(geode.x - this.x, geode.y - this.y);
      if (dist <= this.radius + geode.radius * 0.35) {
        candidate = geode;
        break;
      }
    }

    if (candidate) {
      // Gently cradle the matching geode into socket center.
      const dx = this.x - candidate.x;
      const dy = this.y - candidate.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1) {
        candidate.vx += dx * 9.5 * dt;
        candidate.vy += dy * 5.0 * dt;
      }
      candidate.vx *= Math.max(0, 1 - 4.2 * dt);
      candidate.omega *= Math.max(0, 1 - 4.0 * dt);

      const speed = Math.hypot(candidate.vx, candidate.vy);
      const isCalm = speed <= PHYSICS.PEDESTAL_MAX_SPEED || dist < 12;
      if (isCalm) {
        this.occupantId = candidate.id;
        candidate.inPedestalId = this.id;
        const prevProgress = this.progress;
        this.progress = clamp(this.progress + dt / this.lockDuration, 0, 1);
        if (this.progress > prevProgress && !this.locked) {
          world.events?.emit(EVENTS.PEDESTAL_PROGRESS, {
            pedestal: this,
            progress: this.progress,
          });
        }
        if (this.progress >= 1 && !this.locked) {
          this.locked = true;
          this.pulse = 1;
          this.rimFlash = 1;
          world.events?.emit(EVENTS.PEDESTAL_LOCKED, {
            pedestal: this,
            geode: candidate,
            noteIndex: this.noteIndex,
            x: this.x,
            y: this.y,
          });
        }
      } else {
        this.progress = clamp(this.progress - dt * 0.45, 0, 1);
      }
    } else {
      if (this.occupantId) {
        const prev = world.geodes.find((g) => g.id === this.occupantId);
        if (prev && prev.inPedestalId === this.id) prev.inPedestalId = null;
        this.occupantId = null;
      }
      if (this.locked) {
        this.locked = false;
        world.events?.emit(EVENTS.PEDESTAL_UNLOCKED, { pedestal: this });
      }
      this.progress = clamp(this.progress - dt * 1.1, 0, 1);
    }
  }
}

export class ChimeBell {
  constructor(def) {
    this.id = def.id;
    this.kind = 'chime';
    this.x = def.x;
    this.y = def.y;
    this.radius = def.radius ?? 22;
    this.noteIndex = def.noteIndex ?? 0;
    this.restitution = def.restitution ?? 0.92;
    this.swing = 0;
    this.swingVel = 0;
    this.glow = 0;
    this.cooldown = 0;
    this.hitCount = 0;
  }

  step(world, dt) {
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.glow = Math.max(0, this.glow - dt * 1.6);

    // Damped pendulum animation when struck.
    this.swingVel += (-36 * this.swing - 4.2 * this.swingVel) * dt;
    this.swing += this.swingVel * dt;

    for (const geode of world.geodes) {
      if (geode.lost) continue;
      const dx = geode.x - this.x;
      const dy = geode.y - this.y;
      const minDist = geode.radius + this.radius;
      const distSq = dx * dx + dy * dy;
      if (distSq >= minDist * minDist || distSq < 1e-6) continue;

      const dist = Math.sqrt(distSq);
      const nx = dx / dist;
      const ny = dy / dist;
      const pen = minDist - dist;
      geode.x += nx * pen;
      geode.y += ny * pen;

      const vn = geode.vx * nx + geode.vy * ny;
      if (vn < 0) {
        const bounce = -(1 + this.restitution) * vn;
        geode.vx += nx * bounce;
        geode.vy += ny * bounce;

        if (this.cooldown <= 0 && Math.abs(vn) > 35) {
          this.cooldown = 0.14;
          this.hitCount += 1;
          this.glow = 1;
          this.swingVel += clamp(-nx * Math.abs(vn) * 0.025, -8, 8);
          world.stats.chimesHit += 1;
          world.events?.emit(EVENTS.CHIME_HIT, {
            bell: this,
            geode,
            noteIndex: this.noteIndex,
            intensity: clamp(Math.abs(vn) / 420, 0.25, 1),
            x: this.x,
            y: this.y,
          });
        }
      }
    }
  }
}

export class BumperPad {
  constructor(def) {
    this.id = def.id;
    this.kind = 'bumper';
    this.x = def.x;
    this.y = def.y;
    this.w = def.w ?? 96;
    this.h = def.h ?? 22;
    this.boost = def.boost ?? 1.25;
    this.restitution = def.restitution ?? 1.12;
    this.flash = 0;
  }

  step(world, dt) {
    this.flash = Math.max(0, this.flash - dt * 3.2);
    for (const geode of world.geodes) {
      if (geode.lost) continue;
      const contact = resolveCircleAABB(geode, this, { restitution: this.restitution });
      if (contact && contact.impactSpeed > 40) {
        const minKick = 240 * this.boost;
        const speed = Math.hypot(geode.vx, geode.vy);
        if (speed < minKick) {
          geode.vx += contact.nx * (minKick - speed) * 0.65;
          geode.vy += contact.ny * (minKick - speed) * 0.65;
        }
        this.flash = 1;
        world.events?.emit(EVENTS.BUMPER_HIT, {
          bumper: this,
          x: contact.x,
          y: contact.y,
          intensity: clamp(contact.impactSpeed / 400, 0.3, 1),
        });
      }
    }
  }
}

export function attachBaseMechanisms(world, levelDef) {
  for (const p of levelDef.pedestals ?? []) {
    world.mechanisms.push(new CarillonPedestal(p));
  }
  for (const b of levelDef.chimes ?? []) {
    world.mechanisms.push(new ChimeBell(b));
  }
  for (const pad of levelDef.bumpers ?? []) {
    world.mechanisms.push(new BumperPad(pad));
  }
}
