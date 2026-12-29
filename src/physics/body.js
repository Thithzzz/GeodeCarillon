/**
 * Physics body factory functions for geodes, static platforms, and angled segments.
 */

import { MINERALS, POLARITY } from '../core/constants.js';

let nextBodyId = 1;

export function resetBodyIds() {
  nextBodyId = 1;
}

export function createGeode(options = {}) {
  const id = options.id ?? `geode-${nextBodyId++}`;
  const mineral = MINERALS[options.mineral] ? options.mineral : 'amethyst';
  const radius = options.radius ?? 24;
  const density = options.density ?? 0.0022;
  const mass = options.mass ?? Math.max(0.8, Math.PI * radius * radius * density);
  const invMass = options.isStatic ? 0 : 1 / mass;

  return {
    id,
    kind: 'geode',
    mineral,
    polarity: options.polarity ?? POLARITY.IRON,
    magneticStrength: options.magneticStrength ?? 1.0,
    x: options.x ?? 0,
    y: options.y ?? 0,
    vx: options.vx ?? 0,
    vy: options.vy ?? 0,
    ax: 0,
    ay: 0,
    angle: options.angle ?? 0,
    omega: options.omega ?? 0,
    radius,
    mass,
    invMass,
    inertia: 0.5 * mass * radius * radius,
    restitution: options.restitution ?? 0.32,
    friction: options.friction ?? 0.38,
    required: options.required !== false,
    seed: options.seed ?? Math.abs(hashString(id)),
    attached: false,
    inPedestalId: null,
    lost: false,
    sleepHint: 0,
    trail: [],
    glowPulse: 0,
  };
}

export function createPlatform(options = {}) {
  return {
    id: options.id ?? `plat-${nextBodyId++}`,
    kind: 'platform',
    x: options.x ?? 0,
    y: options.y ?? 0,
    w: options.w ?? 160,
    h: options.h ?? 24,
    restitution: options.restitution ?? 0.25,
    friction: options.friction ?? 0.45,
    style: options.style ?? 'basalt',
  };
}

export function createSegment(options = {}) {
  const x1 = options.x1 ?? 0;
  const y1 = options.y1 ?? 0;
  const x2 = options.x2 ?? 100;
  const y2 = options.y2 ?? 0;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  return {
    id: options.id ?? `seg-${nextBodyId++}`,
    kind: 'segment',
    x1,
    y1,
    x2,
    y2,
    nx: -dy / len,
    ny: dx / len,
    thickness: options.thickness ?? 14,
    restitution: options.restitution ?? 0.3,
    friction: options.friction ?? 0.35,
    style: options.style ?? 'basalt',
  };
}

export function applyForce(body, fx, fy) {
  if (body.invMass === 0) return;
  body.ax += fx * body.invMass;
  body.ay += fy * body.invMass;
}

export function clearForces(body) {
  body.ax = 0;
  body.ay = 0;
}

export function integrateBody(body, dt, gravity, airDrag = 0.04, angularDrag = 0.35, maxSpeed = 1180) {
  if (body.invMass === 0 || body.lost) return;

  body.vx += body.ax * dt;
  body.vy += (body.ay + gravity) * dt;

  const linDamp = Math.max(0, 1 - airDrag * dt);
  body.vx *= linDamp;
  body.vy *= linDamp;

  const speedSq = body.vx * body.vx + body.vy * body.vy;
  if (speedSq > maxSpeed * maxSpeed) {
    const s = maxSpeed / Math.sqrt(speedSq);
    body.vx *= s;
    body.vy *= s;
  }

  body.x += body.vx * dt;
  body.y += body.vy * dt;

  body.omega *= Math.max(0, 1 - angularDrag * dt);
  body.angle += body.omega * dt;

  body.ax = 0;
  body.ay = 0;
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h | 0;
}
