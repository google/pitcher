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
 * @fileoverview Top navigation bar and controls component for Pitcher presentations.
 */

import {LitElement, html} from 'lit';
import {customElement, property} from 'lit/decorators.js';
import './pitch_timer';

/**
 * Top persistent bar displaying deck title, category badge, shortlink pill,
 * modal triggers, and prev/next slide controls.
 */
@customElement('pitch-top-bar')
export class PitchTopBar extends LitElement {
  @property({type: String}) deckTitle = '';
  @property({attribute: false}) brandLogo: any = null;
  @property({type: String}) shortLink = '';
  @property({type: Boolean}) copiedShortLink = false;
  @property({type: String}) categoryLabel = '';
  @property({type: String}) categoryBadgeClass = '';
  @property({type: Number}) currentIndex = 0;
  @property({type: Number}) totalSlides = 1;
  @property({type: Boolean}) isSearchOpen = false;
  @property({type: Boolean}) isGridOpen = false;
  @property({type: Boolean}) isNotesOpen = false;
  @property({type: Number}) durationMinutes = 15;
  @property({type: Boolean}) hideAllPitches = true;

  override createRenderRoot() {
    return this;
  }

  private dispatchAction(name: string) {
    this.dispatchEvent(new CustomEvent(name, {bubbles: true, composed: true}));
  }

  private handleCopyShortLink(e: Event) {
    e.preventDefault();
    e.stopPropagation();
    this.dispatchAction('copy-shortlink');
  }

  override render() {
    const current = this.currentIndex + 1;
    const total = this.totalSlides || 1;

    return html`
      <header class="pitch-top-bar">
        <div class="pitch-brand" style="min-width: 0; flex-wrap: nowrap;">
          ${!this.hideAllPitches
            ? html`
                <a
                  href="#title"
                  class="pitch-btn-icon"
                  style="text-decoration: none; display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 9999px; background: rgba(56, 189, 248, 0.12); border: 1px solid rgba(56, 189, 248, 0.4); color: #38bdf8; font-size: 0.75rem; font-weight: 700; white-space: nowrap; flex-shrink: 0;"
                  title="All Pitches Registry Hub">
                  <span
                    class="material-symbols-outlined"
                    style="font-size: 14px;"
                    >grid_view</span
                  >
                  <span>All</span>
                </a>
                <span
                  style="color: #475569; font-size: 0.85rem; margin: 0 2px; flex-shrink: 0;"
                  >▸</span
                >
              `
            : ''}
          ${this.brandLogo
            ? this.brandLogo
            : html`<div class="pitch-brand-logo">P</div>`}
          <span
            style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;"
            >${this.deckTitle}</span
          >
          ${this.categoryLabel
            ? html`
                <span
                  class="pitch-badge ${this.categoryBadgeClass}"
                  style="white-space: nowrap; flex-shrink: 0;">
                  ${this.categoryLabel}
                </span>
              `
            : ''}
          ${this.shortLink
            ? html`
                <div class="pitch-shortlink-pill" style="flex-shrink: 0;">
                  <a
                    href="${this.shortLink.startsWith('http')
                      ? this.shortLink
                      : 'http://' + this.shortLink}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="pitch-shortlink-link"
                    title="Open ${this.shortLink} in a new tab">
                    <span
                      class="material-symbols-outlined"
                      style="font-size: 13px;"
                      >link</span
                    >
                    <span>${this.shortLink.replace(/^https?:\/\//, '')}</span>
                  </a>
                  <button
                    class="pitch-shortlink-copy ${this.copiedShortLink
                      ? 'copied'
                      : ''}"
                    @click=${this.handleCopyShortLink}
                    title="${this.copiedShortLink
                      ? 'Copied to clipboard!'
                      : 'Copy short link to clipboard'}">
                    <span
                      class="material-symbols-outlined"
                      style="font-size: 13px; color: ${this.copiedShortLink
                        ? '#4ade80'
                        : 'inherit'};">
                      ${this.copiedShortLink ? 'check' : 'content_copy'}
                    </span>
                  </button>
                </div>
              `
            : ''}
        </div>

        <div class="pitch-controls-group" style="flex-shrink: 0;">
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
          <button
            class="pitch-btn-icon ${this.isNotesOpen ? 'active' : ''}"
            @click=${() => {
              this.dispatchAction('toggle-notes');
            }}
            title="Presenter Notes (N)">
            <span>Notes [N]</span>
          </button>
          <button
            class="pitch-btn-icon"
            @click=${() => {
              this.dispatchAction('toggle-fullscreen');
            }}
            title="Fullscreen (F)">
            <span>Full [F]</span>
          </button>

          <!-- Slide Navigation Controls -->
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
        </div>
      </header>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pitch-top-bar': PitchTopBar;
  }
}
