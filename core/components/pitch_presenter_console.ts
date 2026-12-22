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

/**
 * @fileoverview Full-window Presenter Console component for Pitcher presentations.
 */

import {LitElement, html} from 'lit';
import {customElement, property} from 'lit/decorators.js';
import {PitchSlide} from '../engine/pitch_slide';
import {getCategoryBadge} from '../engine/slide_types';
import {renderTalkingPoints} from '../engine/talking_points';
import './pitch_timer';

/**
 * High-performance full-window presenter console providing split view of
 * current talking points, up-next slide preview, slide timer, and multi-tab sync status.
 */
@customElement('pitch-presenter-console')
export class PitchPresenterConsole extends LitElement {
  @property({type: String}) deckTitle = '';
  @property({attribute: false}) brandLogo: any = null;
  @property({type: Boolean}) hasSyncPeers = false;
  @property({type: Number}) durationMinutes = 30;
  @property({type: Boolean}) isSearchOpen = false;
  @property({type: Boolean}) isGridOpen = false;
  @property({type: Number}) currentIndex = 0;
  @property({type: Number}) totalSlides = 1;
  @property({attribute: false}) activeSlide: PitchSlide | null = null;
  @property({attribute: false}) nextSlide: PitchSlide | null = null;

  override createRenderRoot() {
    return this;
  }

  private dispatchAction(name: string) {
    this.dispatchEvent(new CustomEvent(name, {bubbles: true, composed: true}));
  }

