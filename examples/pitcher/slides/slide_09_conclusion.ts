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

export function renderSlide09Conclusion() {
  return html`
    <pitch-slide
      slideId="conclusion"
      slideTitle="Get Started with Pitcher"
      category="appendix"
      transition="fade-scale"
      .notes=${`
- **"Wrap up and Call to Action:"**
  - **Summary:** Pitcher turns technical presentations into maintainable code assets that developers love and AI agents can seamlessly generate.
  - **Open Source:** Available under Apache 2.0 as a free, open-source project.
  - **Next Steps:** Clone the repository, author your slides in Lit, and present with complete confidence using dual-tab sync.
`}>
      <div class="pitch-slide-container">
        <div
          style="max-width: 1060px; margin: 0 auto; padding-top: 1rem; text-align: center;">
          <div style="margin-bottom: 0.6rem;">
            <span class="pitch-badge pitch-badge-cyan">GET STARTED</span>
          </div>

          <h2
            style="font-size: 2.6rem; font-weight: 800; color: #fff; margin-bottom: 0.4rem; letter-spacing: -0.02em;">
            Experience Presentations as Code
          </h2>

          <p
            style="font-size: 1.1rem; color: #94a3b8; line-height: 1.5; margin-bottom: 1.8rem; max-width: 740px; margin-left: auto; margin-right: auto;">
            Open source, client-side, and AI-native. Build your next technical
            talk with modular components, dual-tab sync, and zero presentation
            anxiety.
          </p>

          <div
            class="pitch-grid-3"
            style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.2rem; text-align: left; margin-bottom: 1.8rem;">
            <div class="glass-panel" style="padding: 1.3rem;">
              <div style="font-size: 1.3rem; margin-bottom: 0.35rem;">📦</div>
              <h3
                style="font-size: 1.05rem; color: #fff; margin-bottom: 0.3rem;">
                Clone &amp; Run
              </h3>
              <p
                style="font-size: 0.85rem; color: #cbd5e1; margin: 0; line-height: 1.45;">
                Zero complex toolchains. Clone the template and serve locally
                with standard HTTP tooling or Python.
              </p>
            </div>

            <div class="glass-panel" style="padding: 1.3rem;">
              <div style="font-size: 1.3rem; margin-bottom: 0.35rem;">🚀</div>
              <h3
                style="font-size: 1.05rem; color: #fff; margin-bottom: 0.3rem;">
                Deploy Anywhere
              </h3>
              <p
                style="font-size: 0.85rem; color: #cbd5e1; margin: 0; line-height: 1.45;">
                Deploy to any static hosting service, Cloudflare, static cloud
                buckets, or your private intranet.
              </p>
            </div>

            <div class="glass-panel" style="padding: 1.3rem;">
              <div style="font-size: 1.3rem; margin-bottom: 0.35rem;">🤝</div>
              <h3
                style="font-size: 1.05rem; color: #fff; margin-bottom: 0.3rem;">
                Open Source
              </h3>
              <p
                style="font-size: 0.85rem; color: #cbd5e1; margin: 0; line-height: 1.45;">
                Free and open source. Contributions, new theme variants, and
                custom components are warmly welcomed!
              </p>
            </div>
          </div>

          <!-- Glassmorphic Thank You Banner -->
          <div
            class="glass-panel"
            style="padding: 1.6rem 2rem; border-top: 3px solid #34d399; max-width: 680px; margin: 0.5rem auto 0; display: flex; flex-direction: column; align-items: center;">
            <div style="margin-bottom: 0.4rem;">
              <pitcher-logo></pitcher-logo>
            </div>
            <h3
              style="font-size: 1.6rem; font-weight: 800; color: #fff; margin-bottom: 0.3rem;">
              Thank You!
            </h3>
            <p
              style="font-size: 1rem; color: #34d399; font-weight: 600; margin-bottom: 0.5rem;">
              Questions &amp; Discussion
            </p>
            <p style="font-size: 0.88rem; color: #94a3b8; margin: 0;">
              Repository: <code>github.com/google/pitcher</code>
            </p>
          </div>
        </div>
      </div>
    </pitch-slide>
  `;
}
