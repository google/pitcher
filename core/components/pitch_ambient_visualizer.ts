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

import {LitElement, html} from 'lit';
import {customElement, property} from 'lit/decorators.js';

export type AmbientVisualizerState =
  | 'idle'
  | 'thinking'
  | 'execution'
  | 'waiting';

interface AmbientGlow {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  size: number;
  speed: number;
}

interface Dot3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  prevSx: number;
  prevSy: number;
  baseSize: number;
  attractorIndex: number;
  idealDist: number;
}

interface Attractor {
  x: number;
  y: number;
  z: number;
}

/**
 * Lit Web Component embedding Pitcher's signature glassmorphic 3D particle visualizer.
 * Renders ambient glowing plasma pools and orbiting 3D attractor swarms in the background canvas.
 */
@customElement('pitch-ambient-visualizer')
export class PitchAmbientVisualizer extends LitElement {
  @property({type: String}) state: AmbientVisualizerState = 'idle';

  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private animationFrameId = 0;
  private glows: AmbientGlow[] = [];
  private dots: Dot3D[] = [];
  private attractors: Attractor[] = [];
  private time = 0;

  // 3D projection constants
  private readonly fov = 350;
  private readonly minZ = 100;
  private readonly maxZ = 800;
  private readonly dotCount = 70;
  private readonly glowCount = 3;
  private readonly attractorCount = 3;

  // Smooth color and speed interpolations
  private readonly currentColor = {r: 56, g: 189, b: 248}; // Cyan #38bdf8
  private targetColor = {r: 56, g: 189, b: 248};

  private readonly currentColor2 = {r: 168, g: 85, b: 247}; // Purple #a855f7
  private targetColor2 = {r: 168, g: 85, b: 247};

  private currentSpeed = 0.35;
  private targetSpeed = 0.35;

  private currentFlockStrength = 0.008;
  private targetFlockStrength = 0.008;

  override createRenderRoot() {
    return this;
  }

  override firstUpdated() {
    this.canvas = this.querySelector('canvas') as HTMLCanvasElement;
    if (!this.canvas) return;

    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;
    this.ctx = ctx;

    this.resize();
    window.addEventListener('resize', () => {
      this.resize();
    });

    this.initGlows();
    this.initAttractors();
    this.initDots();
    this.start();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.stop();
  }

  override updated(changedProps: Map<string, unknown>) {
    if (changedProps.has('state')) {
      this.transitionTo(this.state);
    }
  }

