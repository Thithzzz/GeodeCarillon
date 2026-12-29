/**
 * Overhead magnetic crane controller combining:
 * - damped horizontal rail carriage
 * - adjustable winch cable
 * - swinging pendulum magnet head
 * - polarity switching (attract / north / south) and hard-spring capture
 */

import { CRANE_CONFIG, CRANE_MODE_ORDER, EVENTS, PHYSICS, POLARITY, STAGE } from '../core/constants.js';
import { clamp } from '../core/math.js';
import { applyForce } from './body.js';
import { canMagnetCapture, computeMagneticForce } from './magnetism.js';

export class MagneticCrane {
  constructor(options = {}, events = null) {
    this.events = events;
    this.railY = options.railY ?? STAGE.RAIL_Y;
    this.railMinX = options.railMinX ?? STAGE.RAIL_MIN_X;
    this.railMaxX = options.railMaxX ?? STAGE.RAIL_MAX_X;

    this.x = clamp(options.x ?? STAGE.WIDTH * 0.5, this.railMinX, this.railMaxX);
    this.vx = 0;
    this.targetX = null;

    this.cableLength = clamp(
      options.cableLength ?? CRANE_CONFIG.DEFAULT_CABLE_LENGTH,
      CRANE_CONFIG.MIN_CABLE_LENGTH,
      CRANE_CONFIG.MAX_CABLE_LENGTH,
    );
    this.minCable = options.minCable ?? CRANE_CONFIG.MIN_CABLE_LENGTH;
    this.maxCable = options.maxCable ?? CRANE_CONFIG.MAX_CABLE_LENGTH;

    // Pendulum angle measured from straight down (0 = vertical down, + = right).
    this.swingAngle = options.swingAngle ?? 0;
    this.swingOmega = 0;

    this.magnetOn = options.magnetOn ?? true;
    this.polarity = options.polarity ?? POLARITY.ATTRACT;
    this.attachedGeodeId = null;
    this.releaseCooldown = 0;

    this.headRadius = CRANE_CONFIG.HEAD_RADIUS;
    this.headX = this.x;
    this.headY = this.railY + this.cableLength;
    this.headVx = 0;
    this.headVy = 0;
    this.lastFluxIntensity = 0;
    this.winchDelta = 0;
    this.#syncHeadPosition(0);
  }

  reset(options = {}) {
    this.x = clamp(options.x ?? STAGE.WIDTH * 0.5, this.railMinX, this.railMaxX);
    this.vx = 0;
    this.targetX = null;
    this.cableLength = clamp(
      options.cableLength ?? CRANE_CONFIG.DEFAULT_CABLE_LENGTH,
      this.minCable,
      this.maxCable,
    );
    this.swingAngle = options.swingAngle ?? 0;
    this.swingOmega = 0;
    this.magnetOn = options.magnetOn ?? true;
    this.polarity = options.polarity ?? POLARITY.ATTRACT;
    this.attachedGeodeId = null;
    this.releaseCooldown = 0;
    this.lastFluxIntensity = 0;
    this.winchDelta = 0;
    this.#syncHeadPosition(0);
  }

  get activePolarity() {
    return this.magnetOn ? this.polarity : POLARITY.OFF;
  }

  get fieldSource() {
    return {
      x: this.headX,
      y: this.headY,
      polarity: this.activePolarity,
      range: CRANE_CONFIG.MAGNET_RANGE,
      strength: CRANE_CONFIG.MAGNET_STRENGTH,
    };
  }

  toggleMagnet(geodes = []) {
    if (this.magnetOn) {
      this.magnetOn = false;
      this.releaseAttached(geodes);
    } else {
      this.magnetOn = true;
      this.releaseCooldown = 0;
    }
    this.events?.emit(EVENTS.CRANE_MAGNET_TOGGLE, {
      on: this.magnetOn,
      polarity: this.activePolarity,
      x: this.headX,
      y: this.headY,
    });
    return this.magnetOn;
  }

  setMagnetOn(on, geodes = []) {
    if (this.magnetOn === on) return;
    this.toggleMagnet(geodes);
  }

  cyclePolarity(step = 1, geodes = [], allowedModes = CRANE_MODE_ORDER) {
    if (!allowedModes.length) return this.polarity;
    const idx = Math.max(0, allowedModes.indexOf(this.polarity));
    const nextIdx = (idx + step + allowedModes.length) % allowedModes.length;
    return this.setPolarity(allowedModes[nextIdx], geodes);
  }

