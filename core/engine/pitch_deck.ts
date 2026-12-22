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
 * @fileoverview Lit Web Component orchestrator for Pitcher presentations.
 * Coordinates slide transitions, keyboard controls, multi-tab broadcast sync,
 * hash routing, spotlight search dialog, and full-window presenter console.
 */

import {LitElement, html} from 'lit';
import {customElement, property, state} from 'lit/decorators.js';
import '../components/pitch_ambient_visualizer';
import '../components/pitch_grid_modal';
import {PitchGridModal} from '../components/pitch_grid_modal';
import '../components/pitch_nav_hint';
import '../components/pitch_notes_drawer';
import '../components/pitch_presenter_console';
import '../components/pitch_search_dialog';
import {PitchSearchDialog} from '../components/pitch_search_dialog';
import '../components/pitch_top_bar';
import {PitchController, PitchDeckActions} from './controller';
import {InactivityTracker} from './inactivity_tracker';
import {PitchSlide} from './pitch_slide';
import {PitchRouter} from './router';
import {
  SemanticSearchService,
  type SemanticSearchStatus,
} from './semantic_search';
import {buildSlideSearchIndex} from './slide_index';
import {SlideSyncService, type SlideSyncPayload} from './slide_sync';
import {applySlideTransitions, resolveSlideRoute} from './slide_transitions';
import {
  getCategoryBadge,
  getCategoryCounts,
  getVisualizerState,
  type CategoryBadgeInfo,
  type CategoryCount,
  type SlideIndexEntry,
} from './slide_types';

export {
  getCategoryBadge,
  getCategoryCounts,
  getVisualizerState,
  type CategoryBadgeInfo,
  type CategoryCount,
  type SlideIndexEntry,
};

/**
 * Lit Web Component orchestrator for the entire pitch deck presentation.
 */
@customElement('pitch-deck')
export class PitchDeck extends LitElement implements PitchDeckActions {
  @property({type: String}) deckTitle = 'Pitcher Presentation';
  @property({type: Number}) durationMinutes = 30;
  @property({type: String}) shortLink = '';
  @property({type: Boolean}) hideAllPitches = true;
  @property({attribute: false}) brandLogo: any = null;
  @property({attribute: false}) searchIndex: SlideIndexEntry[] | null = null;

  @state() private activeIndex = 0;
  @state() private isNotesOpen = false;
  @state() private notesMaximized = false;
  @state() private isGridOpen = false;
  @state() private isSearchOpen = false;
  @state() private copiedShortLink = false;
  @state() private semanticStatus: SemanticSearchStatus = 'unloaded';
  @state() private showNavigationHint = false;
  @state() private hasSyncPeers = false;

  private slides: PitchSlide[] = [];
  private internalSearchIndex: SlideIndexEntry[] = [];
  private readonly router = new PitchRouter();
  private controller!: PitchController;
  private readonly semanticService = SemanticSearchService.getInstance();
  private readonly syncService = SlideSyncService.getInstance();
  private syncUnsubscribe?: () => void;
  private semanticUnsubscribe?: () => void;
  private isRouteInitialized = false;
  private hasExplicitInitialHash = false;

  private readonly inactivityTracker = new InactivityTracker({
    shouldShowHint: () =>
      this.activeIndex === 0 &&
      !this.isSearchOpen &&
      !this.isGridOpen &&
      !this.isNotesOpen &&
      !this.notesMaximized,
    onShowHint: () => {
      this.showNavigationHint = true;
      this.requestUpdate();
    },
    onDismissHint: () => {
      if (this.showNavigationHint) {
        this.showNavigationHint = false;
        this.requestUpdate();
      }
    },
  });

  private get gridModal(): PitchGridModal | null {
    return this.querySelector('pitch-grid-modal');
  }

  private get searchDialog(): PitchSearchDialog | null {
    return this.querySelector('pitch-search-dialog');
  }

  private get activeSearchIndex(): SlideIndexEntry[] {
    return this.searchIndex && this.searchIndex.length > 0
      ? this.searchIndex
      : this.internalSearchIndex;
  }

  override createRenderRoot() {
    return this;
  }

