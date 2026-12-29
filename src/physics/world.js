/**
 * Core PhysicsWorld orchestrating geodes, crane, collisions, magnetic
 * interactions, and pluggable puzzle mechanisms.
 */

import { EVENTS, PHYSICS, STAGE } from '../core/constants.js';
import { applyForce, createGeode, createPlatform, createSegment, integrateBody } from './body.js';
import { resolveCircleAABB, resolveCircleCircle, resolveCircleSegment } from './collision.js';
import { MagneticCrane } from './crane.js';
import { computeMagneticForce } from './magnetism.js';

export class PhysicsWorld {
  constructor(events = null) {
    this.events = events;
    this.gravity = PHYSICS.GRAVITY;
    this.crane = new MagneticCrane({}, events);
    this.geodes = [];
    this.platforms = [];
    this.segments = [];
    this.mechanisms = [];
    this.fieldSources = [];
    this.updrafts = [];
    this.time = 0;
    this.hazardY = STAGE.HAZARD_Y;
    this.bounds = {
      left: 0,
      right: STAGE.WIDTH,
      top: 0,
      bottom: STAGE.HEIGHT,
    };
    this.stats = {
      drops: 0,
      chimesHit: 0,
      shaleBroken: 0,
      collisions: 0,
    };
    this.won = false;
    this.failed = false;
    this.failReason = null;
  }

  load(levelDef) {
    this.time = 0;
    this.won = false;
    this.failed = false;
    this.failReason = null;
    this.hazardY = levelDef.hazardY ?? STAGE.HAZARD_Y;
    this.gravity = levelDef.gravity ?? PHYSICS.GRAVITY;
    this.stats = { drops: 0, chimesHit: 0, shaleBroken: 0, collisions: 0 };

    this.crane.reset(levelDef.crane ?? {});
    this.geodes = (levelDef.geodes ?? []).map((g) => createGeode(g));
    this.platforms = (levelDef.platforms ?? []).map((p) => createPlatform(p));
    this.segments = (levelDef.segments ?? []).map((s) => createSegment(s));
    this.mechanisms = [];
    this.fieldSources = [];
    this.updrafts = [];
  }

  addGeode(options) {
    const g = createGeode(options);
    this.geodes.push(g);
    return g;
  }

  addPlatform(options) {
    const p = createPlatform(options);
    this.platforms.push(p);
    return p;
  }

  addSegment(options) {
    const s = createSegment(options);
    this.segments.push(s);
    return s;
  }

  step(dt, input = {}) {
    if (this.won || this.failed) return;

    const subDt = dt / PHYSICS.SUBSTEPS;
    for (let s = 0; s < PHYSICS.SUBSTEPS; s++) {
      this.#substep(subDt, input);
    }

    // Record short luminous motion trails once per main step.
    for (const geode of this.geodes) {
      if (geode.lost) continue;
      const speed = Math.hypot(geode.vx, geode.vy);
      if (speed > 65) {
        geode.trail.push({ x: geode.x, y: geode.y });
        if (geode.trail.length > 14) geode.trail.shift();
      } else if (geode.trail.length > 0) {
        geode.trail.shift();
      }
      geode.glowPulse = Math.max(0, geode.glowPulse - dt * 2.4);
    }

    this.time += dt;
    this.#checkEndConditions();
  }

  #substep(dt, input) {
    // 1. Update crane & apply crane magnetic forces.
    this.crane.step(dt, input, this.geodes);

    // 2. Apply geode-to-geode polar dipole forces.
    for (let i = 0; i < this.geodes.length; i++) {
      const a = this.geodes[i];
      if (a.lost) continue;
      for (let j = i + 1; j < this.geodes.length; j++) {
        const b = this.geodes[j];
        if (b.lost) continue;
        if (a.polarity === 'neutral' || b.polarity === 'neutral') continue;
        if (a.polarity === 'iron' && b.polarity === 'iron') continue;

        const forceOnB = computeMagneticForce(
          { x: a.x, y: a.y, polarity: a.polarity, range: 185, strength: 6200000 * a.magneticStrength },
          b,
          { maxForce: 950 },
        );
        if (forceOnB.magnitude > 0) {
          applyForce(b, forceOnB.fx, forceOnB.fy);
          applyForce(a, -forceOnB.fx, -forceOnB.fy);
        }
      }
    }

