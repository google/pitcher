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
 * @fileoverview Zero-weight client-side conceptual token matcher for Spotlight search.
 * Uses pure in-memory token overlap and synonym expansion without external ML models or weights.
 */

import {type SlideIndexEntry} from './slide_types';

export type SemanticSearchStatus = 'unloaded' | 'loading' | 'ready' | 'error';

const CONCEPT_SYNONYMS: Record<string, string[]> = {
  sync: ['broadcastchannel', 'tab', 'dual', 'screen', 'presenter', 'notes', 'meet'],
  search: ['spotlight', 'index', 'find', 'filter', 'keyboard', 'shortcut'],
  diagram: ['svg', 'architecture', 'flow', 'graph', 'photon', 'nodes', 'edges'],
  code: ['snippet', 'highlight', 'syntax', 'typescript', 'terminal'],
  ai: ['agent', 'maintain', 'refactor', 'declarative', 'lit', 'components'],
  performance: ['idle', 'sleep', 'cpu', 'gpu', 'canvas', '60fps'],
};

export class SemanticSearchService {
  private static instance: SemanticSearchService;
  private status: SemanticSearchStatus = 'ready';
  private listeners = new Set<(status: SemanticSearchStatus) => void>();

  static getInstance(): SemanticSearchService {
    if (!SemanticSearchService.instance) {
      SemanticSearchService.instance = new SemanticSearchService();
    }
    return SemanticSearchService.instance;
  }

  getStatus(): SemanticSearchStatus {
    return this.status;
  }

  subscribe(listener: (status: SemanticSearchStatus) => void): () => void {
    this.listeners.add(listener);
    try {
      listener(this.status);
    } catch (err) {
      this.listeners.delete(listener);
      throw err;
    }
    return () => this.listeners.delete(listener);
  }

  async warm(): Promise<void> {
    if (this.status !== 'ready') {
      this.status = 'ready';
      for (const listener of this.listeners) {
        try {
          listener(this.status);
        } catch (err) {
          console.warn('SemanticSearchService listener error:', err);
        }
      }
    }
  }

  async search(query: string, entries: SlideIndexEntry[]): Promise<Map<string, number>> {
    const scores = new Map<string, number>();
    const rawTokens = query
      .slice(0, 256)
      .toLowerCase()
      .split(/[^a-z0-9_]+/)
      .filter((t) => t.length >= 2);
    if (rawTokens.length === 0) return scores;

    const expanded = new Set<string>(rawTokens);
    for (const tok of rawTokens) {
      for (const [key, syns] of Object.entries(CONCEPT_SYNONYMS)) {
        if (tok === key || syns.includes(tok)) {
          expanded.add(key);
          for (const s of syns) expanded.add(s);
        }
      }
    }

    for (const entry of entries) {
      if (!entry.slideId) continue;
      const baseText =
        entry.searchableText ||
        `${entry.slideTitle} ${entry.category} ${entry.headings.join(' ')} ${entry.notes ?? ''}`.toLowerCase();
      const extraCode = (entry.codeSnippets ?? []).join(' ').toLowerCase();
      const hayTokens = new Set(
        `${baseText} ${extraCode}`.split(/[^a-z0-9_]+/).filter(Boolean),
      );
      let hits = 0;
      for (const tok of expanded) {
        if (hayTokens.has(tok)) hits++;
      }
      if (hits > 0) {
        scores.set(entry.slideId, Math.min(0.98, hits / expanded.size));
      }
    }
    return scores;
  }
}