  override connectedCallback() {
    super.connectedCallback();
    this.controller = new PitchController(this);
    this.hasExplicitInitialHash = this.router.hasExplicitHash();
    this.router.onRoute((ident) =>
      this.jumpToSlide(resolveSlideRoute(ident, this.slides)),
    );

    this.syncUnsubscribe = this.syncService.subscribe((payload) => {
      this.handleSyncMessage(payload);
    });

    if (this.semanticUnsubscribe) {
      this.semanticUnsubscribe();
    }
    this.semanticUnsubscribe = this.semanticService.subscribe((status) => {
      this.semanticStatus = status;
    });

    this.inactivityTracker.startListening();

    if (typeof window !== 'undefined') {
      const warmFn = () => this.semanticService.warm();
      if ('requestIdleCallback' in window) {
        (window as any).requestIdleCallback(warmFn, {timeout: 4000});
      } else {
        setTimeout(warmFn, 2500);
      }
    }
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.inactivityTracker.stopListening();
    if (this.syncUnsubscribe) {
      this.syncUnsubscribe();
      this.syncUnsubscribe = undefined;
    }
    if (this.semanticUnsubscribe) {
      this.semanticUnsubscribe();
      this.semanticUnsubscribe = undefined;
    }
  }

  override firstUpdated() {
    this.refreshSlideList();
    if (this.activeIndex === 0) {
      this.inactivityTracker.start(5000, 10000);
    }

    try {
      const p = new URLSearchParams(window.location.search);
      if (p.get('grid') === '1') {
        setTimeout(() => {
          this.openGrid();
        }, 100);
      } else if (p.get('search') === '1' || p.has('q')) {
        setTimeout(() => {
          this.openSearch(p.get('q') || '');
        }, 50);
      } else if (
        p.get('notes') === 'max' ||
        p.get('notes') === '1' ||
        p.has('presenter')
      ) {
        this.isNotesOpen = true;
        this.notesMaximized = true;
        this.classList.add('notes-maximized');
      }
    } catch (_) {}

    // Only send sync request if the page was NOT opened via an explicit slide deep link.
    if (!this.hasExplicitInitialHash) {
      setTimeout(() => {
        this.syncService.requestSync();
      }, 150);
    }
  }

  private handleSyncMessage(payload: SlideSyncPayload) {
    this.hasSyncPeers = true;
    if (
      (payload.action === 'GOTO' || payload.action === 'SYNC_RESPONSE') &&
      typeof payload.index === 'number' &&
      payload.index >= 0 &&
      payload.index !== this.activeIndex
    ) {
      // Ignore passive SYNC_RESPONSE if the user opened an explicit slide deep link
      if (payload.action === 'SYNC_RESPONSE' && this.hasExplicitInitialHash) {
        return;
      }
      this.jumpToSlide(payload.index, false);
    } else if (payload.action === 'SYNC_REQUEST') {
      const activeSlide = this.slides[this.activeIndex];
      this.syncService.broadcast(
        'SYNC_RESPONSE',
        this.activeIndex,
        activeSlide?.slideId,
      );
    }
    this.requestUpdate();
  }

  refreshSlideList() {
    this.slides = Array.from(
      this.querySelectorAll('pitch-slide'),
    ) as PitchSlide[];
    this.internalSearchIndex = buildSlideSearchIndex(this.slides);

    if (!this.isRouteInitialized && this.slides.length > 0) {
      this.isRouteInitialized = true;
      const initialRoute = this.router.getInitialRoute();
      if (initialRoute) {
        this.activeIndex = resolveSlideRoute(initialRoute, this.slides);
      }
    }

    this.updateActiveSlide();
  }

  private updateActiveSlide() {
    if (this.slides.length === 0) return;
    this.activeIndex = Math.max(
      0,
      Math.min(this.activeIndex, this.slides.length - 1),
    );
    applySlideTransitions(this.slides, this.activeIndex, this.router);
    if (this.activeIndex !== 0) {
      this.inactivityTracker.dismiss();
    }
    this.requestUpdate();
  }

  // PitchDeckActions Navigation
  next() {
    this.inactivityTracker.dismiss();
    const current = this.slides[this.activeIndex];
    if (current && current.nextStep()) return;
    if (this.activeIndex < this.slides.length - 1) {
      this.jumpToSlide(this.activeIndex + 1, true);
    }
  }

