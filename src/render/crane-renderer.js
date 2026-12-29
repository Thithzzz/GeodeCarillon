/**
 * Renderer for the overhead brass gantry rail, rolling carriage, tensioned
 * winch cable, electromagnet head, polarity badge, and magnetic flux lines.
 */

import { CRANE_CONFIG, POLARITY, STAGE } from '../core/constants.js';
import { THEME } from './theme.js';
import { roundRect } from './renderer.js';

export function drawMagneticCrane(ctx, crane, time, showFlux = true) {
  const pal = THEME.polarity[crane.activePolarity] ?? THEME.polarity.off;

  // 1. Optional magnetic field visualization cone & pulsing rings.
  if (crane.magnetOn && showFlux) {
    drawFieldAura(ctx, crane.headX, crane.headY, CRANE_CONFIG.MAGNET_RANGE, pal, time, crane.activePolarity);
  }

  // 2. Overhead riveted brass gantry rail.
  ctx.save();
  const railGrad = ctx.createLinearGradient(0, crane.railY - 12, 0, crane.railY + 8);
  railGrad.addColorStop(0, THEME.brassLight);
  railGrad.addColorStop(0.5, THEME.brassMid);
  railGrad.addColorStop(1, THEME.brassShadow);

  ctx.fillStyle = railGrad;
  roundRect(ctx, crane.railMinX - 42, crane.railY - 10, crane.railMaxX - crane.railMinX + 84, 18, 4);
  ctx.fill();

  // Support trusses hanging from ceiling.
  ctx.strokeStyle = THEME.brassDark;
  ctx.lineWidth = 4;
  for (let x = crane.railMinX; x <= crane.railMaxX; x += 220) {
    ctx.beginPath();
    ctx.moveTo(x - 16, 0);
    ctx.lineTo(x, crane.railY - 10);
    ctx.lineTo(x + 16, 0);
    ctx.stroke();
  }

  // End bumpers on rail.
  ctx.fillStyle = THEME.brassDark;
  roundRect(ctx, crane.railMinX - 46, crane.railY - 16, 12, 30, 3);
  ctx.fill();
  roundRect(ctx, crane.railMaxX + 34, crane.railY - 16, 12, 30, 3);
  ctx.fill();

  // 3. Tensioned braided winch cable.
  ctx.strokeStyle = '#c8c0ad';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(crane.x, crane.railY + 8);
  ctx.lineTo(crane.headX, crane.headY - 10);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 240, 200, 0.35)';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(crane.x, crane.railY + 8);
  ctx.lineTo(crane.headX, crane.headY - 10);
  ctx.stroke();
  ctx.setLineDash([]);

  // 4. Rolling carriage trolley.
  const cx = crane.x;
  const cy = crane.railY;
  ctx.fillStyle = THEME.basaltDeep;
  roundRect(ctx, cx - 34, cy - 16, 68, 28, 7);
  ctx.fill();

  const bodyGrad = ctx.createLinearGradient(cx - 28, cy - 14, cx - 28, cy + 12);
  bodyGrad.addColorStop(0, THEME.brassLight);
  bodyGrad.addColorStop(0.55, THEME.brassMid);
  bodyGrad.addColorStop(1, THEME.brassDark);
  ctx.fillStyle = bodyGrad;
  roundRect(ctx, cx - 30, cy - 13, 60, 22, 6);
  ctx.fill();

  // Twin wheels & polarity indicator lamp.
  ctx.fillStyle = '#1b242f';
  ctx.beginPath();
  ctx.arc(cx - 18, cy - 1, 7, 0, Math.PI * 2);
  ctx.arc(cx + 18, cy - 1, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = THEME.brassLight;
  ctx.beginPath();
  ctx.arc(cx - 18, cy - 1, 2.5, 0, Math.PI * 2);
  ctx.arc(cx + 18, cy - 1, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.core;
  ctx.beginPath();
  ctx.arc(cx, cy - 2, 5, 0, Math.PI * 2);
  ctx.fill();

  // 5. Electromagnet head rotating with pendulum swing.
  ctx.translate(crane.headX, crane.headY);
  ctx.rotate(-crane.swingAngle);

  // Outer brass bell housing.
  ctx.fillStyle = THEME.brassShadow;
  ctx.beginPath();
  ctx.arc(0, 0, 24, Math.PI, 0, false);
  ctx.lineTo(28, 12);
  ctx.lineTo(-28, 12);
  ctx.closePath();
  ctx.fill();

  const headGrad = ctx.createLinearGradient(-22, -20, 22, 12);
  headGrad.addColorStop(0, THEME.brassLight);
  headGrad.addColorStop(0.5, THEME.brassMid);
  headGrad.addColorStop(1, THEME.brassDark);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 21, Math.PI, 0, false);
  ctx.lineTo(24, 10);
  ctx.lineTo(-24, 10);
  ctx.closePath();
  ctx.fill();

  // Coil windings.
  ctx.strokeStyle = crane.magnetOn ? pal.core : '#465260';
  ctx.lineWidth = 3;
  for (let y = -6; y <= 4; y += 5) {
    ctx.beginPath();
    ctx.moveTo(-19, y);
    ctx.lineTo(19, y);
    ctx.stroke();
  }

  // Active magnetic pole bar.
  ctx.fillStyle = pal.core;
  if (crane.magnetOn) {
    ctx.shadowColor = pal.core;
    ctx.shadowBlur = 16;
  }
  roundRect(ctx, -20, 8, 40, 8, 3);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Center polarity glyph (accessible shape + letter).
  ctx.fillStyle = '#0f1419';
  ctx.font = 'bold 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const sym = !crane.magnetOn
    ? '·'
    : crane.polarity === POLARITY.NORTH
      ? 'N'
      : crane.polarity === POLARITY.SOUTH
        ? 'S'
        : 'Ω';
  ctx.fillText(sym, 0, 12);

  // Subtle capture halo ring when magnet is idle & ready.
  if (crane.magnetOn && !crane.attachedGeodeId) {
    const pulse = 0.25 + 0.2 * Math.sin(time * 5);
    ctx.strokeStyle = pal.core;
    ctx.globalAlpha = pulse;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 14, CRANE_CONFIG.CAPTURE_RANGE * 0.65, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawFieldAura(ctx, x, y, range, pal, time, polarity) {
  ctx.save();
  const grad = ctx.createRadialGradient(x, y, 14, x, y, range * 0.92);
  grad.addColorStop(0, pal.glow);
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, range * 0.92, 0, Math.PI * 2);
  ctx.fill();

  // Animated concentric flux arcs moving inward (attract) or outward (north/repel).
  const direction = polarity === POLARITY.NORTH ? 1 : -1;
  ctx.strokeStyle = pal.core;
  ctx.lineWidth = 1.25;
  for (let i = 0; i < 3; i++) {
    const phase = ((time * 0.55 * direction + i / 3) % 1 + 1) % 1;
    const r = 28 + phase * (range * 0.72);
    ctx.globalAlpha = (1 - phase) * 0.26;
    ctx.setLineDash([7, 9]);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawRailLabel(ctx, text) {
  ctx.save();
  ctx.fillStyle = 'rgba(240, 202, 131, 0.5)';
  ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'right';
  ctx.fillText(text, STAGE.RAIL_MAX_X + 26, STAGE.RAIL_Y - 22);
  ctx.restore();
}
