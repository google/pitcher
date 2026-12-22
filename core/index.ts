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

// Engine exports
export {PitchController, type PitchDeckActions} from './engine/controller';
export {PitchDeck} from './engine/pitch_deck';
export {
  PitchSlide,
  type SlideCategory,
  type SlideTransition,
} from './engine/pitch_slide';
export {PitchRouter, type RouteChangeCallback} from './engine/router';
export {
  SemanticSearchService,
  type SemanticSearchStatus,
} from './engine/semantic_search';
export {
  buildSlideSearchIndex,
  filterSlideSearchResults,
} from './engine/slide_index';
export {
  SlideSyncService,
  type SlideSyncListener,
  type SlideSyncPayload,
} from './engine/slide_sync';
export {
  getCategoryBadge,
  getCategoryCounts,
  getVisualizerState,
  type CategoryBadgeInfo,
  type CategoryCount,
  type SlideIndexEntry,
} from './engine/slide_types';
export {
  calculateRecommendedSeconds,
  formatTimeMinutesSeconds,
  renderTalkingPoints,
  type TalkingPointItem,
  type TalkingPointToken,
} from './engine/talking_points';

// Component exports
export {
  PitchAmbientVisualizer,
  type AmbientVisualizerState,
} from './components/pitch_ambient_visualizer';
export {PitchCode} from './components/pitch_code';
export {
  PitchDiagram,
  type ColorTheme,
  type DiagramEdge,
  type DiagramNode,
  type SequenceMessage,
  type SequenceParticipant,
} from './components/pitch_diagram';
export {PitchGridModal} from './components/pitch_grid_modal';
export {PitchMedia} from './components/pitch_media';
export {PitchNavHint} from './components/pitch_nav_hint';
export {PitchNotesDrawer} from './components/pitch_notes_drawer';
export {PitchPresenterConsole} from './components/pitch_presenter_console';
export {PitchSearchDialog} from './components/pitch_search_dialog';
export {PitchTimer} from './components/pitch_timer';
export {PitchTopBar} from './components/pitch_top_bar';
export {PitcherLogo} from './components/pitcher_logo';
