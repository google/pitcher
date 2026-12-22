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
 * @fileoverview Spotlight Search & Quick-Jump dialog component for Pitcher presentations.
 */

import {LitElement, html} from 'lit';
import {customElement, property, state} from 'lit/decorators.js';
import {
  SemanticSearchService,
  type SemanticSearchStatus,
} from '../engine/semantic_search';
import {
  filterSlideSearchResults,
  isSlideNumberQuery,
} from '../engine/slide_index';
import {getCategoryBadge, type SlideIndexEntry} from '../engine/slide_types';

/**
 * Global spotlight search dialog enabling keyword and conceptual synonym search
 * and keyboard navigation across all presentation slides.
 */
@customElement('pitch-search-dialog')
export class PitchSearchDialog extends LitElement {
  private readonly semanticService = SemanticSearchService.getInstance();

  @property({type: Boolean}) isOpen = false;
  @property({attribute: false}) searchIndex: SlideIndexEntry[] = [];
  @property({type: String}) semanticStatus: SemanticSearchStatus =
    this.semanticService.getStatus();
  @property({type: Number}) totalSlides = 1;

  @state() private searchQuery = '';
  @state() private searchSelectedIndex = 0;
  @state() private semanticResultsMap = new Map<string, number>();

  private semanticSearchTimer: ReturnType<typeof setTimeout> | null = null;
  private focusTimer: ReturnType<typeof setTimeout> | null = null;
  private searchRequestId = 0;

  override createRenderRoot() {
    return this;
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.clearTimers();
    this.searchRequestId++;
  }

  private clearTimers() {
    if (this.semanticSearchTimer !== null) {
      clearTimeout(this.semanticSearchTimer);
      this.semanticSearchTimer = null;
    }
    if (this.focusTimer !== null) {
      clearTimeout(this.focusTimer);
      this.focusTimer = null;
    }
  }

  override updated(changedProperties: Map<string, unknown>) {
    if (changedProperties.has('isOpen')) {
      if (this.isOpen) {
        this.searchSelectedIndex = 0;
        this.semanticService.warm();
        if (this.searchQuery.trim()) {
          this.triggerSemanticSearch(this.searchQuery);
        }
        if (this.focusTimer !== null) {
          clearTimeout(this.focusTimer);
        }
        this.focusTimer = setTimeout(() => {
          this.focusTimer = null;
          if (!this.isOpen || !this.isConnected) return;
          const input = this.querySelector(
            '.pitch-search-input',
          ) as HTMLInputElement | null;
          if (input) {
            input.focus();
            input.select();
          }
        }, 60);
      } else {
        this.searchQuery = '';
        this.searchRequestId++;
        this.clearTimers();
        if (this.semanticResultsMap.size > 0) {
          this.semanticResultsMap = new Map();
        }
      }
    }
  }

  open(initialQuery = '') {
    this.searchQuery = initialQuery;
    this.searchSelectedIndex = 0;
    this.dispatchEvent(
      new CustomEvent('open', {bubbles: true, composed: true}),
    );
  }

  close() {
    this.dispatchEvent(
      new CustomEvent('close', {bubbles: true, composed: true}),
    );
  }

  private triggerSemanticSearch(q: string) {
    if (this.semanticSearchTimer !== null) {
      clearTimeout(this.semanticSearchTimer);
      this.semanticSearchTimer = null;
    }
    const reqId = ++this.searchRequestId;
    if (this.semanticResultsMap.size > 0) {
      this.semanticResultsMap = new Map();
    }
    const clean = q.trim();
    if (!clean || isSlideNumberQuery(clean)) {
      return;
    }
    this.semanticSearchTimer = setTimeout(async () => {
      this.semanticSearchTimer = null;
      if (!this.isOpen || this.semanticStatus !== 'ready') return;
      try {
        const nextResults = await this.semanticService.search(
          clean,
          this.searchIndex,
        );
        if (
          reqId !== this.searchRequestId ||
          !this.isOpen ||
          this.searchQuery.trim() !== clean
        ) {
          return;
        }
        this.semanticResultsMap = nextResults;
      } catch (err) {
        console.warn('Conceptual search query error:', err);
      }
    }, 120);
  }

  private handleSearchInput(e: Event) {
    const target = e.target as HTMLInputElement;
    this.searchQuery = target.value;
    this.searchSelectedIndex = 0;
    this.triggerSemanticSearch(this.searchQuery);
  }

