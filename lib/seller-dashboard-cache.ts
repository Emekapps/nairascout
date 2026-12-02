// NS-BIZ-006 (7.11.5.5): Shared 5-minute server-side cache registry for Seller Dashboard analytics summaries

export const SELLER_DASHBOARD_CACHE_TTL_MS = 5 * 60 * 1000;

interface CacheBucket {
  expiresAt: number;
  payload: unknown;
}

const globalForDashboardCache = globalThis as unknown as {
  __nsSellerDashboardCache?: Map<string, CacheBucket>;
};

export function getSellerDashboardCacheMap(): Map<string, CacheBucket> {
  if (!globalForDashboardCache.__nsSellerDashboardCache) {
    globalForDashboardCache.__nsSellerDashboardCache = new Map<string, CacheBucket>();
  }
  return globalForDashboardCache.__nsSellerDashboardCache;
}

export function invalidateSellerDashboardCache(sellerProfileId?: string | null): void {
  const map = getSellerDashboardCacheMap();
  if (!sellerProfileId) {
    map.clear();
    return;
  }
  const prefix = `${sellerProfileId}:`;
  for (const key of map.keys()) {
    if (key.startsWith(prefix)) {
      map.delete(key);
    }
  }
}
