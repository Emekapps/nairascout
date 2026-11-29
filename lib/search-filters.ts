// NS-UI-343: Shared Additional Search Filters types and matching logic

export type CommissionRangeFilter =
  | 'all'
  | '100-500'
  | '501-1000'
  | '1001-5000'
  | '5001-10000'
  | '10001-50000'
  | '50001-100000'
  | 'above-100000';

export type VolumeTierFilter =
  | 'all'
  | 'under-1000'
  | '1001-10000'
  | '10001-100000'
  | 'above-100000';

export type PeriodFilter =
  | 'all'
  | 'today'
  | '7d'
  | '30d'
  | '90d'
  | '12m'
  | 'custom';

export interface MarketplaceFilterState {
  commissionRange: CommissionRangeFilter;
  soldRange: VolumeTierFilter;
  forwardedRange: VolumeTierFilter;
  period: PeriodFilter;
  customFrom: string; // YYYY-MM-DD
  customTo: string; // YYYY-MM-DD
}

export const DEFAULT_MARKETPLACE_FILTERS: MarketplaceFilterState = {
  commissionRange: 'all',
  soldRange: 'all',
  forwardedRange: 'all',
  period: 'all',
  customFrom: '',
  customTo: '',
};

export const COMMISSION_RANGE_OPTIONS: Array<{ value: CommissionRangeFilter; label: string }> = [
  { value: '100-500', label: '₦100 – ₦500' },
  { value: '501-1000', label: '₦501 – ₦1,000' },
  { value: '1001-5000', label: '₦1,001 – ₦5,000' },
  { value: '5001-10000', label: '₦5,001 – ₦10,000' },
  { value: '10001-50000', label: '₦10,001 – ₦50,000' },
  { value: '50001-100000', label: '₦50,001 – ₦100,000' },
  { value: 'above-100000', label: 'Above ₦100,000' },
];

export const SOLD_RANGE_OPTIONS: Array<{ value: VolumeTierFilter; label: string }> = [
  { value: 'under-1000', label: 'Under 1,000 units' },
  { value: '1001-10000', label: '1,001 – 10,000 units' },
  { value: '10001-100000', label: '10,001 – 100,000 units' },
  { value: 'above-100000', label: 'Above 100,000 units' },
];

export const FORWARDED_RANGE_OPTIONS: Array<{ value: VolumeTierFilter; label: string }> = [
  { value: 'under-1000', label: 'Under 1,000 times' },
  { value: '1001-10000', label: '1,001 – 10,000 times' },
  { value: '10001-100000', label: '10,001 – 100,000 times' },
  { value: 'above-100000', label: 'Above 100,000 times' },
];

export const PERIOD_OPTIONS: Array<{ value: PeriodFilter; label: string }> = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: '12m', label: 'Last 12 months' },
  { value: 'all', label: 'All Time' },
  { value: 'custom', label: 'Custom Date Range' },
];

export function countActiveMarketplaceFilters(filters: MarketplaceFilterState): number {
  let count = 0;
  if (filters.commissionRange !== 'all') count += 1;
  if (filters.soldRange !== 'all') count += 1;
  if (filters.forwardedRange !== 'all') count += 1;
  if (filters.period !== 'all') count += 1;
  return count;
}

export function matchesCommissionRange(
  priceKobo: number,
  range: CommissionRangeFilter
): boolean {
  if (range === 'all') return true;
  // Referral commission pool = 2% of eligible merchandise price (20% of NairaScout's 10% commission)
  const commissionPoolNaira = Math.round(priceKobo * 0.02) / 100;
  switch (range) {
    case '100-500':
      return commissionPoolNaira >= 100 && commissionPoolNaira <= 500;
    case '501-1000':
      return commissionPoolNaira >= 501 && commissionPoolNaira <= 1000;
    case '1001-5000':
      return commissionPoolNaira >= 1001 && commissionPoolNaira <= 5000;
    case '5001-10000':
      return commissionPoolNaira >= 5001 && commissionPoolNaira <= 10000;
    case '10001-50000':
      return commissionPoolNaira >= 10001 && commissionPoolNaira <= 50000;
    case '50001-100000':
      return commissionPoolNaira >= 50001 && commissionPoolNaira <= 100000;
    case 'above-100000':
      return commissionPoolNaira > 100000;
    default:
      return true;
  }
}

export function matchesVolumeTier(count: number, tier: VolumeTierFilter): boolean {
  if (tier === 'all') return true;
  switch (tier) {
    case 'under-1000':
      return count < 1000;
    case '1001-10000':
      return count >= 1001 && count <= 10000;
    case '10001-100000':
      return count >= 10001 && count <= 100000;
    case 'above-100000':
      return count > 100000;
    default:
      return true;
  }
}

export function matchesPeriodFilter(
  isoDate: string | null | undefined,
  filters: MarketplaceFilterState,
  nowMs: number = Date.now()
): boolean {
  if (filters.period === 'all') return true;
  if (!isoDate) return false;
  const itemTime = new Date(isoDate).getTime();
  if (Number.isNaN(itemTime)) return false;

  if (filters.period === 'today') {
    const startOfToday = new Date(nowMs);
    startOfToday.setHours(0, 0, 0, 0);
    return itemTime >= startOfToday.getTime();
  }
  const dayMs = 24 * 60 * 60 * 1000;
  if (filters.period === '7d') return itemTime >= nowMs - 7 * dayMs;
  if (filters.period === '30d') return itemTime >= nowMs - 30 * dayMs;
  if (filters.period === '90d') return itemTime >= nowMs - 90 * dayMs;
  if (filters.period === '12m') return itemTime >= nowMs - 365 * dayMs;
  if (filters.period === 'custom') {
    if (filters.customFrom) {
      const fromMs = new Date(`${filters.customFrom}T00:00:00`).getTime();
      if (!Number.isNaN(fromMs) && itemTime < fromMs) return false;
    }
    if (filters.customTo) {
      const toMs = new Date(`${filters.customTo}T23:59:59.999`).getTime();
      if (!Number.isNaN(toMs) && itemTime > toMs) return false;
    }
    return true;
  }
  return true;
}