  setPolarity(polarity, geodes = []) {
    if (polarity === POLARITY.OFF) {
      this.setMagnetOn(false, geodes);
      return this.activePolarity;
    }
    this.polarity = polarity;
    if (this.attachedGeodeId) {
      const held = geodes.find((g) => g.id === this.attachedGeodeId);
      if (held && !canMagnetCapture(this.polarity, held.polarity)) {
        this.releaseAttached(geodes, { impulseScale: 1.35 });
      }
    }
    this.events?.emit(EVENTS.CRANE_POLARITY, {
      polarity: this.polarity,
      on: this.magnetOn,
      x: this.headX,
      y: this.headY,
    });
    return this.polarity;
  }

  releaseAttached(geodes = [], options = {}) {
    if (!this.attachedGeodeId) return null;
    const held = geodes.find((g) => g.id === this.attachedGeodeId);
    this.attachedGeodeId = null;
    this.releaseCooldown = CRANE_CONFIG.COOLDOWN_AFTER_RELEASE;
    if (held) {
      held.attached = false;
      const scale = options.impulseScale ?? 1;
      held.vx = this.headVx * scale;
      held.vy = this.headVy * scale;
      this.events?.emit(EVENTS.CRANE_RELEASE, { geode: held, x: held.x, y: held.y });
    }
    return held ?? null;
  }

  setTargetX(worldX) {
    this.targetX = worldX === null ? null : clamp(worldX, this.railMinX, this.railMaxX);
  }

  adjustCable(delta) {
    const prev = this.cableLength;
    this.cableLength = clamp(this.cableLength + delta, this.minCable, this.maxCable);
    this.winchDelta += Math.abs(this.cableLength - prev);
  }

