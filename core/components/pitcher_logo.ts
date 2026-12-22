/**
 * Copyright 2026 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import {css, html, LitElement} from 'lit';
import {customElement, property, query} from 'lit/decorators.js';

interface ColorTheme {
  hex: string;
  targetIdx: number;
}

const COLORS: ColorTheme[] = [
  {hex: '#38bdf8', targetIdx: 0}, // Cyan -> Slide 1
  {hex: '#34d399', targetIdx: 1}, // Emerald -> Slide 2
  {hex: '#c084fc', targetIdx: 2}, // Violet -> Slide 3
];

interface Particle {
  type: ColorTheme;
  state: 'chaos' | 'streaming';
  x: number;
  y: number;
  vx: number;
  vy: number;
  streamProgress: number;
  startX: number;
  startY: number;
}

interface SlideTarget {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  charge: number;
}

/**
 * Animated Pitcher Logo component.
 * Metaphor: "From Chaos to Order" — chaotic multi-colored dots streaming into 3 sorted slide cards.
 *
 * Features:
 * - Hero mode (<pitcher-logo hero></pitcher-logo>): 300x255 glass sphere with 30 delicate starry
 *   particles, 3D orbital rings, glowing slides, and serene particle stream.
 * - Icon mode (<pitcher-logo></pitcher-logo>): 28x28 or 36x36 compact navbar icon with 6 bold,
 *   crisp dots, simplified geometry, and 0 expensive blur passes for near-zero CPU footprint.
 * - Automatic visibility detection to pause rendering when offscreen.
 */
@customElement('pitcher-logo')
export class PitcherLogo extends LitElement {
  @query('canvas') canvas!: HTMLCanvasElement;

  /** When true, renders the 300x255 rich hero version with 30 particles. */
  @property({type: Boolean, reflect: true}) hero = false;

  /** Speed multiplier (defaults to 1.0). */
  @property({type: Number}) speed = 1.0;

  private ctx!: CanvasRenderingContext2D;
  private animationFrameId = 0;
  private isVisible = true;
  private observer?: IntersectionObserver;

  // Hero state
  private heroParticles: Particle[] = [];
  private heroSlides: SlideTarget[] = [];
  private heroAngle = 0;

  // Icon state
  private iconParticles: Particle[] = [];
  private iconSlides: SlideTarget[] = [];

  static override styles = css`
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      vertical-align: middle;
      width: var(--pitcher-logo-size, 28px);
      height: var(--pitcher-logo-size, 28px);
      flex-shrink: 0;
    }

    :host([hero]) {
      --pitcher-logo-size: 300px;
      width: var(--pitcher-logo-width, 300px);
      height: var(--pitcher-logo-height, 255px);
    }

    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
  `;

  override firstUpdated() {
    this.ctx = this.canvas.getContext('2d')!;
    this.initSimulation();

    this.observer = new IntersectionObserver((entries) => {
      this.isVisible = entries[0]?.isIntersecting ?? true;
      if (this.isVisible && !this.animationFrameId) {
        this.startLoop();
      }
    });
    this.observer.observe(this);

    this.startLoop();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.stopLoop();
    this.observer?.disconnect();
  }

  private initSimulation() {
    if (this.hero) {
      const Hcx = 150,
        Hcy = 127;
      this.heroSlides = [
        {
          x: Hcx + 20,
          y: Hcy - 48,
          w: 46,
          h: 28,
          color: COLORS[0].hex,
          charge: 0,
        },
        {
          x: Hcx + 20,
          y: Hcy - 14,
          w: 46,
          h: 28,
          color: COLORS[1].hex,
          charge: 0,
        },
        {
          x: Hcx + 20,
          y: Hcy + 20,
          w: 46,
          h: 28,
          color: COLORS[2].hex,
          charge: 0,
        },
      ];

      this.heroParticles = [];
      for (let i = 0; i < 30; i++) {
        this.heroParticles.push({
          type: COLORS[i % 3],
          state: 'chaos',
          x: Hcx - 52 + (Math.random() - 0.5) * 40,
          y: Hcy + (Math.random() - 0.5) * 58,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          streamProgress: 0,
          startX: 0,
          startY: 0,
        });
      }
    } else {
      // 6 bold particles for small icon
      this.iconSlides = [
        {
          x: 100 + 12,
          y: 100 - 36,
          w: 38,
          h: 20,
          color: COLORS[0].hex,
          charge: 0,
        },
        {
          x: 100 + 12,
          y: 100 - 10,
          w: 38,
          h: 20,
          color: COLORS[1].hex,
          charge: 0,
        },
        {
          x: 100 + 12,
          y: 100 + 16,
          w: 38,
          h: 20,
          color: COLORS[2].hex,
          charge: 0,
        },
      ];

      this.iconParticles = [];
      for (let i = 0; i < 6; i++) {
        this.iconParticles.push({
          type: COLORS[i % 3],
          state: 'chaos',
          x: 100 - 35 + (Math.random() - 0.5) * 25,
          y: 100 + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          streamProgress: 0,
          startX: 0,
          startY: 0,
        });
      }
    }
  }

