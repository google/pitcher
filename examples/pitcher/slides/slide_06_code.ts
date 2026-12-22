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
import '../../../core/components/pitch_code';
import '../../../core/engine/pitch_slide';

export function renderSlide06Code() {
  const sampleLitCode = `@customElement('my-slide')
export class MySlide extends LitElement {
  override createRenderRoot() {
    return this; // Light DOM: inherits global glassmorphism stylesheets
  }

  override render() {
    return html\`
      <div class="glass-panel" style="padding: 1.5rem;">
        <span class="pitch-badge pitch-badge-cyan">WEB COMPONENT</span>
        <h3>Declarative Slide Layout</h3>
        <p>Zero binary format lock-in. Full Git diff history.</p>
      </div>
    \`;
  }
}`;

  return html`
    <pitch-slide
      slideId="code"
      slideTitle="Interactive Code Blocks"
      category="implementation"
      transition="slide-x"
      .notes=${`
- **"Showcase Syntax-Highlighted Code Blocks (<pitch-code>):"**
  - **The Screenshot Nightmare:** Engineers hate pasting IDE screenshots into slides: fonts blur, colors clash, and copying code is impossible.
  - **True Terminal Highlighting:** \`<pitch-code>\` renders dark terminal frames with syntax coloring across TypeScript, Python, Go, Protobuf, SQL, YAML, Java, and C++.
  - **Copyable & Searchable:** Code blocks are real DOM text, selectable by the audience and indexed by Pitcher's Spotlight search engine.
`}>
      <div class="pitch-slide-container">
        <div style="max-width: 1060px; margin: 0 auto; padding-top: 1rem;">
          <div style="margin-bottom: 0.6rem;">
            <span class="pitch-badge pitch-badge-cyan"
              >DEVELOPER ERGONOMICS</span
            >
          </div>

          <h2
            style="font-size: 2.5rem; font-weight: 800; color: #fff; margin-bottom: 0.4rem; letter-spacing: -0.02em;">
            Interactive Terminal Code Blocks
          </h2>

          <p
            style="font-size: 1.05rem; color: #94a3b8; line-height: 1.5; margin-bottom: 1.2rem;">
            Present real code, not blurry IDE screenshots.
            <code>&lt;pitch-code&gt;</code> provides syntax highlighting across
            8+ languages in an authentic dark terminal frame.
          </p>

          <!-- Live Code Component -->
          <div style="margin: 0.5rem 0 1.2rem;">
            <pitch-code
              language="typescript"
              filename="slide_example.ts"
              .code=${sampleLitCode}>
            </pitch-code>
          </div>

          <!-- Feature Cards -->
          <div
            class="pitch-grid-3"
            style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.2rem;">
            <div class="glass-panel" style="padding: 1.2rem;">
              <div style="font-size: 1.3rem; margin-bottom: 0.35rem;">🎨</div>
              <h3
                style="font-size: 1.05rem; color: #fff; margin-bottom: 0.3rem;">
                Multi-Language Support
              </h3>
              <p
                style="font-size: 0.85rem; color: #cbd5e1; margin: 0; line-height: 1.45;">
                TypeScript, Go, Python, Protobuf, SQL, YAML, Java, and C++
                syntax highlighting out of the box.
              </p>
            </div>

            <div class="glass-panel" style="padding: 1.2rem;">
              <div style="font-size: 1.3rem; margin-bottom: 0.35rem;">📋</div>
              <h3
                style="font-size: 1.05rem; color: #fff; margin-bottom: 0.3rem;">
                Selectable &amp; Copyable
              </h3>
              <p
                style="font-size: 0.85rem; color: #cbd5e1; margin: 0; line-height: 1.45;">
                Real text, not an image. Viewers can select, inspect, and copy
                code snippets directly from the browser.
              </p>
            </div>

            <div class="glass-panel" style="padding: 1.2rem;">
              <div style="font-size: 1.3rem; margin-bottom: 0.35rem;">🔍</div>
              <h3
                style="font-size: 1.05rem; color: #fff; margin-bottom: 0.3rem;">
                Deep Spotlight Indexing
              </h3>
              <p
                style="font-size: 0.85rem; color: #cbd5e1; margin: 0; line-height: 1.45;">
                Build-time indexers parse in-slide code constants so typing code
                keywords in Spotlight (<code>/</code>) jumps to the slide.
              </p>
            </div>
          </div>
        </div>
      </div>
    </pitch-slide>
  `;
}
