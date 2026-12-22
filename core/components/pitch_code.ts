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

import {LitElement, html} from 'lit';
import {customElement, property} from 'lit/decorators.js';

function highlightSyntax(code: string, lang: string): string {
  if (!code) return '';

  let escaped = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  if (lang.toLowerCase() === 'go') {
    // 1. Extract comments
    const comments: string[] = [];
    escaped = escaped.replace(/(\/\/[^\n]*)/g, (match) => {
      const idx = comments.length;
      comments.push(
        `<span style="color: #64748b; font-style: italic;">${match}</span>`,
      );
      return `___COMMENT_${idx}___`;
    });

    // 2. Extract strings
    const strings: string[] = [];
    escaped = escaped.replace(/(["'`])(.*?)\1/g, (match) => {
      const idx = strings.length;
      strings.push(`<span style="color: #34d399;">${match}</span>`);
      return `___STRING_${idx}___`;
    });

    // 3. Keywords
    const keywords = [
      'type',
      'interface',
      'struct',
      'func',
      'return',
      'package',
      'import',
      'var',
      'const',
      'if',
      'else',
      'for',
      'range',
      'switch',
      'case',
      'select',
      'go',
      'defer',
      'chan',
      'map',
    ];
    escaped = escaped.replace(
      new RegExp(`\\b(${keywords.join('|')})\\b`, 'g'),
      '<span style="color: #c084fc; font-weight: 600;">$1</span>',
    );

    // 4. Built-in types
    const types = [
      'string',
      'int',
      'int64',
      'bool',
      'any',
      'error',
      'byte',
      'float64',
      'uint64',
    ];
    escaped = escaped.replace(
      new RegExp(`\\b(${types.join('|')})\\b`, 'g'),
      '<span style="color: #38bdf8;">$1</span>',
    );

    // 5. Types and Packages
    escaped = escaped.replace(
      /\bContext\b/g,
      '<span style="color: #38bdf8; font-weight: 600;">Context</span>',
    );
    escaped = escaped.replace(
      /\bcontext\b/g,
      '<span style="color: #f59e0b;">context</span>',
    );

    // Restore strings & comments
    strings.forEach((str, idx) => {
      escaped = escaped.replace(`___STRING_${idx}___`, str);
    });
    comments.forEach((com, idx) => {
      escaped = escaped.replace(`___COMMENT_${idx}___`, com);
    });
  } else if (lang.toLowerCase() === 'python' || lang.toLowerCase() === 'py') {
    // 1. Extract comments
    const comments: string[] = [];
    escaped = escaped.replace(/(#[^\n]*)/g, (match) => {
      const idx = comments.length;
      comments.push(
        `<span style="color: #64748b; font-style: italic;">${match}</span>`,
      );
      return `___COMMENT_${idx}___`;
    });

    // 2. Extract strings (triple quotes, double, single)
    const strings: string[] = [];
    escaped = escaped.replace(
      /("""[\s\S]*?"""|'''[\s\S]*?'''|"[^"\n]*"|'[^'\n]*')/g,
      (match) => {
        const idx = strings.length;
        strings.push(`<span style="color: #34d399;">${match}</span>`);
        return `___STRING_${idx}___`;
      },
    );

    // 3. Keywords
    const keywords = [
      'def',
      'class',
      'import',
      'from',
      'as',
      'return',
      'if',
      'elif',
      'else',
      'while',
      'for',
      'in',
      'try',
      'except',
      'finally',
      'raise',
      'with',
      'yield',
      'break',
      'continue',
      'pass',
      'lambda',
      'async',
      'await',
      'global',
      'nonlocal',
      'assert',
      'not',
      'and',
      'or',
      'is',
    ];
    escaped = escaped.replace(
      new RegExp(`\\b(${keywords.join('|')})\\b`, 'g'),
      '<span style="color: #c084fc; font-weight: 600;">$1</span>',
    );

    // 4. Special constants
    const constants = ['True', 'False', 'None', 'self', 'cls'];
    escaped = escaped.replace(
      new RegExp(`\\b(${constants.join('|')})\\b`, 'g'),
      '<span style="color: #fbbf24; font-weight: 600;">$1</span>',
    );

    // 5. Built-in types & Exceptions
    const types = [
      'str',
      'int',
      'float',
      'bool',
      'list',
      'dict',
      'set',
      'tuple',
      'bytes',
      'Exception',
      'print',
      'len',
      'range',
    ];
    escaped = escaped.replace(
      new RegExp(`\\b(${types.join('|')})\\b`, 'g'),
      '<span style="color: #38bdf8;">$1</span>',
    );

    // 6. Function definitions
    escaped = escaped.replace(
      /(def\s+)(\w+)/g,
      '$1<span style="color: #60a5fa; font-weight: 600;">$2</span>',
    );

    // Restore strings & comments
    strings.forEach((str, idx) => {
      escaped = escaped.replace(`___STRING_${idx}___`, str);
    });
    comments.forEach((com, idx) => {
      escaped = escaped.replace(`___COMMENT_${idx}___`, com);
    });
  } else if (
    lang.toLowerCase() === 'ts' ||
    lang.toLowerCase() === 'typescript'
  ) {
    // 1. Extract comments
    const comments: string[] = [];
    escaped = escaped.replace(/(\/\/[^\n]*)/g, (match) => {
      const idx = comments.length;
      comments.push(
        `<span style="color: #64748b; font-style: italic;">${match}</span>`,
      );
      return `___COMMENT_${idx}___`;
    });

    // 2. Extract strings
    const strings: string[] = [];
    escaped = escaped.replace(/(["'`])(.*?)\1/g, (match) => {
      const idx = strings.length;
      strings.push(`<span style="color: #34d399;">${match}</span>`);
      return `___STRING_${idx}___`;
    });

    // 3. Keywords
    const keywords = [
      'import',
      'export',
      'from',
      'class',
      'extends',
      'implements',
      'interface',
      'type',
      'const',
      'let',
      'var',
      'function',
      'return',
      'if',
      'else',
      'for',
      'while',
      'switch',
      'case',
      'default',
      'break',
      'continue',
      'async',
      'await',
      'new',
      'private',
      'public',
      'protected',
      'readonly',
      'override',
      'static',
    ];
    escaped = escaped.replace(
      new RegExp(`\\b(${keywords.join('|')})\\b`, 'g'),
      '<span style="color: #c084fc; font-weight: 600;">$1</span>',
    );

    // 4. Built-in / Lit decorators & types
    const types = [
      'string',
      'number',
      'boolean',
      'void',
      'unknown',
      'LitElement',
      'TemplateResult',
      'html',
      'customElement',
      'property',
      'state',
      'Event',
      'CustomEvent',
      'Promise',
      'Map',
      'Set',
      'Array',
    ];
    escaped = escaped.replace(
      new RegExp(`\\b(${types.join('|')})\\b`, 'g'),
      '<span style="color: #38bdf8;">$1</span>',
    );

    // Restore strings & comments
    strings.forEach((str, idx) => {
      escaped = escaped.replace(`___STRING_${idx}___`, str);
    });
    comments.forEach((com, idx) => {
      escaped = escaped.replace(`___COMMENT_${idx}___`, com);
    });
  } else if (
    lang.toLowerCase() === 'proto' ||
    lang.toLowerCase() === 'protobuf' ||
    lang.toLowerCase() === 'textproto'
  ) {
    const tags: string[] = [];
    const tag = (content: string, style: string) => {
      const idx = tags.length;
      tags.push(`<span style="${style}">${content}</span>`);
      return `___PITCHTAG_${idx}___`;
    };

    // 1. Extract comments (# ... or // ...)
    escaped = escaped.replace(/(#[^\n]*|\/\/[^\n]*)/g, (match) =>
      tag(match, 'color: #64748b; font-style: italic;'),
    );

    // 2. Extract strings
    escaped = escaped.replace(/(["'])(.*?)\1/g, (match) =>
      tag(match, 'color: #34d399;'),
    );

    // 3. Message types / block openers (e.g. `step {`, `[type.googleapis.com/...] {`)
    escaped = escaped.replace(
      /(\[[a-zA-Z0-9_\.\/]+\]|[a-zA-Z0-9_]+)(\s*\{)/g,
      (_, name, brace) =>
        tag(name, 'color: #c084fc; font-weight: 700;') + brace,
    );

    // 4. Field names (e.g. `id:`, `action:`, `cel_expression:`, `timeout_seconds:`)
    escaped = escaped.replace(
      /\b([a-zA-Z0-9_]+)(\s*:)/g,
      (_, name, colon) =>
        tag(name, 'color: #38bdf8; font-weight: 600;') + colon,
    );

    // 5. Booleans
    escaped = escaped.replace(/\b(true|false)\b/g, (match) =>
      tag(match, 'color: #f43f5e; font-weight: 600;'),
    );

    // 6. Numbers & durations
    escaped = escaped.replace(/\b(\d+(\.\d+)?(s|ms|m|h)?)\b/g, (match) =>
      tag(match, 'color: #fbbf24; font-weight: 600;'),
    );

    // 7. Enums (all caps identifiers)
    escaped = escaped.replace(/\b([A-Z][A-Z0-9_]{2,})\b/g, (match) =>
      tag(match, 'color: #f59e0b; font-weight: 600;'),
    );

    // Restore all tags safely
    escaped = escaped.replace(
      /___PITCHTAG_(\d+)___/g,
      (_, id) => tags[parseInt(id, 10)],
    );
  } else if (lang.toLowerCase() === 'yaml' || lang.toLowerCase() === 'yml') {
    const tags: string[] = [];
    const tag = (content: string, style: string) => {
      const idx = tags.length;
      tags.push(`<span style="${style}">${content}</span>`);
      return `___PITCHTAG_${idx}___`;
    };

    // 1. Extract comments (# ...)
    escaped = escaped.replace(/(#[^\n]*)/g, (match) =>
      tag(match, 'color: #64748b; font-style: italic;'),
    );

    // 2. Extract strings
    escaped = escaped.replace(/(["'])(.*?)\1/g, (match) =>
      tag(match, 'color: #34d399;'),
    );

    // 3. YAML keys (e.g. `key:`, `- step:`)
    escaped = escaped.replace(
      /(^|[\s\-])([a-zA-Z0-9_]+)(\s*:)/gm,
      (_, prefix, key, colon) =>
        prefix + tag(key, 'color: #38bdf8; font-weight: 600;') + colon,
    );

    // 4. Booleans
    escaped = escaped.replace(/\b(true|false|yes|no)\b/g, (match) =>
      tag(match, 'color: #f43f5e; font-weight: 600;'),
    );

    // 5. Numbers
    escaped = escaped.replace(/\b(\d+(\.\d+)?)\b/g, (match) =>
      tag(match, 'color: #fbbf24; font-weight: 600;'),
    );

    // Restore all tags safely
    escaped = escaped.replace(
      /___PITCHTAG_(\d+)___/g,
      (_, id) => tags[parseInt(id, 10)],
    );
  } else if (lang.toLowerCase() === 'markdown' || lang.toLowerCase() === 'md') {
    // Headers #, ##
    escaped = escaped.replace(
      /^(#{1,6}\s+.*$)/gm,
      '<span style="color: #38bdf8; font-weight: 700;">$1</span>',
    );
    // Numbered lists 1. 2.
    escaped = escaped.replace(
      /^(\s*\d+\.\s+)(.*$)/gm,
      '<span style="color: #c084fc; font-weight: 700;">$1</span><span style="color: #f8fafc; font-weight: 600;">$2</span>',
    );
    // Variables {variable}
    escaped = escaped.replace(
      /(\{([a-zA-Z0-9_]+)\})/g,
      '<span style="color: #fbbf24; font-weight: 600;">$1</span>',
    );
  } else if (lang.toLowerCase() === 'sql' || lang.toLowerCase() === 'ddl') {
    const tags: string[] = [];
    const tag = (content: string, style: string) => {
      const idx = tags.length;
      tags.push(`<span style="${style}">${content}</span>`);
      return `___PITCHTAG_${idx}___`;
    };

    // 1. Comments (-- ... or /* ... */)
    escaped = escaped.replace(/(--[^\n]*|\/\*[\s\S]*?\*\/)/g, (match) =>
      tag(match, 'color: #64748b; font-style: italic;'),
    );

    // 2. Strings
    escaped = escaped.replace(/(["'])(.*?)\1/g, (match) =>
      tag(match, 'color: #34d399;'),
    );

    // 3. SQL / DDL Keywords
    const sqlKeywords = [
      'CREATE',
      'TABLE',
      'PRIMARY',
      'KEY',
      'NOT',
      'NULL',
      'INTERLEAVE',
      'IN',
      'PARENT',
      'ON',
      'DELETE',
      'CASCADE',
      'OPTIONS',
      'SELECT',
      'FROM',
      'WHERE',
      'INSERT',
      'INTO',
      'UPDATE',
      'SET',
      'AND',
      'OR',
      'JOIN',
      'INNER',
      'LEFT',
      'RIGHT',
      'OUTER',
      'GROUP',
      'BY',
      'ORDER',
      'ASC',
      'DESC',
      'LIMIT',
      'ALTER',
      'DROP',
      'INDEX',
      'VIEW',
      'AS',
      'DEFAULT',
      'CHECK',
      'CONSTRAINT',
    ];
    escaped = escaped.replace(
      new RegExp(`\\b(${sqlKeywords.join('|')})\\b`, 'gi'),
      (match) => tag(match, 'color: #c084fc; font-weight: 700;'),
    );

    // 4. SQL Types
    const sqlTypes = [
      'STRING',
      'INT64',
      'TIMESTAMP',
      'JSON',
      'BYTES',
      'MAX',
      'BOOL',
      'FLOAT64',
      'DATE',
      'NUMERIC',
    ];
    escaped = escaped.replace(
      new RegExp(`\\b(${sqlTypes.join('|')})\\b`, 'gi'),
      (match) => tag(match, 'color: #38bdf8; font-weight: 600;'),
    );

    // 5. Special Options / Functions / Constants
    escaped = escaped.replace(
      /\b(allow_commit_timestamp|true|false)\b/gi,
      (match) => tag(match, 'color: #fbbf24; font-weight: 600;'),
    );

    // 6. Numbers
    escaped = escaped.replace(/\b(\d+)\b/g, (match) =>
      tag(match, 'color: #fb7185; font-weight: 600;'),
    );

    // Restore all tags safely
    escaped = escaped.replace(
      /___PITCHTAG_(\d+)___/g,
      (_, id) => tags[parseInt(id, 10)],
    );
  }

  return escaped;
}

/**
 * Lit Web Component for rendering styled syntax blocks and code snippets
 * in glass terminal frames.
 */
@customElement('pitch-code')
export class PitchCode extends LitElement {
  @property({type: String}) language = 'go';
  @property({type: String}) codeTitle = '';
  @property({type: String}) filename = '';
  @property({type: String}) highlightLines = '';
  @property({type: String}) code = '';

  private rawContent = '';

  override connectedCallback() {
    super.connectedCallback();
    if (!this.code && this.textContent) {
      this.rawContent = this.textContent.trim();
      this.textContent = '';
    }
  }

  override createRenderRoot() {
    return this;
  }

  override render() {
    return html`
      <div class="pitch-code-frame glass-panel">
        <div class="pitch-code-header">
          <div style="display: flex; align-items: center; gap: 8px;">
            <div style="display: flex; gap: 4px;">
              <span
                style="width: 8px; height: 8px; border-radius: 50%; background: #ef4444;"></span>
              <span
                style="width: 8px; height: 8px; border-radius: 50%; background: #eab308;"></span>
              <span
                style="width: 8px; height: 8px; border-radius: 50%; background: #22c55e;"></span>
            </div>
            <span style="font-weight: 600; color: #94a3b8;"
              >${this.filename ||
              this.codeTitle ||
              this.language.toUpperCase()}</span
            >
          </div>
          <span class="pitch-badge pitch-badge-cyan" style="font-size: 0.65rem;"
            >${this.language.toUpperCase()}</span
          >
        </div>
        <pre
          class="pitch-code-content"
          style="margin: 0; padding: 1.15rem 1.25rem; font-family: 'JetBrains Mono', 'Roboto Mono', monospace; font-size: 0.85rem; line-height: 1.6; overflow-x: auto; background: rgba(11, 15, 25, 0.85); border-radius: 0 0 12px 12px; white-space: pre;"><code id="code-root"></code></pre>
      </div>
    `;
  }

  override updated() {
    const root = this.querySelector('#code-root');
    if (root) {
      const rawCode = this.code || this.rawContent;
      root.innerHTML = highlightSyntax(rawCode, this.language);
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pitch-code': PitchCode;
  }
}
