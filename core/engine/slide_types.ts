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
 * @fileoverview Domain types and category badge metadata helpers for Pitcher presentations.
 */

/**
 * Search and quick-jump index entry for a presentation slide.
 */
export interface SlideIndexEntry {
  index: number;
  slideNum: number;
  slideId: string;
  slideTitle: string;
  category: string;
  badges: string[];
  headings: string[];
  notes?: string;
  codeSnippets?: string[];
  searchableText: string;
  matchedSnippet?: string;
}

/**
 * Display metadata for slide topic category badges.
 */
export interface CategoryBadgeInfo {
  label: string;
  badgeClass: string;
}

/**
 * Aggregated slide count per topic category.
 */
export interface CategoryCount {
  category: string;
  count: number;
  info: CategoryBadgeInfo;
}

/**
 * Maps a category slug to a human-readable badge label and theme CSS class.
 */
export function getCategoryBadge(category?: string): CategoryBadgeInfo {
  const cat = (category || '').toLowerCase().trim();
  switch (cat) {
    case 'strategy':
    case 'vision':
    case 'strategic vision':
      return {label: 'STRATEGY', badgeClass: 'pitch-badge-amber'};
    case 'architecture':
      return {label: 'ARCHITECTURE', badgeClass: 'pitch-badge-cyan'};
    case 'hydration':
    case 'data':
    case 'data & cache':
    case 'data flow':
      return {label: 'HYDRATION', badgeClass: 'pitch-badge-blue'};
    case 'ai':
    case 'cognition':
    case 'ai & flows':
    case 'ai & cognition':
      return {label: 'AI & COGNITION', badgeClass: 'pitch-badge-purple'};
    case 'implementation':
    case 'engineering':
      return {label: 'IMPLEMENTATION', badgeClass: 'pitch-badge-emerald'};
    case 'reliability':
    case 'sre':
      return {label: 'RELIABILITY', badgeClass: 'pitch-badge-rose'};
    case 'appendix':
      return {label: 'APPENDIX', badgeClass: 'pitch-badge-slate'};
    case 'demo':
      return {label: 'DEMO', badgeClass: 'pitch-badge-emerald'};
    case 'core':
    default:
      return {
        label: (cat || 'CORE').toUpperCase(),
        badgeClass: 'pitch-badge-cyan',
      };
  }
}

/**
 * Computes aggregated slide counts and metadata per topic category.
 */
export function getCategoryCounts(
  slides: Array<{category?: string}>,
): CategoryCount[] {
  const map = new Map<string, number>();
  for (const s of slides) {
    const cat = (s.category || 'core').toLowerCase().trim();
    map.set(cat, (map.get(cat) || 0) + 1);
  }
  const result: CategoryCount[] = [];
  for (const [cat, count] of map.entries()) {
    result.push({
      category: cat,
      count,
      info: getCategoryBadge(cat),
    });
  }
  return result;
}

/**
 * Determines ambient background visualizer mode corresponding to topic category.
 */
export function getVisualizerState(
  category?: string,
): 'idle' | 'thinking' | 'execution' | 'waiting' {
  const cat = (category || '').toLowerCase().trim();
  switch (cat) {
    case 'ai':
    case 'cognition':
    case 'ai & flows':
    case 'ai & cognition':
    case 'appendix':
      return 'thinking';
    case 'implementation':
    case 'engineering':
    case 'demo':
      return 'execution';
    case 'hydration':
    case 'data':
    case 'reliability':
    case 'sre':
      return 'waiting';
    case 'strategy':
    case 'vision':
    case 'architecture':
    default:
      return 'idle';
  }
}