  prev() {
    this.inactivityTracker.dismiss();
    const current = this.slides[this.activeIndex];
    if (current && current.prevStep()) return;
    if (this.activeIndex > 0) {
      this.jumpToSlide(this.activeIndex - 1, true);
    }
  }

  first() {
    this.jumpToSlide(0, true);
  }
  last() {
    this.jumpToSlide(this.slides.length - 1, true);
  }
  jumpToCore() {
    this.jumpToSlide(0, true);
  }
  jumpToAppendix() {
    const idx = this.slides.findIndex((s) => s.category === 'appendix');
    if (idx !== -1) this.jumpToSlide(idx, true);
  }

  jumpToSlide(index: number, broadcast = true) {
    this.inactivityTracker.dismiss();
    if (index >= 0 && index < this.slides.length) {
      this.activeIndex = index;
      this.isGridOpen = false;
      this.isSearchOpen = false;
      this.updateActiveSlide();
      if (broadcast && this.syncService) {
        this.syncService.broadcast(
          'GOTO',
          this.activeIndex,
          this.slides[this.activeIndex]?.slideId,
        );
      }
    }
  }

  handleNumberKey(num: number) {
    const targetIdx = num - 1;
    if (targetIdx >= 0 && targetIdx < this.slides.length) {
      this.jumpToSlide(targetIdx);
    }
  }

  // PitchDeckActions Modals
  toggleNotes() {
    this.isNotesOpen = !this.isNotesOpen;
    if (!this.isNotesOpen && this.notesMaximized) {
      this.notesMaximized = false;
      this.classList.remove('notes-maximized');
    }
    this.requestUpdate();
  }

  toggleNotesMaximized() {
    this.notesMaximized = !this.notesMaximized;
    if (this.notesMaximized) {
      this.isNotesOpen = true;
      this.isGridOpen = false;
      this.isSearchOpen = false;
      this.classList.add('notes-maximized');
    } else {
      this.classList.remove('notes-maximized');
    }
    this.requestUpdate();
  }

  isNotesMaximized(): boolean {
    return this.notesMaximized;
  }

  openPresenterWindow() {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('notes', 'max');
    window.open(
      url.toString(),
      '_blank',
      'width=1200,height=850,menubar=no,toolbar=no,location=no,status=no',
    );
  }

  isGridActive(): boolean {
    return this.isGridOpen;
  }
  toggleGrid() {
    this.isGridOpen ? this.gridCancel() : this.openGrid();
  }
  openGrid() {
    this.isGridOpen = true;
    this.isSearchOpen = false;
    this.requestUpdate();
  }
  gridNext() {
    this.gridModal?.gridNext();
  }
  gridPrev() {
    this.gridModal?.gridPrev();
  }
  gridDown() {
    this.gridModal?.gridDown();
  }
  gridUp() {
    this.gridModal?.gridUp();
  }
  gridCommit() {
    this.gridModal?.gridCommit();
  }
  gridCancel() {
    this.isGridOpen = false;
    this.requestUpdate();
  }

