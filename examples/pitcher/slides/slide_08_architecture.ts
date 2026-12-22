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

export function renderSlide08Architecture() {
  return html`
    <pitch-slide
      slideId="architecture"
      slideTitle="High-Performance Engine"
      category="reliability"
      transition="slide-x"
      .notes=${`
- **"Walk through Pitcher's Engineering Rigor:"**
  - **Light DOM Architecture:** Modern web components often fight Shadow DOM styling boundaries. Pitcher deliberately renders root and slides in Light DOM so global CSS Custom Properties penetrate seamlessly.
  - **Zero-CPU Idle Sleep:** Traditional canvas animations chew up laptop battery during long presentations. Pitcher dynamically stops its animation loop after 30 seconds of inactivity and wakes instantly on mouse move or keypress.
  - **Strict LOC Budget:** The engine follows a strict 300-400 LOC budget per file, decomposed into focused micro-engines for slide routing, transitions, keyboard handling, and timer state.
`}>
      <div class="pitch-slide-container">
        <div style="max-width: 1060px; margin: 0 auto; padding-top: 1rem;">
          <div style="margin-bottom: 0.6rem;">
            <span class="pitch-badge pitch-badge-emerald"
              >ENGINEERING RIGOR</span
            >
          </div>

          <h2
            style="font-size: 2.5rem; font-weight: 800; color: #fff; margin-bottom: 0.4rem; letter-spacing: -0.02em;">
            Under the Hood: High-Performance Engine
          </h2>

          <p
            style="font-size: 1.05rem; color: #94a3b8; line-height: 1.5; margin-bottom: 2rem;">
            Engineered for 60 FPS fluidity, zero memory leaks, and optimal
            laptop battery life during long technical readouts.
          </p>

          <div
            class="pitch-grid-2"
            style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.3rem;">
            <!-- Panel 1 -->
            <div
              class="glass-panel"
              style="padding: 1.4rem; border-left: 3px solid #38bdf8;">
              <div
                style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem;">
                <span style="font-size: 1.2rem;">💡</span>
                <h3 style="font-size: 1.1rem; color: #fff; margin: 0;"
                  >Light DOM Composition</h3
                >
              </div>
              <p
                style="font-size: 0.86rem; color: #cbd5e1; line-height: 1.45; margin: 0;">
                Root app and slide containers render in Light DOM (<code
                  >createRenderRoot() { return this; }</code
                >) so global design tokens and theme variables penetrate without
                brittle Shadow DOM workarounds.
              </p>
            </div>

            <!-- Panel 2 -->
            <div
              class="glass-panel"
              style="padding: 1.4rem; border-left: 3px solid #34d399;">
              <div
                style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem;">
                <span style="font-size: 1.2rem;">🔋</span>
                <h3 style="font-size: 1.1rem; color: #fff; margin: 0;"
                  >Zero-CPU Idle Sleep</h3
                >
              </div>
              <p
                style="font-size: 0.86rem; color: #cbd5e1; line-height: 1.45; margin: 0;">
                Background canvas particle loops automatically pause after 30s
                of inactivity, eliminating CPU/GPU drain and fan noise during
                deep technical discussions. Wakes up in 1 frame on interaction.
              </p>
            </div>

            <!-- Panel 3 -->
            <div
              class="glass-panel"
              style="padding: 1.4rem; border-left: 3px solid #a855f7;">
              <div
                style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem;">
                <span style="font-size: 1.2rem;">🧩</span>
                <h3 style="font-size: 1.1rem; color: #fff; margin: 0;"
                  >Modular Micro-Engines</h3
                >
              </div>
              <p
                style="font-size: 0.86rem; color: #cbd5e1; line-height: 1.45; margin: 0;">
                Strict 300-400 LOC budget per module. Dedicated engines for
                slide routing (<code>slide_transitions.ts</code>), multi-tab
                sync (<code>slide_sync.ts</code>), and presenter pacing
                (<code>pitch_timer.ts</code>).
              </p>
            </div>

            <!-- Panel 4 -->
            <div
              class="glass-panel"
              style="padding: 1.4rem; border-left: 3px solid #f59e0b;">
              <div
                style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem;">
                <span style="font-size: 1.2rem;">⌨️</span>
                <h3 style="font-size: 1.1rem; color: #fff; margin: 0;"
                  >Vim &amp; Keypad Navigation</h3
                >
              </div>
              <p
                style="font-size: 0.86rem; color: #cbd5e1; line-height: 1.45; margin: 0;">
                2D Grid Overview (<code>G</code>), Spotlight Jump
                (<code>/</code>), Presenter Console (<code>N</code>), number
                jumps (<code>1-9</code>), and full arrow/Vim keys
                (<code>h/j/k/l</code>) for seamless control.
              </p>
            </div>
          </div>
        </div>
      </div>
    </pitch-slide>
  `;
}
