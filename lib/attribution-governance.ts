// NS-G1..G18 & NS-PRD13-001..020: Pure constants, env configuration, HMAC cookie helpers & exact-kobo partial refund helpers
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';

export const ATTRIBUTION_RULE_VERSION = 'v1.0-partg-2026.12';
export const ELIGIBILITY_RULE_VERSION = 'v1.0-m13-2026.12';
export const MARKETPLACE_POLICY_VERSION = 'v1.0-90-10';
export const MAX_COMMISSION_GENERATIONS = 13;

export const DEFAULT_ATTRIBUTION_VALIDITY_DAYS = 30;
export const DEFAULT_CHECKOUT_TTL_MINUTES = 30;
export const DEFAULT_ABANDONED_CHECKOUT_PROTECTION_DAYS = 7;
export const DEFAULT_COMMISSION_DISPUTE_WINDOW_DAYS = 14;
export const DEFAULT_APPEAL_SLA_BUSINESS_DAYS = 5;

export const ATTRIBUTION_SIGNED_COOKIE_NAME = 'ns_ref_attr';

export type PurchaseAttributionStatus =
  | 'CANDIDATE'
  | 'PROTECTED'
  | 'CONFIRMED'
  | 'RELEASED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'INVALIDATED'
  | 'DISPUTED'
  | 'CORRECTED';

export type AncestorEligibilityOutcome = 'ELIGIBLE' | 'ON_HOLD' | 'INELIGIBLE';

export function getProductReferralAttributionDays(): number {
  const raw = Number(
    process.env.PRODUCT_REFERRAL_ATTRIBUTION_DAYS || String(DEFAULT_ATTRIBUTION_VALIDITY_DAYS)
  );
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : DEFAULT_ATTRIBUTION_VALIDITY_DAYS;
}

export function getCheckoutSessionTtlMinutes(): number {
  const raw = Number(
    process.env.CHECKOUT_SESSION_TTL_MINUTES || String(DEFAULT_CHECKOUT_TTL_MINUTES)
  );
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : DEFAULT_CHECKOUT_TTL_MINUTES;
}

export function getAbandonedCheckoutProtectionDays(): number {
  const raw = Number(
    process.env.ABANDONED_CHECKOUT_PROTECTION_DAYS ||
      String(DEFAULT_ABANDONED_CHECKOUT_PROTECTION_DAYS)
  );
  return Number.isFinite(raw) && raw > 0
    ? Math.floor(raw)
    : DEFAULT_ABANDONED_CHECKOUT_PROTECTION_DAYS;
}

export function getCommissionDisputeWindowDays(): number {
  const raw = Number(
    process.env.COMMISSION_DISPUTE_WINDOW_DAYS || String(DEFAULT_COMMISSION_DISPUTE_WINDOW_DAYS)
  );
  return Number.isFinite(raw) && raw > 0
    ? Math.floor(raw)
    : DEFAULT_COMMISSION_DISPUTE_WINDOW_DAYS;
}

export function addBusinessDays(start: Date, businessDays: number): Date {
  const result = new Date(start.getTime());
  let remaining = Math.max(0, Math.floor(businessDays));
  while (remaining > 0) {
    result.setUTCDate(result.getUTCDate() + 1);
    const day = result.getUTCDay();
    if (day !== 0 && day !== 6) {
      remaining -= 1;
    }
  }
  return result;
}

// Africa/Lagos (UTC+1) calendar month cutoff for Module 13 Section 3.10
export function getLagosCurrentMonthStartUtc(now: Date = new Date()): Date {
  const LAGOS_OFFSET_MS = 60 * 60 * 1000;
  const lagosNow = new Date(now.getTime() + LAGOS_OFFSET_MS);
  const year = lagosNow.getUTCFullYear();
  const month = lagosNow.getUTCMonth();
  return new Date(Date.UTC(year, month, 1, 0, 0, 0, 0) - LAGOS_OFFSET_MS);
}

export function getLagosNextPayoutBusinessDate(now: Date = new Date()): string {
  const LAGOS_OFFSET_MS = 60 * 60 * 1000;
  const lagosNow = new Date(now.getTime() + LAGOS_OFFSET_MS);
  const year = lagosNow.getUTCFullYear();
  const month = lagosNow.getUTCMonth();
  const day = lagosNow.getUTCDate();
  const target =
    day < 15
      ? new Date(Date.UTC(year, month, 15))
      : new Date(Date.UTC(year, month + 1, 15));
  const dow = target.getUTCDay();
  if (dow === 6) target.setUTCDate(target.getUTCDate() + 2);
  else if (dow === 0) target.setUTCDate(target.getUTCDate() + 1);
  return target.toISOString().slice(0, 10);
}

