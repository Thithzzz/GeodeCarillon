/**
 * Level definition schema validator ensuring campaign levels remain
 * structurally sound, solvable in principle, and within stage boundaries.
 */

import { MINERALS, POLARITY, STAGE } from '../core/constants.js';

const VALID_POLARITIES = new Set(Object.values(POLARITY));
const VALID_MINERALS = new Set(Object.keys(MINERALS));

export function validateLevel(level) {
  const errors = [];

  if (!level || typeof level !== 'object') {
    return { valid: false, errors: ['Level must be an object'] };
  }

  if (!level.id || typeof level.id !== 'string') errors.push('Missing string id');
  if (!level.title || typeof level.title !== 'string') errors.push('Missing string title');
  if (typeof level.order !== 'number' || level.order < 1) errors.push('Invalid order number');

  if (!Array.isArray(level.geodes) || level.geodes.length === 0) {
    errors.push('Level must define at least one geode');
  }
  if (!Array.isArray(level.pedestals) || level.pedestals.length === 0) {
    errors.push('Level must define at least one carillon pedestal');
  }

  const geodeIds = new Set();
  for (const g of level.geodes ?? []) {
    if (!g.id || geodeIds.has(g.id)) errors.push(`Duplicate or missing geode id: ${g.id}`);
    geodeIds.add(g.id);
    if (g.mineral && !VALID_MINERALS.has(g.mineral)) errors.push(`Unknown mineral "${g.mineral}" on ${g.id}`);
    if (g.polarity && !VALID_POLARITIES.has(g.polarity)) errors.push(`Unknown polarity "${g.polarity}" on ${g.id}`);
    if (g.x < 0 || g.x > STAGE.WIDTH || g.y < STAGE.RAIL_Y || g.y > STAGE.HEIGHT) {
      errors.push(`Geode ${g.id} spawned outside playable stage bounds`);
    }
  }

  const pedestalIds = new Set();
  for (const p of level.pedestals ?? []) {
    if (!p.id || pedestalIds.has(p.id)) errors.push(`Duplicate or missing pedestal id: ${p.id}`);
    pedestalIds.add(p.id);
    if (p.mineral && !VALID_MINERALS.has(p.mineral)) errors.push(`Unknown pedestal mineral "${p.mineral}" on ${p.id}`);
    if (p.mineral) {
      const hasMatch = (level.geodes ?? []).some((g) => g.mineral === p.mineral);
      if (!hasMatch) errors.push(`Pedestal ${p.id} requires mineral "${p.mineral}" with no matching geode`);
    }
    if (p.x < 0 || p.x > STAGE.WIDTH || p.y < STAGE.RAIL_Y || p.y > STAGE.HEIGHT) {
      errors.push(`Pedestal ${p.id} positioned outside stage bounds`);
    }
  }

  if ((level.geodes?.length ?? 0) < (level.pedestals?.length ?? 0)) {
    errors.push('Fewer geodes than required pedestals');
  }

  const plateIds = new Set((level.plates ?? []).map((pl) => pl.id));
  for (const gate of level.gates ?? []) {
    for (const reqId of gate.requiredPlateIds ?? []) {
      if (!plateIds.has(reqId)) {
        errors.push(`Gate ${gate.id} references missing plate "${reqId}"`);
      }
    }
  }

  if (level.par) {
    if (typeof level.par.drops === 'number' && level.par.drops < 1) {
      errors.push('Par drops must be >= 1');
    }
    if (typeof level.par.time === 'number' && level.par.time < 5) {
      errors.push('Par time must be >= 5s');
    }
  }

  return { valid: errors.length === 0, errors };
}

export function assertValidLevel(level) {
  const result = validateLevel(level);
  if (!result.valid) {
    throw new Error(`Invalid level "${level?.id}":\n- ${result.errors.join('\n- ')}`);
  }
  return level;
}
