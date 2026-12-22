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
 * @fileoverview Presentation countdown timer and slide duration tracker component.
 * Features total time budgeting, slide-specific duration tracking, recommended time
 * calculation with progress bar, start/pause/reset controls, and localStorage persistence.
 */

import {html, LitElement, PropertyValues} from 'lit';
import {customElement, property, state} from 'lit/decorators.js';
import {
  calculateRecommendedSeconds,
  formatTimeMinutesSeconds,
} from '../engine/talking_points';

const STORAGE_KEY_DURATION = 'pitcher_presentation_duration_minutes';
const DURATION_PRESETS = [15, 20, 25, 30, 45, 60];

/**
 * Lit Web Component providing an interactive presentation timer with:
 * 1. Configurable total session target (persisted in localStorage, default 30m)
 * 2. Start / Pause / Reset controls
 * 3. Slide-specific elapsed timer (auto-resetting on slide changes)
 * 4. Slide recommended time progress bar based on speaker talking points
 */
@customElement('pitch-timer')
export class PitchTimer extends LitElement {
  @property({type: Number}) durationMinutes = 30;
  @property({type: Number}) currentIndex = 0;
  @property({type: String}) activeSlideNotes = '';
  @property({type: Boolean}) compact = false;

  @state() private targetMinutes = 30;
  @state() private totalSecondsElapsed = 0;
  @state() private slideSecondsElapsed = 0;
  @state() private isRunning = false;
  @state() private showPresetMenu = false;

  private intervalId: number | null = null;

  override createRenderRoot() {
    return this;
  }

  override connectedCallback() {
    super.connectedCallback();
    this.loadSavedDuration();
    this.start();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.stop();
  }

  override willUpdate(changedProps: PropertyValues) {
    if (
      changedProps.has('currentIndex') &&
      changedProps.get('currentIndex') !== undefined
    ) {
      // User navigated to a new slide: reset current slide timer
      this.slideSecondsElapsed = 0;
    }
    if (
      changedProps.has('durationMinutes') &&
      this.durationMinutes !== this.targetMinutes
    ) {
      if (
        typeof window !== 'undefined' &&
        !window.localStorage.getItem(STORAGE_KEY_DURATION)
      ) {
        this.targetMinutes = this.durationMinutes;
      }
    }
  }

