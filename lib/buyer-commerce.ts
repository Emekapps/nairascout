// NS-PRD10-001..022 & Blueprint Part D (D13-D19): Buyer Commerce Constants, Validation, Status Maps & Enums

export const MAX_BUYER_ADDRESSES = 5;
export const CART_ITEM_TTL_DAYS = 30;
export const CHECKOUT_SESSION_TTL_MINUTES = (() => {
  const n = Number(process.env.CHECKOUT_SESSION_TTL_MINUTES || '30');
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 30;
})();
export const ABANDONED_CHECKOUT_PROTECTION_DAYS = (() => {
  const n = Number(process.env.ABANDONED_CHECKOUT_PROTECTION_DAYS || '7');
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 7;
})();
export const BUYER_CONFIRMATION_WINDOW_HOURS = 72;
export const MAX_SUPPORT_ATTACHMENTS = 5;
export const MAX_SUPPORT_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10 MB

export type DeliveryMethod = 'DELIVERY' | 'PICKUP';

export interface DeliveryAddressInput {
  label?: string;
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state: string;
  lga: string;
  landmark?: string | null;
  isDefault?: boolean;
}

export interface DeliveryAddressSnapshot {
  addressId: string | null;
  label: string | null;
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  lga: string;
  landmark: string | null;
  capturedAt: string;
}

export function normalizeNigerianPhone(raw: string): { valid: boolean; normalized: string; error?: string } {
  const cleaned = raw.trim().replace(/[\s\-()]/g, '');
  if (!cleaned) {
    return { valid: false, normalized: '', error: 'Nigerian phone number is required.' };
  }
  // Accept 070/080/081/090/091xxxxxxxx (11 digits) or +234 / 234 followed by 10 digits
  if (/^0(70|80|81|90|91)\d{8}$/.test(cleaned)) {
    return { valid: true, normalized: `+234${cleaned.slice(1)}` };
  }
  if (/^\+?234(70|80|81|90|91)\d{8}$/.test(cleaned)) {
    const digits = cleaned.startsWith('+') ? cleaned.slice(1) : cleaned;
    return { valid: true, normalized: `+${digits}` };
  }
  if (/^\+?2340(70|80|81|90|91)\d{8}$/.test(cleaned)) {
    const digits = cleaned.replace(/^\+?2340/, '');
    return { valid: true, normalized: `+234${digits}` };
  }
  return {
    valid: false,
    normalized: cleaned,
    error: 'Enter a valid Nigerian phone number (e.g., 08012345678 or +2348012345678).',
  };
}

export function isStateCoveredBySeller(
  coverageStates: string[] | null | undefined,
  buyerState: string
): boolean {
  const states = (coverageStates ?? []).map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (states.length === 0 || states.includes('nationwide') || states.includes('all states')) {
    return true;
  }
  const target = buyerState.trim().toLowerCase();
  return states.some((s) => s === target || (target.includes('abuja') && s.includes('abuja')) || (s.includes('abuja') && target.includes('abuja')));
}

export const BUYER_ORDER_STATUS_META: Record<
  string,
  { label: string; shortLabel: string; tone: 'info' | 'warning' | 'success' | 'danger' | 'neutral' }
> = {
  Paid: {
    label: 'Order Confirmed (Preparing)',
    shortLabel: 'Order Confirmed',
    tone: 'info',
  },
  Processing: {
    label: 'Preparing Order',
    shortLabel: 'Preparing',
    tone: 'info',
  },
  Dispatched: {
    label: 'Dispatched / In Transit',
    shortLabel: 'In Transit',
    tone: 'warning',
  },
  Delivered: {
    label: 'Delivered — Confirm Receipt (72h Window)',
    shortLabel: 'Confirm Receipt',
    tone: 'warning',
  },
  Completed: {
    label: 'Completed',
    shortLabel: 'Completed',
    tone: 'success',
  },
  Disputed: {
    label: 'Under Dispute',
    shortLabel: 'Disputed',
    tone: 'danger',
  },
  Refunded: {
    label: 'Refunded',
    shortLabel: 'Refunded',
    tone: 'neutral',
  },
};

export function getBuyerOrderStatusDisplay(
  fulfilmentStatus: string,
  buyerConfirmedAt?: string | null
): { label: string; shortLabel: string; tone: 'info' | 'warning' | 'success' | 'danger' | 'neutral' } {
  if (fulfilmentStatus === 'Delivered' && buyerConfirmedAt) {
    return BUYER_ORDER_STATUS_META.Completed;
  }
  return (
    BUYER_ORDER_STATUS_META[fulfilmentStatus] ?? {
      label: fulfilmentStatus,
      shortLabel: fulfilmentStatus,
      tone: 'neutral',
    }
  );
}

// NS-PRD10-022: 7 Module 10 Notification Preference Groups
export interface BuyerNotificationGroupSpec {
  code: string;
  label: string;
  description: string;
  isEssential: boolean;
  defaultInApp: boolean;
  defaultEmail: boolean;
}

