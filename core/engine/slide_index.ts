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
 * @fileoverview Slide indexing and keyword/synonym search scoring engine for Pitcher presentations.
 */

import {PitchSlide} from './pitch_slide';
import {getCategoryBadge, type SlideIndexEntry} from './slide_types';

/**
 * Extracts a searchable slide index from DOM slide elements.
 */
export function buildSlideSearchIndex(slides: PitchSlide[]): SlideIndexEntry[] {
  return slides.map((slide, idx) => {
    const slideNum = idx + 1;
    const slideId = slide.slideId || '';
    const slideTitle = slide.slideTitle || '';
    const category = slide.category || 'core';

    const badges = Array.from(
      slide.querySelectorAll('.pitch-badge, .badge-pill, .badge'),
      (el) => el.textContent?.trim() || '',
    ).filter(Boolean);

    const headings = Array.from(
      slide.querySelectorAll(
        'h1, h2, h3, h4, .slide-title, .slide-subtitle, .card-title',
      ),
      (el) => el.textContent?.trim() || '',
    ).filter(Boolean);

    const notes = slide.notes || '';
    const bodyText = slide.innerText || slide.textContent || '';

    const searchableParts = [
      slideNum.toString(),
      `#${slideNum}`,
      slideId,
      `#${slideId}`,
      slideTitle,
      category,
      ...badges,
      ...headings,
      notes,
      bodyText,
    ];

    return {
      index: idx,
      slideNum,
      slideId,
      slideTitle: slideTitle || slideId || `Slide ${slideNum}`,
      category,
      badges,
      headings,
      notes,
      searchableText: searchableParts.join(' ').toLowerCase(),
    };
  });
}

/**
 * Returns true if the query specifies a numeric slide jump (e.g. "7" or "#7").
 */
