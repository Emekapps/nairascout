// NS-PRD8-001..022 & Blueprint Part D: Listing Governance Constants, Policies,
// Availability Lifecycle, Expiry Math, Automated Moderation Screening, and Material Edit Detection.

export const MIN_UNIT_PRICE_NAIRA = 5000;
export const MIN_UNIT_PRICE_KOBO = MIN_UNIT_PRICE_NAIRA * 100; // 500,000 kobo
export const MAX_TITLE_CHARS = 120;
export const MAX_SHORT_DESC_CHARS = 300;
export const MAX_FULL_DESC_CHARS = 5000;
export const MAX_BRAND_CHARS = 100;
export const MAX_MODEL_CHARS = 100;
export const MAX_STRUCTURED_SPECS = 15;
export const DEFAULT_LOW_STOCK_THRESHOLD = 5;
export const LISTING_EXPIRY_REMINDER_HOURS = 48;

export type ProductCondition = 'NEW' | 'USED' | 'REFURBISHED';

export type ListingAvailabilityStatus =
  | 'IN_STOCK'
  | 'LOW_STOCK'
  | 'OUT_OF_STOCK'
  | 'TEMPORARILY_UNAVAILABLE'
  | 'DISCONTINUED';

export type ListingModerationStatus =
  | 'APPROVED'
  | 'PENDING_REVIEW'
  | 'CHANGES_REQUIRED'
  | 'REJECTED';

export interface StructuredSpecEntry {
  key: string;
  value: string;
}

export interface CategorySpecField {
  key: string;
  label: string;
  required: boolean;
  placeholder?: string;
}

export interface CategorySpecSchema {
  fields: CategorySpecField[];
  requiredDisclosures?: string[];
}

export interface DeliveryCoverageConfig {
  states: string[];
  estimatedDeliveryDays: string;
  pickupAvailable: boolean;
  pickupArea?: string | null;
}

export interface ListingTermsSnapshot {
  priceKobo: number;
  deliveryFeeKobo: number;
  returnPolicy: string;
  returnPolicyTemplate: string;
  warranty: string;
  warrantyTemplate: string;
  warrantyDuration: string | null;
  condition: ProductCondition;
  brand: string | null;
  modelNumber: string | null;
  deliveryCoverage: DeliveryCoverageConfig;
  capturedAt: string;
}

export type ReturnPolicyTemplateCode =
  | 'STANDARD_7_DAY'
  | 'EXCHANGE_OR_DEFECT_ONLY'
  | 'SEALED_HYGIENE_DEFECT_ONLY';

export type WarrantyTemplateCode =
  | 'MANUFACTURER_WARRANTY'
  | 'SELLER_WARRANTY'
  | 'NO_ADDITIONAL_WARRANTY';

export const RETURN_POLICY_TEMPLATES: Record<
  ReturnPolicyTemplateCode,
  { code: ReturnPolicyTemplateCode; label: string; policyText: string }
> = {
  STANDARD_7_DAY: {
    code: 'STANDARD_7_DAY',
    label: 'Standard 7-Day Return (Unused & Original Packaging)',
    policyText:
      'Eligible for return within 7 calendar days of delivery if unused, undamaged, and in original packaging. Statutory Nigerian consumer rights apply.',
  },
  EXCHANGE_OR_DEFECT_ONLY: {
    code: 'EXCHANGE_OR_DEFECT_ONLY',
    label: 'Defective, Damaged, or Wrong Item Return (7 Days)',
    policyText:
      'Eligible for return or replacement within 7 calendar days if defective, damaged on arrival, counterfeit, or materially not as described. Statutory Nigerian consumer rights apply.',
  },
  SEALED_HYGIENE_DEFECT_ONLY: {
    code: 'SEALED_HYGIENE_DEFECT_ONLY',
    label: 'Sealed / Hygiene Item (Unopened or Defective Only)',
    policyText:
      'For hygiene and safety, sealed items may only be returned unopened or if defective, expired, or materially misdescribed on arrival. Statutory Nigerian consumer rights apply.',
  },
};

