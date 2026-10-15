/**
 * localStorage/sessionStorage bilan xavfsiz ishlash.
 * SSR, private mode yoki kvota to'lganda xato tushmasligi uchun try/catch.
 */
const memoryStore = new Map<string, string>();

function getStore(type: "local" | "session"): Storage | null {
  try {
    const store = type === "local" ? window.localStorage : window.sessionStorage;
    const probe = "__yayra_probe__";
    store.setItem(probe, "1");
    store.removeItem(probe);
    return store;
  } catch {
    return null;
  }
}

export function readRaw(key: string, type: "local" | "session" = "local"): string | null {
  const store = getStore(type);
  if (store) {
    try {
      return store.getItem(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  return memoryStore.get(key) ?? null;
}

export function writeRaw(
  key: string,
  value: string,
  type: "local" | "session" = "local",
): void {
  const store = getStore(type);
  if (store) {
    try {
      store.setItem(key, value);
      return;
    } catch {
      // kvota to'lgan — xotirada davom etamiz
    }
  }
  memoryStore.set(key, value);
}

export function removeRaw(key: string, type: "local" | "session" = "local"): void {
  getStore(type)?.removeItem(key);
  memoryStore.delete(key);
}

export function readJSON<T>(key: string, fallback: T, type: "local" | "session" = "local"): T {
  const raw = readRaw(key, type);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    removeRaw(key, type);
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown, type: "local" | "session" = "local"): void {
  try {
    writeRaw(key, JSON.stringify(value), type);
  } catch {
    // ignore — siklik struktura bo'lishi mumkin
  }
}

export const storage = {
  get: readRaw,
  set: writeRaw,
  remove: removeRaw,
  getJSON: readJSON,
  setJSON: writeJSON,
};

export default storage;