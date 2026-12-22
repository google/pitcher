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

import {LitElement, html, svg} from 'lit';
import {customElement, property} from 'lit/decorators.js';

/**
 * Node definition parsed from Mermaid graph syntax or JSON config.
 */
export interface DiagramNode {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  icon?: string;
  color: string;
  rank: number;
  order: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Edge definition parsed from Mermaid graph syntax or JSON config.
 */
export interface DiagramEdge {
  from: string;
  to: string;
  label: string;
  dashed: boolean;
  color?: string;
  animated?: boolean;
}

/**
 * Sequence message parsed from Mermaid sequenceDiagram syntax.
 */
export interface SequenceMessage {
  from: string;
  to: string;
  text: string;
  dashed: boolean;
}

/**
 * Participant in a sequence diagram.
 */
export interface SequenceParticipant {
  id: string;
  label: string;
  color: string;
}

export interface ColorTheme {
  stroke: string;
  fill: string;
  text: string;
  badgeBg: string;
  glow: string;
}

/**
 * Robust, Closure-compiler safe theme resolution.
 * Guaranteed to never return undefined regardless of minification.
 */
function getColorTheme(rawColor?: string): ColorTheme {
  const color = (rawColor || '').trim();
  if (color.startsWith('#')) {
    return {
      stroke: color,
      fill: 'rgba(15, 23, 42, 0.92)',
      text: color,
      badgeBg: 'rgba(56, 189, 248, 0.16)',
      glow: 'rgba(56, 189, 248, 0.4)',
    };
  }

  const clean = color.toLowerCase();
  switch (clean) {
    case 'purple':
    case 'indigo':
      return {
        stroke: '#c084fc',
        fill: 'rgba(15, 23, 42, 0.92)',
        text: '#c084fc',
        badgeBg: 'rgba(192, 132, 252, 0.16)',
        glow: 'rgba(192, 132, 252, 0.4)',
      };
    case 'emerald':
    case 'green':
      return {
        stroke: '#34d399',
        fill: 'rgba(15, 23, 42, 0.92)',
        text: '#34d399',
        badgeBg: 'rgba(52, 211, 153, 0.16)',
        glow: 'rgba(52, 211, 153, 0.4)',
      };
    case 'amber':
    case 'yellow':
    case 'orange':
      return {
        stroke: '#fbbf24',
        fill: 'rgba(15, 23, 42, 0.92)',
        text: '#fbbf24',
        badgeBg: 'rgba(251, 191, 36, 0.16)',
        glow: 'rgba(251, 191, 36, 0.4)',
      };
    case 'red':
    case 'rose':
      return {
        stroke: '#f87171',
        fill: 'rgba(15, 23, 42, 0.92)',
        text: '#f87171',
        badgeBg: 'rgba(248, 113, 113, 0.16)',
        glow: 'rgba(248, 113, 113, 0.4)',
      };
    case 'cyan':
    case 'blue':
    default:
      return {
        stroke: '#38bdf8',
        fill: 'rgba(15, 23, 42, 0.92)',
        text: '#38bdf8',
        badgeBg: 'rgba(56, 189, 248, 0.16)',
        glow: 'rgba(56, 189, 248, 0.4)',
      };
  }
}

/**
 * Splits text into wrapped lines fitting within maxChars.
 * When text exceeds maxChars and maxLines is 2, it finds the most balanced
 * split point closest to the midpoint so lines are aesthetically proportioned.
 */
function wrapText(text: string, maxChars: number, maxLines = 2): string[] {
  if (!text || !text.trim()) return [];
  const trimmed = text.trim();
  if (trimmed.length <= maxChars) return [trimmed];

  const words = trimmed.split(/\s+/);
  if (words.length <= 1) return [trimmed];

  if (maxLines === 2) {
    const target = trimmed.length / 2;
    let bestIdx = -1;
    let minDiff = Infinity;

    let prefix = '';
    for (let i = 0; i < words.length - 1; i++) {
      prefix = i === 0 ? words[0] : prefix + ' ' + words[i];
      const suffix = words.slice(i + 1).join(' ');
      if (prefix.length <= maxChars && suffix.length <= maxChars) {
        const diff = Math.abs(prefix.length - target);
        if (diff < minDiff) {
          minDiff = diff;
          bestIdx = i;
        }
      }
    }

    if (bestIdx !== -1) {
      return [
        words.slice(0, bestIdx + 1).join(' '),
        words.slice(bestIdx + 1).join(' '),
      ];
    }
  }

  // Greedy fallback if balanced split cannot fit both lines in maxChars
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    if (!currentLine) {
      currentLine = word;
    } else if ((currentLine + ' ' + word).length <= maxChars) {
      currentLine += ' ' + word;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }

  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines - 1);
    kept.push(lines.slice(maxLines - 1).join(' '));
    return kept;
  }

  return lines;
}

