import { useSyncExternalStore } from "react";

/** One switch for every moving background on the page. It starts off for visitors who ask their device for less motion. */
let playing: boolean | null = null;
const listeners = new Set<() => void>();
const read = () => (playing ??= !matchMedia("(prefers-reduced-motion: reduce)").matches);
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useMotion = () => useSyncExternalStore(subscribe, read, () => false);
export function toggleMotion() {
  playing = !read();
  listeners.forEach((listener) => listener());
}
