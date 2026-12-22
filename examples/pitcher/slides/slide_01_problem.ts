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

export function renderSlide01Problem() {
  return html`
    <pitch-slide
      slideId="shift"
      slideTitle="The Shift: Problem vs. Solution"
      category="strategy"
      transition="slide-x"
      .notes=${`
- **"The Core Problem Pitcher Solves:"**
  - **The Reality SWEs Face:** We write code, documentation, and infrastructure in Git with CI/CD and AI tools, yet our technical slide decks remain trapped in 1990s GUI desktop paradigms.
  - **The Problem:** Boring slides that are hard to maintain, impossible to version cleanly, require tedious manual updates, and are completely hostile to AI coding agents.
  - **The Solution:** Pitcher transforms slides into declarative, modular TypeScript web components. 1 slide is 1 file with clean Git diffs, hot reload, and native AI pair programming.
  - **Key Differentiator:** With Pitcher, your AI assistant can scaffold, refactor, and update an entire presentation in seconds, while the presenter gets dual-tab zero-backend sync for stress-free presenting.
`}>
      <div class="pitch-slide-container">
        <div style="max-width: 1080px; margin: 0 auto; padding-top: 1rem;">
          <div style="margin-bottom: 0.6rem;">
            <span class="pitch-badge pitch-badge-rose"
              >WHY PITCHER MATTERS</span
            >
          </div>

          <h2
            style="font-size: 2.5rem; font-weight: 800; color: #fff; margin-bottom: 0.4rem; letter-spacing: -0.02em;">
            The Shift: Problem & Solution
          </h2>

          <p
            style="font-size: 1.05rem; color: #94a3b8; line-height: 1.5; margin-bottom: 1.8rem;">
            Why engineering teams are replacing opaque GUI slide software with
            AI-native code workflows.
          </p>

          <!-- Side-by-Side Problem vs Solution Panels -->
          <div
            class="pitch-grid-2"
            style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.6rem; text-align: left;">
            <!-- Left Panel: Problem -->
            <div
              class="glass-panel"
              style="padding: 1.8rem; border-top: 4px solid #fb7185; background: rgba(244, 63, 94, 0.04); display: flex; flex-direction: column;">
              <div
                style="display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.8rem;">
                <span style="font-size: 1.5rem;">❌</span>
                <span
                  style="font-size: 0.82rem; font-weight: 800; color: #fb7185; letter-spacing: 0.08em; text-transform: uppercase;">
                  The Problem: Legacy GUI Slideware
                </span>
              </div>

              <div
                style="font-size: 1.25rem; font-weight: 700; color: #ffffff; line-height: 1.35; margin-bottom: 1rem;">
                Boring slides that are hard to maintain, keep versions, manual
                updates, and not AI-friendly.
              </div>

              <ul
                style="margin: 0; padding-left: 1.2rem; color: #cbd5e1; font-size: 0.92rem; line-height: 1.6; display: flex; flex-direction: column; gap: 0.65rem;">
                <li>
                  <strong style="color: #fca5a5;">Opaque Binary Blobs:</strong>
                  Files (.pptx, cloud GUI) cannot be diffed, code-reviewed in
                  Git, or branched. Merges create unresolvable
                  conflicts.
                </li>
                <li>
                  <strong style="color: #fca5a5;"
                    >Painful Manual Dragging:</strong
                  >
                  Code snippets lose indentation and syntax coloring; diagrams
                  are blurry static screenshots that break when architecture
                  changes.
                </li>
                <li>
                  <strong style="color: #fca5a5;">AI-Hostile Paradigms:</strong>
                  LLM agents cannot reliably click, drag, or reformat GUI slide
                  canvases. Coordinate math and font bounds trigger constant
                  visual collisions.
                </li>
              </ul>
            </div>

            <!-- Right Panel: Solution -->
            <div
              class="glass-panel"
              style="padding: 1.8rem; border-top: 4px solid #38bdf8; background: rgba(56, 189, 248, 0.04); display: flex; flex-direction: column;">
              <div
                style="display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.8rem;">
                <span style="font-size: 1.5rem;">⚡</span>
                <span
                  style="font-size: 0.82rem; font-weight: 800; color: #38bdf8; letter-spacing: 0.08em; text-transform: uppercase;">
                  The Solution: Presentations as Code
                </span>
              </div>

              <div
                style="font-size: 1.25rem; font-weight: 700; color: #ffffff; line-height: 1.35; margin-bottom: 1rem;">
                AI-driven, interactive HTML5 presentations built with TypeScript
                and Lit 3 web standards.
              </div>

              <ul
                style="margin: 0; padding-left: 1.2rem; color: #cbd5e1; font-size: 0.92rem; line-height: 1.6; display: flex; flex-direction: column; gap: 0.65rem;">
                <li>
                  <strong style="color: #7dd3fc;"
                    >1 Slide = 1 TypeScript File:</strong
                  >
                  Modular components with clean line-by-line Git diffs, PR
                  reviews, and version branching in source control.
                </li>
                <li>
                  <strong style="color: #7dd3fc;"
                    >Effortless AI Maintenance:</strong
                  >
                  Coding agents parse, scaffold, and update slides with 100%
                  precision directly from engineering specs and docs.
                </li>
                <li>
                  <strong style="color: #7dd3fc;"
                    >Domain-Native Substrates:</strong
                  >
                  Native SVG glassmorphic architecture graphs,
                  syntax-highlighted code with line focus, and interactive
                  widgets.
                </li>
                <li>
                  <strong style="color: #7dd3fc;"
                    >Dual-Screen Meet Sync:</strong
                  >
                  Share Tab 1 cleanly in Google Meet while viewing full-screen
                  notes, timers, and semantic search privately on Tab 2.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </pitch-slide>
  `;
}
