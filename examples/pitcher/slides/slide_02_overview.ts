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
import '../../../core/engine/pitch_slide';

export function renderSlide02Overview() {
  return html`
    <pitch-slide
      slideId="overview"
      slideTitle="The Pitcher Paradigm: Executive Overview"
      category="strategy"
      transition="slide-x"
      .notes=${`
- **"The Three Pillars of the Pitcher Paradigm:"**
  - **Pillar 1: AI-Native Velocity:** Slide decks should be as easy to generate, edit, and maintain with AI as standard software codebases. No GUI coordinates, no broken formatting.
  - **Pillar 2: Interactive Substrates:** Technical audiences deserve live, hardware-accelerated code and architecture diagrams, not blurry screenshots taken three quarters ago.
  - **Pillar 3: Presenter Confidence:** Presenting remotely is stressful when you worry about leaking speaker notes. Pitcher's zero-backend dual-tab sync guarantees complete peace of mind.
`}>
      <div class="pitch-slide-container">
        <div style="max-width: 1080px; margin: 0 auto; padding-top: 1rem;">
          <div style="margin-bottom: 0.6rem;">
            <span class="pitch-badge pitch-badge-cyan">EXECUTIVE OVERVIEW</span>
          </div>

          <h2
            style="font-size: 2.5rem; font-weight: 800; color: #fff; margin-bottom: 0.4rem; letter-spacing: -0.02em;">
            The Pitcher Paradigm: Three Core Pillars
          </h2>

          <p
            style="font-size: 1.05rem; color: #94a3b8; line-height: 1.5; margin-bottom: 2rem;">
            How Pitcher solves the technical presentation bottleneck from
            authoring to live delivery.
          </p>

          <div
            class="pitch-grid-3"
            style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.4rem; text-align: left;">
            <!-- Pillar 1 -->
            <div
              class="glass-panel"
              style="padding: 1.6rem; border-top: 4px solid #38bdf8; display: flex; flex-direction: column;">
              <div style="font-size: 1.8rem; margin-bottom: 0.6rem;">🤖</div>
              <h3
                style="font-size: 1.2rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem;">
                AI-Native Velocity
              </h3>
              <p
                style="font-size: 0.88rem; color: #94a3b8; line-height: 1.5; margin-bottom: 1rem;">
                Effortless creation, maintenance, and refactoring by LLM coding
                agents.
              </p>
              <ul
                style="margin: 0; padding-left: 1.1rem; color: #cbd5e1; font-size: 0.85rem; line-height: 1.55; display: flex; flex-direction: column; gap: 0.45rem;">
                <li
                  >Scaffold 20+ slides from PRDs, design docs, or codebases in
                  seconds.</li
                >
                <li
                  >Zero GUI coordinate math: agents edit clean TypeScript markup
                  directly.</li
                >
                <li
                  >Instant hot reload preview via lightweight local server.</li
                >
              </ul>
            </div>

            <!-- Pillar 2 -->
            <div
              class="glass-panel"
              style="padding: 1.6rem; border-top: 4px solid #34d399; display: flex; flex-direction: column;">
              <div style="font-size: 1.8rem; margin-bottom: 0.6rem;">⚡</div>
              <h3
                style="font-size: 1.2rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem;">
                Interactive Substrates
              </h3>
              <p
                style="font-size: 0.88rem; color: #94a3b8; line-height: 1.5; margin-bottom: 1rem;">
                Rich, live web components replace static blurry images and
                screenshots.
              </p>
              <ul
                style="margin: 0; padding-left: 1.1rem; color: #cbd5e1; font-size: 0.85rem; line-height: 1.55; display: flex; flex-direction: column; gap: 0.45rem;">
                <li
                  ><code>&lt;pitch-diagram&gt;</code>: SVG glassmorphic
                  architecture flowcharts.</li
                >
                <li
                  ><code>&lt;pitch-code&gt;</code>: syntax highlighting &
                  clickable depot paths.</li
                >
                <li
                  >Canvas-accelerated logos, diff sliders, and interactive
                  steppers.</li
                >
              </ul>
            </div>

            <!-- Pillar 3 -->
            <div
              class="glass-panel"
              style="padding: 1.6rem; border-top: 4px solid #c084fc; display: flex; flex-direction: column;">
              <div style="font-size: 1.8rem; margin-bottom: 0.6rem;">💎</div>
              <h3
                style="font-size: 1.2rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem;">
                Presenter Confidence
              </h3>
              <p
                style="font-size: 0.88rem; color: #94a3b8; line-height: 1.5; margin-bottom: 1rem;">
                Zero-backend dual-tab sync designed for flawless Google Meet
                calls.
              </p>
              <ul
                style="margin: 0; padding-left: 1.1rem; color: #cbd5e1; font-size: 0.85rem; line-height: 1.55; display: flex; flex-direction: column; gap: 0.45rem;">
                <li
                  >Tab 1 shared in Meet (clean slides, zero speaker notes
                  visible).</li
                >
                <li
                  >Tab 2 on laptop (full-screen talking points, timer, upcoming
                  preview).</li
                >
                <li
                  >Instant 50ms client-side semantic search for confident Q&A
                  handling.</li
                >
              </ul>
            </div>
          </div>
        </div>
      </div>
    </pitch-slide>
  `;
}
