/**
 * GeodeCarillon Campaign — Part 1 (Levels 1 to 5).
 * Introduces crane pickup, pendulum swing, magnetic polarity, chimes, and shale breaking.
 */

import { POLARITY } from '../core/constants.js';

export const CAMPAIGN_PART_1 = [
  {
    id: 'first-drop',
    order: 1,
    title: 'First Resonance',
    subtitle: 'Lift the amethyst geode into the tuning cradle.',
    hint: 'Use A/D to center over the crystal, S to lower the cable, Space to grab, and drop it gently into the glowing pedestal.',
    par: { drops: 1, time: 20 },
    crane: { x: 320, cableLength: 140, magnetOn: true, polarity: POLARITY.ATTRACT },
    platforms: [
      { x: 140, y: 540, w: 360, h: 34 },
      { x: 760, y: 540, w: 360, h: 34 },
      { x: 110, y: 470, w: 30, h: 104 },
      { x: 1120, y: 470, w: 30, h: 104 },
    ],
    geodes: [
      { id: 'g1', mineral: 'amethyst', polarity: POLARITY.IRON, x: 320, y: 514, radius: 25 },
    ],
    pedestals: [
      { id: 'p1', mineral: 'amethyst', x: 940, y: 510, radius: 48, noteIndex: 0 },
    ],
    chimes: [
      { id: 'c1', x: 630, y: 310, radius: 24, noteIndex: 4 },
    ],
  },
  {
    id: 'pendulum-swing',
    order: 2,
    title: 'Pendulum Arc',
    subtitle: 'Swing momentum across the basalt pillar.',
    hint: 'Grab the citrine geode, shorten the winch slightly, and accelerate right with D to arc over the middle spire.',
    par: { drops: 1, time: 24 },
    crane: { x: 260, cableLength: 150, magnetOn: true, polarity: POLARITY.ATTRACT },
    platforms: [
      { x: 120, y: 550, w: 280, h: 34 },
      { x: 575, y: 375, w: 120, h: 260 },
      { x: 860, y: 530, w: 300, h: 34 },
    ],
    segments: [
      { x1: 860, y1: 530, x2: 860, y2: 470, thickness: 18 },
      { x1: 1160, y1: 530, x2: 1160, y2: 455, thickness: 18 },
    ],
    geodes: [
      { id: 'g1', mineral: 'citrine', polarity: POLARITY.IRON, x: 260, y: 524, radius: 25 },
    ],
    pedestals: [
      { id: 'p1', mineral: 'citrine', x: 1010, y: 500, radius: 48, noteIndex: 2 },
    ],
    chimes: [
      { id: 'c1', x: 520, y: 270, radius: 22, noteIndex: 2 },
      { id: 'c2', x: 750, y: 270, radius: 22, noteIndex: 6 },
    ],
  },
  {
    id: 'polar-opposites',
    order: 3,
    title: 'Polar Opposites',
    subtitle: 'Press Q/E to repel like poles across the chasm.',
    hint: 'The cobalt geode carries a North pole. Carry it in Attract mode, or nudge the rose South geode cleanly into its socket.',
    par: { drops: 2, time: 30 },
    crane: { x: 260, cableLength: 150, magnetOn: true, polarity: POLARITY.ATTRACT },
    platforms: [
      { x: 120, y: 540, w: 340, h: 34 },
      { x: 500, y: 590, w: 280, h: 30 },
      { x: 820, y: 540, w: 340, h: 34 },
      { x: 100, y: 470, w: 24, h: 104 },
      { x: 1160, y: 470, w: 24, h: 104 },
    ],
    geodes: [
      { id: 'g1', mineral: 'cobalt', polarity: POLARITY.NORTH, x: 240, y: 514, radius: 24 },
      { id: 'g2', mineral: 'rose', polarity: POLARITY.SOUTH, x: 350, y: 514, radius: 24 },
    ],
    pedestals: [
      { id: 'p1', mineral: 'cobalt', x: 910, y: 510, radius: 46, noteIndex: 5 },
      { id: 'p2', mineral: 'rose', x: 1070, y: 510, radius: 46, noteIndex: 7 },
    ],
    chimes: [
      { id: 'c1', x: 640, y: 410, radius: 22, noteIndex: 3 },
    ],
  },
  {
    id: 'twin-chimes',
    order: 4,
    title: 'Twin Chimes',
    subtitle: 'Bank geodes off the quartz bumper pads.',
    hint: 'Drop geodes onto the glowing emerald bumper pads to bounce them across the harmonic gallery, or swing them straight into the twin pedestals.',
    par: { drops: 2, time: 32 },
    crane: { x: 640, cableLength: 130, magnetOn: true, polarity: POLARITY.ATTRACT },
    platforms: [
      { x: 100, y: 560, w: 260, h: 34 },
      { x: 510, y: 460, w: 260, h: 30 },
      { x: 920, y: 560, w: 260, h: 34 },
    ],
    segments: [
      { x1: 100, y1: 560, x2: 100, y2: 470, thickness: 18 },
      { x1: 1180, y1: 560, x2: 1180, y2: 470, thickness: 18 },
    ],
    bumpers: [
      { id: 'b1', x: 380, y: 590, w: 110, h: 22, boost: 1.35 },
      { id: 'b2', x: 790, y: 590, w: 110, h: 22, boost: 1.35 },
    ],
    chimes: [
      { id: 'c1', x: 430, y: 315, radius: 24, noteIndex: 1 },
      { id: 'c2', x: 850, y: 315, radius: 24, noteIndex: 5 },
    ],
    geodes: [
      { id: 'g1', mineral: 'emerald', polarity: POLARITY.IRON, x: 590, y: 434, radius: 23 },
      { id: 'g2', mineral: 'citrine', polarity: POLARITY.IRON, x: 690, y: 434, radius: 23 },
    ],
    pedestals: [
      { id: 'p1', mineral: 'emerald', x: 220, y: 530, radius: 46, noteIndex: 4 },
      { id: 'p2', mineral: 'citrine', x: 1060, y: 530, radius: 46, noteIndex: 2 },
    ],
  },
  {
    id: 'shatter-gate',
    order: 5,
    title: 'Shale Vault',
    subtitle: 'Shatter the cracked barrier with ironstone momentum.',
    hint: 'Use the heavy ironstone geode like a wrecking pendulum to break through the shale wall, then seat the amethyst geode inside.',
    par: { drops: 2, time: 35 },
    crane: { x: 240, cableLength: 140, magnetOn: true, polarity: POLARITY.ATTRACT },
    platforms: [
      { x: 100, y: 560, w: 1080, h: 34 },
      { x: 790, y: 260, w: 390, h: 32 },
      { x: 1150, y: 292, w: 30, h: 268 },
      { x: 96, y: 460, w: 28, h: 100 },
    ],
    shale: [
      { id: 's1', x: 790, y: 292, w: 38, h: 268, hp: 2, threshold: 235 },
    ],
    geodes: [
      { id: 'g-iron', mineral: 'obsidian', polarity: POLARITY.IRON, x: 260, y: 530, radius: 28, mass: 6.2, required: false },
      { id: 'g-amy', mineral: 'amethyst', polarity: POLARITY.NORTH, x: 430, y: 534, radius: 24, required: true },
    ],
    pedestals: [
      { id: 'p1', mineral: 'amethyst', x: 1015, y: 530, radius: 48, noteIndex: 0 },
    ],
    chimes: [
      { id: 'c1', x: 640, y: 290, radius: 24, noteIndex: 6 },
    ],
  },
];
