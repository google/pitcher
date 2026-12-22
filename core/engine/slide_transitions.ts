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
 * @fileoverview Slide transition management and hash route resolution helpers for Pitcher.
 */

import {PitchSlide} from './pitch_slide';
import {PitchRouter} from './router';

/**
 * Applies transition animations and updates active/prev/next state on slide DOM elements.
 */
export function applySlideTransitions(
  slides: PitchSlide[],
  activeIndex: number,
  router: PitchRouter,
): void {
  if (slides.length === 0) return;

  const safeIndex = Math.max(0, Math.min(activeIndex, slides.length - 1));

  slides.forEach((slide, idx) => {
    const container = slide.querySelector('.pitch-slide-container') || slide;
    container.classList.remove(
      'active',
      'prev',
      'next',
      'transition-slide-x',
      'transition-slide-y',
      'transition-fade-scale',
      'transition-glass-morph',
    );

    const trans = slide.transition || 'slide-x';
    container.classList.add(`transition-${trans}`);

    if (idx === safeIndex) {
      container.classList.add('active');
      slide.active = true;
    } else if (idx < safeIndex) {
      container.classList.add('prev');
      slide.active = false;
    } else {
      container.classList.add('next');
      slide.active = false;
    }
  });

  const activeSlide = slides[safeIndex];
  if (activeSlide) {
    const slug = activeSlide.slideId || (safeIndex + 1).toString();
    router.updateHash(slug);
  }
}

/**
 * Resolves a route identifier (slideId, numeric index, or hash string) to a 0-based slide index.
 */
export function resolveSlideRoute(
  ident: string | number,
  slides: PitchSlide[],
): number {
  if (slides.length === 0) return 0;
  if (typeof ident === 'number') {
    return Math.max(0, Math.min(ident - 1, slides.length - 1));
  }

  const rawClean = ident.trim().replace(/^#/, '');
  const clean = rawClean.split('?')[0].split('&')[0].trim().toLowerCase();
  if (!clean) return 0;
  const normalizedClean = clean.replace(/[-_]/g, '');

  // 1. Exact case-insensitive match by slideId (e.g. "getting-started")
  let idIdx = slides.findIndex((s) => {
    const sId = (s.slideId || s.getAttribute('slideId') || '')
      .trim()
      .toLowerCase();
    return sId === clean;
  });
  if (idIdx !== -1) {
    return idIdx;
  }

  // 2. Normalized match (ignoring dashes and underscores, e.g. "gettingstarted")
  idIdx = slides.findIndex((s) => {
    const sId = (s.slideId || s.getAttribute('slideId') || '')
      .trim()
      .toLowerCase()
      .replace(/[-_]/g, '');
    return sId !== '' && sId === normalizedClean;
  });
  if (idIdx !== -1) {
    return idIdx;
  }

  // 3. Match by numeric index (1-based, e.g. "12")
  if (/^\d+$/.test(clean)) {
    const num = parseInt(clean, 10);
    if (!isNaN(num) && num >= 1 && num <= slides.length) {
      return num - 1;
    }
  }

  return 0;
}