export const WARRANTY_TEMPLATES: Record<
  WarrantyTemplateCode,
  { code: WarrantyTemplateCode; label: string; defaultText: string }
> = {
  SELLER_WARRANTY: {
    code: 'SELLER_WARRANTY',
    label: 'Seller Fulfilment & Repair Warranty',
    defaultText: 'Backed by Seller warranty covering manufacturing or functional defects.',
  },
  MANUFACTURER_WARRANTY: {
    code: 'MANUFACTURER_WARRANTY',
    label: 'Official Manufacturer Warranty',
    defaultText: 'Covered by official manufacturer service-centre warranty.',
  },
  NO_ADDITIONAL_WARRANTY: {
    code: 'NO_ADDITIONAL_WARRANTY',
    label: 'No Extra Commercial Warranty (Statutory Rights Apply)',
    defaultText:
      'No separate extended commercial warranty; statutory Nigerian consumer rights and Seller fulfilment protections apply.',
  },
};

export function resolveReturnPolicyText(
  templateCode?: string | null,
  customDetails?: string | null
): { code: ReturnPolicyTemplateCode; text: string } {
  const code = (
    templateCode && templateCode in RETURN_POLICY_TEMPLATES ? templateCode : 'STANDARD_7_DAY'
  ) as ReturnPolicyTemplateCode;
  const base = RETURN_POLICY_TEMPLATES[code].policyText;
  const note = customDetails?.trim();
  if (!note) return { code, text: base };
  const suffix = 'Statutory Nigerian consumer rights apply.';
  const combined = note.toLowerCase().includes('statutory') ? note : `${note} (${suffix})`;
  return { code, text: `${RETURN_POLICY_TEMPLATES[code].label}: ${combined}` };
}

export function resolveWarrantyText(
  templateCode?: string | null,
  duration?: string | null
): { code: WarrantyTemplateCode; text: string; duration: string | null } {
  const code = (
    templateCode && templateCode in WARRANTY_TEMPLATES ? templateCode : 'SELLER_WARRANTY'
  ) as WarrantyTemplateCode;
  const cleanDur = duration?.trim() || null;
  const base = WARRANTY_TEMPLATES[code].defaultText;
  if (code === 'NO_ADDITIONAL_WARRANTY' || !cleanDur) {
    return { code, text: base, duration: cleanDur };
  }
  return { code, text: `${cleanDur} — ${base}`, duration: cleanDur };
}

export function normalizeProductCondition(raw: unknown): ProductCondition {
  const up = typeof raw === 'string' ? raw.trim().toUpperCase() : '';
  if (up === 'USED' || up === 'REFURBISHED') return up;
  return 'NEW';
}

export function sanitizeStructuredSpecs(raw: unknown): StructuredSpecEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: StructuredSpecEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const key = String((item as { key?: unknown }).key ?? '').trim().slice(0, 60);
    const value = String((item as { value?: unknown }).value ?? '').trim().slice(0, 140);
    if (key && value) {
      out.push({ key, value });
    }
    if (out.length >= MAX_STRUCTURED_SPECS) break;
  }
  return out;
}

export function sanitizeDeliveryCoverage(
  raw: unknown,
  fallbackState?: string | null
): DeliveryCoverageConfig {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const rawStates = Array.isArray(obj.states)
    ? obj.states.map((s) => String(s).trim()).filter(Boolean)
    : [];
  const states =
    rawStates.length > 0
      ? Array.from(new Set(rawStates)).slice(0, 38)
      : [fallbackState?.trim() || 'Nationwide'];
  const estimatedDeliveryDays =
    typeof obj.estimatedDeliveryDays === 'string' && obj.estimatedDeliveryDays.trim()
      ? obj.estimatedDeliveryDays.trim().slice(0, 80)
      : '2–5 business days';
  const pickupAvailable = Boolean(obj.pickupAvailable);
  const pickupArea =
    pickupAvailable && typeof obj.pickupArea === 'string' && obj.pickupArea.trim()
      ? obj.pickupArea.trim().slice(0, 120)
      : null;

  return {
    states,
    estimatedDeliveryDays,
    pickupAvailable,
    pickupArea,
  };
}

