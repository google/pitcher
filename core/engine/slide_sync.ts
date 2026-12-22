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
 * @fileoverview Multi-tab synchronization service for Pitcher presentations
 * utilizing the BroadcastChannel Web API. Enables seamless coordination
 * between audience presentation slides and presenter notes tabs.
 */

export interface SlideSyncPayload {
  action: 'GOTO' | 'SYNC_REQUEST' | 'SYNC_RESPONSE' | 'PEER_PING' | 'PEER_PONG';
  index: number;
  slideId?: string;
  senderId: string;
  timestamp: number;
}

export type SlideSyncListener = (payload: SlideSyncPayload) => void;

function getDefaultChannelName(): string {
  if (typeof window !== 'undefined' && window.location) {
    const cleanPath = window.location.pathname
      .replace(/\/index\.html$/, '')
      .replace(/\/$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_');
    return `pitcher_sync_${cleanPath || 'root'}`;
  }
  return 'pitcher_presentation_sync';
}

/**
 * Service managing cross-tab BroadcastChannel communication.
 * Scoped by presentation path to prevent cross-deck interference.
 */
export class SlideSyncService {
  private static readonly instances = new Map<string, SlideSyncService>();
  private readonly channelName: string;
  private channel: BroadcastChannel | null = null;
  private readonly tabId: string;
  private readonly listeners = new Set<SlideSyncListener>();
  private isSupported = false;
  private hasPeersInternal = false;

  private constructor(channelName: string) {
    this.channelName = channelName;
    this.tabId =
      'tab_' +
      Math.random().toString(36).substring(2, 9) +
      '_' +
      Date.now().toString(36);

    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.channel = new BroadcastChannel(this.channelName);
        this.isSupported = true;
        this.channel.onmessage = (event: MessageEvent) => {
          this.handleMessage(event);
        };
        window.addEventListener('beforeunload', () => {
          this.destroy();
        });
      } catch (err) {
        console.warn('Pitcher: BroadcastChannel initialization failed:', err);
      }
    }
  }

  static getInstance(channelName?: string): SlideSyncService {
    const key = channelName || getDefaultChannelName();
    let inst = SlideSyncService.instances.get(key);
    if (!inst) {
      inst = new SlideSyncService(key);
      SlideSyncService.instances.set(key, inst);
    }
    return inst;
  }

  get id(): string {
    return this.tabId;
  }

  get supported(): boolean {
    return this.isSupported;
  }

  get connected(): boolean {
    return this.isSupported && this.channel !== null;
  }

  get hasPeers(): boolean {
    return this.hasPeersInternal;
  }

  subscribe(listener: SlideSyncListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Broadcasts a slide navigation command to peer tabs.
   */
  broadcast(
    action: 'GOTO' | 'SYNC_RESPONSE',
    index: number,
    slideId?: string,
  ): void {
    if (!this.channel) return;
    const payload: SlideSyncPayload = {
      action,
      index,
      slideId,
      senderId: this.tabId,
      timestamp: Date.now(),
    };
    try {
      this.channel.postMessage(payload);
    } catch (err) {
      console.warn('Pitcher: Failed to broadcast slide message:', err);
    }
  }

  /**
   * Requests initial slide state from any already-open peer tabs.
   */
  requestSync(): void {
    if (!this.channel) return;
    const payload: SlideSyncPayload = {
      action: 'SYNC_REQUEST',
      index: 0,
      senderId: this.tabId,
      timestamp: Date.now(),
    };
    try {
      this.channel.postMessage(payload);
    } catch (err) {
      console.warn('Pitcher: Failed to send sync request:', err);
    }
  }

  private handleMessage(event: MessageEvent): void {
    const data = event.data as SlideSyncPayload;
    if (!data || typeof data !== 'object') return;
    // Ignore self messages
    if (data.senderId === this.tabId) return;

    this.hasPeersInternal = true;

    for (const listener of this.listeners) {
      try {
        listener(data);
      } catch (err) {
        console.error('Pitcher: Error in slide sync listener:', err);
      }
    }
  }

  destroy(): void {
    if (this.channel) {
      this.channel.close();
      this.channel = null;
    }
    this.listeners.clear();
    SlideSyncService.instances.delete(this.channelName);
  }
}