/**
 * High-Impact Glassmorphic SVG Diagram Renderer (`<pitch-diagram>`).
 * Supports both Mermaid syntax (`code` property or inner text)
 * and structured JSON configurations (`config` property).
 *
 * Edge labels are rendered cleanly in a dedicated footer strip below the SVG
 * canvas to prevent overlap with node boxes, keeping the bezier curves pristine.
 */
@customElement('pitch-diagram')
export class PitchDiagram extends LitElement {
  @property({type: String}) diagramTitle = '';
  @property({type: String}) code = '';
  @property({attribute: false}) config: any = null;

  private rawContent = '';

  override connectedCallback() {
    super.connectedCallback();
    if (!this.config) {
      const attrConfig = this.getAttribute('config');
      if (attrConfig) {
        try {
          this.config = JSON.parse(attrConfig);
        } catch {
          this.config = attrConfig;
        }
      }
    }
    if (!this.code && this.textContent) {
      this.rawContent = this.textContent.trim();
      this.textContent = '';
    }
  }

  override createRenderRoot() {
    return this;
  }

  private parseNodeMeta(
    id: string,
    rawLabel: string,
    index: number,
  ): DiagramNode {
    const clean = rawLabel.replace(/^["'\[\(\{]+|["'\]\)\}]+$/g, '');
    const normalized = clean.includes('|')
      ? clean
      : clean.replace(/\\n|\n/g, ' | ');
    const parts = normalized.split('|').map((p) => p.trim());
    const colors = ['cyan', 'purple', 'emerald', 'amber'];
    const lastPart = parts[parts.length - 1] || '';
    const hasExplicitColor =
      ['cyan', 'purple', 'emerald', 'amber', 'red', 'blue'].includes(
        lastPart.toLowerCase(),
      ) || lastPart.startsWith('#');

    return {
      id,
      title: parts[0] || id,
      subtitle: parts[1] || '',
      badge:
        parts.length >= 3 && !hasExplicitColor
          ? parts[2]
          : hasExplicitColor && parts.length >= 4
            ? parts[2]
            : '',
      color: hasExplicitColor ? lastPart : colors[index % 4],
      rank: 0,
      order: 0,
      x: 0,
      y: 0,
      w: 210,
      h: 76,
    };
  }

  /**
   * Renders multi-line wrapped node title and optional subtitle with optimal
   * vertical centering and balanced line breaks.
   */
  private renderNodeContent(
    w: number,
    h: number,
    title: string,
    subtitle: string,
    hasBadge: boolean,
    textColor: string,
  ) {
    const maxTitleChars = Math.max(16, Math.floor((w - 24) / 9.0));
    const maxSubChars = Math.max(20, Math.floor((w - 24) / 7.0));

    const titleLines = wrapText(title, maxTitleChars, 2);
    const subLines = subtitle ? wrapText(subtitle, maxSubChars, 2) : [];
    const hasSub = subLines.length > 0;

    const titleFontSize = 12.5;
    const subFontSize = 10.5;
    const titleLineHeight = 15;
    const subLineHeight = 13.5;

    const titleBlockH = (titleLines.length - 1) * titleLineHeight + 12;
    const subBlockH = hasSub ? (subLines.length - 1) * subLineHeight + 10 : 0;
    const gap = hasSub ? 5 : 0;
    const totalH = titleBlockH + gap + subBlockH;

    const areaTop = 6;
    const areaH = hasBadge ? h - 30 : h - 12;
    const startY = areaTop + Math.max(0, (areaH - totalH) / 2) + 10;
    const subStartY =
      startY + (titleLines.length - 1) * titleLineHeight + 12 + gap;

    return svg`
      <text
        x="${w / 2}"
        text-anchor="middle"
        fill="${textColor}"
        font-family="Inter, Google Sans, sans-serif"
        font-size="${titleFontSize}"
        font-weight="700">
        ${titleLines.map(
          (line, idx) => svg`
            <tspan x="${w / 2}" y="${startY + idx * titleLineHeight}">${line}</tspan>
          `,
        )}
      </text>

      ${
        hasSub
          ? svg`
            <text
              x="${w / 2}"
              text-anchor="middle"
              fill="#94a3b8"
              font-family="Inter, Google Sans, sans-serif"
              font-size="${subFontSize}">
              ${subLines.map(
                (line, idx) => svg`
                  <tspan x="${w / 2}" y="${subStartY + idx * subLineHeight}">${line}</tspan>
                `,
              )}
            </text>
          `
          : svg``
      }
    `;
  }

  private renderSvgDefs() {
    return svg`
      <defs>
        <filter id="glass-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000000" flood-opacity="0.55" />
        </filter>
        <linearGradient id="edge-grad-cyan" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.85" />
          <stop offset="100%" stop-color="#c084fc" stop-opacity="0.85" />
        </linearGradient>
        <linearGradient id="edge-grad-emerald" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#34d399" stop-opacity="0.85" />
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.85" />
        </linearGradient>
        <marker id="arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#38bdf8" />
        </marker>
        <marker id="arrow-purple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#c084fc" />
        </marker>
        <marker id="arrow-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#34d399" />
        </marker>
        <marker id="arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#fbbf24" />
        </marker>
        <marker id="arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#f87171" />
        </marker>
      </defs>
    `;
  }

  /**
   * Renders a diagram defined via JSON config.
   */
  private renderConfigDiagram(cfg: any) {
    let parsed = cfg;
    if (typeof cfg === 'string') {
      try {
        parsed = JSON.parse(cfg);
      } catch {
        return html`<div
          class="glass-panel"
          style="padding: 1rem; color: #f87171;"
          >Failed to parse diagram JSON config</div
        >`;
      }
    }

    if (!parsed || !Array.isArray(parsed.nodes)) {
      return html``;
    }

    const svgWidth = parsed.width || 700;
    const svgHeight = parsed.height || 220;
    const nodes: any[] = parsed.nodes;
    const edges: any[] = parsed.edges || [];

    const nodesMap = new Map<string, any>();
    for (const n of nodes) {
      nodesMap.set(n.id, n);
    }

    const labeledEdges = edges.filter(
      (e: any) => e.label && String(e.label).trim().length > 0,
    );

    return html`
      <div
        class="glass-panel"
        style="padding: 1.1rem 1.35rem; border: 1px solid rgba(56, 189, 248, 0.38); background: rgba(11, 15, 25, 0.8); box-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);">
        ${this.diagramTitle
          ? html`
              <div
                style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 0.45rem;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span
                    style="width: 8px; height: 8px; border-radius: 50%; background: #34d399; box-shadow: 0 0 8px #34d399;"></span>
                  <span
                    style="font-size: 0.82rem; font-weight: 700; color: #e2e8f0; letter-spacing: 0.06em; text-transform: uppercase;">
                    ${this.diagramTitle}
                  </span>
                </div>
                <span
                  class="pitch-badge pitch-badge-emerald"
                  style="font-size: 0.62rem;">
                  GLASSMORPHIC SVG
                </span>
              </div>
            `
          : ''}

        <svg
          viewBox="0 0 ${svgWidth} ${svgHeight}"
          style="width: 100%; height: auto; max-height: 285px; display: block; overflow: visible;">
          ${this.renderSvgDefs()}

          <!-- 1. Connection Edges (Clean Bezier Curves without overlapping text) -->
          ${edges.map((e, idx) => {
            const u = nodesMap.get(e.from);
            const v = nodesMap.get(e.to);
            if (!u || !v) return svg``;

            const uW = u.width || u.w || 170;
            const uH = u.height || u.h || 85;
            const vH = v.height || v.h || 85;

            const x1 = u.x + uW;
            const y1 = u.y + uH / 2;
            const x2 = v.x;
            const y2 = v.y + vH / 2;

            const cx = (x1 + x2) / 2;
            const d = `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;

            const edgeTheme = getColorTheme(e.color || (v ? v.color : 'cyan'));
            const strokeColor = edgeTheme.stroke;
            const arrowId =
              v &&
              ['cyan', 'purple', 'emerald', 'amber', 'red'].includes(v.color)
                ? `arrow-${v.color}`
                : 'arrow-cyan';

            return svg`
              <g>
                <path
                  d="${d}"
                  fill="none"
                  stroke="${strokeColor}"
                  stroke-opacity="0.85"
                  stroke-width="2.2"
                  stroke-dasharray="${e.dashed ? '6 5' : 'none'}"
                  marker-end="url(#${arrowId})" />

                ${
                  e.animated !== false
                    ? svg`
                      <circle r="3.5" fill="#ffffff">
                        <animateMotion
                          path="${d}"
                          dur="${2.0 + (idx % 3) * 0.4}s"
                          repeatCount="indefinite" />
                      </circle>
                    `
                    : svg``
                }
              </g>
            `;
          })}