  private resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  private initGlows() {
    this.glows = [];
    for (let i = 0; i < this.glowCount; i++) {
      this.glows.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        targetX: Math.random() * this.canvas.width,
        targetY: Math.random() * this.canvas.height,
        size: Math.random() * 300 + 250,
        speed: 0.002 + Math.random() * 0.003,
      });
    }
  }

  private initAttractors() {
    this.attractors = [];
    for (let i = 0; i < this.attractorCount; i++) {
      this.attractors.push({
        x: (Math.random() - 0.5) * 200,
        y: (Math.random() - 0.5) * 200,
        z: 300 + Math.random() * 300,
      });
    }
  }

  private initDots() {
    this.dots = [];
    for (let i = 0; i < this.dotCount; i++) {
      this.dots.push({
        x: (Math.random() - 0.5) * this.canvas.width * 0.6,
        y: (Math.random() - 0.5) * this.canvas.height * 0.6,
        z: this.minZ + Math.random() * (this.maxZ - this.minZ),
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        vz: (Math.random() - 0.5) * 1.5,
        prevSx: 0,
        prevSy: 0,
        baseSize: Math.random() * 3 + 2,
        attractorIndex: i % this.attractorCount,
        idealDist: 50 + Math.random() * 100,
      });
    }
  }

  transitionTo(state: AmbientVisualizerState) {
    this.state = state;
    switch (state) {
      case 'thinking':
        this.targetColor = {r: 168, g: 85, b: 247}; // Purple
        this.targetColor2 = {r: 244, g: 63, b: 94}; // Rose
        this.targetSpeed = 1.1;
        this.targetFlockStrength = 0.02;
        break;
      case 'execution':
        this.targetColor = {r: 16, g: 185, b: 129}; // Emerald
        this.targetColor2 = {r: 56, g: 189, b: 248}; // Cyan
        this.targetSpeed = 1.6;
        this.targetFlockStrength = 0.04;
        break;
      case 'waiting':
        this.targetColor = {r: 245, g: 158, b: 11}; // Amber
        this.targetColor2 = {r: 249, g: 115, b: 22}; // Orange
        this.targetSpeed = 0.6;
        this.targetFlockStrength = 0.02;
        break;
      case 'idle':
      default:
        this.targetColor = {r: 56, g: 189, b: 248}; // Cyan
        this.targetColor2 = {r: 168, g: 85, b: 247}; // Purple
        this.targetSpeed = 0.35;
        this.targetFlockStrength = 0.008;
        break;
    }
  }

  start() {
    if (this.animationFrameId) return;
    const loop = () => {
      this.draw();
      this.animationFrameId = requestAnimationFrame(loop);
    };
    this.animationFrameId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = 0;
    }
  }

  private draw() {
    const ease = 0.03;
    this.currentColor.r += (this.targetColor.r - this.currentColor.r) * ease;
    this.currentColor.g += (this.targetColor.g - this.currentColor.g) * ease;
    this.currentColor.b += (this.targetColor.b - this.currentColor.b) * ease;

    this.currentColor2.r += (this.targetColor2.r - this.currentColor2.r) * ease;
    this.currentColor2.g += (this.targetColor2.g - this.currentColor2.g) * ease;
    this.currentColor2.b += (this.targetColor2.b - this.currentColor2.b) * ease;

    this.currentSpeed += (this.targetSpeed - this.currentSpeed) * ease;
    this.currentFlockStrength +=
      (this.targetFlockStrength - this.currentFlockStrength) * ease;
    this.time += 0.004 * this.currentSpeed;

    // Organic clear trail
    this.ctx.fillStyle = 'rgba(9, 13, 22, 0.25)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. Ambient Glow Pools
    for (const g of this.glows) {
      g.x += (g.targetX - g.x) * g.speed * this.currentSpeed;
      g.y += (g.targetY - g.y) * g.speed * this.currentSpeed;

      if (Math.hypot(g.targetX - g.x, g.targetY - g.y) < 20) {
        g.targetX = Math.random() * this.canvas.width;
        g.targetY = Math.random() * this.canvas.height;
      }

      const grad = this.ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.size);
      grad.addColorStop(
        0,
        `rgba(${Math.floor(this.currentColor2.r)}, ${Math.floor(this.currentColor2.g)}, ${Math.floor(this.currentColor2.b)}, 0.08)`,
      );
      grad.addColorStop(
        0.5,
        `rgba(${Math.floor(this.currentColor.r)}, ${Math.floor(this.currentColor.g)}, ${Math.floor(this.currentColor.b)}, 0.03)`,
      );
      grad.addColorStop(1, 'rgba(9, 13, 22, 0)');

      this.ctx.fillStyle = grad;
      this.ctx.beginPath();
      this.ctx.arc(g.x, g.y, g.size, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // 2. Attractors with organic multi-frequency trajectory
    for (const [i, a] of this.attractors.entries()) {
      let tx = Math.sin(this.time * 0.6 + i * 2.5) * (this.canvas.width * 0.3);
      let ty = Math.cos(this.time * 0.5 + i * 1.8) * (this.canvas.height * 0.3);
      let tz = 420 + Math.sin(this.time * 0.7 + i * 1.2) * 160;

      if (this.state === 'thinking') {
        tx = Math.sin(this.time * 1.8 + i * 2.0) * (this.canvas.width * 0.2);
        ty = Math.cos(this.time * 1.5 + i * 1.5) * (this.canvas.height * 0.2);
        tz = 350 + Math.sin(this.time * 1.2 + i) * 180;
      } else if (this.state === 'execution') {
        tx = Math.sin(this.time * 2.5 + i * 2.2) * (this.canvas.width * 0.25);
        ty = Math.cos(this.time * 2.2 + i * 2.0) * (this.canvas.height * 0.25);
        tz = 300 + Math.sin(this.time * 2.0 + i) * 200;
      }

      a.x += (tx - a.x) * 0.04;
      a.y += (ty - a.y) * 0.04;
      a.z += (tz - a.z) * 0.04;
    }

    // 3. Swarming 3D Particles with Continuous Organic Variance
    const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2;

    for (const d of this.dots) {
      // Periodic subtle attractor migration for dynamic resting curiosity
      if (Math.random() < 0.005) {
        d.attractorIndex =
          (d.attractorIndex +
            1 +
            Math.floor(Math.random() * (this.attractorCount - 1))) %
          this.attractorCount;
      }

      const a = this.attractors[d.attractorIndex];
      const dx = a.x - d.x;
      const dy = a.y - d.y;
      const dz = a.z - d.z;
      const dist = Math.hypot(dx, dy, dz) || 1;

      // Breathing ideal distance oscillation
      const dynamicIdealDist =
        d.idealDist + Math.sin(this.time * 1.5 + d.attractorIndex * 2.1) * 35;

      // Spring + gentle vortex forces
      const springForce = (dist - dynamicIdealDist) * this.currentFlockStrength;
      let fx =
        (dx / dist) * springForce - (dy / dist) * 0.035 * this.currentSpeed;
      let fy =
        (dy / dist) * springForce + (dx / dist) * 0.035 * this.currentSpeed;
      let fz = (dz / dist) * springForce;

      // Organic Brownian turbulence + Spatial harmonic wave field
      const turbulence = 0.35;
      fx +=
        (Math.random() - 0.5) * turbulence +
        Math.sin(d.y * 0.006 + this.time * 2.0) * 0.2;
      fy +=
        (Math.random() - 0.5) * turbulence +
        Math.cos(d.x * 0.006 + this.time * 2.0) * 0.2;
      fz += (Math.random() - 0.5) * turbulence;

      d.vx += fx;
      d.vy += fy;
      d.vz += fz;

      // Realistic fluid friction
      const friction = 0.965;
      d.vx *= friction;
      d.vy *= friction;
      d.vz *= friction;

      // Speed limit
      const speed = Math.hypot(d.vx, d.vy, d.vz);
      const maxSpeed = this.state === 'idle' ? 3.0 : 7.0;
      if (speed > maxSpeed) {
        d.vx = (d.vx / speed) * maxSpeed;
        d.vy = (d.vy / speed) * maxSpeed;
        d.vz = (d.vz / speed) * maxSpeed;
      }

      d.x += d.vx * this.currentSpeed;
      d.y += d.vy * this.currentSpeed;
      d.z += d.vz * this.currentSpeed;

      if (d.z < this.minZ) d.z = this.minZ + 15;
      if (d.z > this.maxZ) d.z = this.maxZ - 15;

      // 3D Projection
      const scale = this.fov / (this.fov + d.z);
      const sx = cx + d.x * scale;
      const sy = cy + d.y * scale;
      const radius = Math.max(0.9, d.baseSize * scale);
      const alpha = Math.min(0.75, Math.max(0.12, scale * 0.85));

      // Draw Particle
      this.ctx.fillStyle = `rgba(${Math.floor(this.currentColor.r)}, ${Math.floor(this.currentColor.g)}, ${Math.floor(this.currentColor.b)}, ${alpha})`;
      this.ctx.beginPath();
      this.ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      this.ctx.fill();

      // Motion Trail Connection
      if (d.prevSx !== 0) {
        this.ctx.strokeStyle = `rgba(${Math.floor(this.currentColor2.r)}, ${Math.floor(this.currentColor2.g)}, ${Math.floor(this.currentColor2.b)}, ${alpha * 0.35})`;
        this.ctx.lineWidth = radius * 0.6;
        this.ctx.beginPath();
        this.ctx.moveTo(d.prevSx, d.prevSy);
        this.ctx.lineTo(sx, sy);
        this.ctx.stroke();
      }

      d.prevSx = sx;
      d.prevSy = sy;
    }
  }

  override render() {
    return html`
      <canvas
        style="position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 0;">
      </canvas>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pitch-ambient-visualizer': PitchAmbientVisualizer;
  }
}
