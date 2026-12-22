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

import {html} from 'lit';
import '../../../core/components/pitcher_logo';
import '../../../core/engine/pitch_slide';

export function renderSlide00Title() {
  return html`
    <pitch-slide
      slideId="title"
      slideTitle="Pitcher: Pitch Your Ideas Like a Pitcher"
      category="strategy"
      transition="fade-scale"
      .notes=${`
- **"Welcome to Pitcher: Pitch Your Ideas Like a Pitcher:"**
  - **The Hook:** We write code, documentation, and infrastructure in Git with CI/CD and AI, yet when it comes to pitching ideas, we are trapped in legacy GUI slide tools.
  - **The Metaphor (The Animated Logo):** Notice the logo: on the left, thoughts and requirements are chaotic, colorful particles. Pitcher streams them through a structured lens and organizes them into pristine, color-coded slides. From chaos, we make order.
  - **The Core Value:** Pitcher is the open-source, AI-native presentation framework that turns slide decks into clean, modular TypeScript web components.
  - **What You Will See:** Effortless AI authoring and maintenance, native SVG architecture diagrams, zero-backend dual-tab presenter sync (Google Meet on one screen, full-screen notes on the other), and instant client-side spotlight search.
`}>
      <div
        class="pitch-slide-container"
        style="justify-content: center; min-height: calc(100vh - 80px);">
        <div
          class="slide-hero"
          style="text-align: center; max-width: 980px; margin: 0 auto; display: flex; flex-direction: column; align-items: center;">
          <!-- Category Badges -->
          <div
            style="display: flex; justify-content: center; gap: 0.75rem; margin-bottom: 1.2rem; flex-wrap: wrap;">
            <span class="pitch-badge pitch-badge-cyan" style="font-weight: 700;"
              >AI-NATIVE VELOCITY</span
            >
            <span
              class="pitch-badge pitch-badge-purple"
              style="font-weight: 700;"
              >LIT 3 & WEB STANDARDS</span
            >
            <span
              class="pitch-badge pitch-badge-emerald"
              style="font-weight: 700;"
              >ZERO-BACKEND DUAL SYNC</span
            >
          </div>

          <!-- Signature Animated Hero Logo -->
          <div style="margin-bottom: 0.6rem; transform: scale(1.05);">
            <pitcher-logo hero></pitcher-logo>
          </div>

          <!-- Main Title -->
          <h1
            style="font-size: 3.8rem; font-weight: 800; letter-spacing: -0.03em; line-height: 1.05; margin: 0 0 0.5rem 0; color: #ffffff; text-transform: uppercase;">
            PITCHER
          </h1>

          <!-- Catchy Motto -->
          <div
            style="font-size: 1.65rem; font-weight: 700; color: #38bdf8; letter-spacing: -0.01em; margin-bottom: 0.8rem;">
            Pitch Your Ideas Like a Pitcher
          </div>

          <!-- Subtitle -->
          <p
            style="font-size: 1.15rem; color: #94a3b8; line-height: 1.5; max-width: 760px; margin: 0 auto 2rem auto;">
            The open-source, AI-native presentation framework: author, version,
            and present hardware-accelerated HTML5 decks as modular code.
          </p>

          <!-- Feature Pills Strip -->
          <div
            style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; max-width: 860px;">
            <div
              class="glass-panel"
              style="padding: 0.65rem 1.15rem; display: flex; align-items: center; gap: 0.5rem; font-size: 0.88rem; color: #cbd5e1;">
              <span style="color: #38bdf8; font-weight: bold;">⚡</span>
              <span>1 Slide = 1 TypeScript File</span>
            </div>
            <div
              class="glass-panel"
              style="padding: 0.65rem 1.15rem; display: flex; align-items: center; gap: 0.5rem; font-size: 0.88rem; color: #cbd5e1;">
              <span style="color: #34d399; font-weight: bold;">🤖</span>
              <span>AI-First Maintenance</span>
            </div>
            <div
              class="glass-panel"
              style="padding: 0.65rem 1.15rem; display: flex; align-items: center; gap: 0.5rem; font-size: 0.88rem; color: #cbd5e1;">
              <span style="color: #c084fc; font-weight: bold;">🖥️</span>
              <span>Dual-Screen Meet Sync</span>
            </div>
            <div
              class="glass-panel"
              style="padding: 0.65rem 1.15rem; display: flex; align-items: center; gap: 0.5rem; font-size: 0.88rem; color: #cbd5e1;">
              <span style="color: #fb7185; font-weight: bold;">🔍</span>
              <span>Instant Spotlight Search</span>
            </div>
          </div>
        </div>
      </div>
    </pitch-slide>
  `;
}
