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
 * Pitcher Hash Router
 * Synchronizes URL hash with active slide index and semantic slugs.
 */

/**
 * Callback signature invoked when a hash route change occurs.
 *
 * @param slideIdentifier Semantic slug or 1-based numerical index of the target slide.
 */
export interface RouteChangeCallback {
  (slideIdentifier: string | number): void;
}

/**
 * Hash router for deep-linking and state synchronization in Pitcher.
 * Keeps URL hash in sync with the current slide identifier without reloading.
 */
export class PitchRouter {
  private readonly callbacks: RouteChangeCallback[] = [];

  constructor() {
    window.addEventListener('hashchange', () => {
      this.handleHashChange();
    });
  }

  onRoute(cb: RouteChangeCallback) {
    this.callbacks.push(cb);
  }

  /** Check if URL has an explicit slide hash (non-empty and not '1') */
  hasExplicitHash(): boolean {
    if (typeof window === 'undefined' || !window.location.hash) return false;
    const clean = window.location.hash.replace(/^#/, '').trim();
    return clean !== '' && clean !== '1';
  }

  /** Read current hash from URL */
  getInitialRoute(): string {
    if (typeof window === 'undefined') return '1';
    const hash = window.location.hash.replace(/^#/, '').trim();
    return hash || '1';
  }

  /** Update URL hash without triggering full reload */
  updateHash(identifier: string | number) {
    if (typeof window === 'undefined') return;
    const newHash = `#${identifier}`;
    if (window.location.hash !== newHash) {
      window.history.replaceState(null, '', newHash);
    }
  }

  private handleHashChange() {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash.replace(/^#/, '').trim();
    if (hash) {
      this.callbacks.forEach((cb) => {
        cb(hash);
      });
    }
  }
}