export const BUYER_NOTIFICATION_GROUPS: BuyerNotificationGroupSpec[] = [
  {
    code: 'BUYER_ORDERS',
    label: 'Order Confirmation & Fulfilment Updates',
    description:
      'Order confirmation, processing, dispatch tracking, delivery arrival, and 72-hour confirmation notices.',
    isEssential: true,
    defaultInApp: true,
    defaultEmail: true,
  },
  {
    code: 'BUYER_ADDRESS_UPDATES',
    label: 'Delivery Address Change Decisions',
    description: 'Seller approvals or rejections for post-order delivery address change requests.',
    isEssential: true,
    defaultInApp: true,
    defaultEmail: true,
  },
  {
    code: 'BUYER_DISPUTES_AND_SUPPORT',
    label: 'Disputes, Refunds & Support Case Replies',
    description: 'Case escalations, dispute holds, refund completions, and Trust & Safety replies.',
    isEssential: true,
    defaultInApp: true,
    defaultEmail: true,
  },
  {
    code: 'BUYER_CART_ALERTS',
    label: 'Cart Price, Stock & Store Availability Alerts',
    description: 'Notifications when items in your cart change price, run low on stock, or pause.',
    isEssential: false,
    defaultInApp: true,
    defaultEmail: false,
  },
  {
    code: 'BUYER_REFERRAL_EXPIRY',
    label: 'Referral Window & Cart Protection Reminders',
    description: 'Reminders before a received 30-day referral card or 7-day checkout attribution expires.',
    isEssential: false,
    defaultInApp: true,
    defaultEmail: false,
  },
  {
    code: 'SCOUT_REFERRAL_ACTIVITY',
    label: 'Scout Referral & Network Activity',
    description: 'New product cards sent to your Inbox, invitation updates, and Scout responses.',
    isEssential: false,
    defaultInApp: true,
    defaultEmail: true,
  },
  {
    code: 'SCOUT_WALLET_PAYOUTS',
    label: 'Commission Releases & Payout Alerts',
    description: 'Commission releases to Available, 15th-of-month withdrawal status, and security locks.',
    isEssential: true,
    defaultInApp: true,
    defaultEmail: true,
  },
  // NS-PRD11-018 (11.17.18): Dedicated Scouts List notification preference groups
  {
    code: 'SCOUT_INVITATIONS_RECEIVED',
    label: 'Scouts List Invitations Received',
    description: 'Notifications when another Scout sends you a Scouts List invitation or expiry alert.',
    isEssential: false,
    defaultInApp: true,
    defaultEmail: true,
  },
  {
    code: 'SCOUT_INVITATIONS_SENT_UPDATES',
    label: 'Scouts List Sent Invitation Updates',
    description: 'Status updates when your sent invitations are accepted, declined, withdrawn, or expiring soon.',
    isEssential: false,
    defaultInApp: true,
    defaultEmail: true,
  },
  {
    code: 'SCOUT_RELATIONSHIPS',
    label: 'New Scout Connections',
    description: 'Confirmations when a reciprocal Scouts List relationship is established or restored.',
    isEssential: false,
    defaultInApp: true,
    defaultEmail: false,
  },
  {
    code: 'SCOUT_RELATIONSHIP_CHANGES',
    label: 'Scouts List Relationship Changes',
    description: 'Notices when an active contact is removed or pending invitations are cancelled.',
    isEssential: false,
    defaultInApp: true,
    defaultEmail: false,
  },
  {
    code: 'SCOUT_SAFETY_SECURITY',
    label: 'Scouts List Safety & Security Alerts',
    description: 'Essential safety, moderation, and relationship administrative notices.',
    isEssential: true,
    defaultInApp: true,
    defaultEmail: true,
  },
];

// NS-PRD10-021: 12 Buyer/Purchase Support Categories alongside existing 5 Scout topics
export const SCOUT_SUPPORT_TOPICS = [
  { code: 'commission', label: 'Commission Calculation / Ancestry' },
  { code: 'attribution', label: 'Referral-Card Attribution' },
  { code: 'payout', label: 'Monthly Payout / Bank Verification' },
  { code: 'fulfilment', label: 'Order Fulfilment / Dispute' },
  { code: 'abuse', label: 'Abuse / Spam Report' },
] as const;

export const BUYER_SUPPORT_CATEGORIES = [
  { code: 'order_not_delivered', label: 'Item Not Delivered / Past 10-Day SLA' },
  { code: 'wrong_item_received', label: 'Wrong Item Received' },
  { code: 'damaged_or_defective', label: 'Damaged or Defective Item' },
  { code: 'counterfeit_or_misdescribed', label: 'Counterfeit or Not as Described' },
  { code: 'missing_parts_or_quantity', label: 'Missing Parts or Incomplete Quantity' },
  { code: 'delivery_fee_or_billing', label: 'Delivery Fee or Billing Discrepancy' },
  { code: 'delivery_address_issue', label: 'Delivery Address Change / Courier Issue' },
  { code: 'return_or_refund_request', label: 'Return or Refund Request' },
  { code: 'seller_unresponsive', label: 'Seller Unresponsive' },
  { code: 'referral_link_checkout_issue', label: 'Referral Link / Attribution at Checkout' },
  { code: 'cart_or_checkout_technical', label: 'Cart or Checkout Technical Issue' },
  { code: 'suspended_account_order_help', label: 'Order Help (Restricted / Suspended Account)' },
] as const;

export type SupportTopicCode =
  | (typeof SCOUT_SUPPORT_TOPICS)[number]['code']
  | (typeof BUYER_SUPPORT_CATEGORIES)[number]['code'];

export const ALL_SUPPORT_TOPIC_CODES = new Set<string>([
  ...SCOUT_SUPPORT_TOPICS.map((t) => t.code),
  ...BUYER_SUPPORT_CATEGORIES.map((t) => t.code),
]);

export function getSupportTopicLabel(topic: string): string {
  const scoutMatch = SCOUT_SUPPORT_TOPICS.find((t) => t.code === topic);
  if (scoutMatch) return scoutMatch.label;
  const buyerMatch = BUYER_SUPPORT_CATEGORIES.find((t) => t.code === topic);
  if (buyerMatch) return buyerMatch.label;
  return topic;
}