  private loadSavedDuration() {
    if (typeof window === 'undefined') return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_DURATION);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (parsed > 0 && parsed <= 180) {
          this.targetMinutes = parsed;
          return;
        }
      }
    } catch (_) {}
    this.targetMinutes = this.durationMinutes || 30;
  }

  private setDuration(mins: number) {
    this.targetMinutes = mins;
    this.showPresetMenu = false;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY_DURATION, String(mins));
      } catch (_) {}
    }
    this.requestUpdate();
  }

  start() {
    if (this.intervalId) return;
    this.isRunning = true;
    this.intervalId = window.setInterval(() => {
      this.totalSecondsElapsed++;
      this.slideSecondsElapsed++;
    }, 1000);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
  }

  toggleRunning() {
    this.isRunning ? this.stop() : this.start();
  }

  reset() {
    this.totalSecondsElapsed = 0;
    this.slideSecondsElapsed = 0;
    this.requestUpdate();
  }

  override render() {
    const totalTargetSeconds = this.targetMinutes * 60;
    const totalRemaining = Math.max(
      0,
      totalTargetSeconds - this.totalSecondsElapsed,
    );
    const isTotalOvertime = this.totalSecondsElapsed > totalTargetSeconds;

    const formattedRemaining = formatTimeMinutesSeconds(totalRemaining);
    const formattedSlideElapsed = formatTimeMinutesSeconds(
      this.slideSecondsElapsed,
    );

    const {seconds: recommendedSecs, formatted: formattedRecommended} =
      calculateRecommendedSeconds(this.activeSlideNotes);

    const slideProgressPercent = Math.min(
      100,
      Math.round((this.slideSecondsElapsed / (recommendedSecs || 1)) * 100),
    );
    const isSlideOvertime = this.slideSecondsElapsed > recommendedSecs;

    let slideBarClass = 'pitch-timer-bar-normal';
    if (isSlideOvertime) {
      slideBarClass = 'pitch-timer-bar-overtime';
    } else if (slideProgressPercent >= 80) {
      slideBarClass = 'pitch-timer-bar-caution';
    }

    if (this.compact) {
      return html`
        <div class="pitch-timer-compact-card">
          <!-- Control Row -->
          <div class="pitch-timer-compact-controls">
            <button
              class="pitch-timer-ctrl-btn ${this.isRunning ? 'running' : ''}"
              @click=${() => {
                this.toggleRunning();
              }}
              title="${this.isRunning ? 'Pause Timer' : 'Start Timer'}">
              <span class="material-symbols-outlined" style="font-size: 15px;">
                ${this.isRunning ? 'pause' : 'play_arrow'}
              </span>
              <span>${this.isRunning ? 'Pause' : 'Start'}</span>
            </button>

            <button
              class="pitch-timer-ctrl-btn"
              @click=${() => {
                this.reset();
              }}
              title="Reset Timers to 00:00">
              <span class="material-symbols-outlined" style="font-size: 14px;"
                >replay</span
              >
              <span>Reset</span>
            </button>

            <div style="position: relative; margin-left: auto;">
              <button
                class="pitch-timer-duration-badge"
                @click=${() => {
                  this.showPresetMenu = !this.showPresetMenu;
                }}
                title="Change Total Presentation Duration Target">
                <span>Target: ${this.targetMinutes}m</span>
                <span class="material-symbols-outlined" style="font-size: 13px;"
                  >arrow_drop_down</span
                >
              </button>

              ${this.showPresetMenu
                ? html`
                    <div class="pitch-timer-preset-menu">
                      ${DURATION_PRESETS.map(
                        (p) => html`
                          <button
                            class="pitch-timer-preset-item ${this
                              .targetMinutes === p
                              ? 'active'
                              : ''}"
                            @click=${() => {
                              this.setDuration(p);
                            }}>
                            ${p} min
                          </button>
                        `,
                      )}
                    </div>
                  `
                : ''}
            </div>
          </div>

          <!-- Time Displays Grid -->
          <div class="pitch-timer-metrics-grid">
            <!-- Total Presentation Clock -->
            <div class="pitch-timer-metric">
              <span class="pitch-timer-metric-label">
                ${isTotalOvertime ? 'Overtime' : 'Time Remaining'}
              </span>
              <span
                class="pitch-timer-metric-val ${isTotalOvertime
                  ? 'red'
                  : totalRemaining < 300
                    ? 'amber'
                    : ''}">
                ${formattedRemaining}
              </span>
            </div>

            <!-- Slide Specific Clock -->
            <div class="pitch-timer-metric">
              <div
                style="display: flex; justify-content: space-between; align-items: center;">
                <span class="pitch-timer-metric-label">This Slide</span>
                <span class="pitch-timer-metric-rec"
                  >Target: ${formattedRecommended}</span
                >
              </div>
              <span
                class="pitch-timer-metric-val ${isSlideOvertime
                  ? 'red'
                  : slideProgressPercent >= 80
                    ? 'amber'
                    : 'cyan'}">
                ${formattedSlideElapsed}
              </span>
            </div>
          </div>

          <!-- Slide Progress Bar -->
          <div
            class="pitch-timer-progress-track"
            title="Slide Time Progress: ${formattedSlideElapsed} / ${formattedRecommended}">
            <div
              class="pitch-timer-progress-fill ${slideBarClass}"
              style="width: ${slideProgressPercent}%;">
            </div>
          </div>
        </div>
      `;
    }

    // Full Presenter Console Layout
    return html`
      <div class="pitch-timer-console-widget">
        <!-- Controls & Target Preset Selector -->
        <div class="pitch-timer-ctrl-group">
          <button
            class="pitch-timer-ctrl-btn ${this.isRunning ? 'running' : ''}"
            @click=${() => {
              this.toggleRunning();
            }}
            title="${this.isRunning ? 'Pause Timer' : 'Start Timer'}">
            <span class="material-symbols-outlined" style="font-size: 16px;">
              ${this.isRunning ? 'pause' : 'play_arrow'}
            </span>
            <span>${this.isRunning ? 'Pause' : 'Start'}</span>
          </button>

          <button
            class="pitch-timer-ctrl-btn"
            @click=${() => {
              this.reset();
            }}
            title="Reset Timers to 00:00">
            <span class="material-symbols-outlined" style="font-size: 15px;"
              >replay</span
            >
            <span>Reset</span>
          </button>

          <div style="position: relative;">
            <button
              class="pitch-timer-duration-badge"
              @click=${() => {
                this.showPresetMenu = !this.showPresetMenu;
              }}
              title="Set Target Presentation Duration">
              <span>Target: ${this.targetMinutes}m</span>
              <span class="material-symbols-outlined" style="font-size: 13px;"
                >arrow_drop_down</span
              >
            </button>

            ${this.showPresetMenu
              ? html`
                  <div class="pitch-timer-preset-menu">
                    ${DURATION_PRESETS.map(
                      (p) => html`
                        <button
                          class="pitch-timer-preset-item ${this
                            .targetMinutes === p
                            ? 'active'
                            : ''}"
                          @click=${() => {
                            this.setDuration(p);
                          }}>
                          ${p} min
                        </button>
                      `,
                    )}
                  </div>
                `
              : ''}
          </div>
        </div>

        <!-- Total Deck Clock -->
        <div class="pitch-timer-console-clock">
          <span class="pitch-timer-console-label">
            ${isTotalOvertime ? 'OVERTIME' : 'SESSION REMAINING'}
          </span>
          <span
            class="pitch-timer-console-value ${isTotalOvertime
              ? 'red'
              : totalRemaining < 300
                ? 'amber'
                : ''}">
            ${formattedRemaining}
          </span>
        </div>

        <!-- Current Slide Clock & Target -->
        <div class="pitch-timer-console-slide-card">
          <div class="pitch-timer-slide-header">
            <span class="pitch-timer-console-label">THIS SLIDE</span>
            <span class="pitch-timer-rec-label"
              >Target: ${formattedRecommended}</span
            >
          </div>
          <div class="pitch-timer-slide-row">
            <span
              class="pitch-timer-console-value ${isSlideOvertime
                ? 'red'
                : slideProgressPercent >= 80
                  ? 'amber'
                  : 'cyan'}">
              ${formattedSlideElapsed}
            </span>
            <div
              class="pitch-timer-progress-track"
              title="Slide Progress: ${slideProgressPercent}%">
              <div
                class="pitch-timer-progress-fill ${slideBarClass}"
                style="width: ${slideProgressPercent}%;">
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pitch-timer': PitchTimer;
  }
}