  private startLoop() {
    const loop = () => {
      if (!this.isVisible) {
        this.animationFrameId = 0;
        return;
      }
      if (this.hero) {
        this.renderHeroFrame();
      } else {
        this.renderIconFrame();
      }
      this.animationFrameId = requestAnimationFrame(loop);
    };
    this.animationFrameId = requestAnimationFrame(loop);
  }

  private stopLoop() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = 0;
    }
  }

  private renderHeroFrame() {
    const ctx = this.ctx;
    const HW = 300,
      HH = 255;
    const Hcx = 150,
      Hcy = 127,
      HR = 92;
    const spd = this.speed * 0.45;

    this.heroAngle += 0.007 * spd;
    ctx.clearRect(0, 0, HW, HH);

    const tiltX = Math.sin(this.heroAngle * 0.5) * 3;
    const tiltY = Math.cos(this.heroAngle * 0.4) * 2;

    // Glass body
    const grad = ctx.createRadialGradient(
      Hcx + tiltX - 22,
      Hcy + tiltY - 22,
      10,
      Hcx,
      Hcy,
      HR,
    );
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.09)');
    grad.addColorStop(0.7, 'rgba(15, 23, 42, 0.65)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0.38)');

    ctx.beginPath();
    ctx.arc(Hcx, Hcy, HR, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // 3D Orbital Rings
    ctx.beginPath();
    ctx.ellipse(Hcx, Hcy, HR, HR * 0.36, tiltX * 0.04, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(Hcx, Hcy, HR * 0.36, HR, tiltY * 0.04, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.stroke();

    // Central aperture
    ctx.beginPath();
    ctx.moveTo(Hcx - 2, Hcy - HR * 0.65);
    ctx.lineTo(Hcx - 2, Hcy + HR * 0.65);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Slide Cards
    this.heroSlides.forEach((s) => {
      ctx.beginPath();
      ctx.roundRect(s.x, s.y, s.w, s.h, 4);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fill();
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 1.6;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 6 + s.charge * 12;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.beginPath();
      ctx.moveTo(s.x + 6, s.y + 7);
      ctx.lineTo(s.x + 22, s.y + 7);
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(s.x + 6, s.y + 15);
      ctx.lineTo(s.x + 32, s.y + 15);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      s.charge = Math.max(0, s.charge - 0.012 * spd);
    });

    // Particles
    this.heroParticles.forEach((p) => {
      if (p.state === 'chaos') {
        p.x += p.vx * spd;
        p.y += p.vy * spd;

        const dx = p.x - (Hcx - 52);
        const dy = p.y - Hcy;
        if (dx * dx + dy * dy > 30 * 30) {
          p.vx = -p.vx + (Math.random() - 0.5) * 0.15;
          p.vy = -p.vy + (Math.random() - 0.5) * 0.15;
        }

        if (Math.random() < 0.006 * spd && p.x > Hcx - 54) {
          p.state = 'streaming';
          p.streamProgress = 0;
          p.startX = p.x;
          p.startY = p.y;
        }
      } else if (p.state === 'streaming') {
        p.streamProgress += 0.01 * spd;
        const target = this.heroSlides[p.type.targetIdx];
        const targetX = target.x + target.w * 0.5;
        const targetY = target.y + target.h * 0.5;

        const cpX = Hcx - 4;
        const cpY = (p.startY + targetY) * 0.5;

        const u = 1 - p.streamProgress;
        p.x =
          u * u * p.startX +
          2 * u * p.streamProgress * cpX +
          p.streamProgress * p.streamProgress * targetX;
        p.y =
          u * u * p.startY +
          2 * u * p.streamProgress * cpY +
          p.streamProgress * p.streamProgress * targetY;

        if (p.streamProgress >= 1) {
          p.state = 'chaos';
          target.charge = 1.0;
          p.x = Hcx - 52 + (Math.random() - 0.5) * 16;
          p.y = Hcy + (Math.random() - 0.5) * 24;
          p.vx = (Math.random() - 0.5) * 0.4;
          p.vy = (Math.random() - 0.5) * 0.4;
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.state === 'streaming' ? 2.8 : 2.0, 0, Math.PI * 2);
      ctx.fillStyle = p.type.hex;
      ctx.shadowColor = p.type.hex;
      ctx.shadowBlur = p.state === 'streaming' ? 8 : 4;
      ctx.fill();
      ctx.shadowBlur = 0;
    });
  }

  private renderIconFrame() {
    const ctx = this.ctx;
    const IW = 200,
      IH = 200,
      Icx = 100,
      Icy = 100,
      IR = 78;
    const spd = this.speed * 0.45;

    ctx.clearRect(0, 0, 200, 200);

    // Background disc
    ctx.beginPath();
    ctx.arc(Icx, Icy, IR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
    ctx.lineWidth = 5.0;
    ctx.stroke();

    // Simplified 3 slide bars
    this.iconSlides.forEach((s) => {
      ctx.beginPath();
      ctx.roundRect(s.x, s.y, s.w, s.h, 6);
      ctx.fillStyle = s.color;
      ctx.globalAlpha = 0.2 + s.charge * 0.6;
      ctx.fill();
      ctx.globalAlpha = 1.0;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 4.0;
      ctx.stroke();

      s.charge = Math.max(0, s.charge - 0.015 * spd);
    });

    // 6 Bold Particles (zero blur passes)
    this.iconParticles.forEach((p) => {
      if (p.state === 'chaos') {
        p.x += p.vx * spd;
        p.y += p.vy * spd;

        const dx = p.x - (Icx - 35);
        const dy = p.y - Icy;
        if (dx * dx + dy * dy > 22 * 22) {
          p.vx = -p.vx + (Math.random() - 0.5) * 0.2;
          p.vy = -p.vy + (Math.random() - 0.5) * 0.2;
        }

        if (Math.random() < 0.009 * spd && p.x > Icx - 40) {
          p.state = 'streaming';
          p.streamProgress = 0;
          p.startX = p.x;
          p.startY = p.y;
        }
      } else if (p.state === 'streaming') {
        p.streamProgress += 0.013 * spd;
        const target = this.iconSlides[p.type.targetIdx];
        const targetX = target.x + target.w * 0.5;
        const targetY = target.y + target.h * 0.5;

        const cpX = Icx - 2;
        const cpY = (p.startY + targetY) * 0.5;

        const u = 1 - p.streamProgress;
        p.x =
          u * u * p.startX +
          2 * u * p.streamProgress * cpX +
          p.streamProgress * p.streamProgress * targetX;
        p.y =
          u * u * p.startY +
          2 * u * p.streamProgress * cpY +
          p.streamProgress * p.streamProgress * targetY;

        if (p.streamProgress >= 1) {
          p.state = 'chaos';
          target.charge = 1.0;
          p.x = Icx - 35 + (Math.random() - 0.5) * 16;
          p.y = Icy + (Math.random() - 0.5) * 20;
          p.vx = (Math.random() - 0.5) * 0.4;
          p.vy = (Math.random() - 0.5) * 0.4;
        }
      }

      ctx.beginPath();
      const r = p.state === 'streaming' ? 8.5 : 6.5;
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = p.type.hex;
      ctx.fill();
    });
  }

  override render() {
    if (this.hero) {
      return html`<canvas width="300" height="255"></canvas>`;
    }
    return html`<canvas width="200" height="200"></canvas>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pitcher-logo': PitcherLogo;
  }
}
