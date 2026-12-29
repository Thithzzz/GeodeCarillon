/**
 * GeodeCarillon Campaign — Part 2 (Levels 6 to 10).
 * Combines pressure gates, field coils, harmonic updrafts, and multi-geode carillons.
 */

import { POLARITY } from '../core/constants.js';

export const CAMPAIGN_PART_2 = [
  {
    id: 'pressure-lock',
    order: 6,
    title: 'Pressure Lock',
    subtitle: 'Weigh down the brass plate to lift the vault gate.',
    hint: 'Rest the heavy ironstone geode on the pressure plate to open the stone gate, then carry the emerald geode into the inner pedestal.',
    par: { drops: 2, time: 38 },
    crane: { x: 240, cableLength: 140, magnetOn: true, polarity: POLARITY.ATTRACT },
    platforms: [
      { x: 100, y: 560, w: 1080, h: 34 },
      { x: 760, y: 240, w: 420, h: 30 },
      { x: 1150, y: 270, w: 30, h: 290 },
      { x: 96, y: 460, w: 28, h: 100 },
    ],
    plates: [
      { id: 'pl1', x: 455, y: 548, w: 110, h: 14, targetGateId: 'gate1', minWeight: 2 },
    ],
    gates: [
      { id: 'gate1', x: 760, y: 270, w: 28, h: 290, openY: 70, requiredPlateIds: ['pl1'], speed: 2.2 },
    ],
    geodes: [
      { id: 'g-weight', mineral: 'obsidian', polarity: POLARITY.IRON, x: 210, y: 532, radius: 26, mass: 5.2, required: false },
      { id: 'g-em', mineral: 'emerald', polarity: POLARITY.SOUTH, x: 330, y: 536, radius: 23, required: true },
    ],
    pedestals: [
      { id: 'p1', mineral: 'emerald', x: 1010, y: 530, radius: 48, noteIndex: 4 },
    ],
    chimes: [
      { id: 'c1', x: 630, y: 310, radius: 22, noteIndex: 7 },
    ],
  },
  {
    id: 'repulsor-canyon',
    order: 7,
    title: 'Repulsor Canyon',
    subtitle: 'Navigate around a permanent magnetic field coil.',
    hint: 'The crimson North coil pushes North geodes away and pulls South geodes closer. Use crane polarity switching to stay in control.',
    par: { drops: 2, time: 40 },
    crane: { x: 240, cableLength: 140, magnetOn: true, polarity: POLARITY.ATTRACT },
    platforms: [
      { x: 100, y: 560, w: 290, h: 34 },
      { x: 890, y: 560, w: 290, h: 34 },
      { x: 540, y: 390, w: 200, h: 28 },
    ],
    segments: [
      { x1: 100, y1: 560, x2: 100, y2: 470, thickness: 18 },
      { x1: 1180, y1: 560, x2: 1180, y2: 470, thickness: 18 },
    ],
    coils: [
      { id: 'coil1', x: 640, y: 495, polarity: POLARITY.NORTH, range: 235, strength: 8800000 },
    ],
    geodes: [
      { id: 'g1', mineral: 'cobalt', polarity: POLARITY.NORTH, x: 245, y: 534, radius: 24 },
      { id: 'g2', mineral: 'rose', polarity: POLARITY.SOUTH, x: 640, y: 364, radius: 24 },
    ],
    pedestals: [
      { id: 'p1', mineral: 'cobalt', x: 965, y: 530, radius: 46, noteIndex: 5 },
      { id: 'p2', mineral: 'rose', x: 1100, y: 530, radius: 46, noteIndex: 7 },
    ],
    chimes: [
      { id: 'c1', x: 455, y: 295, radius: 22, noteIndex: 3 },
      { id: 'c2', x: 825, y: 295, radius: 22, noteIndex: 8 },
    ],
  },
  {
    id: 'crystal-relay',
    order: 8,
    title: 'Crystal Relay',
    subtitle: 'Ride the harmonic updraft to reach the upper gallery.',
    hint: 'Drop the citrine geode inside the glowing vertical updraft to float it up toward the upper shelf, then catch and seat it.',
    par: { drops: 2, time: 42 },
    crane: { x: 230, cableLength: 160, magnetOn: true, polarity: POLARITY.ATTRACT },
    platforms: [
      { x: 100, y: 580, w: 320, h: 32 },
      { x: 470, y: 615, w: 220, h: 26 },
      { x: 760, y: 410, w: 410, h: 30 },
      { x: 1150, y: 320, w: 26, h: 120 },
    ],
    updrafts: [
      { id: 'u1', x: 515, y: 260, w: 130, h: 350, forceX: 95, forceY: -1280 },
    ],
    bumpers: [
      { id: 'b1', x: 430, y: 500, w: 24, h: 90, boost: 1.1 },
    ],
    geodes: [
      { id: 'g1', mineral: 'citrine', polarity: POLARITY.IRON, x: 220, y: 554, radius: 24 },
      { id: 'g2', mineral: 'amethyst', polarity: POLARITY.NORTH, x: 320, y: 554, radius: 24 },
    ],
    pedestals: [
      { id: 'p1', mineral: 'citrine', x: 890, y: 380, radius: 46, noteIndex: 2 },
      { id: 'p2', mineral: 'amethyst', x: 1055, y: 380, radius: 46, noteIndex: 0 },
    ],
    chimes: [
      { id: 'c1', x: 675, y: 270, radius: 23, noteIndex: 4 },
    ],
  },
  {
    id: 'harmonic-vault',
    order: 9,
    title: 'Harmonic Vault',
    subtitle: 'Open the twin-sealed chamber after shattering the shale.',
    hint: 'Trigger the pressure plate with the ironstone geode to raise the gate while pulsed coils shimmer beneath the arches.',
    par: { drops: 3, time: 52 },
    crane: { x: 200, cableLength: 135, magnetOn: true, polarity: POLARITY.ATTRACT },
    platforms: [
      { x: 90, y: 575, w: 1100, h: 34 },
      { x: 770, y: 270, w: 420, h: 28 },
      { x: 1162, y: 298, w: 28, h: 277 },
      { x: 90, y: 470, w: 28, h: 105 },
    ],
    plates: [
      { id: 'pl1', x: 375, y: 562, w: 104, h: 14, targetGateId: 'gate1', minWeight: 2 },
    ],
    gates: [
      { id: 'gate1', x: 770, y: 298, w: 26, h: 277, openY: 88, requiredPlateIds: ['pl1'], speed: 2.3 },
    ],
    shale: [
      { id: 's1', x: 560, y: 445, w: 34, h: 130, hp: 1, threshold: 215 },
    ],
    coils: [
      { id: 'coil1', x: 650, y: 315, polarity: POLARITY.SOUTH, range: 175, strength: 6200000, pulseRate: 0.45 },
    ],
    geodes: [
      { id: 'g-iron', mineral: 'obsidian', polarity: POLARITY.IRON, x: 195, y: 547, radius: 26, mass: 5.5, required: false },
      { id: 'g-em', mineral: 'emerald', polarity: POLARITY.NORTH, x: 285, y: 551, radius: 22, required: true },
      { id: 'g-rose', mineral: 'rose', polarity: POLARITY.SOUTH, x: 685, y: 551, radius: 22, required: true },
    ],
    pedestals: [
      { id: 'p1', mineral: 'emerald', x: 935, y: 545, radius: 46, noteIndex: 4 },
      { id: 'p2', mineral: 'rose', x: 1085, y: 545, radius: 46, noteIndex: 7 },
    ],
    chimes: [
      { id: 'c1', x: 460, y: 295, radius: 22, noteIndex: 1 },
      { id: 'c2', x: 990, y: 350, radius: 22, noteIndex: 9 },
    ],
  },
  {
    id: 'grand-carillon',
    order: 10,
    title: 'Grand Carillon',
    subtitle: 'Harmonize all four resonant geodes in the final sanctuary.',
    hint: 'Combine pendulum control, polarity switching, the updraft, and the gate switch to sound the complete carillon chord.',
    par: { drops: 4, time: 75 },
    crane: { x: 640, cableLength: 130, magnetOn: true, polarity: POLARITY.ATTRACT },
    platforms: [
      { x: 80, y: 590, w: 300, h: 32 },
      { x: 440, y: 520, w: 400, h: 28 },
      { x: 900, y: 590, w: 300, h: 32 },
      { x: 80, y: 345, w: 230, h: 26 },
      { x: 970, y: 345, w: 230, h: 26 },
    ],
    updrafts: [
      { id: 'u1', x: 370, y: 265, w: 85, h: 315, forceX: -65, forceY: -1200 },
      { id: 'u2', x: 825, y: 265, w: 85, h: 315, forceX: 65, forceY: -1200 },
    ],
    coils: [
      { id: 'coil1', x: 640, y: 635, polarity: POLARITY.NORTH, range: 170, strength: 6000000, pulseRate: 0.35 },
    ],
    chimes: [
      { id: 'c1', x: 335, y: 270, radius: 22, noteIndex: 0 },
      { id: 'c2', x: 540, y: 255, radius: 22, noteIndex: 2 },
      { id: 'c3', x: 740, y: 255, radius: 22, noteIndex: 5 },
      { id: 'c4', x: 945, y: 270, radius: 22, noteIndex: 7 },
    ],
    geodes: [
      { id: 'g1', mineral: 'amethyst', polarity: POLARITY.IRON, x: 500, y: 494, radius: 22 },
      { id: 'g2', mineral: 'citrine', polarity: POLARITY.NORTH, x: 590, y: 494, radius: 22 },
      { id: 'g3', mineral: 'emerald', polarity: POLARITY.SOUTH, x: 690, y: 494, radius: 22 },
      { id: 'g4', mineral: 'cobalt', polarity: POLARITY.IRON, x: 780, y: 494, radius: 22 },
    ],
    pedestals: [
      { id: 'p1', mineral: 'amethyst', x: 185, y: 315, radius: 44, noteIndex: 0 },
      { id: 'p2', mineral: 'citrine', x: 225, y: 560, radius: 44, noteIndex: 2 },
      { id: 'p3', mineral: 'emerald', x: 1055, y: 560, radius: 44, noteIndex: 4 },
      { id: 'p4', mineral: 'cobalt', x: 1095, y: 315, radius: 44, noteIndex: 5 },
    ],
  },
];
