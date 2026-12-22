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
 * @fileoverview Inactivity navigation hint toast component for Pitcher presentations.
 */

import {LitElement, html} from 'lit';
import {customElement, property} from 'lit/decorators.js';

/**
 * Toast hint displayed after 5 seconds of inactivity on the opening slide
 * to guide first-time viewers on keyboard and touch navigation.
 */
@customElement('pitch-nav-hint')
export class PitchNavHint extends LitElement {
  @property({type: Boolean}) visible = false;

  override createRenderRoot() {
    return this;
  }

  private handleDismiss(e: Event) {
    e.stopPropagation();
    this.dispatchEvent(
      new CustomEvent('dismiss', {bubbles: true, composed: true}),
    );
  }

  override render() {
    return html`
      <div
        class="pitch-nav-hint-toast ${this.visible ? 'visible' : ''}"
        @click=${this.handleDismiss}>
        <span
          class="material-symbols-outlined"
          style="font-size: 24px; color: #38bdf8;"
          >tips_and_updates</span
        >
        <span>
          Press <span class="pitch-kbd">Space</span> or
          <span class="pitch-kbd">→</span>, or click top
          <span class="pitch-kbd">›</span> to advance
        </span>
        <button
          class="pitch-toast-close"
          @click=${this.handleDismiss}
          title="Dismiss hint">
          <span class="material-symbols-outlined" style="font-size: 18px;"
            >close</span
          >
        </button>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pitch-nav-hint': PitchNavHint;
  }
}
