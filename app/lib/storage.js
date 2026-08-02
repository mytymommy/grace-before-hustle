/**
 * Safe browser storage helpers.
 * Every read returns the supplied fallback when storage is unavailable or invalid.
 */
export function readJSON(key, fallback) {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  if (typeof window === "undefined") return false;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeJSON(key) {
  if (typeof window === "undefined") return false;

  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

// Compatibility aliases for pages created in later Grace Before Hustle releases.
// Keeping both naming styles prevents the loadJSON/saveJSON Vercel import failure.
export const loadJSON = readJSON;
export const saveJSON = writeJSON;
