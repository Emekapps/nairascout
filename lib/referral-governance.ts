// NS-F1..F19 & NS-PRD12-001..025: Blueprint Part F & PRD Module 12 Product Referral Governance Constants & Helpers
import { randomBytes } from 'crypto';

export const PRODUCT_REFERRAL_DEFAULT_EXPIRY_DAYS = 30;
export const PRODUCT_REFERRAL_REMINDER_HOURS_BEFORE_EXPIRY = 72;
export const PRODUCT_REFERRAL_MESSAGE_MAX_LENGTH = 250;
export const REFERRAL_INBOX_PAGE_SIZE = 20;
export const REFERRAL_VIEW_SESSION_WINDOW_MINUTES = 30;
export const PRODUCT_REFERRAL_DEFAULT_MAX_DELIVERY_ATTEMPTS = 3;

export type ReferralLifecycleStatus = 'ACTIVE' | 'WITHDRAWN' | 'EXPIRED' | 'RESTRICTED';
export type ReferralDeliveryStatus =
  | 'PENDING'
  | 'DELIVERED'
  | 'FAILED'
  | 'CANCELLED'
  | 'NOT_APPLICABLE';
export type ReferralViewingStatus = 'NOT_VIEWED' | 'VIEWED';
export type ReferralAttributionStatus =
  | 'NOT_ESTABLISHED'
  | 'CANDIDATE'
  | 'PROTECTED'
  | 'CONFIRMED'
  | 'RELEASED'
  | 'INVALIDATED';
export type ReferralPurchaseStatus =
  | 'NO_PURCHASE'
  | 'CHECKOUT_INITIATED'
  | 'PAYMENT_PENDING'
  | 'PURCHASE_CONFIRMED'
  | 'PURCHASE_CANCELLED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED';

export type ReferralChannel = 'IN_APP' | 'EXTERNAL_LINK';
export type ReferralMessageModerationStatus =
  | 'APPROVED'
  | 'BLOCKED'
  | 'REVIEW_REQUIRED'
  | 'REDACTED';

export type ReferralAnalyticsPeriod =
  | 'today'
  | '7d'
  | '30d'
  | 'this_month'
  | 'prev_month'
  | 'custom';

export function getProductReferralExpiryDays(): number {
  const raw = Number(
    process.env.PRODUCT_REFERRAL_EXPIRY_DAYS ||
      String(PRODUCT_REFERRAL_DEFAULT_EXPIRY_DAYS)
  );
  return Number.isFinite(raw) && raw > 0
    ? Math.floor(raw)
    : PRODUCT_REFERRAL_DEFAULT_EXPIRY_DAYS;
}

export function getProductReferralRateLimits() {
  const perHour = Number(process.env.PRODUCT_REFERRAL_HOURLY_LIMIT || '30');
  const recipientsPerDay = Number(process.env.PRODUCT_REFERRAL_DAILY_LIMIT || '100');
  return {
    perHour: Number.isFinite(perHour) && perHour > 0 ? Math.floor(perHour) : 30,
    recipientsPerDay:
      Number.isFinite(recipientsPerDay) && recipientsPerDay > 0
        ? Math.floor(recipientsPerDay)
        : 100,
  };
}

export function getProductReferralDeliveryRetryConfig() {
  const maxAttempts = Number(
    process.env.PRODUCT_REFERRAL_MAX_DELIVERY_ATTEMPTS ||
      String(PRODUCT_REFERRAL_DEFAULT_MAX_DELIVERY_ATTEMPTS)
  );
  const retry1Minutes = Number(process.env.PRODUCT_REFERRAL_RETRY_1_MINUTES || '30');
  const retry2Minutes = Number(process.env.PRODUCT_REFERRAL_RETRY_2_MINUTES || '360');
  return {
    maxAttempts:
      Number.isFinite(maxAttempts) && maxAttempts > 0
        ? Math.floor(maxAttempts)
        : PRODUCT_REFERRAL_DEFAULT_MAX_DELIVERY_ATTEMPTS,
    retry1Minutes:
      Number.isFinite(retry1Minutes) && retry1Minutes > 0
        ? Math.floor(retry1Minutes)
        : 30,
    retry2Minutes:
      Number.isFinite(retry2Minutes) && retry2Minutes > 0
        ? Math.floor(retry2Minutes)
        : 360,
  };
}