  isSearchActive(): boolean {
    return this.isSearchOpen;
  }
  openSearch(q = '') {
    this.isSearchOpen = true;
    this.isGridOpen = false;
    this.searchDialog?.open(q);
    this.requestUpdate();
  }
  closeSearch() {
    this.isSearchOpen = false;
    this.requestUpdate();
  }
  toggleSearch() {
    this.isSearchOpen ? this.closeSearch() : this.openSearch();
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  toggleMedia() {
    const current = this.slides[this.activeIndex];
    const media = current?.querySelector('pitch-media') as any;
    if (media && typeof media.togglePlay === 'function') media.togglePlay();
  }

  resetTimer() {
    const timer = this.querySelector('pitch-timer') as any;
    if (timer && typeof timer.reset === 'function') timer.reset();
  }

  private copyShortLink() {
    if (!this.shortLink || !navigator.clipboard) return;
    const url = this.shortLink.startsWith('http')
      ? this.shortLink
      : 'http://' + this.shortLink;
    navigator.clipboard.writeText(url);
    this.copiedShortLink = true;
    setTimeout(() => {
      this.copiedShortLink = false;
      this.requestUpdate();
    }, 2000);
    this.requestUpdate();
  }

  override render() {
    const total = this.slides.length || 1;
    const current = this.activeIndex + 1;
    const progressPercent = (current / total) * 100;
    const activeSlide = this.slides[this.activeIndex] || null;
    const activeBadge = getCategoryBadge(activeSlide?.category);
    const nextSlide =
      this.activeIndex + 1 < this.slides.length
        ? this.slides[this.activeIndex + 1]
        : null;

    return html`
      <pitch-ambient-visualizer
        .state=${getVisualizerState(activeSlide?.category)}>
      </pitch-ambient-visualizer>

      <pitch-top-bar
        .deckTitle=${this.deckTitle}
        .brandLogo=${this.brandLogo}
        .shortLink=${this.shortLink}
        .hideAllPitches=${this.hideAllPitches}
        .copiedShortLink=${this.copiedShortLink}
        .categoryLabel=${activeBadge.label}
        .categoryBadgeClass=${activeBadge.badgeClass}
        .currentIndex=${this.activeIndex}
        .totalSlides=${total}
        .isSearchOpen=${this.isSearchOpen}
        .isGridOpen=${this.isGridOpen}
        .isNotesOpen=${this.isNotesOpen}
        .durationMinutes=${this.durationMinutes}
        @toggle-search=${() => {
          this.toggleSearch();
        }}
        @toggle-grid=${() => {
          this.toggleGrid();
        }}
        @toggle-notes=${() => {
          this.toggleNotes();
        }}
        @toggle-fullscreen=${() => {
          this.toggleFullscreen();
        }}
        @prev-slide=${() => {
          this.prev();
        }}
        @next-slide=${() => {
          this.next();
        }}
        @copy-shortlink=${() => {
          this.copyShortLink();
        }}>
      </pitch-top-bar>

      <main class="slide-viewport">
        <slot></slot>
      </main>

      <div class="pitch-progress-track">
        <div
          class="pitch-progress-bar"
          style="width: ${progressPercent}%;"></div>
      </div>

      <pitch-notes-drawer
        .isOpen=${this.isNotesOpen}
        .activeSlide=${activeSlide}
        .currentIndex=${this.activeIndex}
        .durationMinutes=${this.durationMinutes}
        @toggle-maximize=${() => {
          this.toggleNotesMaximized();
        }}
        @popout-window=${() => {
          this.openPresenterWindow();
        }}
        @close-notes=${() => {
          this.toggleNotes();
        }}>
      </pitch-notes-drawer>

      ${this.notesMaximized
        ? html`
            <pitch-presenter-console
              .deckTitle=${this.deckTitle}
              .brandLogo=${this.brandLogo}
              .hasSyncPeers=${this.hasSyncPeers}
              .durationMinutes=${this.durationMinutes}
              .isSearchOpen=${this.isSearchOpen}
              .isGridOpen=${this.isGridOpen}
              .currentIndex=${this.activeIndex}
              .totalSlides=${total}
              .activeSlide=${activeSlide}
              .nextSlide=${nextSlide}
              @toggle-search=${() => {
                this.toggleSearch();
              }}
              @toggle-grid=${() => {
                this.toggleGrid();
              }}
              @prev-slide=${() => {
                this.prev();
              }}
              @next-slide=${() => {
                this.next();
              }}
              @exit-console=${() => {
                this.toggleNotesMaximized();
              }}>
            </pitch-presenter-console>
          `
        : ''}

      <pitch-grid-modal
        .isOpen=${this.isGridOpen}
        .slides=${this.slides}
        .activeIndex=${this.activeIndex}
        .categoryCounts=${getCategoryCounts(this.slides)}
        @select-slide=${(e: CustomEvent<{index: number}>) => {
          this.jumpToSlide(e.detail.index);
        }}
        @close=${() => {
          this.gridCancel();
        }}>
      </pitch-grid-modal>

      <pitch-search-dialog
        .isOpen=${this.isSearchOpen}
        .searchIndex=${this.activeSearchIndex}
        .semanticStatus=${this.semanticStatus}
        .totalSlides=${total}
        @select-slide=${(e: CustomEvent<{index: number}>) => {
          this.jumpToSlide(e.detail.index);
        }}
        @close=${() => {
          this.closeSearch();
        }}>
      </pitch-search-dialog>

      <pitch-nav-hint
        .visible=${this.showNavigationHint}
        @dismiss=${() => {
          this.inactivityTracker.dismiss();
        }}>
      </pitch-nav-hint>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pitch-deck': PitchDeck;
  }
}