export function isSlideNumberQuery(query: string): boolean {
  return /^\d+$/.test(query.trim().replace(/^#/, ''));
}

/**
 * Converts a normalized conceptual token overlap score [0, 1] into a percentage [1% - 99%].
 */
export function formatRelevanceScore(similarity: number): number {
  return Math.min(99, Math.max(1, Math.round(similarity * 100)));
}

/**
 * Filters and ranks slide search index entries using keyword and conceptual synonym scoring.
 */
export function filterSlideSearchResults(
  list: SlideIndexEntry[],
  searchQuery: string,
  semanticResultsMap: Map<string, number>,
): SlideIndexEntry[] {
  const q = searchQuery.trim().toLowerCase();
  if (!q) {
    return list;
  }

  const cleanNum = q.replace(/^#/, '');
  const isNum = isSlideNumberQuery(q);
  const targetNum = isNum ? parseInt(cleanNum, 10) : -1;

  const scored: Array<{
    entry: SlideIndexEntry;
    score: number;
  }> = [];

  for (const entry of list) {
    let score = 0;
    let matchedSnippet = '';

    // 1. Direct slide number match (highest priority)
    if (isNum && entry.slideNum === targetNum) {
      score += 1000;
    }

    // 2. Exact or prefix match on slideId (URL slug)
    const idLower = entry.slideId.toLowerCase();
    if (idLower === q) {
      score += 500;
    } else if (idLower.startsWith(q)) {
      score += 300;
    } else if (idLower.includes(q)) {
      score += 150;
    }

    // 3. Title match
    const titleLower = entry.slideTitle.toLowerCase();
    if (titleLower === q) {
      score += 400;
    } else if (titleLower.startsWith(q)) {
      score += 250;
    } else if (titleLower.includes(q)) {
      score += 120;
    }

    // 4. Category match
    const catLower = entry.category.toLowerCase();
    const badgeInfo = getCategoryBadge(entry.category);
    const labelLower = badgeInfo.label.toLowerCase();
    if (catLower === q || labelLower === q) {
      score += 500;
    } else if (catLower.startsWith(q) || labelLower.startsWith(q)) {
      score += 350;
    } else if (catLower.includes(q) || labelLower.includes(q)) {
      score += 180;
    }

    // 5. Badges match
    for (const b of entry.badges || []) {
      if (b && b.toLowerCase().includes(q)) {
        score += 80;
        break;
      }
    }

    // 6. Headings match
    for (const h of entry.headings || []) {
      if (h && h.toLowerCase().includes(q)) {
        score += 50;
        if (!matchedSnippet && !titleLower.includes(q)) {
          matchedSnippet = `Section: ${h}`;
        }
        break;
      }
    }

    // 7. In-slide code snippets match (deep search)
    if (entry.codeSnippets && entry.codeSnippets.length > 0) {
      for (const code of entry.codeSnippets) {
        if (!code) continue;
        const codeLower = code.toLowerCase();
        const matchPos = codeLower.indexOf(q);
        if (matchPos !== -1) {
          score += 45;
          if (!matchedSnippet) {
            const start = Math.max(0, matchPos - 25);
            const end = Math.min(code.length, matchPos + q.length + 45);
            let excerpt = code
              .substring(start, end)
              .replace(/[\r\n\t]+/g, ' ')
              .trim();
            if (start > 0) excerpt = '...' + excerpt;
            if (end < code.length) excerpt = excerpt + '...';
            matchedSnippet = `Code: ${excerpt}`;
          }
          break;
        }
      }
    }

    // 8. Presenter notes match
    if (entry.notes) {
      const notesLower = entry.notes.toLowerCase();
      const matchPos = notesLower.indexOf(q);
      if (matchPos !== -1) {
        score += 35;
        if (!matchedSnippet) {
          const start = Math.max(0, matchPos - 25);
          const end = Math.min(entry.notes.length, matchPos + q.length + 45);
          let excerpt = entry.notes
            .substring(start, end)
            .replace(/[\r\n\t]+/g, ' ')
            .trim();
          if (start > 0) excerpt = '...' + excerpt;
          if (end < entry.notes.length) excerpt = excerpt + '...';
          matchedSnippet = `Notes: ${excerpt}`;
        }
      }
    }

    // 9. Full text content substring match
    const searchable = entry.searchableText || '';
    if (searchable.includes(q)) {
      score += 25;
      if (!matchedSnippet && !titleLower.includes(q) && !idLower.includes(q)) {
        const matchPos = searchable.indexOf(q);
        if (matchPos !== -1) {
          const start = Math.max(0, matchPos - 25);
          const end = Math.min(searchable.length, matchPos + q.length + 45);
          let excerpt = searchable.substring(start, end).trim();
          if (start > 0) excerpt = '...' + excerpt;
          if (end < searchable.length) excerpt = excerpt + '...';
          matchedSnippet = `Content: ${excerpt}`;
        }
      }
    }

    // 10. Conceptual token overlap boost
    if (semanticResultsMap.has(entry.slideId)) {
      const similarity = semanticResultsMap.get(entry.slideId);
      if (typeof similarity === 'number' && !isNaN(similarity)) {
        score += Math.round(similarity * 120);
        if (!matchedSnippet) {
          matchedSnippet = `Concept match (${formatRelevanceScore(similarity)}% overlap)`;
        }
      }
    }

    if (score > 0) {
      scored.push({
        entry: {...entry, matchedSnippet},
        score,
      });
    }
  }

  // 11. Surface conceptual matches with zero verbatim keyword overlap
  if (semanticResultsMap.size > 0) {
    const minCutoff = 0.2;
    for (const entry of list) {
      if (
        !scored.some((s) => s.entry.slideId === entry.slideId) &&
        semanticResultsMap.has(entry.slideId)
      ) {
        const similarity = semanticResultsMap.get(entry.slideId);
        if (typeof similarity === 'number' && similarity >= minCutoff) {
          scored.push({
            entry: {
              ...entry,
              matchedSnippet: `Concept match (${formatRelevanceScore(similarity)}% overlap)`,
            },
            score: Math.round(similarity * 120),
          });
        }
      }
    }
  }

  scored.sort(
    (a, b) => b.score - a.score || a.entry.slideNum - b.entry.slideNum,
  );
  return scored.map((s) => s.entry);
}