export function getNextReferralDeliveryRetryAt(
  attemptNumber: number,
  from: Date = new Date()
): Date | null {
  const cfg = getProductReferralDeliveryRetryConfig();
  if (attemptNumber >= cfg.maxAttempts) return null;
  if (attemptNumber <= 1) {
    return new Date(from.getTime() + cfg.retry1Minutes * 60 * 1000);
  }
  return new Date(from.getTime() + cfg.retry2Minutes * 60 * 1000);
}

// NS-PRD12-009 (12.9.3 & 12.9.7): Cryptographically unpredictable 32-char URL-safe referral token
export function generateSecureReferralToken(): string {
  return randomBytes(24).toString('base64url');
}

export function unicodeLength(value: string): number {
  return Array.from(value).length;
}

const PROHIBITED_MESSAGE_PATTERNS: RegExp[] = [
  /<\/?[a-z][\s\S]*>/i,
  /(?:javascript:|data:text\/html|vbscript:|onerror\s*=|onload\s*=|onclick\s*=)/i,
  /(?:https?:\/\/|www\.)\S+/i,
  /\b(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|is\.gd)\/\S+/i,
];

const REVIEW_TRIGGER_PATTERNS: RegExp[] = [
  /\b(?:guaranteed profit|risk[-\s]*free return|send otp|share your pin|wire immediately|whatsapp only transfer)\b/i,
  /\b(?:kill you|threaten|extort|blackmail)\b/i,
];

export interface ModeratedReferralMessageResult {
  note: string | null;
  moderationStatus: ReferralMessageModerationStatus;
  flaggedReason: string | null;
}

// NS-PRD12-007 (12.7.2 - 12.7.5) & 12.21.8: 250 Unicode character cap, whitespace trim, sanitization & automated checks
export function moderateAndSanitizeReferralMessage(
  raw: unknown
): ModeratedReferralMessageResult {
  if (raw === null || raw === undefined) {
    return { note: null, moderationStatus: 'APPROVED', flaggedReason: null };
  }
  if (typeof raw !== 'string') {
    throw new Error('Personal referral message must be plain text.');
  }

  const normalized = raw.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return { note: null, moderationStatus: 'APPROVED', flaggedReason: null };
  }

  if (unicodeLength(normalized) > PRODUCT_REFERRAL_MESSAGE_MAX_LENGTH) {
    throw new Error(
      `Personal referral message cannot exceed ${PRODUCT_REFERRAL_MESSAGE_MAX_LENGTH} Unicode characters.`
    );
  }

  for (const pattern of PROHIBITED_MESSAGE_PATTERNS) {
    if (pattern.test(normalized)) {
      throw new Error(
        'Personal referral message contains prohibited markup or external links.'
      );
    }
  }

  for (const trigger of REVIEW_TRIGGER_PATTERNS) {
    if (trigger.test(normalized)) {
      return {
        note: normalized,
        moderationStatus: 'REVIEW_REQUIRED',
        flaggedReason: 'Automated screening detected potentially misleading or unsafe wording.',
      };
    }
  }

  return {
    note: normalized,
    moderationStatus: 'APPROVED',
    flaggedReason: null,
  };
}

const BOT_OR_PREVIEW_UA_PATTERN =
  /(?:whatsapp|telegrambot|twitterbot|facebookexternalhit|facebot|slackbot|discordbot|linkedinbot|pinterest|googlebot|bingbot|yandexbot|baiduspider|duckduckbot|applebot|semrushbot|ahrefsbot|mj12bot|petalbot|curl\/|wget\/|python-requests|go-http-client|headlesschrome|phantomjs|playwright|puppeteer|barracuda|proofpoint|mimecast|urlscan|safelinks|linkpreview|embedly)/i;

// NS-PRD12-017 (12.21.7): Exclude bots, crawlers, email scanners & automated messaging link previews
export function isBotOrPreviewUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  return BOT_OR_PREVIEW_UA_PATTERN.test(userAgent);
}

