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

export function renderSlide03Philosophy() {
  return html`
    <pitch-slide
      slideId="philosophy"
      slideTitle="Core Philosophy: Why Code Over Canvases?"
      category="architecture"
      transition="slide-x"
      .notes=${`
- **"The Core Philosophy Behind Pitcher:"**
  - **1. AI-First Ergonomics:** These slides are exceptionally easy to create, maintain, and modify with AI. An LLM coding agent can add a slide, refactor an architecture diagram, or update metrics in seconds without breaking alignment or fonts.
  - **2. Stress-Free Presenter Workflow:** Presenting remotely is anxiety-inducing when notes can leak. Pitcher gives you dual-screen confidence: Tab 1 (shared in Google Meet) has only the pure visuals. Tab 2 (on your private laptop) displays full-screen talking points, upcoming slide preview, and pacing timers.
  - **3. Instant Spotlight Search:** Need to jump to a specific topic during Q&A? Type \`/\` to search the entire deck using client-side token indexing in local memory.
`}>
      <div class="pitch-slide-container">
        <div style="max-width: 1080px; margin: 0 auto; padding-top: 1rem;">
          <div style="margin-bottom: 0.6rem;">
            <span class="pitch-badge pitch-badge-cyan">THE PHILOSOPHY</span>
          </div>

          <h2
            style="font-size: 2.5rem; font-weight: 800; color: #fff; margin-bottom: 0.4rem; letter-spacing: -0.02em;">
            Core Philosophy: Why Code Over Canvases?
          </h2>

          <p
            style="font-size: 1.05rem; color: #94a3b8; line-height: 1.5; margin-bottom: 2rem;">
            Bridging the gap between software engineering and technical
            communication: slides become version-controlled, reviewable, and
            AI-maintainable software assets.
          </p>

          <div
            class="pitch-grid-3"
            style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.4rem; text-align: left;">
            <!-- Pillar 1: AI Maintenance -->
            <div
              class="glass-panel"
              style="padding: 1.6rem; border-top: 4px solid #38bdf8; display: flex; flex-direction: column;">
              <div style="font-size: 1.8rem; margin-bottom: 0.6rem;">🤖</div>
              <h3
                style="font-size: 1.15rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem;">
                AI-First Creation &amp; Maintenance
              </h3>
              <p
                style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.55; margin: 0;">
                Because slides are declarative Lit components, AI coding agents
                can create, modify, and polish slides with 100% precision. Ask
                your agent to refactor a slide, update an SVG diagram, or
                tighten notes, and hot reload reflects it in milliseconds.
              </p>
            </div>

            <!-- Pillar 2: Dual Screen Confidence -->
            <div
              class="glass-panel"
              style="padding: 1.6rem; border-top: 4px solid #34d399; display: flex; flex-direction: column;">
              <div style="font-size: 1.8rem; margin-bottom: 0.6rem;">🖥️</div>
              <h3
                style="font-size: 1.15rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem;">
                Dual-Screen Presenter Confidence
              </h3>
              <p
                style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.55; margin: 0;">
                Never fear leaking speaker notes during a video call. Tab 1
                (shared in Google Meet) shows only clean slides. Tab 2 (on your
                private display) displays full-screen talking points, upcoming
                slide previews, and real-time pacing timers.
              </p>
            </div>

            <!-- Pillar 3: Spotlight Search -->
            <div
              class="glass-panel"
              style="padding: 1.6rem; border-top: 4px solid #c084fc; display: flex; flex-direction: column;">
              <div style="font-size: 1.8rem; margin-bottom: 0.6rem;">🔍</div>
              <h3
                style="font-size: 1.15rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem;">
                Client-Side Spotlight Search
              </h3>
              <p
                style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.55; margin: 0;">
                When an audience member asks a detailed question, press
                <code>/</code> to instantly search all slide topics, headings,
                and speaker notes in &lt;1ms. Jump directly to the exact diagram
                or code snippet without fumbling.
              </p>
            </div>
          </div>
        </div>
      </div>
    </pitch-slide>
  `;
}
