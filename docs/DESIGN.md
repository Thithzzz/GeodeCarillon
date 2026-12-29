# GeodeCarillon — Game Design & Architecture Specification

## 1. Vision

**GeodeCarillon** is a subterranean physics puzzle game combining precision **magnetic crane** manipulation with tuned **crystal carillon** acoustics. Players operate a brass overhead gantry inside glowing basalt caverns, using electromagnetic polarity, pendulum momentum, chimes, pressure locks, and breakable shale to seat resonant mineral geodes into their matching carillon pedestals.

## 2. Core Gameplay Loop

1. Survey the cavern chamber: identify geode mineral types, polarity rings, chime bells, gates, and target pedestals.
2. Slide the crane carriage horizontally along the overhead rail and adjust winch cable length.
3. Toggle the electromagnet to capture, suspend, swing, attract, or repel geodes.
4. Strike hanging chime bells and manipulate momentum to overcome obstacles and shatter brittle shale.
5. Seat every required geode steadily inside a matching carillon pedestal until its harmonic lock completes.
6. Earn 1–3 resonance stars based on crane drops, time, and par efficiency.

## 3. Physics Model

- **Coordinate Space**: Fixed logical stage `1280 × 720` scaled crisply to any viewport with HiDPI DPR support.
- **Simulation**: Fixed-timestep accumulator (`dt = 1/60s`) with `4` velocity/collision substeps per frame for stiff cable and stacked-body stability.
- **Geodes**: Circular rigid bodies with `mass`, `radius`, `restitution`, `friction`, angular velocity (`omega`), `mineral`, and `polarity` (`iron`, `north`, `south`, `neutral`).
- **Magnetic Crane**:
  - Horizontal rail carriage with damped acceleration, velocity clamping, and rail endpoints.
  - Variable-length winch cable (`minLength` to `maxLength`).
  - Pendulum magnet head constrained to cable length with tangential damping and impulse feedback on grab/release.
  - Polarity modes: `off`, `attract` (captures iron & polar geodes), `north` (repels north, attracts south & iron), `south` (repels south, attracts north & iron).
- **Magnetic Dipole Force**:
  - Inverse-distance falloff clamped against singularities:
    `F = strength * polaritySign / (dist² + softening²)`
  - Active between crane head and geodes, geode pairs with polar charge, and static chamber coils.
- **Collisions**:
  - Circle-vs-segment (angled basalt ledges and deflectors).
  - Circle-vs-AABB (platforms, gates, shale blocks, bumpers).
  - Circle-vs-circle impulse solver with positional Baumgarte correction, Coulomb friction, and angular spin transfer.

## 4. Puzzle Mechanisms

| Element | Role |
| --- | --- |
| **Carillon Pedestal** | Resonant target socket (universal or mineral/polarity-locked); fills lock ring when geode settles |
| **Chime Bell** | Hanging tuned brass/crystal bell; emits Lydian notes and imparts gentle elastic impulse |
| **Bumper Pad** | High-restitution quartz cushion for banked swings and slingshots |
| **Breakable Shale** | Cracked barrier that fractures under high-impulse impacts |
| **Pressure Plate & Gate** | Weighted switch that slides linked basalt gates open while depressed |
| **Field Coil** | Static cavern attractor or repulsor coil generating persistent magnetic flux |
| **Harmonic Updraft** | Directional resonance stream lifting or steering airborne geodes |
| **Magma Chasm** | Bottom hazard triggering instant fail/reset feedback if a required geode falls out |

## 5. Audio Synthesis Architecture

All sound is generated procedurally with the **Web Audio API** (zero audio asset downloads):
- **Carillon Bells**: Inharmonic FM/additive crystal partials mapped to a F-Lydian pentatonic palette (`F4, G4, A4, B4, C5, D5, E5, F5, G5, A5`).
- **Pedestal Resonance**: Warm dyad/triad harmonic swell proportional to lock progress.
- **Foley**: Filtered noise shale shatter, damped brass winch ticks, low-pass magnetic hum modulated by field flux, sliding stone gate rumble, and victory carillon arpeggio.

## 6. Module Architecture

```
src/
  core/       constants, math, event bus, fixed-timestep loop
  physics/    vectors, bodies, collisions, magnetism, crane, world
  entities/   pedestals, bells, bumpers, shale, plates, gates, field coils, updrafts
  levels/     schema validator, campaign registry, levels 1–10
  audio/      musical scales, Web Audio crystal synth, audio manager
  render/     theme tokens, backdrop renderer, crane renderer, entity renderer, particles
  game/       input controller, localStorage persistence, session controller
  ui/         HUD, SVG icons, native accessible modals
  main.js     application bootstrap & attract mode
styles/       design tokens, cavern layout, responsive UI
tests/        Node built-in test suite (`node --test`)
```

## 7. Controls

| Action | Keyboard | Pointer |
| --- | --- | --- |
| Move crane left / right | `A`/`D` or `←`/`→` | Drag on upper canvas / hold buttons |
| Raise / lower winch | `W`/`S` or `↑`/`↓` | Mouse wheel / winch buttons |
| Toggle magnet grab/release | `Space` | Click / Magnet button |
| Cycle polarity | `Q` / `E` / `Tab` | Polarity button |
| Restart level | `R` | Restart button |
| Pause / resume | `P` / `Escape` | Pause button |
| Toggle audio mute | `M` | Audio button |
| Toggle field flux lines | `G` | Flux button |
| Toggle level hint | `H` | Hint button |

## 8. Accessibility & Quality Targets

- Native `<dialog>` modals with proper focus trapping, `Esc` dismissal, and `aria-live` state announcements.
- High-contrast mineral silhouettes plus distinct geometric glyphs inside geodes so polarity and mineral type never rely on color alone.
- `prefers-reduced-motion` respected for camera shake, parallax sway, and particle density.
- Headless Node unit & campaign validation tests covering every subsystem.
