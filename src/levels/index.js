/**
 * Default campaign registry exporting all 10 handcrafted GeodeCarillon levels.
 */

import { LevelRegistry } from './registry.js';
import { CAMPAIGN_PART_1 } from './campaign-part1.js';
import { CAMPAIGN_PART_2 } from './campaign-part2.js';

export const CAMPAIGN_LEVELS = [...CAMPAIGN_PART_1, ...CAMPAIGN_PART_2];

export function createCampaignRegistry() {
  return new LevelRegistry(CAMPAIGN_LEVELS);
}
