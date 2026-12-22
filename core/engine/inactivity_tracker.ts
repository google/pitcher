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
 * @fileoverview Inactivity detection and navigation hint trigger service for Pitcher.
 */

export interface InactivityTrackerCallbacks {
  shouldShowHint: () => boolean;
  onShowHint: () => void;
  onDismissHint: () => void;
}

/**
 * Tracks viewer activity on the initial presentation slide and triggers a navigation hint
 * toast after 5 seconds of idle time.
 */
export class InactivityTracker {
  private inactivityTimer: any = null;
  private hintHideTimer: any = null;
  private isListening = false;

  constructor(private readonly callbacks: InactivityTrackerCallbacks) {}

  private readonly handleUserActivity = () => {
    this.dismiss();
  };

  startListening(): void {
    if (this.isListening) return;
    this.isListening = true;
    window.addEventListener('keydown', this.handleUserActivity, {
      passive: true,
    });
    window.addEventListener('touchstart', this.handleUserActivity, {
      passive: true,
    });
  }

  stopListening(): void {
    if (!this.isListening) return;
    this.isListening = false;
    window.removeEventListener('keydown', this.handleUserActivity);
    window.removeEventListener('touchstart', this.handleUserActivity);
    this.clearTimers();
  }

  start(delayMs = 5000, displayDurationMs = 10000): void {
    this.clearTimers();
    if (!this.callbacks.shouldShowHint()) return;

    this.inactivityTimer = setTimeout(() => {
      if (this.callbacks.shouldShowHint()) {
        this.callbacks.onShowHint();
        this.hintHideTimer = setTimeout(() => {
          this.callbacks.onDismissHint();
        }, displayDurationMs);
      }
    }, delayMs);
  }

  dismiss(): void {
    this.callbacks.onDismissHint();
    this.clearTimers();
  }

  clearTimers(): void {
    if (this.inactivityTimer) {
      clearTimeout(this.inactivityTimer);
      this.inactivityTimer = null;
    }
    if (this.hintHideTimer) {
      clearTimeout(this.hintHideTimer);
      this.hintHideTimer = null;
    }
  }
}