export function computeAvailabilityStatus(params: {
  stock: number;
  lowStockThreshold?: number;
  currentAvailability?: string | null;
  manualOverride?: 'TEMPORARILY_UNAVAILABLE' | 'DISCONTINUED' | 'AUTO' | null;
}): ListingAvailabilityStatus {
  const threshold = Math.max(1, Math.min(1000, params.lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD));
  if (params.manualOverride === 'TEMPORARILY_UNAVAILABLE' || params.manualOverride === 'DISCONTINUED') {
    return params.manualOverride;
  }
  if (
    params.manualOverride !== 'AUTO' &&
    (params.currentAvailability === 'TEMPORARILY_UNAVAILABLE' ||
      params.currentAvailability === 'DISCONTINUED')
  ) {
    return params.currentAvailability;
  }
  if (params.stock <= 0) return 'OUT_OF_STOCK';
  if (params.stock <= threshold) return 'LOW_STOCK';
  return 'IN_STOCK';
}

export function isListingPurchasable(params: {
  status: string;
  stock: number;
  availabilityStatus?: string | null;
  moderationStatus?: string | null;
  expiresAt?: Date | string | null;
  isStorePaused?: boolean;
  now?: Date;
}): boolean {
  if (params.status !== 'PUBLISHED') return false;
  if (params.isStorePaused) return false;
  if (params.stock <= 0) return false;
  if (
    params.availabilityStatus === 'OUT_OF_STOCK' ||
    params.availabilityStatus === 'TEMPORARILY_UNAVAILABLE' ||
    params.availabilityStatus === 'DISCONTINUED'
  ) {
    return false;
  }
  if (params.moderationStatus && params.moderationStatus !== 'APPROVED') {
    return false;
  }
  if (params.expiresAt) {
    const exp = params.expiresAt instanceof Date ? params.expiresAt : new Date(params.expiresAt);
    if (!Number.isNaN(exp.getTime()) && exp.getTime() <= (params.now ?? new Date()).getTime()) {
      return false;
    }
  }
  return true;
}

export function computeListingExpiryDate(publishedAt: Date, durationDays = 10): Date {
  return new Date(publishedAt.getTime() + durationDays * 24 * 60 * 60 * 1000);
}

export function computeLiveDaysRemaining(
  expiresAt: Date | string | null | undefined,
  status: string,
  now: Date = new Date()
): number {
  if (status === 'DRAFT') return 10;
  if (status !== 'PUBLISHED') return 0;
  if (!expiresAt) return 10;
  const exp = expiresAt instanceof Date ? expiresAt : new Date(expiresAt);
  if (Number.isNaN(exp.getTime())) return 0;
  const msLeft = exp.getTime() - now.getTime();
  if (msLeft <= 0) return 0;
  return Math.max(1, Math.ceil(msLeft / (24 * 60 * 60 * 1000)));
}

// NS-PRD8-016: Automated prohibited-item / bypass / counterfeit screening on publish or material edit
const PROHIBITED_PATTERNS: Array<{ pattern: RegExp; flag: string }> = [
  {
    pattern: /\b(firearm|ammunition|ak-?47|glock|explosive|cocaine|heroin|methamphetamine|cannabis|tramadol\s+without|hard\s+drugs)\b/i,
    flag: 'Prohibited or controlled goods keyword detected',
  },
  {
    pattern: /\b(replica\s+(?:grade|1:1)|aaa\s+fake|counterfeit|stolen\s+(?:phone|iphone|laptop)|cloned\s+card)\b/i,
    flag: 'Counterfeit or illicit goods indicator detected',
  },
  {
    pattern: /\b(pay\s+(?:outside|directly\s+to\s+(?:my|opay|palmpay|moniepoint))|dm\s+whatsapp\s+to\s+pay|bypass\s+nairascout)\b/i,
    flag: 'Off-platform payment bypass solicitation detected',
  },
  {
    pattern: /(?:https?:\/\/wa\.me\/|chat\.whatsapp\.com\/|t\.me\/)/i,
    flag: 'External messaging payment redirect link detected in listing copy',
  },
];

