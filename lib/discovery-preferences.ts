'use client';

// NS-PRD9-004, NS-PRD9-009, NS-PRD9-014: Client-local Search History, Recently Viewed, and Dismissed Recommendations
const SEARCH_HISTORY_KEY = 'nairascout_search_history_v1';
const RECENTLY_VIEWED_KEY = 'nairascout_recently_viewed_v1';
const DISMISSED_RECS_KEY = 'nairascout_dismissed_recs_v1';

const MAX_SEARCH_HISTORY = 8;
const MAX_RECENTLY_VIEWED = 12;
const EMPTY_IDS: string[] = [];

const prefsListeners = new Set<() => void>();
let cachedRecentRaw: string | null = '__init__';
let cachedRecentIds: string[] = EMPTY_IDS;
let cachedDismissedRaw: string | null = '__init__';
let cachedDismissedIds: string[] = EMPTY_IDS;

function notifyDiscoveryPrefs(): void {
  for (const listener of prefsListeners) {
    listener();
  }
}

export function subscribeDiscoveryPrefs(listener: () => void): () => void {
  prefsListeners.add(listener);
  if (typeof window === 'undefined') {
    return () => {
      prefsListeners.delete(listener);
    };
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === RECENTLY_VIEWED_KEY || e.key === DISMISSED_RECS_KEY || e.key === null) {
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    prefsListeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function getServerEmptyIds(): string[] {
  return EMPTY_IDS;
}

function readJsonArray<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeJsonArray<T>(key: string, items: T[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage quota restrictions
  }
}

export function getSearchHistory(): string[] {
  return readJsonArray<string>(SEARCH_HISTORY_KEY).filter(
    (item) => typeof item === 'string' && item.trim().length >= 3
  );
}

export function addSearchHistoryTerm(term: string): string[] {
  const cleaned = term.trim();
  if (cleaned.length < 3) return getSearchHistory();
  const current = getSearchHistory().filter(
    (entry) => entry.toLowerCase() !== cleaned.toLowerCase()
  );
  const next = [cleaned, ...current].slice(0, MAX_SEARCH_HISTORY);
  writeJsonArray(SEARCH_HISTORY_KEY, next);
  return next;
}

export function removeSearchHistoryTerm(term: string): string[] {
  const next = getSearchHistory().filter(
    (entry) => entry.toLowerCase() !== term.trim().toLowerCase()
  );
  writeJsonArray(SEARCH_HISTORY_KEY, next);
  return next;
}

export function clearSearchHistory(): string[] {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(SEARCH_HISTORY_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return [];
}

export interface RecentlyViewedEntry {
  productId: string;
  viewedAt: number;
}

export function getRecentlyViewedIds(): string[] {
  if (typeof window === 'undefined') return EMPTY_IDS;
  try {
    const raw = window.localStorage.getItem(RECENTLY_VIEWED_KEY);
    if (raw === cachedRecentRaw) return cachedRecentIds;
    cachedRecentRaw = raw;
    if (!raw) {
      cachedRecentIds = EMPTY_IDS;
      return cachedRecentIds;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedRecentIds = EMPTY_IDS;
      return cachedRecentIds;
    }
    cachedRecentIds = parsed
      .filter((e): e is RecentlyViewedEntry => Boolean(e && typeof e.productId === 'string'))
      .sort((a, b) => (b.viewedAt || 0) - (a.viewedAt || 0))
      .map((e) => e.productId);
    return cachedRecentIds;
  } catch {
    return EMPTY_IDS;
  }
}

export function recordRecentlyViewedProduct(productId: string): string[] {
  const id = productId.trim();
  if (!id) return getRecentlyViewedIds();
  const current = readJsonArray<RecentlyViewedEntry>(RECENTLY_VIEWED_KEY).filter(
    (e) => e && typeof e.productId === 'string' && e.productId !== id
  );
  const next: RecentlyViewedEntry[] = [
    { productId: id, viewedAt: Date.now() },
    ...current,
  ].slice(0, MAX_RECENTLY_VIEWED);
  writeJsonArray(RECENTLY_VIEWED_KEY, next);
  cachedRecentRaw = '__dirty__';
  notifyDiscoveryPrefs();
  return getRecentlyViewedIds();
}

export function clearRecentlyViewedProducts(): string[] {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(RECENTLY_VIEWED_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  cachedRecentRaw = '__dirty__';
  notifyDiscoveryPrefs();
  return EMPTY_IDS;
}

export function getDismissedRecommendationIds(): string[] {
  if (typeof window === 'undefined') return EMPTY_IDS;
  try {
    const raw = window.localStorage.getItem(DISMISSED_RECS_KEY);
    if (raw === cachedDismissedRaw) return cachedDismissedIds;
    cachedDismissedRaw = raw;
    if (!raw) {
      cachedDismissedIds = EMPTY_IDS;
      return cachedDismissedIds;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedDismissedIds = EMPTY_IDS;
      return cachedDismissedIds;
    }
    cachedDismissedIds = parsed.filter(
      (id): id is string => typeof id === 'string' && id.trim().length > 0
    );
    return cachedDismissedIds;
  } catch {
    return EMPTY_IDS;
  }
}

export function dismissRecommendationId(productId: string): string[] {
  const id = productId.trim();
  if (!id) return getDismissedRecommendationIds();
  const current = getDismissedRecommendationIds();
  if (current.includes(id)) return current;
  const next = [...current, id].slice(-60);
  writeJsonArray(DISMISSED_RECS_KEY, next);
  cachedDismissedRaw = '__dirty__';
  notifyDiscoveryPrefs();
  return getDismissedRecommendationIds();
}

export function clearDismissedRecommendations(): string[] {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(DISMISSED_RECS_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  cachedDismissedRaw = '__dirty__';
  notifyDiscoveryPrefs();
  return EMPTY_IDS;
}