          <!-- 2. Nodes -->
          ${nodes.map((n) => {
            const theme = getColorTheme(n.color);
            const w = n.width || n.w || 170;
            const h = n.height || n.h || 85;
            const label = n.label || n.title || n.id;
            const sublabel = n.sublabel || n.subtitle || '';

            return svg`
              <g transform="translate(${n.x}, ${n.y})">
                <rect
                  x="0"
                  y="0"
                  width="${w}"
                  height="${h}"
                  rx="11"
                  fill="${theme.fill}"
                  stroke="${theme.stroke}"
                  stroke-width="1.6"
                  filter="url(#glass-glow)" />

                <rect
                  x="12"
                  y="0"
                  width="${Math.max(0, w - 24)}"
                  height="3.2"
                  rx="1.6"
                  fill="${theme.stroke}" />

                ${this.renderNodeContent(
                  w,
                  h,
                  label,
                  sublabel,
                  !!n.badge,
                  theme.text,
                )}

                ${
                  n.badge
                    ? svg`
                      <rect
                        x="${w / 2 - (n.badge.length * 3.2 + 8)}"
                        y="${h - 22}"
                        width="${n.badge.length * 6.4 + 16}"
                        height="15"
                        rx="7.5"
                        fill="${theme.badgeBg}"
                        stroke="${theme.stroke}"
                        stroke-opacity="0.4"
                        stroke-width="0.8" />
                      <text
                        x="${w / 2}"
                        y="${h - 11}"
                        text-anchor="middle"
                        fill="${theme.text}"
                        font-family="JetBrains Mono, monospace"
                        font-size="8.5"
                        font-weight="600">
                        ${n.badge}
                      </text>
                    `
                    : svg``
                }
              </g>
            `;
          })}
        </svg>