// NS-PRD12-015 (12.20.5): Africa/Lagos (UTC+1) period window helper
export function getLagosDateRangeBounds(
  period: ReferralAnalyticsPeriod,
  customStart?: string | null,
  customEnd?: string | null,
  now: Date = new Date()
): { start: Date; end: Date; startLabel: string; endLabel: string } {
  const LAGOS_OFFSET_MS = 60 * 60 * 1000;
  const lagosNow = new Date(now.getTime() + LAGOS_OFFSET_MS);
  const year = lagosNow.getUTCFullYear();
  const month = lagosNow.getUTCMonth();
  const day = lagosNow.getUTCDate();

  const lagosMidnightUtcMs = (y: number, m: number, d: number) =>
    Date.UTC(y, m, d, 0, 0, 0, 0) - LAGOS_OFFSET_MS;

  const formatYmd = (y: number, m: number, d: number) =>
    `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  if (period === 'today') {
    const start = new Date(lagosMidnightUtcMs(year, month, day));
    const end = now;
    const label = formatYmd(year, month, day);
    return { start, end, startLabel: label, endLabel: label };
  }

  if (period === '7d') {
    const start = new Date(lagosMidnightUtcMs(year, month, day - 6));
    const end = now;
    const startLagos = new Date(start.getTime() + LAGOS_OFFSET_MS);
    return {
      start,
      end,
      startLabel: formatYmd(
        startLagos.getUTCFullYear(),
        startLagos.getUTCMonth(),
        startLagos.getUTCDate()
      ),
      endLabel: formatYmd(year, month, day),
    };
  }

  if (period === 'this_month') {
    const start = new Date(lagosMidnightUtcMs(year, month, 1));
    return {
      start,
      end: now,
      startLabel: formatYmd(year, month, 1),
      endLabel: formatYmd(year, month, day),
    };
  }

  if (period === 'prev_month') {
    const prevMonthStart = new Date(lagosMidnightUtcMs(year, month - 1, 1));
    const thisMonthStart = new Date(lagosMidnightUtcMs(year, month, 1) - 1);
    const sL = new Date(prevMonthStart.getTime() + LAGOS_OFFSET_MS);
    const eL = new Date(thisMonthStart.getTime() + LAGOS_OFFSET_MS);
    return {
      start: prevMonthStart,
      end: thisMonthStart,
      startLabel: formatYmd(sL.getUTCFullYear(), sL.getUTCMonth(), sL.getUTCDate()),
      endLabel: formatYmd(eL.getUTCFullYear(), eL.getUTCMonth(), eL.getUTCDate()),
    };
  }

  if (period === 'custom' && customStart) {
    const parsedStart = new Date(`${customStart.slice(0, 10)}T00:00:00+01:00`);
    const parsedEnd = customEnd
      ? new Date(`${customEnd.slice(0, 10)}T23:59:59.999+01:00`)
      : now;
    if (!Number.isNaN(parsedStart.getTime()) && !Number.isNaN(parsedEnd.getTime())) {
      const start = parsedStart <= parsedEnd ? parsedStart : parsedEnd;
      const end = parsedStart <= parsedEnd ? parsedEnd : parsedStart;
      return {
        start,
        end,
        startLabel: customStart.slice(0, 10),
        endLabel: (customEnd || customStart).slice(0, 10),
      };
    }
  }

  // Default: '30d'
  const start = new Date(lagosMidnightUtcMs(year, month, day - 29));
  const startLagos = new Date(start.getTime() + LAGOS_OFFSET_MS);
  return {
    start,
    end: now,
    startLabel: formatYmd(
      startLagos.getUTCFullYear(),
      startLagos.getUTCMonth(),
      startLagos.getUTCDate()
    ),
    endLabel: formatYmd(year, month, day),
  };
}

export const MODULE_12_RETENTION_DEFAULTS = [
  {
    tableName: 'referral_views',
    retentionDays: 365,
    legalBasis: 'NDPA operational analytics & view deduplication retention (12 months)',
    purgeAction: 'DELETE',
  },
  {
    tableName: 'referral_deliveries',
    retentionDays: 365,
    legalBasis: 'Operational referral delivery diagnostics retention (12 months)',
    purgeAction: 'DELETE',
  },
  {
    tableName: 'product_referral_messages',
    retentionDays: 730,
    legalBasis: 'Personal referral message retention (24 months post-expiry/withdrawal)',
    purgeAction: 'ANONYMIZE',
  },
] as const;

export interface ReferralAnalyticsSummaryDTO {
  period: ReferralAnalyticsPeriod;
  startDateLagos: string;
  endDateLagos: string;
  timezone: 'Africa/Lagos';
  lastUpdatedAt: string;
  totalEventsCreated: number;
  inAppEventsCreated: number;
  externalLinksCreated: number;
  distinctRecipientsReached: number;
  successfulDeliveries: number;
  failedDeliveries: number;
  viewedEvents: number;
  distinctViewers: number;
  referralOpenRatePct: number;
  referralGeneratedPurchases: number;
  referralConversionRatePct: number;
  eligibleMerchandiseSalesKobo: number;
  netEligibleMerchandiseSalesKobo: number;
  refundedPurchasesCount: number;
  pendingCommissionKobo: number;
  confirmedCommissionKobo: number;
  workingWithCount: number;
  totalSoldUnits: number;
}