  private handleSearchKeydown(e: KeyboardEvent) {
    const results = this.filteredResults;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.length > 0) {
        this.searchSelectedIndex =
          (this.searchSelectedIndex + 1) % results.length;
        this.scrollSearchResultIntoView(this.searchSelectedIndex);
        this.requestUpdate();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length > 0) {
        this.searchSelectedIndex =
          (this.searchSelectedIndex - 1 + results.length) % results.length;
        this.scrollSearchResultIntoView(this.searchSelectedIndex);
        this.requestUpdate();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results.length > 0 && results[this.searchSelectedIndex]) {
        this.selectSlide(results[this.searchSelectedIndex].index);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      this.close();
    }
  }

  private scrollSearchResultIntoView(idx: number) {
    const container = this.querySelector('.pitch-search-results');
    if (!container) return;
    const items = container.querySelectorAll('.pitch-search-item');
    if (items[idx]) {
      (items[idx] as HTMLElement).scrollIntoView({
        block: 'nearest',
        behavior: 'smooth',
      });
    }
  }

  private selectSlide(index: number) {
    this.dispatchEvent(
      new CustomEvent('select-slide', {
        detail: {index},
        bubbles: true,
        composed: true,
      }),
    );
    this.close();
  }

  private get filteredResults(): SlideIndexEntry[] {
    return filterSlideSearchResults(
      this.searchIndex,
      this.searchQuery,
      this.semanticResultsMap,
    );
  }

  override render() {
    const results = this.filteredResults;
    const total = this.totalSlides || 1;

    return html`
      <div
        class="pitch-search-modal ${this.isOpen ? 'open' : ''}"
        @click=${(e: MouseEvent) => {
          if (
            (e.target as HTMLElement).classList.contains('pitch-search-modal')
          ) {
            this.close();
          }
        }}>
        <div class="pitch-search-palette">
          <div class="pitch-search-header">
            <span
              class="material-symbols-outlined"
              style="color: #38bdf8; font-size: 22px;"
              >search</span
            >
            <input
              type="text"
              class="pitch-search-input"
              maxlength="256"
              placeholder="Jump to slide # (e.g. 7) or search title, URL slug, topic..."
              .value=${this.searchQuery}
              @input=${this.handleSearchInput}
              @keydown=${this.handleSearchKeydown} />
            <div class="pitch-search-hints">
              ${this.semanticStatus === 'ready'
                ? html`<span
                    class="pitch-badge pitch-badge-cyan"
                    style="font-size: 0.65rem; padding: 2px 6px;"
                    title="Conceptual token and synonym matching active"
                    >Concept Match</span
                  >`
                : this.semanticStatus === 'loading'
                  ? html`<span
                      class="pitch-badge"
                      style="font-size: 0.65rem; padding: 2px 6px; background: rgba(148, 163, 184, 0.2); color: #94a3b8;"
                      title="Warming search index"
                      >Warming...</span
                    >`
                  : ''}
              <span class="pitch-kbd">ESC</span> to close
            </div>
          </div>

          <div class="pitch-search-results">
            ${results.length === 0
              ? html`
                  <div class="pitch-search-empty">
                    <span
                      class="material-symbols-outlined"
                      style="font-size: 32px; color: #64748b;"
                      >search_off</span
                    >
                    <p
                      style="margin: 8px 0 0 0; color: #94a3b8; font-size: 0.9rem;">
                      No slides matched "<strong>${this.searchQuery}</strong>"
                    </p>
                    <span
                      style="font-size: 0.75rem; color: #64748b; margin-top: 4px;">
                      Try searching by slide number (1-${total}), title, or URL
                      slug
                    </span>
                  </div>
                `
              : results.map((item, rIdx) => {
                  const itemBadge = getCategoryBadge(item.category);
                  const isActive = rIdx === this.searchSelectedIndex;
                  return html`
                    <div
                      class="pitch-search-item ${isActive ? 'active' : ''}"
                      @mouseenter=${() => {
                        this.searchSelectedIndex = rIdx;
                      }}
                      @click=${() => {
                        this.selectSlide(item.index);
                      }}>
                      <div class="pitch-search-col">
                        <div class="pitch-search-header-row">
                          <span class="pitch-search-num"
                            >#${item.slideNum}</span
                          >
                          <span
                            class="pitch-badge ${itemBadge.badgeClass}"
                            style="font-size: 0.65rem; padding: 2px 8px;">
                            ${itemBadge.label}
                          </span>
                          <strong class="pitch-search-title"
                            >${item.slideTitle}</strong
                          >
                        </div>
                        ${item.matchedSnippet
                          ? html`<div class="pitch-search-snippet">
                              ${item.matchedSnippet}
                            </div>`
                          : ''}
                      </div>
                      <div
                        style="display: flex; align-items: center; gap: 8px; margin-left: 12px; flex-shrink: 0;">
                        <span class="pitch-search-slug">#${item.slideId}</span>
                        <span
                          class="material-symbols-outlined"
                          style="font-size: 16px; color: #64748b;"
                          >arrow_forward</span
                        >
                      </div>
                    </div>
                  `;
                })}
          </div>

          <div class="pitch-search-footer">
            <span
              ><span class="pitch-kbd">↑</span>
              <span class="pitch-kbd">↓</span> Navigate</span
            >
            <span><span class="pitch-kbd">↵</span> Jump to Slide</span>
            <span><span class="pitch-kbd">ESC</span> Close</span>
            <span
              style="margin-left: auto; color: #64748b; font-family: var(--pitch-font-mono);">
              ${results.length} of ${total} slides
            </span>
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pitch-search-dialog': PitchSearchDialog;
  }
}
