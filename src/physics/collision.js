/**
 * Collision detection and impulse resolution for circular geode bodies
 * against static AABB platforms, angled segments, and other circles.
 */

import { PHYSICS } from '../core/constants.js';
import { clamp } from '../core/math.js';
import { closestPointOnSegment } from './vector.js';

export function resolveCircleAABB(body, box, options = {}) {
  const closestX = clamp(body.x, box.x, box.x + box.w);
  const closestY = clamp(body.y, box.y, box.y + box.h);
  let dx = body.x - closestX;
  let dy = body.y - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= body.radius * body.radius) {
    return null;
  }

  let nx;
  let ny;
  let penetration;

  if (distSq > 1e-8) {
    const dist = Math.sqrt(distSq);
    nx = dx / dist;
    ny = dy / dist;
    penetration = body.radius - dist;
  } else {
    // Center is inside the box; push out along minimum overlap axis.
    const left = body.x - box.x;
    const right = box.x + box.w - body.x;
    const top = body.y - box.y;
    const bottom = box.y + box.h - body.y;
    const minOverlap = Math.min(left, right, top, bottom);
    if (minOverlap === top) {
      nx = 0; ny = -1; penetration = top + body.radius;
    } else if (minOverlap === bottom) {
      nx = 0; ny = 1; penetration = bottom + body.radius;
    } else if (minOverlap === left) {
      nx = -1; ny = 0; penetration = left + body.radius;
    } else {
      nx = 1; ny = 0; penetration = right + body.radius;
    }
  }

  return applyStaticContact(body, nx, ny, penetration, closestX, closestY, box, options);
}

export function resolveCircleSegment(body, segment, options = {}) {
  const cp = closestPointOnSegment(body, { x: segment.x1, y: segment.y1 }, { x: segment.x2, y: segment.y2 });
  const halfThick = (segment.thickness ?? 0) * 0.5;
  const combined = body.radius + halfThick;
  const dx = body.x - cp.x;
  const dy = body.y - cp.y;
  const distSq = dx * dx + dy * dy;

  if (distSq >= combined * combined) {
    return null;
  }

  let nx;
  let ny;
  let dist;
  if (distSq > 1e-8) {
    dist = Math.sqrt(distSq);
    nx = dx / dist;
    ny = dy / dist;
  } else {
    dist = 0;
    nx = segment.nx ?? 0;
    ny = segment.ny ?? -1;
  }

  const penetration = combined - dist;
  return applyStaticContact(body, nx, ny, penetration, cp.x, cp.y, segment, options);
}

export function resolveCircleCircle(a, b) {
  if (a.lost || b.lost) return null;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const minDist = a.radius + b.radius;
  const distSq = dx * dx + dy * dy;

  if (distSq >= minDist * minDist) {
    return null;
  }

  let nx;
  let ny;
  let dist;
  if (distSq > 1e-8) {
    dist = Math.sqrt(distSq);
    nx = dx / dist;
    ny = dy / dist;
  } else {
    nx = 1;
    ny = 0;
    dist = 0;
  }

  const invMassSum = a.invMass + b.invMass;
  if (invMassSum <= 0) return null;

  const penetration = minDist - dist;
  const correction = Math.max(penetration - PHYSICS.COLLISION_SLOP, 0) * PHYSICS.BAUMGARTE / invMassSum;
  a.x -= nx * correction * a.invMass;
  a.y -= ny * correction * a.invMass;
  b.x += nx * correction * b.invMass;
  b.y += ny * correction * b.invMass;

  const rvx = b.vx - a.vx;
  const rvy = b.vy - a.vy;
  const velAlongNormal = rvx * nx + rvy * ny;
  if (velAlongNormal > 0) {
    return { nx, ny, penetration, impulse: 0, impactSpeed: 0, x: a.x + nx * a.radius, y: a.y + ny * a.radius };
  }

  const restitution = Math.min(a.restitution, b.restitution);
  const j = -(1 + restitution) * velAlongNormal / invMassSum;
  const ix = j * nx;
  const iy = j * ny;

  a.vx -= ix * a.invMass;
  a.vy -= iy * a.invMass;
  b.vx += ix * b.invMass;
  b.vy += iy * b.invMass;

  // Tangential friction and angular spin transfer.
  const tx = -ny;
  const ty = nx;
  const vt = rvx * tx + rvy * ty + (a.omega * a.radius + b.omega * b.radius) * 0.5;
  const mu = Math.sqrt(a.friction * b.friction);
  const jt = clamp(-vt / invMassSum, -j * mu, j * mu);
  const ftx = jt * tx;
  const fty = jt * ty;

  a.vx -= ftx * a.invMass;
  a.vy -= fty * a.invMass;
  b.vx += ftx * b.invMass;
  b.vy += fty * b.invMass;

  a.omega -= (jt * a.radius) / Math.max(a.inertia, 1);
  b.omega -= (jt * b.radius) / Math.max(b.inertia, 1);

  return {
    nx,
    ny,
    penetration,
    impulse: j,
    impactSpeed: -velAlongNormal,
    x: a.x + nx * a.radius,
    y: a.y + ny * a.radius,
  };
}

function applyStaticContact(body, nx, ny, penetration, cx, cy, surface, options) {
  const corr = Math.max(penetration - PHYSICS.COLLISION_SLOP, 0) * PHYSICS.BAUMGARTE;
  body.x += nx * corr;
  body.y += ny * corr;

  const vn = body.vx * nx + body.vy * ny;
  let impulse = 0;
  let impactSpeed = 0;

  if (vn < 0) {
    impactSpeed = -vn;
    const restitution = options.restitution ?? Math.max(body.restitution, surface.restitution ?? 0.25);
    const bounceVel = impactSpeed > 32 ? -(1 + restitution) * vn : -vn;
    impulse = bounceVel * body.mass;
    body.vx += nx * bounceVel;
    body.vy += ny * bounceVel;

    // Tangential Coulomb friction + rolling spin.
    const tx = -ny;
    const ty = nx;
    const vt = body.vx * tx + body.vy * ty - body.omega * body.radius;
    const mu = Math.sqrt(body.friction * (surface.friction ?? 0.45));
    const maxFriction = Math.abs(impulse) * mu;
    const jt = clamp(-vt * body.mass, -maxFriction, maxFriction);

    body.vx += (jt * tx) * body.invMass;
    body.vy += (jt * ty) * body.invMass;
    body.omega -= (jt * body.radius) / Math.max(body.inertia, 1);
  }

  return {
    nx,
    ny,
    penetration,
    impulse,
    impactSpeed,
    x: cx,
    y: cy,
  };
}
