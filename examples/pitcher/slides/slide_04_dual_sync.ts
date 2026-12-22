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
import '../../../core/components/pitch_diagram';
import '../../../core/engine/pitch_slide';

export function renderSlide04DualSync() {
  const syncDiagram = `
graph LR
  Presenter["💻 Tab 2: Presenter Console | Private Screen (Notes, Timer, Up Next) | ?notes=max | emerald"]
  Channel["⚡ BroadcastChannel | Browser-Native Inter-Tab Bus | ZERO BACKEND | cyan"]
  Audience["📽️ Tab 1: Audience View | Shared in Google Meet (Clean 60 FPS Slides) | #slide-id | purple"]

  Presenter -->|"Active GOTO & Slide Navigation"| Channel
  Channel -->|"Instant Sub-ms Broadcast"| Audience
  `;

  return html`
    <pitch-slide
      slideId="dual-sync"
      slideTitle="Zero-Backend Dual-Tab Sync"
      category="hydration"
      transition="slide-x"
      .notes=${`
- **"Explain Dual-Tab Presenter Synchronization:"**
  - **The Remote Presentation Problem:** When presenting remotely in Google Meet, you want your audience to see clean, distraction-free slides, but you need your speaker notes, pacing timer, and upcoming slide previews.
  - **The Pitcher Solution:** Open Tab 1 in Meet screen share. Open Tab 2 on your private laptop screen in Presenter Console mode (\`N\` or \`?notes=max\`).
  - **Zero Backend:** The browser's native \`BroadcastChannel\` coordinates the two tabs instantly. Navigating on your private screen instantly updates the audience screen with [emerald]sub-millisecond latency and zero server setup[/emerald].
`}>
      <div class="pitch-slide-container">
        <div style="max-width: 1060px; margin: 0 auto; padding-top: 1rem;">
          <div style="margin-bottom: 0.6rem;">
            <span class="pitch-badge pitch-badge-emerald"
              >PRESENTER ERGONOMICS</span
            >
          </div>

          <h2
            style="font-size: 2.5rem; font-weight: 800; color: #fff; margin-bottom: 0.4rem; letter-spacing: -0.02em;">
            Zero-Backend Dual-Tab Presenter Sync
          </h2>

          <p
            style="font-size: 1.05rem; color: #94a3b8; line-height: 1.5; margin-bottom: 1.2rem;">
            Deliver seamless remote presentations in Google Meet: share a
            distraction-free slide canvas while driving the talk from a private,
            full-screen presenter console.
          </p>

          <!-- SVG Diagram of Dual Sync -->
          <div style="margin: 0.5rem 0 1.2rem;">
            <pitch-diagram
              .code=${syncDiagram}
              title="Dual-Tab Synchronization Topology (BroadcastChannel)">
            </pitch-diagram>
          </div>

          <!-- Feature Breakdown -->
          <div
            class="pitch-grid-3"
            style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.2rem; margin-top: 0.8rem;">
            <div class="glass-panel" style="padding: 1.2rem;">
              <div style="font-size: 1.3rem; margin-bottom: 0.35rem;">📽️</div>
              <h3
                style="font-size: 1.05rem; color: #fff; margin-bottom: 0.3rem;">
                Tab 1: Audience View
              </h3>
              <p
                style="font-size: 0.85rem; color: #cbd5e1; margin: 0; line-height: 1.45;">
                Shared in Google Meet. Edge-to-edge hardware-accelerated slides
                without UI chrome, notes, or controls.
              </p>
            </div>

            <div class="glass-panel" style="padding: 1.2rem;">
              <div style="font-size: 1.3rem; margin-bottom: 0.35rem;">💻</div>
              <h3
                style="font-size: 1.05rem; color: #fff; margin-bottom: 0.3rem;">
                Tab 2: Presenter Console
              </h3>
              <p
                style="font-size: 0.85rem; color: #cbd5e1; margin: 0; line-height: 1.45;">
                On your private laptop: first-person color-coded talking points,
                slide budget pacing timer, and next slide card.
              </p>
            </div>

            <div class="glass-panel" style="padding: 1.2rem;">
              <div style="font-size: 1.3rem; margin-bottom: 0.35rem;">⚡</div>
              <h3
                style="font-size: 1.05rem; color: #fff; margin-bottom: 0.3rem;">
                Zero-Server Magic
              </h3>
              <p
                style="font-size: 0.85rem; color: #cbd5e1; margin: 0; line-height: 1.45;">
                Powered by browser <code>BroadcastChannel</code>. Instant
                sub-millisecond sync with 0 network calls and 0 cloud setup.
              </p>
            </div>
          </div>
        </div>
      </div>
    </pitch-slide>
  `;
}