export function runAutomatedListingScreening(input: {
  title: string;
  shortDescription?: string | null;
  description: string;
  brand?: string | null;
  structuredSpecs?: StructuredSpecEntry[];
}): {
  passed: boolean;
  flags: string[];
  recommendedStatus: ListingModerationStatus;
} {
  const haystack = [
    input.title,
    input.shortDescription ?? '',
    input.description,
    input.brand ?? '',
    ...(input.structuredSpecs ?? []).map((s) => `${s.key} ${s.value}`),
  ].join('\n');

  const flags: string[] = [];
  for (const rule of PROHIBITED_PATTERNS) {
    if (rule.pattern.test(haystack)) {
      flags.push(rule.flag);
    }
  }

  return {
    passed: flags.length === 0,
    flags,
    recommendedStatus: flags.length === 0 ? 'APPROVED' : 'PENDING_REVIEW',
  };
}

// NS-PRD8-017: Detect material listing edits on a PUBLISHED listing that require re-moderation.
// Minor typo fixes, stock adjustments, availability toggles, or unit price/delivery fee updates
// remain live without forcing re-moderation (unless automated screening flags the new copy).
export function detectMaterialListingEdit(
  before: {
    title: string;
    category: string;
    condition: string;
    brand: string | null;
    modelNumber: string | null;
    shortDescription: string | null;
    description: string;
    imageUrls: string[];
    videoLinks: Array<{ url: string }>;
    returnPolicyTemplate: string;
    warrantyTemplate: string;
    structuredSpecs: StructuredSpecEntry[];
  },
  after: {
    title: string;
    category: string;
    condition: string;
    brand: string | null;
    modelNumber: string | null;
    shortDescription: string | null;
    description: string;
    imageUrls: string[];
    videoLinks: Array<{ url: string }>;
    returnPolicyTemplate: string;
    warrantyTemplate: string;
    structuredSpecs: StructuredSpecEntry[];
  }
): { isMaterial: boolean; reasons: string[] } {
  const reasons: string[] = [];

  if (before.category !== after.category) reasons.push('Category changed');
  if (before.condition !== after.condition) reasons.push('Item condition changed');
  if ((before.brand ?? '') !== (after.brand ?? '')) reasons.push('Brand changed');
  if ((before.modelNumber ?? '') !== (after.modelNumber ?? '')) reasons.push('Model number changed');
  if (before.returnPolicyTemplate !== after.returnPolicyTemplate) {
    reasons.push('Return policy template changed');
  }
  if (before.warrantyTemplate !== after.warrantyTemplate) {
    reasons.push('Warranty template changed');
  }

  if (JSON.stringify(before.imageUrls) !== JSON.stringify(after.imageUrls)) {
    reasons.push('Product photos changed');
  }
  if (
    JSON.stringify(before.videoLinks.map((v) => v.url)) !==
    JSON.stringify(after.videoLinks.map((v) => v.url))
  ) {
    reasons.push('Product videos changed');
  }
  if (JSON.stringify(before.structuredSpecs) !== JSON.stringify(after.structuredSpecs)) {
    reasons.push('Structured specifications changed');
  }

  // Title/description: tolerate tiny typo edits (<= 4 character-length diff & shared prefix/words),
  // flag substantial rewrites.
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
  const bTitle = norm(before.title);
  const aTitle = norm(after.title);
  if (bTitle !== aTitle) {
    const bWords = new Set(bTitle.split(' '));
    const aWords = new Set(aTitle.split(' '));
    const diffCount =
      [...bWords].filter((w) => !aWords.has(w)).length +
      [...aWords].filter((w) => !bWords.has(w)).length;
    if (Math.abs(bTitle.length - aTitle.length) > 5 || diffCount > 2) {
      reasons.push('Product title substantially changed');
    }
  }

  const bDesc = norm(before.description);
  const aDesc = norm(after.description);
  if (bDesc !== aDesc && Math.abs(bDesc.length - aDesc.length) > 35) {
    reasons.push('Product description substantially rewritten');
  }

  return {
    isMaterial: reasons.length > 0,
    reasons,
  };
}
