import { createSeedState } from "./seed";
import type { CareCircleState } from "./types";

const STORAGE_KEY = "carey_rao_family_v1";

export function loadState(): CareCircleState {
  if (typeof window === "undefined") {
    return createSeedState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as CareCircleState;
    if (!parsed || !Array.isArray(parsed.updates) || !Array.isArray(parsed.tasks)) {
      const seed = createSeedState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return parsed;
  } catch {
    return createSeedState();
  }
}

export function saveState(state: CareCircleState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resetDemoState(): CareCircleState {
  const seed = createSeedState();
  saveState(seed);
  return seed;
}