    // 3. Apply field sources (coils) & updraft zones.
    for (const source of this.fieldSources) {
      source.apply?.(this.geodes, dt, this.time);
    }
    for (const updraft of this.updrafts) {
      updraft.apply?.(this.geodes, dt, this.time);
    }

    // 4. Integrate geode kinematics.
    for (const geode of this.geodes) {
      integrateBody(geode, dt, this.gravity, PHYSICS.AIR_DRAG, PHYSICS.ANGULAR_DRAG, PHYSICS.MAX_SPEED);
    }

    // 5. Solve world boundary walls (open bottom for magma chasm).
    for (const geode of this.geodes) {
      if (geode.lost) continue;
      if (geode.x - geode.radius < this.bounds.left) {
        geode.x = this.bounds.left + geode.radius;
        if (geode.vx < 0) geode.vx *= -geode.restitution;
      } else if (geode.x + geode.radius > this.bounds.right) {
        geode.x = this.bounds.right - geode.radius;
        if (geode.vx > 0) geode.vx *= -geode.restitution;
      }
      if (geode.y - geode.radius < this.bounds.top + STAGE.RAIL_Y + 6) {
        geode.y = this.bounds.top + STAGE.RAIL_Y + 6 + geode.radius;
        if (geode.vy < 0) geode.vy *= -geode.restitution;
      }
    }

    // 6. Solve static platforms and segments.
    for (const geode of this.geodes) {
      if (geode.lost) continue;
      for (const plat of this.platforms) {
        const contact = resolveCircleAABB(geode, plat);
        if (contact && contact.impactSpeed > 65) {
          this.#emitCollision(geode, null, contact);
        }
      }
      for (const seg of this.segments) {
        const contact = resolveCircleSegment(geode, seg);
        if (contact && contact.impactSpeed > 65) {
          this.#emitCollision(geode, null, contact);
        }
      }
    }

    // 7. Solve geode-to-geode collisions.
    for (let i = 0; i < this.geodes.length; i++) {
      const a = this.geodes[i];
      if (a.lost) continue;
      for (let j = i + 1; j < this.geodes.length; j++) {
        const b = this.geodes[j];
        if (b.lost) continue;
        const contact = resolveCircleCircle(a, b);
        if (contact && contact.impactSpeed > 55) {
          this.#emitCollision(a, b, contact);
        }
      }
    }

    // 8. Step interactive mechanisms (pedestals, bells, bumpers, shale, plates, gates).
    for (const mech of this.mechanisms) {
      mech.step?.(this, dt);
    }

    // 9. Detect geodes lost to the chasm.
    for (const geode of this.geodes) {
      if (!geode.lost && geode.y - geode.radius > this.hazardY) {
        geode.lost = true;
        if (this.crane.attachedGeodeId === geode.id) {
          this.crane.attachedGeodeId = null;
        }
        this.events?.emit(EVENTS.GEODE_LOST, { geode });
      }
    }
  }

  #emitCollision(a, b, contact) {
    this.stats.collisions += 1;
    a.glowPulse = Math.max(a.glowPulse, Math.min(1, contact.impactSpeed / 400));
    if (b) {
      b.glowPulse = Math.max(b.glowPulse, Math.min(1, contact.impactSpeed / 400));
    }
    this.events?.emit(EVENTS.COLLISION, {
      a,
      b,
      x: contact.x,
      y: contact.y,
      impactSpeed: contact.impactSpeed,
      impulse: contact.impulse,
    });
  }

  #checkEndConditions() {
    const lostRequired = this.geodes.some((g) => g.required && g.lost);
    if (lostRequired) {
      this.failed = true;
      this.failReason = 'A resonant geode fell into the chasm.';
      this.events?.emit(EVENTS.LEVEL_FAILED, { reason: this.failReason });
      return;
    }

    const pedestals = this.mechanisms.filter((m) => m.kind === 'pedestal');
    if (pedestals.length > 0 && pedestals.every((p) => p.locked)) {
      this.won = true;
      this.events?.emit(EVENTS.LEVEL_WON, { time: this.time, stats: { ...this.stats } });
    }
  }
}
