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
 * @fileoverview Pure engine for parsing, styling, and rendering structured speaker
 * talking points with keyword highlighting and recommended duration budgeting.
 */

import {html, TemplateResult} from 'lit';

export interface TalkingPointToken {
  type: 'text' | 'highlight' | 'bold' | 'code' | 'lead' | 'italic';
  content: string;
  color?: string;
}

export interface TalkingPointItem {
  lead?: string;
  tokens: TalkingPointToken[];
  subItems: TalkingPointToken[][];
}

/**
 * Parses inline formatting tags:
 * - [color]text[/color] -> colored keyword highlight
 * - **Lead phrase:** -> bold lead speaking cue
 * - **bold** -> strong text
 * - `code` -> inline code
 * - *italic* -> emphasis
 */
export function tokenizeInlineText(rawText: string): TalkingPointToken[] {
  if (!rawText) return [];

  const tokens: TalkingPointToken[] = [];
  // Token match: [color]...[/color] | **...** | `...` | *...*
  const pattern =
    /\[([a-zA-Z]+)\]([\s\S]*?)\[\/\1\]|\*\*([\s\S]*?)\*\*|`([^`]+)`|\*([^*]+)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(rawText)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        type: 'text',
        content: rawText.substring(lastIndex, match.index),
      });
    }

    if (match[1] !== undefined) {
      // Color highlight tag: [cyan]text[/cyan]
      const color = match[1].toLowerCase();
      tokens.push({
        type: 'highlight',
        color,
        content: match[2],
      });
    } else if (match[3] !== undefined) {
      // Bold text: **bold**
      const boldText = match[3];
      // If it looks like a lead speaking phrase ("...", "Quote:", "Lead:"), tag as lead
      if (
        boldText.startsWith('"') ||
        boldText.endsWith(':') ||
        boldText.endsWith('?"')
      ) {
        tokens.push({
          type: 'lead',
          content: boldText,
        });
      } else {
        tokens.push({
          type: 'bold',
          content: boldText,
        });
      }
    } else if (match[4] !== undefined) {
      // Inline code: `code`
      tokens.push({
        type: 'code',
        content: match[4],
      });
    } else if (match[5] !== undefined) {
      // Italic text: *italic*
      tokens.push({
        type: 'italic',
        content: match[5],
      });
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < rawText.length) {
    tokens.push({
      type: 'text',
      content: rawText.substring(lastIndex),
    });
  }

  return tokens;
}

/**
 * Parses structured markdown bullet lists and sub-items into TalkingPointItem array.
 */
export function parseTalkingPoints(rawNotes: string): TalkingPointItem[] {
  if (!rawNotes || !rawNotes.trim()) return [];

  const lines = rawNotes.split('\n');
  const items: TalkingPointItem[] = [];
  let currentItem: TalkingPointItem | null = null;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const isSubBullet = /^\s{2,}[-*•]/.test(rawLine);
    const isTopBullet = /^[-*•]|\d+\./.test(trimmed);

    if (isSubBullet && currentItem) {
      const content = trimmed.replace(/^[-*•]\s*/, '').replace(/^\d+\.\s*/, '');
      currentItem.subItems.push(tokenizeInlineText(content));
    } else if (isTopBullet) {
      const content = trimmed.replace(/^[-*•]\s*/, '').replace(/^\d+\.\s*/, '');
      currentItem = {
        tokens: tokenizeInlineText(content),
        subItems: [],
      };
      items.push(currentItem);
    } else {
      // Paragraph or unbulleted sentence
      currentItem = {
        tokens: tokenizeInlineText(trimmed),
        subItems: [],
      };
      items.push(currentItem);
    }
  }

  return items;
}

/**
 * Formats seconds into MM:SS.
 */
export function formatTimeMinutesSeconds(totalSeconds: number): string {
  const mins = Math.floor(Math.max(0, totalSeconds) / 60);
  const secs = Math.max(0, totalSeconds) % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Calculates recommended speaking duration for a slide based on its talking points:
 * - 30s base arrival/orientation time
 * - 25s per core talking point bullet
 * - ~130 words per minute average speaking rate
 * - Bounded between 45s and 240s
 */
export function calculateRecommendedSeconds(rawNotes: string): {
  seconds: number;
  formatted: string;
} {
  if (!rawNotes || !rawNotes.trim()) {
    return {seconds: 60, formatted: '01:00'};
  }

  // Check for explicit override tag, e.g. [time: 90s] or [time: 2m]
  const explicit = rawNotes.match(/\[time:\s*(\d+)\s*(m|s|min|sec)?\]/i);
  if (explicit) {
    const val = parseInt(explicit[1], 10);
    const unit = (explicit[2] || 's').toLowerCase();
    const secs = unit.startsWith('m') ? val * 60 : val;
    return {seconds: secs, formatted: formatTimeMinutesSeconds(secs)};
  }

  const lines = rawNotes
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const bulletCount = lines.filter((l) => /^[-*•]|\d+\./.test(l)).length || 1;
  const wordCount = rawNotes
    .replace(/\[\/?\w+\]/g, '')
    .replace(/[*`_#]/g, '')
    .trim()
    .split(/\s+/).length;

  const baseTime = 30;
  const bulletTime = bulletCount * 25;
  const wordTime = Math.round(wordCount / 2.2);

  const calculated = Math.max(
    45,
    Math.min(240, Math.max(baseTime + bulletTime, wordTime)),
  );
  return {seconds: calculated, formatted: formatTimeMinutesSeconds(calculated)};
}

/**
 * Renders an array of tokens into Lit templates.
 */
function renderTokens(tokens: TalkingPointToken[]): TemplateResult[] {
  return tokens.map((t) => {
    switch (t.type) {
      case 'highlight':
        return html`<span class="pitch-tp-hl pitch-tp-${t.color || 'cyan'}"
          >${t.content}</span
        >`;
      case 'lead':
        return html`<span class="pitch-tp-lead">${t.content}</span>`;
      case 'bold':
        return html`<strong class="pitch-tp-bold">${t.content}</strong>`;
      case 'code':
        return html`<code class="pitch-tp-code">${t.content}</code>`;
      case 'italic':
        return html`<em class="pitch-tp-italic">${t.content}</em>`;
      case 'text':
      default:
        return html`<span>${t.content}</span>`;
    }
  });
}

/**
 * Renders parsed talking points with lead phrases, bullet items, and sub-lists.
 */
export function renderTalkingPoints(rawNotes: string): TemplateResult {
  const items = parseTalkingPoints(rawNotes);
  if (items.length === 0) {
    return html`
      <p class="pitch-notes-placeholder">
        No specific speaker notes for this slide. Use key slide concepts to
        guide discussion.
      </p>
    `;
  }

  return html`
    <ul class="pitch-tp-list">
      ${items.map(
        (item) => html`
          <li class="pitch-tp-item">
            <div class="pitch-tp-item-content">
              ${renderTokens(item.tokens)}
            </div>
            ${item.subItems && item.subItems.length > 0
              ? html`
                  <ul class="pitch-tp-sublist">
                    ${item.subItems.map(
                      (sub) => html`
                        <li class="pitch-tp-subitem"> ${renderTokens(sub)} </li>
                      `,
                    )}
                  </ul>
                `
              : ''}
          </li>
        `,
      )}
    </ul>
  `;
}