  step(dt, input, geodes) {
    if (this.releaseCooldown > 0) {
      this.releaseCooldown = Math.max(0, this.releaseCooldown - dt);
    }

    // 1. Horizontal carriage dynamics.
    const moveAxis = clamp(input.move ?? 0, -1, 1);
    let carriageAccel = 0;
    if (Math.abs(moveAxis) > 0.01) {
      this.targetX = null;
      carriageAccel = moveAxis * CRANE_CONFIG.CARRIAGE_ACCEL;
      this.vx += carriageAccel * dt;
    } else if (this.targetX !== null) {
      const err = this.targetX - this.x;
      const desiredV = clamp(err * 8.5, -CRANE_CONFIG.CARRIAGE_MAX_SPEED, CRANE_CONFIG.CARRIAGE_MAX_SPEED);
      carriageAccel = (desiredV - this.vx) * 14;
      this.vx += carriageAccel * dt;
      if (Math.abs(err) < 1.5 && Math.abs(this.vx) < 6) {
        this.x = this.targetX;
        this.vx = 0;
        this.targetX = null;
      }
    } else {
      const drag = Math.exp(-CRANE_CONFIG.CARRIAGE_DRAG * dt);
      const nextVx = this.vx * drag;
      carriageAccel = (nextVx - this.vx) / Math.max(dt, 1e-6);
      this.vx = nextVx;
    }

    this.vx = clamp(this.vx, -CRANE_CONFIG.CARRIAGE_MAX_SPEED, CRANE_CONFIG.CARRIAGE_MAX_SPEED);
    const prevX = this.x;
    this.x += this.vx * dt;
    if (this.x < this.railMinX) {
      this.x = this.railMinX;
      this.vx = 0;
      carriageAccel = 0;
    } else if (this.x > this.railMaxX) {
      this.x = this.railMaxX;
      this.vx = 0;
      carriageAccel = 0;
    }
    this.vx = (this.x - prevX) / Math.max(dt, 1e-6);

    // 2. Winch cable adjustment.
    const winchAxis = clamp(input.winch ?? 0, -1, 1);
    const prevLength = this.cableLength;
    if (Math.abs(winchAxis) > 0.01) {
      this.cableLength = clamp(
        this.cableLength + winchAxis * CRANE_CONFIG.WINCH_SPEED * dt,
        this.minCable,
        this.maxCable,
      );
    }
    this.winchDelta = Math.abs(this.cableLength - prevLength);

    // 3. Pendulum equation driven by gravity and carriage acceleration.
    const held = this.attachedGeodeId
      ? geodes.find((g) => g.id === this.attachedGeodeId && !g.lost)
      : null;
    if (this.attachedGeodeId && !held) {
      this.attachedGeodeId = null;
    }

    const effectiveLen = Math.max(40, this.cableLength + (held ? held.radius * 0.65 : 0));
    const coriolis = prevLength > 1 ? (-2 * (this.cableLength - prevLength) / (dt * effectiveLen)) * this.swingOmega : 0;
    const gravityTerm = -(PHYSICS.GRAVITY / effectiveLen) * Math.sin(this.swingAngle);
    const driveTerm = -(carriageAccel / effectiveLen) * Math.cos(this.swingAngle);
    const damping = held ? CRANE_CONFIG.PENDULUM_DAMPING * 0.85 : CRANE_CONFIG.PENDULUM_DAMPING;

    const angularAccel = gravityTerm + driveTerm + coriolis - damping * this.swingOmega;
    this.swingOmega += angularAccel * dt;
    this.swingOmega = clamp(this.swingOmega, -5.5, 5.5);
    this.swingAngle = clamp(this.swingAngle + this.swingOmega * dt, -1.25, 1.25);
    if (Math.abs(this.swingAngle) >= 1.249 && Math.sign(this.swingOmega) === Math.sign(this.swingAngle)) {
      this.swingOmega *= -0.2;
    }

    this.#syncHeadPosition(dt);

    // 4. Magnetic capture, spring lock, and dipole forces on nearby geodes.
    let peakFlux = 0;
    if (this.magnetOn) {
      const source = this.fieldSource;
      for (const geode of geodes) {
        if (geode.lost) continue;

        if (geode.id === this.attachedGeodeId) {
          // Lock smoothly underneath the magnet head pole.
          const attachDist = this.headRadius + geode.radius - 3;
          const anchorX = this.headX + Math.sin(this.swingAngle) * attachDist;
          const anchorY = this.headY + Math.cos(this.swingAngle) * attachDist;
          const dx = anchorX - geode.x;
          const dy = anchorY - geode.y;
          const stiff = CRANE_CONFIG.ATTACH_SPRING;
          const dampK = CRANE_CONFIG.ATTACH_DAMPING;
          geode.vx += (dx * stiff - (geode.vx - this.headVx) * dampK) * dt;
          geode.vy += (dy * stiff - (geode.vy - this.headVy) * dampK) * dt;
          // Counteract gravity while firmly held so crane carries geodes crisply.
          applyForce(geode, 0, -PHYSICS.GRAVITY * geode.mass);
          geode.omega *= 0.88;
          peakFlux = 1;
          continue;
        }

        const f = computeMagneticForce(source, geode);
        if (f.magnitude > 0) {
          applyForce(geode, f.fx, f.fy);
          peakFlux = Math.max(peakFlux, clamp(f.magnitude / CRANE_CONFIG.MAX_MAGNET_FORCE, 0, 1));
          // Slight recoil on crane swing for tactile weight.
          const tangentialSign = Math.cos(this.swingAngle);
          this.swingOmega += clamp((-f.fx * tangentialSign) / 48000, -0.06, 0.06);
        }

        if (
          !this.attachedGeodeId &&
          this.releaseCooldown <= 0 &&
          canMagnetCapture(this.polarity, geode.polarity)
        ) {
          const dist = Math.hypot(geode.x - this.headX, geode.y - this.headY);
          const captureDist = CRANE_CONFIG.CAPTURE_RANGE + geode.radius * 0.45;
          if (dist <= captureDist) {
            this.attachedGeodeId = geode.id;
            geode.attached = true;
            this.swingOmega += clamp((geode.vx - this.headVx) * 0.0022, -1.2, 1.2);
            this.events?.emit(EVENTS.CRANE_CAPTURE, { geode, x: geode.x, y: geode.y });
          }
        }
      }
    }
    this.lastFluxIntensity = peakFlux;
  }

  #syncHeadPosition(dt) {
    const prevHx = this.headX;
    const prevHy = this.headY;
    this.headX = this.x + Math.sin(this.swingAngle) * this.cableLength;
    this.headY = this.railY + Math.cos(this.swingAngle) * this.cableLength;
    if (dt > 1e-6) {
      this.headVx = (this.headX - prevHx) / dt;
      this.headVy = (this.headY - prevHy) / dt;
    } else {
      this.headVx = 0;
      this.headVy = 0;
    }
  }
}