        <!-- 3. Connection Protocols & Flow Legend (Uncluttered, No Node Collisions) -->
        ${labeledEdges.length > 0
          ? html`
              <div
                style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; align-items: center; margin-top: 10px; padding-top: 10px; border-top: 1px solid rgba(255, 255, 255, 0.08);">
                <span
                  style="font-size: 0.68rem; font-weight: 700; color: #64748b; letter-spacing: 0.06em; text-transform: uppercase; margin-right: 4px;">
                  Flow & Protocols:
                </span>
                ${labeledEdges.map((e: any) => {
                  const u = nodesMap.get(e.from);
                  const v = nodesMap.get(e.to);
                  const fromName = u ? u.label || u.title || e.from : e.from;
                  const toName = v ? v.label || v.title || e.to : e.to;
                  const theme = getColorTheme(
                    e.color || (v ? v.color : 'cyan'),
                  );
                  return html`
                    <div
                      style="display: inline-flex; align-items: center; gap: 6px; background: rgba(15, 23, 42, 0.85); border: 1px solid ${theme.stroke}44; border-radius: 9999px; padding: 3px 12px; font-size: 0.74rem; color: #e2e8f0; font-family: 'JetBrains Mono', monospace; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);">
                      <span
                        style="width: 6px; height: 6px; border-radius: 50%; background: ${theme.stroke}; box-shadow: 0 0 6px ${theme.stroke};"></span>
                      <span style="color: #94a3b8; font-weight: 500;"
                        >${fromName}
                        <span style="color: ${theme.stroke};">➔</span>
                        ${toName}:</span
                      >
                      <strong style="color: #f8fafc;">${e.label}</strong>
                    </div>
                  `;
                })}
              </div>
            `
          : ''}
      </div>
    `;
  }

  private renderSequenceSvgDiagram(lines: string[]) {
    const participants: SequenceParticipant[] = [];
    const participantMap = new Map<string, SequenceParticipant>();
    const messages: SequenceMessage[] = [];
    const colors = ['cyan', 'purple', 'emerald', 'amber'];

    for (const line of lines) {
      const partMatch = line.match(
        /^participant\s+([A-Za-z0-9_]+)(?:\s+as\s+(.+))?$/i,
      );
      if (partMatch) {
        const id = partMatch[1];
        const rawLabel = (partMatch[2] || id).trim();
        const parts = rawLabel.split('|').map((s) => s.trim());
        const p: SequenceParticipant = {
          id,
          label: parts[0],
          color: parts[1] || colors[participants.length % 4],
        };
        participants.push(p);
        participantMap.set(id, p);
        continue;
      }

      const msgMatch = line.match(
        /^([A-Za-z0-9_]+)\s*(-->>|->>|-->|->)\s*([A-Za-z0-9_]+)\s*:\s*(.+)$/,
      );
      if (msgMatch) {
        const from = msgMatch[1];
        const arrow = msgMatch[2];
        const to = msgMatch[3];
        const text = msgMatch[4].trim();
        if (!participantMap.has(from)) {
          const p: SequenceParticipant = {
            id: from,
            label: from,
            color: colors[participants.length % 4],
          };
          participants.push(p);
          participantMap.set(from, p);
        }
        if (!participantMap.has(to)) {
          const p: SequenceParticipant = {
            id: to,
            label: to,
            color: colors[participants.length % 4],
          };
          participants.push(p);
          participantMap.set(to, p);
        }
        messages.push({
          from,
          to,
          text,
          dashed: arrow.startsWith('--'),
        });
      }
    }

    const colCount = Math.max(participants.length, 1);
    const svgWidth = 980;
    const headerY = 16;
    const headerH = 54;
    const startMsgY = 100;
    const rowStep = 50;
    const svgHeight = Math.max(260, startMsgY + messages.length * rowStep + 28);
    const colWidth = svgWidth / colCount;

    return html`
      <div
        class="glass-panel"
        style="padding: 1.0rem 1.25rem; border: 1px solid rgba(56, 189, 248, 0.35); background: rgba(11, 15, 25, 0.78); box-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);">
        ${this.diagramTitle
          ? html`
              <div
                style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 0.45rem;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span
                    style="width: 8px; height: 8px; border-radius: 50%; background: #38bdf8; box-shadow: 0 0 8px #38bdf8;"></span>
                  <span
                    style="font-size: 0.82rem; font-weight: 700; color: #e2e8f0; letter-spacing: 0.06em; text-transform: uppercase;">
                    ${this.diagramTitle}
                  </span>
                </div>
                <span
                  class="pitch-badge pitch-badge-cyan"
                  style="font-size: 0.62rem;">
                  SVG SEQUENCE LIFELINE
                </span>
              </div>
            `
          : ''}

