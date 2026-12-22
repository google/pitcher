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

export function renderSlide07SemanticSearch() {
  return html`
    <pitch-slide
      slideId="spotlight-search"
      slideTitle="Instant Spotlight Search"
      category="navigation"
      transition="slide-x"
      .notes=${`
- **"Explain Instant Spotlight Search:"**
  - **The Problem With Traditional Slide Decks:** During live Q&A, audience questions rarely match exact slide titles. Presenters fumble through thumbnail grids or exit presentation mode to find a diagram.
  - **Zero-Latency In-Memory Indexing:** Pitcher indexes slide titles, categories, headings, speaker notes, and in-slide code constants into a lightweight client-side inverted token index.
  - **Sub-Millisecond Response & Privacy:** Press '/' anywhere to open the glassmorphic Spotlight overlay. Results filter on every keystroke in under 1ms with zero network calls and 100% offline security.
  - **Note on Indexing:** Earlier prototypes explored client-side vector embeddings, while this open-source release uses pure zero-weight token indexing to keep the bundle tiny, fast to clone, and dependency-free.
`}>
      <div class="pitch-slide-container">
        <div style="max-width: 1060px; margin: 0 auto; padding-top: 1rem;">
          <div style="margin-bottom: 0.6rem;">
            <span class="pitch-badge pitch-badge-purple"
              >CLIENT-SIDE NAVIGATION</span
            >
          </div>

          <h2
            style="font-size: 2.5rem; font-weight: 800; color: #fff; margin-bottom: 0.4rem; letter-spacing: -0.02em;">
            Instant Spotlight Search
          </h2>

          <p
            style="font-size: 1.05rem; color: #94a3b8; line-height: 1.5; margin-bottom: 1.8rem;">
            Find any slide, architecture diagram, or code snippet in
            sub-millisecond time. Press
            <code>/</code> to open Spotlight and search across titles,
            categories, speaker notes, and code constants.
          </p>

          <div
            class="pitch-grid-3"
            style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.3rem; margin-bottom: 1.5rem;">
            <!-- Pillar 1 -->
            <div
              class="glass-panel"
              style="padding: 1.5rem; border-top: 3px solid #a855f7;">
              <div style="font-size: 1.7rem; margin-bottom: 0.6rem;">⚡</div>
              <h3
                style="font-size: 1.15rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem;">
                Sub-Millisecond Indexing
              </h3>
              <p
                style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.5; margin: 0;">
                Zero-weight inverted token index generated directly from
                declarative slide templates. Filters on every keystroke in local
                memory with instant response.
              </p>
            </div>

            <!-- Pillar 2 -->
            <div
              class="glass-panel"
              style="padding: 1.5rem; border-top: 3px solid #38bdf8;">
              <div style="font-size: 1.7rem; margin-bottom: 0.6rem;">🎯</div>
              <h3
                style="font-size: 1.15rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem;">
                Deep Content Matching
              </h3>
              <p
                style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.5; margin: 0;">
                Searches beyond slide titles into presenter notes, category
                tags, and code snippet tokens. Jump straight to the exact topic
                during live Q&amp;A.
              </p>
            </div>

            <!-- Pillar 3 -->
            <div
              class="glass-panel"
              style="padding: 1.5rem; border-top: 3px solid #34d399;">
              <div style="font-size: 1.7rem; margin-bottom: 0.6rem;">🛡️</div>
              <h3
                style="font-size: 1.15rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem;">
                Zero Telemetry &amp; 100% Offline
              </h3>
              <p
                style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.5; margin: 0;">
                Executes completely inside the browser sandbox. No user queries
                or keystrokes ever touch a network, making it safe for
                private and air-gapped environments.
              </p>
            </div>
          </div>

          <!-- Prototype vs Open Source Architecture Callout -->
          <div
            class="glass-panel"
            style="padding: 1rem 1.4rem; border-left: 4px solid #38bdf8; display: flex; align-items: center; gap: 1rem; font-size: 0.88rem; color: #94a3b8; background: rgba(15, 23, 42, 0.6);">
            <span style="font-size: 1.3rem;">💡</span>
            <span>
              <strong style="color: #e2e8f0;">Architecture Note:</strong>
              Earlier prototypes explored client-side vector embeddings; this
              open-source release uses pure zero-weight client-side token
              indexing to keep the repository lightweight, dependency-free, and
              fast to clone.
            </span>
          </div>
        </div>
      </div>
    </pitch-slide>
  `;
}
