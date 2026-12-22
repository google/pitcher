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
 * @fileoverview Slide-in Presenter Notes Drawer component for Pitcher presentations.
 */

import {LitElement, html} from 'lit';
import {customElement, property} from 'lit/decorators.js';
import {PitchSlide} from '../engine/pitch_slide';
import {getCategoryBadge} from '../engine/slide_types';
import {renderTalkingPoints} from '../engine/talking_points';
import './pitch_timer';

/**
 * Slide-in drawer displaying structured speaker talking points, elapsed & slide timer,
 * and shortcuts to expand to full-window Presenter Console or open a pop-out synced window.
 */
@customElement('pitch-notes-drawer')
export class PitchNotesDrawer extends LitElement {
  @property({type: Boolean}) isOpen = false;
  @property({attribute: false}) activeSlide: PitchSlide | null = null;
  @property({type: Number}) currentIndex = 0;
  @property({type: Number}) durationMinutes = 30;

  override createRenderRoot() {
    return this;
  }

  private dispatchAction(name: string) {
    this.dispatchEvent(new CustomEvent(name, {bubbles: true, composed: true}));
  }

  override render() {
    const current = this.currentIndex + 1;
    const badge = getCategoryBadge(this.activeSlide?.category);
    const notesText = this.activeSlide?.notes || '';

    return html`
      <aside class="pitch-notes-drawer ${this.isOpen ? 'open' : ''}">
        <div class="pitch-notes-meta">
          <!-- Multi-tier timer with slide budget and start/pause/reset -->
          <pitch-timer
            .durationMinutes=${this.durationMinutes}
            .currentIndex=${this.currentIndex}
            .activeSlideNotes=${notesText}
            .compact=${true}>
          </pitch-timer>

          <!-- Slide metadata -->
          <div
            style="display: flex; flex-direction: column; gap: 4px; font-size: 0.85rem; color: #94a3b8; margin-top: 8px;">
            <span>
              Slide:
              <strong
                >${this.activeSlide?.slideTitle ||
                this.activeSlide?.slideId ||
                current}</strong
              >
            </span>
            <span>
              Category:
              <strong style="text-transform: uppercase;">${badge.label}</strong>
            </span>
          </div>

          <!-- Quick Action Buttons -->
          <div
            style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px;">
            <button
              class="pitch-btn-icon"
              @click=${() => {
                this.dispatchAction('toggle-maximize');
              }}
              title="Maximize Presenter Console (M)">
              <span>Maximize [M]</span>
            </button>
            <button
              class="pitch-btn-icon"
              @click=${() => {
                this.dispatchAction('popout-window');
              }}
              title="Pop-out Presenter Console in New Window">
              <span>Pop-out [↗]</span>
            </button>
            <button
              class="pitch-btn-icon"
              @click=${() => {
                this.dispatchAction('close-notes');
              }}
              title="Close Notes (N)">
              <span>Close [N]</span>
            </button>
          </div>
        </div>

        <div class="pitch-notes-body">
          <div class="pitch-notes-header-row">
            <span
              class="material-symbols-outlined"
              style="font-size: 16px; color: #38bdf8;"
              >record_voice_over</span
            >
            <h4 class="pitch-notes-heading">Speaker Talking Points</h4>
          </div>
          <div class="pitch-notes-content">
            ${renderTalkingPoints(notesText)}
          </div>
        </div>
      </aside>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pitch-notes-drawer': PitchNotesDrawer;
  }
}
