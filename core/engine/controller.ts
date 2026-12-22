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
 * Pitcher Keyboard & Presentation Controller
 */

/**
 * Action delegate interface implemented by presentation deck controllers.
 * Defines navigation, modal toggling, timer management, and playback commands.
 */
export interface PitchDeckActions {
  /** Advances to the next step or slide. */
  next(): void;
  /** Goes back to the previous step or slide. */
  prev(): void;
  /** Jumps to the first slide in the deck. */
  first(): void;
  /** Jumps to the last slide in the deck. */
  last(): void;
  /** Toggles presenter notes and timer drawer. */
  toggleNotes(): void;
  /** Toggles maximized full-window presenter notes mode. */
  toggleNotesMaximized(): void;
  /** Returns whether notes are currently in maximized presenter mode. */
  isNotesMaximized(): boolean;
  /** Toggles the visual overview grid modal. */
  toggleGrid(): void;
  /** Toggles browser fullscreen presentation mode. */
  toggleFullscreen(): void;
  /** Toggles video or media playback on the active slide. */
  toggleMedia(): void;
  /** Resets the presentation countdown timer. */
  resetTimer(): void;
  /** Jumps directly to the start of the core narrative. */
  jumpToCore(): void;
  /** Jumps directly to the start of the appendix section. */
  jumpToAppendix(): void;
  /** Jumps to a specific 0-based slide index. */
  jumpToSlide(index: number): void;

  /** Grid navigation actions */
  isGridActive(): boolean;
  gridDown(): void;
  gridUp(): void;
  gridNext(): void;
  gridPrev(): void;
  gridCommit(): void;
  gridCancel(): void;

  /** Search & quick-jump dialog actions */
  isSearchActive(): boolean;
  openSearch(initialQuery?: string): void;
  closeSearch(): void;
  toggleSearch(): void;

  /** Numeric key navigation (1-9) */
  handleNumberKey(num: number): void;
}

/**
 * Global input controller for Pitcher presentations.
 * Binds keyboard shortcuts and touch swipe gestures to pitch deck actions.
 */
export class PitchController {
  private readonly actions: PitchDeckActions;

  constructor(actions: PitchDeckActions) {
    this.actions = actions;
    this.initKeyboard();
    this.initTouch();
  }

  private initKeyboard() {
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      // When Search Dialog is actively open, let the search input handle typing
      if (this.actions.isSearchActive()) {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.actions.closeSearch();
        }
        return;
      }

      // Check if user is typing in a non-search form control
      const targetEl = e.target as HTMLElement;
      const tag = targetEl?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') {
        if (targetEl.classList.contains('pitch-search-input')) {
          targetEl.blur();
          if (typeof window !== 'undefined') {
            window.focus();
          }
        } else {
          return;
        }
      }

      // When Grid View is open, handle grid navigation
      if (this.actions.isGridActive()) {
        switch (e.key) {
          case 'ArrowRight':
            e.preventDefault();
            this.actions.gridNext();
            break;

          case 'ArrowLeft':
            e.preventDefault();
            this.actions.gridPrev();
            break;

          case 'ArrowDown':
            e.preventDefault();
            this.actions.gridDown();
            break;

          case 'ArrowUp':
            e.preventDefault();
            this.actions.gridUp();
            break;

          case 'Enter':
          case ' ':
            e.preventDefault();
            this.actions.gridCommit();
            break;

          case 'Escape':
          case 'g':
          case 'G':
            e.preventDefault();
            this.actions.gridCancel();
            break;

          default:
            if (e.key >= '1' && e.key <= '9') {
              e.preventDefault();
              const slideNum = parseInt(e.key, 10);
              this.actions.handleNumberKey(slideNum);
            }
            break;
        }
        return;
      }

      // Normal Presentation Mode
      switch (e.key) {
        case '/':
          e.preventDefault();
          this.actions.openSearch();
          break;

        case 'ArrowRight':
        case ' ':
        case 'PageDown':
          e.preventDefault();
          this.actions.next();
          break;

        case 'ArrowLeft':
        case 'PageUp':
          e.preventDefault();
          this.actions.prev();
          break;

        case 'ArrowDown':
          e.preventDefault();
          this.actions.next();
          break;

        case 'ArrowUp':
          e.preventDefault();
          this.actions.prev();
          break;

        case 'Home':
          e.preventDefault();
          this.actions.first();
          break;

        case 'End':
          e.preventDefault();
          this.actions.last();
          break;

        case 'n':
        case 'N':
          e.preventDefault();
          this.actions.toggleNotes();
          break;

        case 'g':
        case 'G':
          e.preventDefault();
          this.actions.toggleGrid();
          break;

        case 'f':
        case 'F':
          e.preventDefault();
          this.actions.toggleFullscreen();
          break;

        case 'p':
        case 'P':
          e.preventDefault();
          this.actions.toggleMedia();
          break;

        case 't':
        case 'T':
          e.preventDefault();
          this.actions.resetTimer();
          break;

        case 'a':
        case 'A':
          e.preventDefault();
          this.actions.jumpToAppendix();
          break;

        case 'm':
        case 'M':
          e.preventDefault();
          this.actions.toggleNotesMaximized();
          break;

        case 'Escape':
          if (this.actions.isNotesMaximized()) {
            e.preventDefault();
            this.actions.toggleNotesMaximized();
          }
          break;

        default:
          if (e.key >= '1' && e.key <= '9') {
            const slideNum = parseInt(e.key, 10);
            this.actions.handleNumberKey(slideNum);
          }
          break;
      }
    });
  }

  private initTouch() {
    let touchStartX = 0;
    let touchEndX = 0;

    window.addEventListener(
      'touchstart',
      (e: TouchEvent) => {
        touchStartX = e.changedTouches[0].screenX;
      },
      {passive: true},
    );

    window.addEventListener(
      'touchend',
      (e: TouchEvent) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchEndX - touchStartX;
        if (diff < -50) {
          this.actions.next();
        } else if (diff > 50) {
          this.actions.prev();
        }
      },
      {passive: true},
    );
  }
}
