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

import {LitElement, html} from 'lit';
import {customElement, property, state} from 'lit/decorators.js';

/**
 * Lit Web Component for embedding rich media assets in slides.
 * Supports image screenshots with full-screen lightbox zoom, and looping
 * silent WebM/MP4 videos with interactive play/pause controls.
 */
@customElement('pitch-media')
export class PitchMedia extends LitElement {
  @property({type: String}) type: 'image' | 'video' = 'image';
  @property({type: String}) src = '';
  @property({type: String}) poster = '';
  @property({type: String}) caption = '';
  @property({type: Boolean}) autoplay = true;
  @property({type: Boolean}) loop = true;
  @property({type: Boolean}) muted = true;
  @property({type: Boolean}) lightbox = true;

  @state() private isLightboxOpen = false;
  @state() private isPlaying = true;
  @state() private hasError = false;

  override createRenderRoot() {
    return this;
  }

  togglePlay() {
    const video = this.querySelector('video');
    if (!video) return;
    if (video.paused) {
      video.play();
      this.isPlaying = true;
    } else {
      video.pause();
      this.isPlaying = false;
    }
  }

  openLightbox() {
    if (this.lightbox && this.type === 'image') {
      this.isLightboxOpen = true;
    }
  }

  closeLightbox() {
    this.isLightboxOpen = false;
  }

  override render() {
    return html`
      <div class="pitch-media-card glass-panel">
        ${this.type === 'video'
          ? html`
              <div
                style="position: relative; cursor: pointer;"
                @click=${() => {
                  this.togglePlay();
                }}>
                <video
                  src="${this.src}"
                  poster="${this.poster}"
                  ?autoplay=${this.autoplay}
                  ?loop=${this.loop}
                  ?muted=${this.muted}
                  playsinline>
                </video>
                <div class="pitch-media-overlay">
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <span class="pitch-badge pitch-badge-cyan">
                      <span class="pulse-dot"></span>
                      ${this.isPlaying ? 'PLAYING' : 'PAUSED'}
                    </span>
                    ${this.caption
                      ? html`<span style="color: #cbd5e1; font-size: 0.9rem;"
                          >${this.caption}</span
                        >`
                      : ''}
                  </div>
                  <span style="font-size: 0.8rem; color: #64748b;"
                    >Click or 'P' to toggle</span
                  >
                </div>
              </div>
            `
          : this.hasError
            ? html`
                <div
                  style="min-height: 280px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 2rem; background: radial-gradient(circle at center, rgba(56, 189, 248, 0.12), rgba(15, 23, 42, 0.92)); border: 1px dashed rgba(56, 189, 248, 0.4); border-radius: 12px; text-align: center;">
                  <span
                    class="material-symbols-outlined"
                    style="font-size: 3rem; color: #38bdf8;"
                    >dashboard_customize</span
                  >
                  <div
                    style="font-weight: 700; font-size: 1.05rem; color: #f8fafc;">
                    ${this.caption || 'Interactive Prototype Preview'}
                  </div>
                  <div
                    style="font-size: 0.82rem; color: #94a3b8; max-width: 360px;">
                    Live telemetry HUD &amp; proactive AI recipe cards rendered
                    via Lit + SSE streaming shell.
                  </div>
                </div>
              `
            : html`
                <div
                  style="position: relative; cursor: zoom-in;"
                  @click=${() => {
                    this.openLightbox();
                  }}>
                  <img
                    src="${this.src}"
                    alt="${this.caption || 'Screenshot'}"
                    loading="lazy"
                    @error=${() => {
                      this.hasError = true;
                    }} />
                  ${this.caption
                    ? html`
                        <div class="pitch-media-overlay">
                          <span class="pitch-badge pitch-badge-purple"
                            >PREVIEW</span
                          >
                          <span style="color: #cbd5e1; font-size: 0.9rem;"
                            >${this.caption}</span
                          >
                        </div>
                      `
                    : ''}
                </div>
              `}
      </div>

      <!-- Lightbox Modal -->
      ${this.isLightboxOpen
        ? html`
            <div
              style="position: fixed; inset: 0; background: rgba(2, 6, 23, 0.95); backdrop-filter: blur(24px); z-index: 200; display: flex; align-items: center; justify-content: center; padding: 2rem; cursor: zoom-out;"
              @click=${() => {
                this.closeLightbox();
              }}>
              <img
                src="${this.src}"
                style="max-width: 90vw; max-height: 90vh; border-radius: 14px; box-shadow: 0 0 50px rgba(0,0,0,0.8); border: 1px solid rgba(255,255,255,0.1);" />
            </div>
          `
        : ''}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pitch-media': PitchMedia;
  }
}