        <svg
          viewBox="0 0 ${svgWidth} ${svgHeight}"
          style="width: 100%; height: auto; max-height: 595px; display: block; overflow: visible;">
          ${this.renderSvgDefs()}

          <!-- Lifelines & Participant Headers -->
          ${participants.map((p, idx) => {
            const cx = colWidth * (idx + 0.5);
            const boxW = Math.min(210, colWidth - 18);
            const boxX = cx - boxW / 2;
            const theme = getColorTheme(p.color);

            return svg`
              <g>
                <line
                  x1="${cx}"
                  y1="${headerY + headerH}"
                  x2="${cx}"
                  y2="${svgHeight - 12}"
                  stroke="${theme.stroke}"
                  stroke-opacity="0.35"
                  stroke-width="1.5"
                  stroke-dasharray="6 6" />

                <rect
                  x="${boxX}"
                  y="${headerY}"
                  width="${boxW}"
                  height="${headerH}"
                  rx="10"
                  fill="${theme.fill}"
                  stroke="${theme.stroke}"
                  stroke-width="1.6"
                  filter="url(#glass-glow)" />

                <rect
                  x="${boxX + 12}"
                  y="${headerY}"
                  width="${boxW - 24}"
                  height="3"
                  rx="1.5"
                  fill="${theme.stroke}" />

                <text
                  x="${cx}"
                  y="${headerY + 24}"
                  text-anchor="middle"
                  fill="${theme.text}"
                  font-family="Inter, Google Sans, sans-serif"
                  font-size="14.5"
                  font-weight="700">
                  ${p.label}
                </text>
                <text
                  x="${cx}"
                  y="${headerY + 42}"
                  text-anchor="middle"
                  fill="#94a3b8"
                  font-family="JetBrains Mono, monospace"
                  font-size="11.5">
                  ${p.id}
                </text>
              </g>
            `;
          })}

