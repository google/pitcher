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

import {LitElement} from 'lit';
import {customElement, property} from 'lit/decorators.js';

/**
 * Category of a slide within the pitch deck presentation hierarchy.
 */
export type SlideCategory =
  | 'strategy'
  | 'architecture'
  | 'hydration'
  | 'ai'
  | 'implementation'
  | 'reliability'
  | 'appendix'
  | 'core'
  | 'demo'
  | (string & {});

/**
 * Visual transition animation style applied when transitioning into a slide.
 */
export type SlideTransition =
  | 'slide-x'
  | 'slide-y'
  | 'fade-scale'
  | 'glass-morph';

/**
 * Lit Web Component representing an individual presentation slide in Pitcher.
 * Supports step-by-step element reveals (`[data-step]`), custom transitions,
 * speaker notes, and category tagging.
 */
@customElement('pitch-slide')
export class PitchSlide extends LitElement {
  @property({type: String}) slideId = '';
  @property({type: String}) slideTitle = '';
  @property({type: String}) category: SlideCategory = 'core';
  @property({type: String}) transition: SlideTransition = 'slide-x';
  @property({type: String}) notes = '';
  @property({type: Number}) currentStep = 0;
  @property({type: Number}) totalSteps = 0;
  @property({type: Boolean, reflect: true}) active = false;

  // Use Light DOM so global Pitcher styles apply directly
  override createRenderRoot() {
    return this;
  }

  override firstUpdated() {
    this.scanSteps();
  }

  /** Scans the slide DOM for [data-step] attributes and counts total steps. */
  scanSteps() {
    const stepElements = this.querySelectorAll('[data-step]');
    let maxStep = 0;
    stepElements.forEach((el) => {
      const stepVal = parseInt(el.getAttribute('data-step') || '0', 10);
      if (stepVal > maxStep) maxStep = stepVal;
    });
    this.totalSteps = maxStep;
    this.updateStepVisibility();
  }

  /** Updates element visibility based on currentStep. */
  updateStepVisibility() {
    const stepElements = this.querySelectorAll('[data-step]');
    stepElements.forEach((el) => {
      const stepVal = parseInt(el.getAttribute('data-step') || '0', 10);
      if (stepVal <= this.currentStep) {
        el.classList.add('revealed');
      } else {
        el.classList.remove('revealed');
      }
    });
  }

  setStep(step: number): boolean {
    if (step < 0) step = 0;
    if (step > this.totalSteps) step = this.totalSteps;
    const changed = this.currentStep !== step;
    this.currentStep = step;
    this.updateStepVisibility();
    return changed;
  }

  nextStep(): boolean {
    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
      this.updateStepVisibility();
      return true;
    }
    return false;
  }

  prevStep(): boolean {
    if (this.currentStep > 0) {
      this.currentStep--;
      this.updateStepVisibility();
      return true;
    }
    return false;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pitch-slide': PitchSlide;
  }
}
