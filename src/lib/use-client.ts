import { useSyncExternalStore } from "react";

/** Media query match; `false` during server render and hydration. */
export function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia(query); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => matchMedia(query).matches,
    () => false,
  );
}

const loadedAt = typeof window === "undefined" ? 0 : Date.now();
const noop = () => () => {};
/** Time the page was opened in the browser; `fallback` (e.g. build time) on the server. */
export function useNow(fallback: number) {
  return useSyncExternalStore(noop, () => loadedAt, () => fallback);
}
