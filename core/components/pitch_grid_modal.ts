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
 * @fileoverview Slide Overview Grid Modal component for Pitcher presentations.
 */

import {LitElement, html} from 'lit';
import {customElement, property, state} from 'lit/decorators.js';
import {PitchSlide} from '../engine/pitch_slide';
import {getCategoryBadge, type CategoryCount} from '../engine/slide_types';

/**
 * Visual thumbnail grid modal allowing 2D arrow-key navigation, category filtering,
 * and quick slide selection across the entire pitch deck.
 */
@customElement('pitch-grid-modal')
export class PitchGridModal extends LitElement {
  @property({type: Boolean}) isOpen = false;
  @property({attribute: false}) slides: PitchSlide[] = [];
  @property({type: Number}) activeIndex = 0;
  @property({attribute: false}) categoryCounts: CategoryCount[] = [];

  @state() gridActiveIndex = 0;

  override createRenderRoot() {
    return this;
  }

  override updated(changedProperties: Map<string, unknown>) {
    if (changedProperties.has('isOpen') && this.isOpen) {
      this.gridActiveIndex = this.activeIndex;
      setTimeout(() => {
        this.scrollGridCardIntoView(this.gridActiveIndex);
      }, 50);
    }
  }

  private scrollGridCardIntoView(idx: number) {
    const gridContainer = this.querySelector('.pitch-grid-thumbnails');
    if (!gridContainer) return;
    const cards = gridContainer.querySelectorAll('.pitch-grid-card');
    if (cards[idx]) {
      (cards[idx] as HTMLElement).scrollIntoView({
        block: 'nearest',
        behavior: 'smooth',
      });
    }
  }

  private getGridColumns(): number {
    const gridContainer = this.querySelector('.pitch-grid-thumbnails');
    if (!gridContainer) return 4;
    const cards = Array.from(
      gridContainer.querySelectorAll('.pitch-grid-card'),
    ) as HTMLElement[];
    if (cards.length < 2) return 1;
    const firstTop = cards[0].offsetTop;
    let cols = 0;
    for (const card of cards) {
      if (card.offsetTop === firstTop) {
        cols++;
      } else {
        break;
      }
    }
    return Math.max(1, cols);
  }

  gridNext() {
    if (this.gridActiveIndex < this.slides.length - 1) {
      this.gridActiveIndex++;
      this.scrollGridCardIntoView(this.gridActiveIndex);
      this.requestUpdate();
    }
  }

  gridPrev() {
    if (this.gridActiveIndex > 0) {
      this.gridActiveIndex--;
      this.scrollGridCardIntoView(this.gridActiveIndex);
      this.requestUpdate();
    }
  }

  gridDown() {
    const cols = this.getGridColumns();
    const target = Math.min(
      this.slides.length - 1,
      this.gridActiveIndex + cols,
    );
    if (target !== this.gridActiveIndex) {
      this.gridActiveIndex = target;
      this.scrollGridCardIntoView(this.gridActiveIndex);
      this.requestUpdate();
    }
  }

  gridUp() {
    const cols = this.getGridColumns();
    const target = Math.max(0, this.gridActiveIndex - cols);
    if (target !== this.gridActiveIndex) {
      this.gridActiveIndex = target;
      this.scrollGridCardIntoView(this.gridActiveIndex);
      this.requestUpdate();
    }
  }

  gridCommit() {
    this.selectSlide(this.gridActiveIndex);
  }

  gridCancel() {
    this.dispatchEvent(
      new CustomEvent('close', {bubbles: true, composed: true}),
    );
  }

  selectSlide(index: number) {
    this.dispatchEvent(
      new CustomEvent('select-slide', {
        detail: {index},
        bubbles: true,
        composed: true,
      }),
    );
  }

  selectCategory(category: string) {
    const firstIdx = this.slides.findIndex(
      (s) => (s.category || 'core').toLowerCase().trim() === category,
    );
    if (firstIdx !== -1) {
      this.gridActiveIndex = firstIdx;
      this.scrollGridCardIntoView(firstIdx);
      this.requestUpdate();
    }
  }

  override render() {
    return html`
      <div class="pitch-grid-modal ${this.isOpen ? 'open' : ''}">
        <div
          style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <h2 style="font-size: 2rem; font-weight: 800; color: #f8fafc;"
              >Slide Overview Navigator</h2
            >
            <p style="color: #94a3b8;"
              >Use Arrow keys (↑↓←→) / 1-9 to navigate · Enter to jump · Esc to
              restore previous slide</p
            >
            <div
              style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px;">
              ${this.categoryCounts.map(
                (c) => html`
                  <span
                    class="pitch-badge ${c.info.badgeClass}"
                    style="font-size: 0.7rem; cursor: pointer;"
                    @click=${() => {
                      this.selectCategory(c.category);
                    }}
                    title="Jump to first ${c.info.label} slide">
                    ${c.info.label} (${c.count})
                  </span>
                `,
              )}
            </div>
          </div>
          <button
            class="pitch-btn-icon"
            @click=${() => {
              this.gridCancel();
            }}
            style="padding: 8px 16px; font-size: 1rem;">
            Close [Esc]
          </button>
        </div>

        <div class="pitch-grid-thumbnails">
          ${this.slides.map((s, idx) => {
            const cardBadge = getCategoryBadge(s.category);
            const isActive =
              idx === (this.isOpen ? this.gridActiveIndex : this.activeIndex);
            return html`
              <div
                class="pitch-grid-card ${isActive ? 'active' : ''}"
                @click=${() => {
                  this.selectSlide(idx);
                }}>
                <div
                  style="display: flex; justify-content: space-between; align-items: center;">
                  <span
                    style="font-family: var(--pitch-font-mono); font-size: 0.8rem; color: #38bdf8;"
                    >#${idx + 1}</span
                  >
                  <span
                    class="pitch-badge ${cardBadge.badgeClass}"
                    style="font-size: 0.65rem;">
                    ${cardBadge.label}
                  </span>
                </div>
                <strong
                  style="font-size: 0.95rem; color: #f1f5f9; line-height: 1.3;"
                  >${s.slideTitle || s.slideId || `Slide ${idx + 1}`}</strong
                >
                <span
                  style="font-family: var(--pitch-font-mono); font-size: 0.75rem; color: #64748b; margin-top: auto;"
                  >#${s.slideId}</span
                >
              </div>
            `;
          })}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pitch-grid-modal': PitchGridModal;
  }
}
