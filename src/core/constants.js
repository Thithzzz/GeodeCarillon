/**
 * Centralized stage dimensions, physics tuning, polarity definitions,
 * and mineral catalog for GeodeCarillon.
 */

export const STAGE = Object.freeze({
  WIDTH: 1280,
  HEIGHT: 720,
  RAIL_Y: 74,
  RAIL_MIN_X: 90,
  RAIL_MAX_X: 1190,
  HAZARD_Y: 760,
});

export const PHYSICS = Object.freeze({
  FIXED_DT: 1 / 60,
  MAX_FRAME_DT: 0.05,
  SUBSTEPS: 4,
  GRAVITY: 760,
  AIR_DRAG: 0.04,
  MAX_SPEED: 1180,
  ANGULAR_DRAG: 0.35,
  COLLISION_SLOP: 0.4,
  BAUMGARTE: 0.72,
  SHALE_DEFAULT_THRESHOLD: 290,
  PEDESTAL_LOCK_DURATION: 0.95,
  PEDESTAL_MAX_SPEED: 95,
});

export const POLARITY = Object.freeze({
  OFF: 'off',
  ATTRACT: 'attract',
  NORTH: 'north',
  SOUTH: 'south',
  IRON: 'iron',
  NEUTRAL: 'neutral',
});

export const CRANE_MODE_ORDER = Object.freeze([
  POLARITY.ATTRACT,
  POLARITY.NORTH,
  POLARITY.SOUTH,
]);

export const CRANE_CONFIG = Object.freeze({
  CARRIAGE_ACCEL: 2200,
  CARRIAGE_MAX_SPEED: 460,
  CARRIAGE_DRAG: 7.5,
  WINCH_SPEED: 220,
  MIN_CABLE_LENGTH: 48,
  MAX_CABLE_LENGTH: 500,
  DEFAULT_CABLE_LENGTH: 130,
  HEAD_RADIUS: 22,
  HEAD_MASS: 3.2,
  PENDULUM_DAMPING: 0.9,
  CAPTURE_RANGE: 48,
  MAGNET_RANGE: 235,
  MAGNET_STRENGTH: 15500000,
  MAGNET_SOFTENING: 44,
  MAX_MAGNET_FORCE: 2400,
  ATTACH_SPRING: 185,
  ATTACH_DAMPING: 18,
  COOLDOWN_AFTER_RELEASE: 0.24,
});

export const MINERALS = Object.freeze({
  amethyst: {
    id: 'amethyst',
    label: 'Amethyst',
    color: '#b27bff',
    glow: '#d8b8ff',
    deep: '#4d2782',
    glyph: 'diamond',
    noteIndex: 0,
    facets: 7,
  },
  citrine: {
    id: 'citrine',
    label: 'Citrine',
    color: '#f7c948',
    glow: '#ffe99d',
    deep: '#825f13',
    glyph: 'hex',
    noteIndex: 2,
    facets: 6,
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald',
    color: '#3cd0a0',
    glow: '#9cf5d8',
    deep: '#135c47',
    glyph: 'triangle',
    noteIndex: 4,
    facets: 8,
  },
  cobalt: {
    id: 'cobalt',
    label: 'Cobalt',
    color: '#4aa8ff',
    glow: '#a8d6ff',
    deep: '#1a497d',
    glyph: 'circle',
    noteIndex: 5,
    facets: 7,
  },
  rose: {
    id: 'rose',
    label: 'Rose Quartz',
    color: '#ff7597',
    glow: '#ffc1d1',
    deep: '#7d263e',
    glyph: 'star',
    noteIndex: 7,
    facets: 9,
  },
  obsidian: {
    id: 'obsidian',
    label: 'Ironstone',
    color: '#95a5b8',
    glow: '#cdd9e6',
    deep: '#384352',
    glyph: 'square',
    noteIndex: 1,
    facets: 6,
  },
});

export const EVENTS = Object.freeze({
  COLLISION: 'physics:collision',
  CHIME_HIT: 'entity:chime_hit',
  BUMPER_HIT: 'entity:bumper_hit',
  SHALE_CRACK: 'entity:shale_crack',
  SHALE_SHATTER: 'entity:shale_shatter',
  GATE_STATE: 'entity:gate_state',
  PLATE_STATE: 'entity:plate_state',
  PEDESTAL_PROGRESS: 'entity:pedestal_progress',
  PEDESTAL_LOCKED: 'entity:pedestal_locked',
  PEDESTAL_UNLOCKED: 'entity:pedestal_unlocked',
  CRANE_MAGNET_TOGGLE: 'crane:magnet_toggle',
  CRANE_POLARITY: 'crane:polarity',
  CRANE_CAPTURE: 'crane:capture',
  CRANE_RELEASE: 'crane:release',
  GEODE_LOST: 'world:geode_lost',
  LEVEL_LOADED: 'game:level_loaded',
  LEVEL_WON: 'game:level_won',
  LEVEL_FAILED: 'game:level_failed',
  GAME_STATE: 'game:state',
});
