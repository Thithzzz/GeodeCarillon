/**
 * HiDPI Canvas stage renderer managing responsive letterboxing,
 * parallax basalt cavern layers, atmospheric dust motes, and magma chasm glow.
 */

import { STAGE } from '../core/constants.js';
import { createSeededRng } from '../core/math.js';
import { THEME } from './theme.js';

export class CavernRenderer {
  #canvas;
  #ctx;
  #scale = 1;
  #offsetX = 0;
  #offsetY = 0;
  #dpr = 1;
  #dust = [];
  #stalactites = [];
  #pillars = [];
  #reducedMotion = false;

  constructor(canvas) {
    this.#canvas = canvas;
    this.#ctx = canvas.getContext('2d');
    this.#reducedMotion = Boolean(
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    );
    this.#initBackdropGeometry();
    this.resize();
  }

  get ctx() {
    return this.#ctx;
  }

  get reducedMotion() {
    return this.#reducedMotion;
  }

  setReducedMotion(value) {
    this.#reducedMotion = Boolean(value);
  }

  resize() {
    const rect = this.#canvas.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width || globalThis.innerWidth));
    const height = Math.max(1, Math.floor(rect.height || globalThis.innerHeight));
    this.#dpr = Math.min(2, globalThis.devicePixelRatio || 1);

    this.#canvas.width = Math.floor(width * this.#dpr);
    this.#canvas.height = Math.floor(height * this.#dpr);

    this.#scale = Math.min(width / STAGE.WIDTH, height / STAGE.HEIGHT);
    this.#offsetX = (width - STAGE.WIDTH * this.#scale) * 0.5;
    this.#offsetY = (height - STAGE.HEIGHT * this.#scale) * 0.5;
  }

  clientToWorld(clientX, clientY) {
    const rect = this.#canvas.getBoundingClientRect();
    const x = (clientX - rect.left - this.#offsetX) / this.#scale;
    const y = (clientY - rect.top - this.#offsetY) / this.#scale;
    return { x, y };
  }

  beginFrame(time, shake = { x: 0, y: 0 }) {
    const ctx = this.#ctx;
    const cssW = this.#canvas.width / this.#dpr;
    const cssH = this.#canvas.height / this.#dpr;

    ctx.setTransform(this.#dpr, 0, 0, this.#dpr, 0, 0);
    // Deep cavern letterbox background fills full viewport seamlessly.
    const outerGrad = ctx.createLinearGradient(0, 0, 0, cssH);
    outerGrad.addColorStop(0, THEME.bgTop);
    outerGrad.addColorStop(0.65, THEME.bgMid);
    outerGrad.addColorStop(1, THEME.bgBottom);
    ctx.fillStyle = outerGrad;
    ctx.fillRect(0, 0, cssW, cssH);

    // Apply world stage transform with subtle camera shake.
    ctx.translate(
      this.#offsetX + shake.x * this.#scale,
      this.#offsetY + shake.y * this.#scale,
    );
    ctx.scale(this.#scale, this.#scale);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, STAGE.WIDTH, STAGE.HEIGHT);
    ctx.clip();

    this.#drawCavernBackdrop(ctx, time);
  }

  endFrame() {
    this.#ctx.restore();
    // Subtle brass corner frame lines around logical stage.
    const ctx = this.#ctx;
    ctx.strokeStyle = 'rgba(212, 162, 89, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0.75, 0.75, STAGE.WIDTH - 1.5, STAGE.HEIGHT - 1.5);
  }

  drawPlatforms(platforms, segments) {
    const ctx = this.#ctx;
    for (const p of platforms) {
      const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
      grad.addColorStop(0, THEME.basaltTop);
      grad.addColorStop(0.22, THEME.basaltBody);
      grad.addColorStop(1, THEME.basaltDeep);

      ctx.fillStyle = grad;
      roundRect(ctx, p.x, p.y, p.w, p.h, 5);
      ctx.fill();

      // Top highlight rim and bevel line.
      ctx.fillStyle = THEME.basaltEdge;
      roundRect(ctx, p.x + 2, p.y + 1, Math.max(0, p.w - 4), 3, 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      roundRect(ctx, p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1, 5);
      ctx.stroke();

      // Decorative recessed brass rivets on wide platforms.
      if (p.w >= 160 && p.h >= 24) {
        ctx.fillStyle = 'rgba(212, 162, 89, 0.25)';
        ctx.beginPath();
        ctx.arc(p.x + 14, p.y + p.h * 0.55, 2.5, 0, Math.PI * 2);
        ctx.arc(p.x + p.w - 14, p.y + p.h * 0.55, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (const seg of segments) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = THEME.basaltDeep;
      ctx.lineWidth = (seg.thickness ?? 14) + 3;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      ctx.strokeStyle = THEME.basaltTop;
      ctx.lineWidth = seg.thickness ?? 14;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      ctx.strokeStyle = THEME.basaltEdge;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
      ctx.restore();
    }
  }

  #initBackdropGeometry() {
    const rng = createSeededRng(2026);
    this.#dust = Array.from({ length: 46 }, () => ({
      x: rng() * STAGE.WIDTH,
      y: rng() * STAGE.HEIGHT,
      r: 0.9 + rng() * 2.1,
      speed: 5 + rng() * 14,
      phase: rng() * Math.PI * 2,
      hue: rng() > 0.55 ? '240, 202, 131' : '116, 212, 224',
    }));

    this.#stalactites = Array.from({ length: 18 }, (_, i) => ({
      x: (i / 17) * STAGE.WIDTH + (rng() - 0.5) * 45,
      w: 36 + rng() * 68,
      h: 48 + rng() * 115,
    }));

    this.#pillars = Array.from({ length: 7 }, (_, i) => ({
      x: 90 + i * 185 + (rng() - 0.5) * 40,
      w: 56 + rng() * 52,
      skew: (rng() - 0.5) * 28,
    }));
  }

  #drawCavernBackdrop(ctx, time) {
    // Distant atmospheric radial lantern glow centered in upper cavern vault.
    const vaultGlow = ctx.createRadialGradient(
      STAGE.WIDTH * 0.5, STAGE.HEIGHT * 0.36, 40,
      STAGE.WIDTH * 0.5, STAGE.HEIGHT * 0.42, 760,
    );
    vaultGlow.addColorStop(0, 'rgba(66, 98, 128, 0.24)');
    vaultGlow.addColorStop(0.5, 'rgba(28, 42, 56, 0.14)');
    vaultGlow.addColorStop(1, 'rgba(9, 13, 19, 0.42)');
    ctx.fillStyle = vaultGlow;
    ctx.fillRect(0, 0, STAGE.WIDTH, STAGE.HEIGHT);

    // Far basalt pillars.
    ctx.fillStyle = THEME.cavernFar;
    for (const p of this.#pillars) {
      ctx.beginPath();
      ctx.moveTo(p.x - p.w * 0.6, 0);
      ctx.lineTo(p.x + p.w * 0.6, 0);
      ctx.lineTo(p.x + p.w * 0.4 + p.skew, STAGE.HEIGHT);
      ctx.lineTo(p.x - p.w * 0.4 + p.skew, STAGE.HEIGHT);
      ctx.closePath();
      ctx.fill();
    }

    // Ceiling stalactite silhouette above rail.
    ctx.fillStyle = THEME.cavernMid;
    for (const s of this.#stalactites) {
      ctx.beginPath();
      ctx.moveTo(s.x - s.w * 0.5, 0);
      ctx.lineTo(s.x + s.w * 0.5, 0);
      ctx.lineTo(s.x + (s.w * 0.08), s.h);
      ctx.closePath();
      ctx.fill();
    }

    // Warm chasm magma glow along the bottom edge.
    const pulse = this.#reducedMotion ? 0 : Math.sin(time * 1.4) * 0.06;
    const magma = ctx.createLinearGradient(0, STAGE.HEIGHT - 125, 0, STAGE.HEIGHT);
    magma.addColorStop(0, 'rgba(255, 102, 54, 0)');
    magma.addColorStop(0.75, `rgba(255, 96, 48, ${0.14 + pulse})`);
    magma.addColorStop(1, `rgba(255, 120, 56, ${0.32 + pulse})`);
    ctx.fillStyle = magma;
    ctx.fillRect(0, STAGE.HEIGHT - 125, STAGE.WIDTH, 125);

    // Floating crystalline dust motes.
    const motionScale = this.#reducedMotion ? 0.15 : 1;
    for (const d of this.#dust) {
      const y = (d.y - time * d.speed * motionScale + STAGE.HEIGHT * 10) % STAGE.HEIGHT;
      const x = d.x + Math.sin(time * 0.6 + d.phase) * 14 * motionScale;
      const alpha = 0.18 + 0.24 * (0.5 + 0.5 * Math.sin(time * 1.7 + d.phase));
      ctx.fillStyle = `rgba(${d.hue}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