          <!-- Sequence Messages & Animated Arrows -->
          ${messages.map((m, idx) => {
            const fromIdx = Math.max(
              0,
              participants.findIndex((p) => p.id === m.from),
            );
            const toIdx = Math.max(
              0,
              participants.findIndex((p) => p.id === m.to),
            );
            const isSelf = fromIdx === toIdx;
            const x1 = colWidth * (fromIdx + 0.5);
            const x2 = isSelf ? x1 : colWidth * (toIdx + 0.5);
            const y = startMsgY + idx * rowStep;
            const midX = isSelf ? x1 + 115 : (x1 + x2) / 2;
            const strokeColor = m.dashed ? '#c084fc' : '#38bdf8';
            const pathId = `seq-msg-${idx}`;
            const pathD = isSelf
              ? `M ${x1} ${y - 12} C ${x1 + 65} ${y - 12}, ${x1 + 65} ${y + 12}, ${x1} ${y + 12}`
              : `M ${x1} ${y} L ${x2} ${y}`;

            return svg`
              <g>
                <path
                  id="${pathId}"
                  d="${pathD}"
                  stroke="${strokeColor}"
                  stroke-width="2"
                  stroke-dasharray="${m.dashed ? '6 5' : 'none'}"
                  marker-end="${m.dashed ? 'url(#arrow-purple)' : 'url(#arrow-cyan)'}" />

                <circle r="3.2" fill="#ffffff">
                  <animateMotion
                    path="${pathD}"
                    dur="${1.8 + (idx % 3) * 0.4}s"
                    repeatCount="indefinite" />
                </circle>

                <rect
                  x="${midX - Math.min(250, m.text.length * 4.6 + 24)}"
                  y="${y - 25}"
                  width="${Math.min(500, m.text.length * 9.2 + 48)}"
                  height="24"
                  rx="12"
                  fill="rgba(15, 23, 42, 0.94)"
                  stroke="${strokeColor}"
                  stroke-opacity="0.6"
                  stroke-width="1.2" />

                <text
                  x="${midX}"
                  y="${y - 9}"
                  text-anchor="middle"
                  fill="#f8fafc"
                  font-family="Inter, Google Sans, sans-serif"
                  font-size="13"
                  font-weight="600">
                  [${idx + 1}] ${m.text}
                </text>
              </g>
            `;
          })}
        </svg>
      </div>
    `;
  }

  private renderSvgFlowDiagram(lines: string[], isTD: boolean) {
    const nodesMap = new Map<string, DiagramNode>();
    const edges: DiagramEdge[] = [];

    for (const line of lines) {
      const edgeRegex =
        /^([A-Za-z0-9_]+)(?:\s*([\[\(\{].*?[\]\)\}]))?\s*(-->|-\.->|==>)\s*(?:\|(.*?)\|)?\s*([A-Za-z0-9_]+)(?:\s*([\[\(\{].*?[\]\)\}]))?$/;
      const match = line.match(edgeRegex);
      if (match) {
        const fromId = match[1];
        const fromRaw = match[2];
        const arrow = match[3];
        const edgeLabel = (match[4] || '').trim();
        const toId = match[5];
        const toRaw = match[6];

        if (!nodesMap.has(fromId)) {
          nodesMap.set(
            fromId,
            this.parseNodeMeta(fromId, fromRaw || fromId, nodesMap.size),
          );
        } else if (fromRaw) {
          nodesMap.set(
            fromId,
            this.parseNodeMeta(fromId, fromRaw, nodesMap.size),
          );
        }

        if (!nodesMap.has(toId)) {
          nodesMap.set(
            toId,
            this.parseNodeMeta(toId, toRaw || toId, nodesMap.size),
          );
        } else if (toRaw) {
          nodesMap.set(toId, this.parseNodeMeta(toId, toRaw, nodesMap.size));
        }

        edges.push({
          from: fromId,
          to: toId,
          label: edgeLabel,
          dashed: arrow.includes('.'),
        });
        continue;
      }

      const nodeRegex = /^([A-Za-z0-9_]+)\s*([\[\(\{].*?[\]\)\} proposed]?)$/;
      const nodeMatch = line.match(nodeRegex);
      if (nodeMatch) {
        const id = nodeMatch[1];
        const raw = nodeMatch[2];
        nodesMap.set(id, this.parseNodeMeta(id, raw, nodesMap.size));
      }
    }

    const nodes = Array.from(nodesMap.values());
    const declOrder = new Map<string, number>();
    nodes.forEach((n, idx) => declOrder.set(n.id, idx));

    let hasBackEdge = false;
    for (let iter = 0; iter < nodes.length; iter++) {
      for (const e of edges) {
        const u = nodesMap.get(e.from);
        const v = nodesMap.get(e.to);
        if (!u || !v) continue;
        const uOrder = declOrder.get(u.id) ?? 0;
        const vOrder = declOrder.get(v.id) ?? 0;
        if (vOrder <= uOrder) {
          hasBackEdge = true;
          continue; // Do not push rank on feedback back-edges
        }
        if (v.rank <= u.rank) {
          v.rank = u.rank + 1;
        }
      }
    }

    // Group by rank and remap to contiguous column indices 0..K-1
    const rawRanks = new Map<number, DiagramNode[]>();
    for (const n of nodes) {
      if (!rawRanks.has(n.rank)) {
        rawRanks.set(n.rank, []);
      }
      rawRanks.get(n.rank)!.push(n);
    }

    const sortedRankKeys = Array.from(rawRanks.keys()).sort((a, b) => a - b);
    const ranks = new Map<number, DiagramNode[]>();
    sortedRankKeys.forEach((rk, contiguousIdx) => {
      const group = rawRanks.get(rk)!;
      group.forEach((n, idx) => {
        n.rank = contiguousIdx;
        n.order = idx;
      });
      ranks.set(contiguousIdx, group);
    });

    const numRanks = Math.max(1, ranks.size);
    let maxColCount = 1;
    for (const group of ranks.values()) {
      if (group.length > maxColCount) {
        maxColCount = group.length;
      }
    }

    const svgWidth = 1140;
    const baseHeight = isTD
      ? Math.max(260, numRanks * 115 + 20)
      : Math.max(240, maxColCount * 106 + 20);
    const svgHeight = !isTD && hasBackEdge ? baseHeight + 48 : baseHeight;

    for (const [rIdx, group] of ranks.entries()) {
      const count = group.length;
      for (let i = 0; i < count; i++) {
        const n = group[i];
        if (isTD) {
          n.w = Math.min(270, (svgWidth - 80) / Math.max(1, count) - 24);
          n.h = 86;
          const totalRowW = count * n.w + (count - 1) * 32;
          const startX = (svgWidth - totalRowW) / 2;
          n.x = startX + i * (n.w + 32);
          n.y = 22 + rIdx * 105;
        } else {
          n.w = Math.min(250, (svgWidth - 60) / Math.max(1, numRanks) - 36);
          n.h = 86;
          const colStep = (svgWidth - 40) / Math.max(1, numRanks);
          n.x = 20 + rIdx * colStep + (colStep - n.w) / 2;
          const totalColH = count * n.h + (count - 1) * 20;
          const topPad = hasBackEdge
            ? (baseHeight - totalColH) / 2
            : (svgHeight - totalColH) / 2;
          n.y = Math.max(16, topPad) + i * (n.h + 20);
        }
      }
    }

    const labeledEdges = edges.filter(
      (e) => e.label && e.label.trim().length > 0,
    );

    return html`
      <div
        class="glass-panel"
        style="padding: 1.1rem 1.35rem; border: 1px solid rgba(56, 189, 248, 0.38); background: rgba(11, 15, 25, 0.8); box-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);">
        ${this.diagramTitle
          ? html`
              <div
                style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 0.45rem;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span
                    style="width: 8px; height: 8px; border-radius: 50%; background: #34d399; box-shadow: 0 0 8px #34d399;"></span>
                  <span
                    style="font-size: 0.82rem; font-weight: 700; color: #e2e8f0; letter-spacing: 0.06em; text-transform: uppercase;">
                    ${this.diagramTitle}
                  </span>
                </div>
                <span
                  class="pitch-badge pitch-badge-emerald"
                  style="font-size: 0.62rem;">
                  SVG ARCHITECTURE PIPELINE (${isTD ? 'TD' : 'LR'})
                </span>
              </div>
            `
          : ''}

