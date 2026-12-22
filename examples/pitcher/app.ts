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

import {LitElement, html, render} from 'lit';
import {customElement} from 'lit/decorators.js';
import '../../core/components/pitch_ambient_visualizer';
import '../../core/components/pitch_code';
import '../../core/components/pitch_diagram';
import '../../core/components/pitcher_logo';
import '../../core/engine/pitch_deck';
import '../../core/engine/pitch_slide';

import {renderSlide00Title} from './slides/slide_00_title';
import {renderSlide01Problem} from './slides/slide_01_problem';
import {renderSlide02Overview} from './slides/slide_02_overview';
import {renderSlide03Philosophy} from './slides/slide_03_philosophy';
import {renderSlide04DualSync} from './slides/slide_04_dual_sync';
import {renderSlide05Diagrams} from './slides/slide_05_diagrams';
import {renderSlide06Code} from './slides/slide_06_code';
import {renderSlide07SemanticSearch} from './slides/slide_07_semantic_search';
import {renderSlide08Architecture} from './slides/slide_08_architecture';
import {renderSlide09Conclusion} from './slides/slide_09_conclusion';

@customElement('pitcher-pitch-app')
export class PitcherPitchApp extends LitElement {
  override createRenderRoot() {
    return this;
  }

  override render() {
    return html`
      <pitch-ambient-visualizer></pitch-ambient-visualizer>
      <pitch-deck
        deckTitle="Pitcher: Pitch Your Ideas Like a Pitcher"
        .brandLogo=${html`<pitcher-logo
          style="margin-right: 6px;"></pitcher-logo>`}
        .shortLink=${'github.com/google/pitcher'}
        .durationMinutes=${25}>
        ${renderSlide00Title()} ${renderSlide01Problem()}
        ${renderSlide02Overview()} ${renderSlide03Philosophy()}
        ${renderSlide04DualSync()} ${renderSlide05Diagrams()}
        ${renderSlide06Code()} ${renderSlide07SemanticSearch()}
        ${renderSlide08Architecture()} ${renderSlide09Conclusion()}
      </pitch-deck>
    `;
  }
}

const root = document.getElementById('app-root');
if (root) {
  render(html`<pitcher-pitch-app></pitcher-pitch-app>`, root);
}
