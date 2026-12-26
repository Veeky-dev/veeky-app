/**
 * Feed sound on/off, shared by every video in the feed (web and native).
 * Videos start muted so browsers allow autoplay; the choice stays while
 * scrolling between videos (in memory only, resets on reload).
 */
import { useSyncExternalStore } from 'react';

let muted = true;
const listeners = new Set<() => void>();

export const feedSound = {
  isMuted: () => muted,
  setMuted(next: boolean) {
    if (next === muted) return;
    muted = next;
    listeners.forEach((l) => l());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export function useFeedMuted(): boolean {
  return useSyncExternalStore(feedSound.subscribe, feedSound.isMuted, feedSound.isMuted);
}