        <svg
          viewBox="0 0 ${svgWidth} ${svgHeight}"
          style="width: 100%; height: auto; max-height: 295px; display: block; overflow: visible;">
          ${this.renderSvgDefs()}

          <!-- 1. Bezier Edges & Animated Photons (Clean, No Overlapping Pills) -->
          ${edges.map((e, idx) => {
            const u = nodesMap.get(e.from);
            const v = nodesMap.get(e.to);
            if (!u || !v) return svg``;

            let x1 = u.x + u.w;
            let y1 = u.y + u.h / 2;
            let x2 = v.x;
            let y2 = v.y + v.h / 2;
            let d = '';

            if (isTD) {
              x1 = u.x + u.w / 2;
              y1 = u.y + u.h;
              x2 = v.x + v.w / 2;
              y2 = v.y;
              const cy = (y1 + y2) / 2;
              d = `M ${x1} ${y1} C ${x1} ${cy}, ${x2} ${cy}, ${x2} ${y2}`;
            } else if (v.x < u.x) {
              // Feedback loop back-edge: smooth arc underneath the cards
              x1 = u.x + u.w / 2;
              y1 = u.y + u.h;
              x2 = v.x + v.w / 2;
              y2 = v.y + v.h;
              const arcY = Math.max(y1, y2) + 42;
              d = `M ${x1} ${y1} C ${x1} ${arcY}, ${x2} ${arcY}, ${x2} ${y2}`;
            } else {
              const cx = (x1 + x2) / 2;
              d = `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
            }

            const targetTheme = getColorTheme(v ? v.color : 'cyan');
            const strokeColor = targetTheme.stroke;
            const arrowId =
              v &&
              ['cyan', 'purple', 'emerald', 'amber', 'red'].includes(v.color)
                ? `arrow-${v.color}`
                : 'arrow-cyan';

            return svg`
              <g>
                <path
                  d="${d}"
                  fill="none"
                  stroke="${strokeColor}"
                  stroke-opacity="0.85"
                  stroke-width="2.2"
                  stroke-dasharray="${e.dashed ? '6 5' : 'none'}"
                  marker-end="url(#${arrowId})" />

                <circle r="3.5" fill="#ffffff" filter="drop-shadow(0 0 4px ${strokeColor})">
                  <animateMotion
                    path="${d}"
                    dur="${2.1 + (idx % 3) * 0.45}s"
                    repeatCount="indefinite" />
                </circle>
              </g>
            `;
          })}

          <!-- 2. Glassmorphic Node Cards -->
          ${nodes.map((n) => {
            const theme = getColorTheme(n.color);
            return svg`
              <g transform="translate(${n.x}, ${n.y})">
                <rect
                  x="0"
                  y="0"
                  width="${n.w}"
                  height="${n.h}"
                  rx="11"
                  fill="${theme.fill}"
                  stroke="${theme.stroke}"
                  stroke-width="1.6"
                  filter="url(#glass-glow)" />

                <rect
                  x="12"
                  y="0"
                  width="${Math.max(0, n.w - 24)}"
                  height="3.2"
                  rx="1.6"
                  fill="${theme.stroke}" />

                ${this.renderNodeContent(
                  n.w,
                  n.h,
                  n.title,
                  n.subtitle,
                  !!n.badge,
                  theme.text,
                )}

                ${
                  n.badge
                    ? svg`
                      <rect
                        x="${n.w / 2 - (n.badge.length * 3.2 + 8)}"
                        y="${n.h - 20}"
                        width="${n.badge.length * 6.4 + 16}"
                        height="15"
                        rx="7.5"
                        fill="${theme.badgeBg}"
                        stroke="${theme.stroke}"
                        stroke-opacity="0.4"
                        stroke-width="0.8" />
                      <text
                        x="${n.w / 2}"
                        y="${n.h - 9}"
                        text-anchor="middle"
                        fill="${theme.text}"
                        font-family="JetBrains Mono, monospace"
                        font-size="9"
                        font-weight="600">
                        ${n.badge}
                      </text>
                    `
                    : svg``
                }
              </g>
            `;
          })}
        </svg>

        <!-- 3. Connection Protocols & Flow Legend (Clean, Dedicated Footer Bar) -->
        ${labeledEdges.length > 0
          ? html`
              <div
                style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; align-items: center; margin-top: 10px; padding-top: 10px; border-top: 1px solid rgba(255, 255, 255, 0.08);">
                <span
                  style="font-size: 0.68rem; font-weight: 700; color: #64748b; letter-spacing: 0.06em; text-transform: uppercase; margin-right: 4px;">
                  Flow & Protocols:
                </span>
                ${labeledEdges.map((e) => {
                  const u = nodesMap.get(e.from);
                  const v = nodesMap.get(e.to);
                  const fromName = u ? u.title || u.id : e.from;
                  const toName = v ? v.title || v.id : e.to;
                  const theme = getColorTheme(v ? v.color : 'cyan');
                  return html`
                    <div
                      style="display: inline-flex; align-items: center; gap: 6px; background: rgba(15, 23, 42, 0.85); border: 1px solid ${theme.stroke}44; border-radius: 9999px; padding: 3px 12px; font-size: 0.74rem; color: #e2e8f0; font-family: 'JetBrains Mono', monospace; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);">
                      <span
                        style="width: 6px; height: 6px; border-radius: 50%; background: ${theme.stroke}; box-shadow: 0 0 6px ${theme.stroke};"></span>
                      <span style="color: #94a3b8; font-weight: 500;"
                        >${fromName}
                        <span style="color: ${theme.stroke};">➔</span>
                        ${toName}:</span
                      >
                      <strong style="color: #f8fafc;">${e.label}</strong>
                    </div>
                  `;
                })}
              </div>
            `
          : ''}
      </div>
    `;
  }

  override render() {
    if (this.config) {
      return this.renderConfigDiagram(this.config);
    }

    const source = (this.code || this.rawContent || '').trim();
    if (!source) {
      return html``;
    }

    if (source.startsWith('{') && source.endsWith('}')) {
      try {
        const json = JSON.parse(source);
        return this.renderConfigDiagram(json);
      } catch {
        // Fall through to lines
      }
    }

    const lines = source
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith('%%'));

    if (lines.length === 0) {
      return html``;
    }

    const header = lines[0].toLowerCase();
    if (header.startsWith('sequencediagram')) {
      return this.renderSequenceSvgDiagram(lines.slice(1));
    }

    const isTD = header.includes('td') || header.includes('tb');
    return this.renderSvgFlowDiagram(lines.slice(1), isTD);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pitch-diagram': PitchDiagram;
  }
}
