/**
 * Shared visual palette tokens for the subterranean brass & geode cavern renderer.
 */

export const THEME = Object.freeze({
  bgTop: '#0d131a',
  bgMid: '#15202b',
  bgBottom: '#1c1820',
  cavernFar: '#101821',
  cavernMid: '#17222d',
  basaltTop: '#334252',
  basaltBody: '#1e2833',
  basaltDeep: '#121922',
  basaltEdge: '#4c6074',

  brassLight: '#f0ca83',
  brassMid: '#d4a259',
  brassDark: '#7b5524',
  brassShadow: '#3f2910',

  magmaGlow: 'rgba(255, 102, 54, 0.36)',
  magmaCore: '#ff6f3c',

  polarity: {
    off: { core: '#6c7a89', glow: 'rgba(108, 122, 137, 0.15)', label: 'OFF' },
    attract: { core: '#f2c15f', glow: 'rgba(242, 193, 95, 0.32)', label: 'ATTRACT' },
    north: { core: '#ff6b7a', glow: 'rgba(255, 107, 122, 0.36)', label: 'N +' },
    south: { core: '#47d7d0', glow: 'rgba(71, 215, 208, 0.36)', label: 'S −' },
    iron: { core: '#9eb0c4', glow: 'rgba(158, 176, 196, 0.25)', label: 'FE' },
    neutral: { core: '#8d99a6', glow: 'rgba(141, 153, 166, 0.15)', label: 'NEUTRAL' },
  },

  shale: '#524b58',
  shaleEdge: '#80768a',
  shaleCrack: '#ffb366',
  bumper: '#3cd0a0',
  bumperGlow: '#a2fae0',
  chimeBrass: '#ebc16b',
  chimeGlow: '#fff1bf',
  updraftTint: 'rgba(92, 224, 199, 0.16)',
  updraftLine: 'rgba(164, 248, 232, 0.42)',
});