// In-memory CSPRNG fallback signing key if ATTRIBUTION_COOKIE_SECRET is unset
const globalForAttrSecret = globalThis as unknown as { __nsAttrCookieSecret?: string };
function getCookieSigningSecret(): string {
  const envSecret = (process.env.ATTRIBUTION_COOKIE_SECRET || '').trim();
  if (envSecret.length >= 16) return envSecret;
  if (!globalForAttrSecret.__nsAttrCookieSecret) {
    globalForAttrSecret.__nsAttrCookieSecret = randomBytes(32).toString('hex');
  }
  return globalForAttrSecret.__nsAttrCookieSecret;
}

export function signAttributionCookieValue(referralEventKey: string, issuedAtMs = Date.now()): string {
  const cleanKey = referralEventKey.trim().slice(0, 128);
  const payload = `${cleanKey}.${issuedAtMs}`;
  const sig = createHmac('sha256', getCookieSigningSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAttributionCookieValue(
  rawCookie: string | null | undefined,
  maxAgeDays = getProductReferralAttributionDays()
): { referralEventKey: string; issuedAtMs: number } | null {
  if (!rawCookie) return null;
  const parts = rawCookie.split('.');
  if (parts.length !== 3) return null;
  const [referralEventKey, rawTs, providedSig] = parts;
  if (!referralEventKey || !/^\d+$/.test(rawTs) || !providedSig) return null;

  const payload = `${referralEventKey}.${rawTs}`;
  const expectedSig = createHmac('sha256', getCookieSigningSecret())
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  const issuedAtMs = Number(rawTs);
  if (!Number.isFinite(issuedAtMs)) return null;
  if (Date.now() - issuedAtMs > maxAgeDays * 24 * 60 * 60 * 1000) return null;
  return { referralEventKey, issuedAtMs };
}

export interface ProductReferralChainMember {
  scoutId: string;
  handle: string;
  eventId?: string | null;
}

export interface OrderedChainNode {
  generation: number; // 1..N (unlimited full snapshot; commission capped at 13)
  scoutId: string;
  handle: string;
  eventId?: string | null;
}

// Approved Conflict A1 (Option 1): Product-Referral Chain
// Tier 1 = refEvent.senderScoutId; Tiers 2..N = refEvent.ancestryChain reversed (most recent upstream sharer first).
// Full chain is retained for snapshots; commission engine slices 1..13.
export function buildProductReferralChainNodes(input: {
  senderScoutId: string;
  senderHandle: string;
  senderEventId: string;
  upstreamChain: ProductReferralChainMember[];
}): OrderedChainNode[] {
  const seen = new Set<string>();
  const nodes: OrderedChainNode[] = [];

  seen.add(input.senderScoutId);
  nodes.push({
    generation: 1,
    scoutId: input.senderScoutId,
    handle: input.senderHandle || 'scout',
    eventId: input.senderEventId,
  });

  const reversedUpstream = [...input.upstreamChain].reverse();
  for (const item of reversedUpstream) {
    if (!item?.scoutId || seen.has(item.scoutId)) continue;
    seen.add(item.scoutId);
    nodes.push({
      generation: nodes.length + 1,
      scoutId: item.scoutId,
      handle: item.handle || 'scout',
      eventId: item.eventId ?? null,
    });
  }

  return nodes;
}

// NS-PRD13-004 (4.16): Exact integer-kobo proportionate partial refund delta
export function computeProportionateReversalKobo(input: {
  originalEligibleMerchandiseKobo: number;
  refundedMerchandiseKobo: number;
  originalCommissionKobo: number;
}): {
  retainedMerchandiseKobo: number;
  revisedCommissionKobo: number;
  amountReversedKobo: number;
} {
  const origMerch = Math.max(0, Math.round(input.originalEligibleMerchandiseKobo));
  const refunded = Math.min(origMerch, Math.max(0, Math.round(input.refundedMerchandiseKobo)));
  const origComm = Math.max(0, Math.round(input.originalCommissionKobo));

  if (origMerch === 0 || origComm === 0) {
    return {
      retainedMerchandiseKobo: 0,
      revisedCommissionKobo: 0,
      amountReversedKobo: 0,
    };
  }

  const retainedMerchandiseKobo = origMerch - refunded;
  // Exact integer math using BigInt to avoid floating-point drift
  const revisedBig =
    (BigInt(origComm) * BigInt(retainedMerchandiseKobo) + BigInt(Math.floor(origMerch / 2))) /
    BigInt(origMerch);
  const revisedCommissionKobo = Math.min(origComm, Number(revisedBig));
  const amountReversedKobo = Math.max(0, origComm - revisedCommissionKobo);

  return {
    retainedMerchandiseKobo,
    revisedCommissionKobo,
    amountReversedKobo,
  };
}

export function generateScoutReferralCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = randomBytes(6);
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `NS-${suffix}`;
}