  override render() {
    const current = this.currentIndex + 1;
    const total = this.totalSlides || 1;
    const activeBadge = getCategoryBadge(this.activeSlide?.category);
    const nextBadge = this.nextSlide
      ? getCategoryBadge(this.nextSlide.category)
      : null;
    const currentNotes = this.activeSlide?.notes || '';
    const nextNotes = this.nextSlide?.notes || '';

    return html`
      <section
        class="pitch-presenter-console"
        role="region"
        aria-label="Presenter Console">
        <header class="pitch-presenter-bar">
          <div class="pitch-presenter-brand">
            ${this.brandLogo
              ? this.brandLogo
              : html`<div class="pitch-brand-logo">P</div>`}
            <span class="pitch-presenter-title">${this.deckTitle}</span>
            <span class="pitch-presenter-badge">PRESENTER CONSOLE</span>
            <div
              class="pitch-sync-status-pill ${this.hasSyncPeers
                ? 'connected'
                : ''}"
              title="${this.hasSyncPeers
                ? 'Multi-tab sync active'
                : 'Multi-tab broadcast ready'}">
              <span class="pitch-sync-dot"></span>
              <span>${this.hasSyncPeers ? 'Tabs Synced' : 'Sync Ready'}</span>
            </div>
          </div>

          <div class="pitch-presenter-actions">
            <!-- Full Presentation & Slide Budget Timer -->
            <pitch-timer
              .durationMinutes=${this.durationMinutes}
              .currentIndex=${this.currentIndex}
              .activeSlideNotes=${currentNotes}>
            </pitch-timer>

            <button
              class="pitch-btn-icon ${this.isSearchOpen ? 'active' : ''}"
              @click=${() => {
                this.dispatchAction('toggle-search');
              }}
              title="Search & Quick Jump (/)">
              <span>Search [/]</span>
            </button>
            <button
              class="pitch-btn-icon ${this.isGridOpen ? 'active' : ''}"
              @click=${() => {
                this.dispatchAction('toggle-grid');
              }}
              title="Slide Overview Grid (G)">
              <span>Grid [G]</span>
            </button>

            <div class="pitch-nav-group">
              <button
                class="pitch-btn-icon pitch-btn-nav"
                @click=${(e: Event) => {
                  e.stopPropagation();
                  this.dispatchAction('prev-slide');
                }}
                ?disabled=${this.currentIndex === 0}
                title="Previous Slide (← / PageUp)">
                <span class="material-symbols-outlined" style="font-size: 16px;"
                  >chevron_left</span
                >
              </button>
              <div class="pitch-slide-counter"> ${current} / ${total} </div>
              <button
                class="pitch-btn-icon pitch-btn-nav"
                @click=${(e: Event) => {
                  e.stopPropagation();
                  this.dispatchAction('next-slide');
                }}
                ?disabled=${this.currentIndex >= total - 1}
                title="Next Slide (Space / → / PageDown)">
                <span class="material-symbols-outlined" style="font-size: 16px;"
                  >chevron_right</span
                >
              </button>
            </div>

            <button
              class="pitch-btn-icon"
              @click=${() => {
                this.dispatchAction('exit-console');
              }}
              title="Exit Presenter Console (M / Esc)">
              <span
                class="material-symbols-outlined"
                style="font-size: 15px; margin-right: 4px;"
                >close_fullscreen</span
              >
              <span>Exit Max [M]</span>
            </button>
          </div>
        </header>

        <div class="pitch-presenter-body">
          <!-- Current Slide Talking Points (~68% height) -->
          <div class="pitch-presenter-current-section">
            <div class="pitch-presenter-section-header">
              <div class="pitch-presenter-meta-row">
                <span class="pitch-badge ${activeBadge.badgeClass}">
                  ${activeBadge.label}
                </span>
                <span class="pitch-presenter-slide-num"
                  >Slide ${current} of ${total}</span
                >
              </div>
              <h2 class="pitch-presenter-slide-title">
                ${this.activeSlide?.slideTitle ||
                this.activeSlide?.slideId ||
                `Slide ${current}`}
              </h2>
            </div>

            <div class="pitch-presenter-notes-container">
              <div class="pitch-presenter-notes-label">
                <span class="material-symbols-outlined" style="font-size: 16px;"
                  >record_voice_over</span
                >
                <span>Speaker Talking Points (What to Say)</span>
              </div>
              <div class="pitch-presenter-notes-text">
                ${renderTalkingPoints(currentNotes)}
              </div>
            </div>
          </div>

          <!-- Next Slide Preview (~32% height) -->
          <div class="pitch-presenter-next-section">
            <div class="pitch-presenter-section-header">
              <div class="pitch-presenter-meta-row">
                <span class="pitch-badge pitch-badge-slate">UP NEXT</span>
                ${nextBadge
                  ? html`<span class="pitch-badge ${nextBadge.badgeClass}"
                      >${nextBadge.label}</span
                    >`
                  : ''}
                ${this.nextSlide
                  ? html`<span class="pitch-presenter-slide-num"
                      >Slide ${current + 1} of ${total}</span
                    >`
                  : ''}
              </div>
              <h3 class="pitch-presenter-next-title">
                ${this.nextSlide
                  ? this.nextSlide.slideTitle ||
                    this.nextSlide.slideId ||
                    `Slide ${current + 1}`
                  : 'End of Presentation'}
              </h3>
            </div>

            <div class="pitch-presenter-next-notes-preview">
              ${this.nextSlide
                ? renderTalkingPoints(nextNotes)
                : html`<p class="pitch-notes-placeholder"
                    >You are currently at the final slide of the pitch deck.</p
                  >`}
            </div>
          </div>
        </div>

        <footer class="pitch-presenter-footer">
          <div class="pitch-presenter-shortcuts">
            <span
              ><kbd class="pitch-kbd">Space</kbd> /
              <kbd class="pitch-kbd">→</kbd> Next</span
            >
            <span><kbd class="pitch-kbd">←</kbd> Prev</span>
            <span
              ><kbd class="pitch-kbd">M</kbd> /
              <kbd class="pitch-kbd">Esc</kbd> Exit Max</span
            >
            <span><kbd class="pitch-kbd">G</kbd> Grid</span>
            <span><kbd class="pitch-kbd">/</kbd> Search</span>
          </div>
          <div class="pitch-presenter-sync-info">
            ${this.hasSyncPeers
              ? html`<span class="pitch-sync-status-active"
                  >● Multi-tab broadcast channel connected</span
                >`
              : html`<span class="pitch-sync-status-idle"
                  >○ Multi-tab broadcast ready (open slides in another tab to
                  mirror)</span
                >`}
          </div>
        </footer>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pitch-presenter-console': PitchPresenterConsole;
  }
}
