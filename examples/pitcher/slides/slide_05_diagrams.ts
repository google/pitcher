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

export function renderSlide05Diagrams() {
  const sampleDiagram = `
graph LR
  Engine["⚙️ PitchEngine | Lit 3 Runtime | CORE | cyan"]
  Visualizer["🌌 Particle Canvas | Ambient Swarm Shader | GPU ACCEL | emerald"]
  Diagrams["📐 PitchDiagram | SVG Cubic-Bezier & Photons | ANIMATED | purple"]
  Spotlight["🔍 Spotlight Search | In-Memory Token Index | OFFLINE | amber"]

  Engine -->|"Coordinate Shaders"| Visualizer
  Engine -->|"Render Vector Trees"| Diagrams
  Engine -->|"Query Semantic Index"| Spotlight
  `;

  return html`
    <pitch-slide
      slideId="diagrams"
      slideTitle="Glassmorphic SVG Diagrams"
      category="implementation"
      transition="slide-x"
      .notes=${`
- **"Showcase Native Glassmorphic Diagrams (<pitch-diagram>):"**
  - **No Raster Images:** Instead of pasting blurry PNG/JPEG screenshots that degrade on high-DPI retina screens, Pitcher renders native SVG elements directly on the DOM.
  - **Mermaid & JSON Modes:** Supports standard Mermaid \`graph LR\` / \`graph TD\` and structured JSON coordinate placement with node badges and custom hex colors.
  - **Visual Dynamics:** Cubic-bezier connectors (\`M ... C ...\`) with animated photon packets (\`<animateMotion>\`) visualize data flow live on the slide.
`}>
      <div class="pitch-slide-container">
        <div style="max-width: 1060px; margin: 0 auto; padding-top: 1rem;">
          <div style="margin-bottom: 0.6rem;">
            <span class="pitch-badge pitch-badge-purple"
              >GRAPHICS & DIAGRAMS</span
            >
          </div>

          <h2
            style="font-size: 2.5rem; font-weight: 800; color: #fff; margin-bottom: 0.4rem; letter-spacing: -0.02em;">
            Native Glassmorphic SVG Diagrams
          </h2>

          <p
            style="font-size: 1.05rem; color: #94a3b8; line-height: 1.5; margin-bottom: 1.2rem;">
            Render sharp, scalable architectural and sequence diagrams with
            <code>&lt;pitch-diagram&gt;</code>. Write simple Mermaid syntax, get
            authentic glassmorphic cards and animated SVG photons.
          </p>

          <!-- Interactive Live Diagram -->
          <div style="margin: 0.5rem 0 1.2rem;">
            <pitch-diagram
              .code=${sampleDiagram}
              title="Live Pitcher Diagram Rendering (Mermaid Engine)">
            </pitch-diagram>
          </div>

          <!-- Feature Cards -->
          <div
            class="pitch-grid-3"
            style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.2rem;">
            <div class="glass-panel" style="padding: 1.2rem;">
              <div style="font-size: 1.3rem; margin-bottom: 0.35rem;">✨</div>
              <h3
                style="font-size: 1.05rem; color: #fff; margin-bottom: 0.3rem;">
                Crisp Vector Fidelity
              </h3>
              <p
                style="font-size: 0.85rem; color: #cbd5e1; margin: 0; line-height: 1.45;">
                True SVG vector elements. Infinitely scalable on 4K projectors
                and Retina displays without blurring or compression artifacts.
              </p>
            </div>

            <div class="glass-panel" style="padding: 1.2rem;">
              <div style="font-size: 1.3rem; margin-bottom: 0.35rem;">🌊</div>
              <h3
                style="font-size: 1.05rem; color: #fff; margin-bottom: 0.3rem;">
                Animated Photon Packets
              </h3>
              <p
                style="font-size: 0.85rem; color: #cbd5e1; margin: 0; line-height: 1.45;">
                Hardware-accelerated <code>&lt;animateMotion&gt;</code> photons
                travel along cubic-bezier curves to convey real data flow.
              </p>
            </div>

            <div class="glass-panel" style="padding: 1.2rem;">
              <div style="font-size: 1.3rem; margin-bottom: 0.35rem;">📝</div>
              <h3
                style="font-size: 1.05rem; color: #fff; margin-bottom: 0.3rem;">
                Mermaid & JSON Syntax
              </h3>
              <p
                style="font-size: 0.85rem; color: #cbd5e1; margin: 0; line-height: 1.45;">
                Declare diagrams in plain text or structured JSON. Perfectly
                understandable and modifiable by AI coding models.
              </p>
            </div>
          </div>
        </div>
      </div>
    </pitch-slide>
  `;
}
