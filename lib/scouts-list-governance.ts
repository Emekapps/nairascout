// NS-E1..E15 & NS-PRD11-001..024: Blueprint Part E & PRD Module 11 Scouts List Governance Constants & Helpers

export const SCOUTS_INVITATION_DEFAULT_EXPIRY_DAYS = 30;
export const SCOUTS_INVITATION_REMINDER_HOURS_BEFORE_EXPIRY = 72;
export const SCOUTS_INVITATION_MESSAGE_MAX_LENGTH = 250;
export const SCOUTS_SEARCH_PAGE_SIZE = 20;
export const SCOUTS_SEARCH_RATE_LIMIT_PER_MINUTE = 30;

export const MAX_ABUSE_REPORT_ATTACHMENTS = 5;
export const MAX_ABUSE_REPORT_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_ABUSE_ATTACHMENT_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;

export function getScoutsInvitationExpiryDays(): number {
  const raw = Number(
    process.env.SCOUTS_LIST_INVITATION_EXPIRY_DAYS ||
      String(SCOUTS_INVITATION_DEFAULT_EXPIRY_DAYS)
  );
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : SCOUTS_INVITATION_DEFAULT_EXPIRY_DAYS;
}

export function getScoutsInvitationRateLimits() {
  const perHour = Number(process.env.SCOUTS_INVITATION_HOURLY_LIMIT || '5');
  const perDay = Number(process.env.SCOUTS_INVITATION_DAILY_LIMIT || '20');
  const maxPending = Number(process.env.SCOUTS_INVITATION_MAX_PENDING || '100');
  const rejectedCooldownDays = Number(process.env.SCOUTS_REJECTED_COOLDOWN_DAYS || '30');
  const withdrawnOrExpiredCooldownDays = Number(
    process.env.SCOUTS_WITHDRAWN_COOLDOWN_DAYS || '7'
  );
  return {
    perHour: Number.isFinite(perHour) && perHour > 0 ? Math.floor(perHour) : 5,
    perDay: Number.isFinite(perDay) && perDay > 0 ? Math.floor(perDay) : 20,
    maxPending: Number.isFinite(maxPending) && maxPending > 0 ? Math.floor(maxPending) : 100,
    rejectedCooldownDays:
      Number.isFinite(rejectedCooldownDays) && rejectedCooldownDays >= 0
        ? Math.floor(rejectedCooldownDays)
        : 30,
    withdrawnOrExpiredCooldownDays:
      Number.isFinite(withdrawnOrExpiredCooldownDays) && withdrawnOrExpiredCooldownDays >= 0
        ? Math.floor(withdrawnOrExpiredCooldownDays)
        : 7,
  };
}

// NS-PRD11-013 (11.13.3): All 8 required abuse report categories
export const ABUSE_REPORT_CATEGORIES = [
  'Harassment or intimidation',
  'Spam or unwanted invitations',
  'Impersonation',
  'Fraud or suspected scam',
  'Abusive or threatening behaviour',
  'Misleading profile information',
  'Unauthorised or suspicious activity',
  'Other policy violation',
] as const;

export type AbuseReportCategory = (typeof ABUSE_REPORT_CATEGORIES)[number];

export type AbuseReportRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

// NS-PRD11-012 (11.12.5) & 11.2.5: Neutral messaging that never reveals block status or blocker identity
export const NEUTRAL_INVITATION_UNAVAILABLE_MESSAGE =
  'This Scout is currently unavailable for Scouts List invitations.';

export const NEUTRAL_RELATIONSHIP_UNAVAILABLE_MESSAGE =
  'This action cannot be completed for the selected account.';

// NS-PRD11-005: Sanitize optional 250-char invitation personal message (no HTML/script/unsafe links/whitespace-only)
export function sanitizeInvitationPersonalMessage(raw: unknown): string | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw !== 'string') {
    throw new Error('Personal message must be plain text.');
  }
  const trimmed = raw.replace(/\r\n/g, '\n').trim();
  if (!trimmed) return null;

  if (trimmed.length > SCOUTS_INVITATION_MESSAGE_MAX_LENGTH) {
    throw new Error(
      `Personal message cannot exceed ${SCOUTS_INVITATION_MESSAGE_MAX_LENGTH} characters.`
    );
  }

  // Reject HTML tags, script payloads, and unsafe URI schemes
  if (
    /<\/?[a-z][\s\S]*>/i.test(trimmed) ||
    /(?:javascript:|data:text\/html|vbscript:|onerror=|onload=|onclick=)/i.test(trimmed)
  ) {
    throw new Error('Personal message contains unsafe markup or links.');
  }

  // Reject embedded raw URLs to reduce phishing/spam vectors inside invitations
  if (/(?:https?:\/\/|www\.)\S+/i.test(trimmed)) {
    throw new Error('External links are not allowed inside invitation messages.');
  }

  return trimmed;
}

// NS-PRD11-010: Delivery retry schedule (Attempt 1: immediate, Attempt 2: +30m, Attempt 3: +6h within 24h)
export function getNextDeliveryRetryAt(attemptNumber: number, from: Date = new Date()): Date | null {
  if (attemptNumber <= 1) {
    return new Date(from.getTime() + 30 * 60 * 1000);
  }
  if (attemptNumber === 2) {
    return new Date(from.getTime() + 6 * 60 * 60 * 1000);
  }
  return null;
}

// NS-PRD11-019: 24-month (730 days) inactive block & abuse report retention defaults
export const MODULE_11_RETENTION_DEFAULTS = [
  {
    tableName: 'abuse_reports',
    retentionDays: 730,
    legalBasis: 'NDPA safety & moderation audit retention (24 months after resolution)',
    purgeAction: 'ANONYMIZE',
  },
  {
    tableName: 'user_blocks',
    retentionDays: 730,
    legalBasis: 'NDPA safety & block history retention (24 months after unblock)',
    purgeAction: 'DELETE',
  },
] as const;

export interface RelationshipHistoryEntryDTO {
  id: string;
  userId: string;
  otherUserId: string;
  otherHandle: string;
  otherDisplayName: string;
  relationshipId: string | null;
  invitationId: string | null;
  eventType: string;
  actorId: string | null;
  reason: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface MutedScoutDTO {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  mutedAt: string;
}

export interface ExternalInvitePreviewDTO {
  token: string;
  invitationId: string;
  senderId: string;
  senderHandle: string;
  senderDisplayName: string;
  senderAvatarUrl: string | null;
  senderLocation: string | null;
  senderIsSellerVerified: boolean;
  recipientId: string | null;
  interestCategories: string[];
  personalMessage: string | null;
  status: string;
  expiresAt: string;
  createdAt: string;
  actionable: boolean;
  unavailableReason: string | null;
}
