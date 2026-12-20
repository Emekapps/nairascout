'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  FileCheck,
  FileText,
  Gavel,
  History,
  Layers,
  LifeBuoy,
  Loader2,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  Tags,
  Users,
  X,
} from '@/components/icons';
import {
  ALL_PLATFORM_ADMIN_ROLES,
  type AccountStatus,
  type ActiveRestrictionDTO,
  type AdminRole,
  type CapabilityCode,
  type RestrictionScope,
  type SellerStatus,
  type SubscriptionStatus,
  type VerificationStatus,
} from '@/lib/auth/rbac';
import { formatWholeNaira } from '@/lib/commission-engine';
import type { CategorySpecSchema } from '@/lib/listing-governance';
import type {
  AbuseReportRecord,
  AccountRecoveryRequestDTO,
  AdminManagedListingRow,
  AuditLogRecord,
  GovernanceAppealDTO,
  GovernanceReasonCategory,
  HelpArticleDTO,
  InventoryLedgerEntryDTO,
  ListingCategoryDTO,
  ListingHistoryEntryDTO,
  MakerCheckerActionType,
  MakerCheckerRequestDTO,
  PlatformPolicyDTO,
  VerificationRecord,
} from '@/lib/nairascout-store';
import type { AbuseReportRiskLevel } from '@/lib/scouts-list-governance';
import { AdminContentManager } from './admin/AdminContentManager';
import { AdminMfaGate } from './admin/AdminMfaGate';
import { AttributionCommissionAdminPanel } from './admin/AttributionCommissionAdminPanel';
import { UserIdentityRow } from './shared/UserIdentityRow';
import { ThemeToggle } from './layout/ThemeToggle';
import { SiteFooter } from './layout/SiteFooter';

function serializeSpecSchemaInput(schema?: CategorySpecSchema): string {
  if (!schema || !Array.isArray(schema.fields) || schema.fields.length === 0) return '';
  return schema.fields.map((f) => (f.required ? `${f.label}*` : f.label)).join(', ');
}

function parseSpecSchemaInput(raw: string): CategorySpecSchema {
  const parts = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) return { fields: [], requiredDisclosures: [] };
  return {
    fields: parts.slice(0, 15).map((labelRaw) => {
      const required = labelRaw.endsWith('*');
      const label = (required ? labelRaw.slice(0, -1) : labelRaw).trim();
      const key = label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
      return {
        key: key || 'spec',
        label: label || 'Spec',
        required,
      };
    }),
    requiredDisclosures: [],
  };
}

export interface AdminVerificationRow extends VerificationRecord {
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  email: string;
  sellerName: string | null;
  sellerType: 'INDIVIDUAL' | 'BUSINESS' | null;
  sellerClassification?: string | null;
  sellerStatus: SellerStatus | null;
  sellerOwnerUserId?: string;
}

export interface AdminManagedUserRow {
  userId: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  accountStatus: AccountStatus;
  restrictionReason: string | null;
  closedAt: string | null;
  sellerProfileId: string | null;
  sellerName: string | null;
  sellerClassification?: string | null;
  isStorePaused?: boolean;
  sellerStatus: SellerStatus | null;
  subscriptionPlan: string | null;
  subscriptionStatus: SubscriptionStatus | null;
  gracePeriodEndsAt?: string | null;
  cancelAtPeriodEnd?: boolean;
  scheduledDowngradePlan?: string | null;
  adminRole: AdminRole | null;
  hasPermanentAncestry: boolean;
  ledgerEntriesCount: number;
}

export interface AdminRestrictionRow extends ActiveRestrictionDTO {
  userId: string;
  userHandle: string;
  imposedByHandle: string;
  liftedAt: string | null;
}

export interface AdminReferralModerationRow {
  id: string;
  productListingId: string;
  senderScoutId: string;
  senderHandle: string;
  recipientHandle: string;
  channel: string;
  note: string;
  lifecycleStatus: string;
  messageModerationStatus: string;
  restrictionReason: string | null;
  restrictedAt: string | null;
  createdAt: string;
}

export interface AdminConsoleData {
  adminUserId: string;
  adminRole: AdminRole | null;
  verifications: AdminVerificationRow[];
  users: AdminManagedUserRow[];
  restrictions: AdminRestrictionRow[];
  makerCheckerRequests: MakerCheckerRequestDTO[];
  governanceAppeals: GovernanceAppealDTO[];
  abuseReports: AbuseReportRecord[];
  auditLogs: AuditLogRecord[];
  categories: ListingCategoryDTO[];
  policies: PlatformPolicyDTO[];
  helpArticles: HelpArticleDTO[];
  recoveryRequests?: AccountRecoveryRequestDTO[];
  listings?: AdminManagedListingRow[];
  referralModerationEvents?: AdminReferralModerationRow[];
}

export type AdminSection =
  | 'overview'
  | 'verifications'
  | 'listings'
  | 'users'
  | 'approvals'
  | 'appeals'
  | 'recoveries'
  | 'categories'
  | 'content'
  | 'attribution'
  | 'audit_logs';

interface AdminConsoleViewProps {
  initialSection: AdminSection;
  authenticated: boolean;
  initialAdminData: AdminConsoleData | null;
  mfaRequired?: boolean;
  mfaHasFactor?: boolean;
}

export default function AdminConsoleView({
  initialSection,
  authenticated,
  initialAdminData,
  mfaRequired = false,
  mfaHasFactor = false,
}: AdminConsoleViewProps) {
  const [adminData, setAdminData] = useState<AdminConsoleData | null>(initialAdminData);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; message: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Verification Queue filters & notes (NS-SEL-035..046)
  const [verifFilter, setVerifFilter] = useState<'ALL' | VerificationStatus>('SUBMITTED');
  const [notesByVerif, setNotesByVerif] = useState<Record<string, string>>({});
  const [rejectionCategoryByVerif, setRejectionCategoryByVerif] = useState<
    Record<string, 'CORRECTABLE' | 'PROHIBITED_INELIGIBLE'>
  >({});
  const [escalateByVerif, setEscalateByVerif] = useState<Record<string, boolean>>({});
  const [signedPreview, setSignedPreview] = useState<{
    path: string;
    signedUrl: string | null;
  } | null>(null);

  // User Governance & Restriction state
  const [userSearch, setUserSearch] = useState('');
  const [govReason, setGovReason] = useState('');
  const [reasonCategory, setReasonCategory] = useState<GovernanceReasonCategory>('GENERAL');
  const [selectedUserId, setSelectedUserId] = useState<string>(
    initialAdminData?.users[0]?.userId || ''
  );
  const [restrictionScope, setRestrictionScope] = useState<RestrictionScope>('CAPABILITY');
  const [restrictionCapability, setRestrictionCapability] =
    useState<CapabilityCode>('CREATE_REFERRAL');
  const [restrictionDays, setRestrictionDays] = useState('14');

  // Maker-Checker state
  const [mcActionType, setMcActionType] =
    useState<MakerCheckerActionType>('COMMISSION_ADJUSTMENT');
  const [mcTargetUserId, setMcTargetUserId] = useState<string>(
    initialAdminData?.users[0]?.userId || ''
  );
  const [mcAmountNaira, setMcAmountNaira] = useState('2500');
  const [mcAdminRole, setMcAdminRole] = useState<AdminRole>('FINANCE_OFFICER');
  const [mcDirectReferrerId, setMcDirectReferrerId] = useState('');
  const [mcSecondUserId, setMcSecondUserId] = useState<string>(
    initialAdminData?.users[1]?.userId || ''
  );
  const [mcIncidentRef, setMcIncidentRef] = useState('');
  const [mcReason, setMcReason] = useState('');
  const [checkerNotesById, setCheckerNotesById] = useState<Record<string, string>>({});

  // Abuse report triage notes & risk overrides (Module 11.13 / B7)
  const [abuseNotesById, setAbuseNotesById] = useState<Record<string, string>>({});
  const [abuseRiskById, setAbuseRiskById] = useState<Record<string, AbuseReportRiskLevel>>({});
  const [refModReasonById, setRefModReasonById] = useState<Record<string, string>>({});

  // Appeals state
  const [appealNotesById, setAppealNotesById] = useState<Record<string, string>>({});

  // Account Recovery notes state (NS-AUT-007)
  const [recoveryNotesById, setRecoveryNotesById] = useState<Record<string, string>>({});

  // Audit Log filter
  const [auditQuery, setAuditQuery] = useState('');

  // Listing Categories manager state (SUPER_ADMIN — NS-GOV-005 & NS-PRD8-009)
  const [newCatParentId, setNewCatParentId] = useState<string>('');
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatSpecFields, setNewCatSpecFields] = useState('');
  const [newCatSort, setNewCatSort] = useState('10');
  const [newCatActive, setNewCatActive] = useState(true);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatParentId, setEditCatParentId] = useState<string>('');
  const [editCatName, setEditCatName] = useState('');
  const [editCatDesc, setEditCatDesc] = useState('');
  const [editCatSpecFields, setEditCatSpecFields] = useState('');
  const [editCatSort, setEditCatSort] = useState('0');
  const [migrateFromId, setMigrateFromId] = useState('');
  const [migrateToId, setMigrateToId] = useState('');
  const [migrateDeactivateSource, setMigrateDeactivateSource] = useState(false);

  // Listing Moderation & History Inspector state (NS-PRD8-016 & NS-PRD8-018)
  const [listingModFilter, setListingModFilter] = useState<
    'ALL' | 'PENDING_REVIEW' | 'CHANGES_REQUIRED' | 'REJECTED' | 'APPROVED' | 'SUSPENDED'
  >('ALL');
  const [listingSearch, setListingSearch] = useState('');
  const [listingModNotesById, setListingModNotesById] = useState<Record<string, string>>({});
  const [adminHistoryListingId, setAdminHistoryListingId] = useState<string | null>(null);
  const [adminHistoryLoadingId, setAdminHistoryLoadingId] = useState<string | null>(null);
  const [adminHistoryByListingId, setAdminHistoryByListingId] = useState<
    Record<
      string,
      { history: ListingHistoryEntryDTO[]; inventory: InventoryLedgerEntryDTO[] }
    >
  >({});

  const buildHeaders = (): HeadersInit => ({
    'Content-Type': 'application/json',
    'X-Requested-With': 'NairaScout',
  });

  const handleSignDocument = async (path: string) => {
    setFeedback(null);
    const res = await fetch(`/api/admin?signPath=${encodeURIComponent(path)}`);
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: 'err', message: data.error || 'Could not sign document URL.' });
      return;
    }
    setSignedPreview({
      path,
      signedUrl: data.signedUrl ?? null,
    });
  };

  const handleVerificationDecision = async (
    verificationId: string,
    decision: 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED' | 'ACTION_REQUIRED' | 'REVOKED'
  ) => {
    const reviewerNotes = (notesByVerif[verificationId] || '').trim();
    if (!reviewerNotes && decision !== 'UNDER_REVIEW') {
      setFeedback({
        type: 'err',
        message: 'Mandatory reviewer notes are required before submitting a verification decision.',
      });
      return;
    }
    const rejectionCategory =
      decision === 'REJECTED' || decision === 'REVOKED'
        ? (rejectionCategoryByVerif[verificationId] ?? 'CORRECTABLE')
        : null;
    const escalate = Boolean(escalateByVerif[verificationId]);

    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          action: 'review_verification',
          verificationId,
          decision,
          reviewerNotes,
          rejectionCategory,
          escalate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', message: data.error || 'Verification review failed.' });
        return;
      }
      if (data.admin) setAdminData(data.admin);
      setFeedback({
        type: 'ok',
        message: `Verification ${verificationId} marked ${decision}${escalate ? ' (escalated +5bd SLA)' : ''} and recorded in audit logs.`,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleUserGovernance = async (payload: {
    targetUserId: string;
    actionType:
      | 'SET_ACCOUNT_STATUS'
      | 'SET_SELLER_STATUS'
      | 'SET_SUBSCRIPTION_STATUS'
      | 'HOLD_PENDING_COMMISSIONS'
      | 'RESOLVE_ABUSE_REPORT';
    accountStatus?: AccountStatus;
    sellerStatus?: SellerStatus;
    subscriptionStatus?: SubscriptionStatus;
    abuseReportId?: string;
    abuseResolution?: 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
    abuseRiskLevel?: AbuseReportRiskLevel;
    adminNotes?: string;
    reasonOverride?: string;
  }) => {
    const reason = (payload.reasonOverride ?? govReason).trim();
    if (!reason) {
      setFeedback({
        type: 'err',
        message: 'Documented governance reason is required before applying changes.',
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          action: 'user_governance',
          targetUserId: payload.targetUserId,
          actionType: payload.actionType,
          accountStatus: payload.accountStatus,
          sellerStatus: payload.sellerStatus,
          subscriptionStatus: payload.subscriptionStatus,
          reasonCategory,
          abuseReportId: payload.abuseReportId,
          abuseResolution: payload.abuseResolution,
          abuseRiskLevel: payload.abuseRiskLevel,
          adminNotes: payload.adminNotes,
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', message: data.error || 'Governance action failed.' });
        return;
      }
      if (data.admin) setAdminData(data.admin);
      setGovReason('');
      setFeedback({
        type: 'ok',
        message:
          payload.actionType === 'SET_ACCOUNT_STATUS' &&
          (payload.accountStatus === 'SUSPENDED' || reasonCategory === 'FRAUD_INVESTIGATION')
            ? 'Account governance updated, pending commissions placed On Hold, and action logged.'
            : 'Governance action applied and logged.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleReinstateClosedAccount = async (targetUserId: string) => {
    const reason = govReason.trim();
    if (reason.length < 5) {
      setFeedback({
        type: 'err',
        message: 'Documented Super Admin reinstatement justification (minimum 5 chars) is required.',
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          action: 'reinstate_closed_account',
          targetUserId,
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', message: data.error || 'Account reinstatement failed.' });
        return;
      }
      if (data.admin) setAdminData(data.admin);
      setGovReason('');
      setFeedback({
        type: 'ok',
        message: 'Closed account explicitly reinstated to ACTIVE by Super Admin and recorded in audit logs.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleManageRestriction = async (
    payload:
      | { operation: 'IMPOSE'; targetUserId: string }
      | { operation: 'LIFT'; restrictionId: string }
  ) => {
    const reason =
      govReason.trim() || (payload.operation === 'LIFT' ? 'Restriction cleared after review' : '');
    if (!reason) {
      setFeedback({
        type: 'err',
        message: 'Documented governance reason is required before imposing a restriction.',
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const body =
        payload.operation === 'LIFT'
          ? {
              action: 'manage_restriction',
              operation: 'LIFT',
              restrictionId: payload.restrictionId,
              reason,
            }
          : {
              action: 'manage_restriction',
              operation: 'IMPOSE',
              targetUserId: payload.targetUserId,
              scope: restrictionScope,
              capabilityCode: restrictionCapability,
              reasonCategory,
              expiresInDays: restrictionDays ? Number(restrictionDays) : null,
              reason,
            };
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', message: data.error || 'Restriction update failed.' });
        return;
      }
      if (data.admin) setAdminData(data.admin);
      setGovReason('');
      setFeedback({
        type: 'ok',
        message:
          payload.operation === 'LIFT'
            ? 'Capability restriction lifted and logged.'
            : reasonCategory === 'FRAUD_INVESTIGATION'
              ? 'Fraud investigation restriction imposed and pending commissions placed On Hold.'
              : 'Granular capability restriction imposed.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleCreateMakerChecker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mcTargetUserId || !mcReason.trim()) {
      setFeedback({ type: 'err', message: 'Target user and Maker reason are required.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      if (mcActionType === 'RESTORE_SCOUT_RELATIONSHIP') {
        if (!mcSecondUserId || mcSecondUserId === mcTargetUserId) {
          setFeedback({
            type: 'err',
            message: 'Select a distinct second Scout account to restore a relationship.',
          });
          setBusy(false);
          return;
        }
      }
      const payload: Record<string, unknown> =
        mcActionType === 'ROLE_ASSIGNMENT'
          ? { adminRole: mcAdminRole }
          : mcActionType === 'ANCESTRY_OVERRIDE'
            ? { directReferrerId: mcDirectReferrerId.trim() || null }
            : mcActionType === 'RESTORE_SCOUT_RELATIONSHIP'
              ? {
                  secondUserId: mcSecondUserId,
                  incidentRef: mcIncidentRef.trim() || null,
                }
              : { amountNaira: Number(mcAmountNaira || 0) };

      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          action: 'maker_checker_create',
          actionType: mcActionType,
          targetUserId: mcTargetUserId,
          payload,
          reason: mcReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', message: data.error || 'Failed to create Maker request.' });
        return;
      }
      if (data.admin) setAdminData(data.admin);
      setMcReason('');
      setMcIncidentRef('');
      setFeedback({
        type: 'ok',
        message:
          'Maker-Checker request queued. A second distinct Checker officer must approve execution.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDecideMakerChecker = async (
    requestId: string,
    decision: 'APPROVED' | 'REJECTED'
  ) => {
    const checkerNotes = (checkerNotesById[requestId] || '').trim();
    if (!checkerNotes) {
      setFeedback({ type: 'err', message: 'Checker decision notes are required.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          action: 'maker_checker_decide',
          requestId,
          decision,
          checkerNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', message: data.error || 'Checker decision failed.' });
        return;
      }
      if (data.admin) setAdminData(data.admin);
      setFeedback({
        type: 'ok',
        message:
          decision === 'APPROVED'
            ? 'Dual-control request approved & executed atomically.'
            : 'Dual-control request rejected.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDecideAppeal = async (
    appealId: string,
    decision: 'UNDER_REVIEW' | 'UPHELD' | 'OVERTURNED'
  ) => {
    const decisionNotes = (appealNotesById[appealId] || '').trim();
    if (!decisionNotes && decision !== 'UNDER_REVIEW') {
      setFeedback({ type: 'err', message: 'Appeal resolution notes are required.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          action: 'decide_appeal',
          appealId,
          decision,
          decisionNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', message: data.error || 'Appeal decision failed.' });
        return;
      }
      if (data.admin) setAdminData(data.admin);
      setFeedback({ type: 'ok', message: `Appeal ${appealId} updated to ${decision}.` });
    } finally {
      setBusy(false);
    }
  };

  const handleRestrictReferral = async (
    referralEventId: string,
    decision: 'RESTRICT' | 'RESTORE'
  ) => {
    const reason = (refModReasonById[referralEventId] || '').trim();
    if (!reason) {
      setFeedback({ type: 'err', message: 'A documented moderation reason is required.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          action: 'restrict_referral',
          referralEventId,
          decision,
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', message: data.error || 'Referral moderation update failed.' });
        return;
      }
      if (data.admin) setAdminData(data.admin);
      setFeedback({
        type: 'ok',
        message:
          decision === 'RESTRICT'
            ? `Product referral ${referralEventId.slice(0, 8)} restricted.`
            : `Product referral ${referralEventId.slice(0, 8)} restored.`,
      });
    } finally {
      setBusy(false);
    }
  };

  // NS-AUT-007: Stage 1 & Stage 2 Dual-Officer Account Recovery Handlers
  const handleReviewRecovery = async (
    requestId: string,
    decision: 'UNDER_REVIEW' | 'RECOMMENDED_APPROVAL' | 'REJECTED'
  ) => {
    const reviewerNotes = (recoveryNotesById[requestId] || '').trim();
    if (reviewerNotes.length < 5 && decision !== 'UNDER_REVIEW') {
      setFeedback({
        type: 'err',
        message: 'Documented reviewer notes (min 5 chars) are required before recommending approval or rejecting.',
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          action: 'review_recovery',
          requestId,
          decision,
          reviewerNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', message: data.error || 'Recovery review update failed.' });
        return;
      }
      if (data.admin) setAdminData(data.admin);
      setFeedback({
        type: 'ok',
        message: `Recovery request ${requestId.slice(0, 8)} marked ${decision}.`,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleApproveRecovery = async (requestId: string) => {
    const approvalNotes = (recoveryNotesById[requestId] || '').trim();
    if (approvalNotes.length < 5) {
      setFeedback({
        type: 'err',
        message: 'Approval justification (min 5 chars) is required before executing account recovery.',
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          action: 'approve_recovery',
          requestId,
          approvalNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', message: data.error || 'Recovery approval failed.' });
        return;
      }
      if (data.admin) setAdminData(data.admin);
      setFeedback({
        type: 'ok',
        message:
          'Account recovery approved: email reassigned, prior sessions revoked, and 24-hour withdrawal cooling-off lock applied.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleModerateListing = async (
    listingId: string,
    decision: 'APPROVE' | 'REQUEST_CHANGES' | 'REJECT' | 'SUSPEND' | 'REINSTATE'
  ) => {
    const notes = (listingModNotesById[listingId] || '').trim();
    if (decision !== 'APPROVE' && notes.length < 3) {
      setFeedback({
        type: 'err',
        message: 'Provide moderation notes (min 3 characters) before requesting changes, rejecting, suspending, or reinstating a listing.',
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          action: 'moderate_listing',
          listingId,
          decision,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', message: data.error || 'Listing moderation failed.' });
        return;
      }
      if (data.admin) setAdminData(data.admin);
      setListingModNotesById((p) => ({ ...p, [listingId]: '' }));
      setFeedback({
        type: 'ok',
        message: `Listing ${listingId} moderation updated (${decision}). Seller notified.`,
      });
    } finally {
      setBusy(false);
    }
  };

  const toggleAdminListingHistory = async (listingId: string) => {
    if (adminHistoryListingId === listingId) {
      setAdminHistoryListingId(null);
      return;
    }
    setAdminHistoryListingId(listingId);
    setAdminHistoryLoadingId(listingId);
    try {
      const res = await fetch(`/api/seller/listings/${encodeURIComponent(listingId)}/history`, {
        headers: { 'X-Requested-With': 'NairaScout' },
      });
      const data = await res.json();
      if (res.ok) {
        setAdminHistoryByListingId((prev) => ({
          ...prev,
          [listingId]: {
            history: Array.isArray(data.history) ? data.history : [],
            inventory: Array.isArray(data.inventory) ? data.inventory : [],
          },
        }));
      } else {
        setFeedback({ type: 'err', message: data.error || 'Could not load listing history.' });
      }
    } finally {
      setAdminHistoryLoadingId(null);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      setFeedback({ type: 'err', message: 'Category name is required.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          parentId: newCatParentId.trim() || null,
          name: newCatName.trim(),
          description: newCatDesc.trim() || null,
          specSchema: parseSpecSchemaInput(newCatSpecFields),
          sortOrder: Number(newCatSort || 0),
          isActive: newCatActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', message: data.error || 'Could not create listing category.' });
        return;
      }
      if (data.admin) setAdminData(data.admin);
      setNewCatParentId('');
      setNewCatName('');
      setNewCatDesc('');
      setNewCatSpecFields('');
      setNewCatSort('10');
      setNewCatActive(true);
      setFeedback({
        type: 'ok',
        message: `Listing category "${data.category?.name ?? newCatName.trim()}" created and synced.`,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateCategory = async (payload: {
    id: string;
    parentId?: string | null;
    name?: string;
    description?: string | null;
    specSchema?: CategorySpecSchema;
    sortOrder?: number;
    isActive?: boolean;
  }) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'PATCH',
        headers: buildHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', message: data.error || 'Could not update listing category.' });
        return;
      }
      if (data.admin) setAdminData(data.admin);
      setEditingCatId(null);
      setFeedback({
        type: 'ok',
        message: `Listing category "${data.category?.name ?? ''}" updated and logged.`,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleMigrateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!migrateFromId || !migrateToId || migrateFromId === migrateToId) {
      setFeedback({
        type: 'err',
        message: 'Select two distinct categories (source and active destination).',
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          action: 'migrate',
          fromCategoryId: migrateFromId,
          toCategoryId: migrateToId,
          deactivateSource: migrateDeactivateSource,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', message: data.error || 'Category migration failed.' });
        return;
      }
      if (data.admin) setAdminData(data.admin);
      setMigrateFromId('');
      setMigrateToId('');
      setMigrateDeactivateSource(false);
      setFeedback({
        type: 'ok',
        message: `Migrated ${data.migration?.movedCount ?? 0} listing(s) cleanly.`,
      });
    } finally {
      setBusy(false);
    }
  };

  const filteredVerifications = useMemo(() => {
    if (!adminData) return [];
    return adminData.verifications.filter(
      (v) => verifFilter === 'ALL' || v.status === verifFilter
    );
  }, [adminData, verifFilter]);

  const filteredUsers = useMemo(() => {
    if (!adminData) return [];
    const q = userSearch.trim().toLowerCase();
    return adminData.users.filter(
      (u) =>
        !q ||
        u.username.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.sellerName || '').toLowerCase().includes(q)
    );
  }, [adminData, userSearch]);

  const filteredAuditLogs = useMemo(() => {
    if (!adminData) return [];
    const q = auditQuery.trim().toLowerCase();
    return adminData.auditLogs.filter(
      (l) =>
        !q ||
        l.action.toLowerCase().includes(q) ||
        l.actorHandle.toLowerCase().includes(q) ||
        l.affectedHandle.toLowerCase().includes(q) ||
        (l.reason || '').toLowerCase().includes(q)
    );
  }, [adminData, auditQuery]);

  const filteredManagedListings = useMemo(() => {
    if (!adminData?.listings) return [];
    const q = listingSearch.trim().toLowerCase();
    return adminData.listings.filter((lst) => {
      if (listingModFilter === 'SUSPENDED') {
        if (lst.status !== 'SUSPENDED') return false;
      } else if (listingModFilter !== 'ALL' && lst.moderationStatus !== listingModFilter) {
        return false;
      }
      if (!q) return true;
      return (
        lst.title.toLowerCase().includes(q) ||
        lst.id.toLowerCase().includes(q) ||
        lst.sellerName.toLowerCase().includes(q) ||
        lst.sellerHandle.toLowerCase().includes(q) ||
        lst.category.toLowerCase().includes(q) ||
        (lst.brand || '').toLowerCase().includes(q)
      );
    });
  }, [adminData, listingModFilter, listingSearch]);

  if (mfaRequired) {
    return <AdminMfaGate hasVerifiedFactor={Boolean(mfaHasFactor)} />;
  }

  if (!adminData) {
    return (
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="bg-card border border-border rounded-2xl max-w-md w-full p-8 text-center space-y-4">
            <Lock className="w-8 h-8 text-destructive mx-auto" aria-hidden="true" />
            <h1 className="font-sans text-2xl font-bold text-foreground">
              403 · Admin Governance Access Required
            </h1>
            <p className="text-sm text-muted-foreground">
              {authenticated
                ? 'Your current session does not hold a platform administrator role in public.platform_admin_roles.'
                : 'Sign in with an administrator account granted in public.platform_admin_roles to access Nairascout governance.'}
            </p>
            <div className="flex justify-center gap-3 pt-2">
              {!authenticated && (
                <Link
                  href="/auth/login"
                  className="px-4 py-2 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90"
                >
                  Sign In
                </Link>
              )}
              <Link
                href="/"
                className="px-4 py-2 text-xs font-semibold text-foreground border border-border rounded-xl"
              >
                Return to Marketplace
              </Link>
            </div>
          </div>
        </div>
        <SiteFooter className="pb-6 md:pb-0" />
      </div>
    );
  }

  const pendingVerificationsCount = adminData.verifications.filter(
    (v) =>
      v.status === 'SUBMITTED' ||
      v.status === 'UNDER_REVIEW' ||
      v.status === 'ACTION_REQUIRED'
  ).length;
  const openAbuseCount = adminData.abuseReports.filter((r) => r.status === 'OPEN').length;
  const pendingMakerCheckerCount = adminData.makerCheckerRequests.filter(
    (m) => m.status === 'PENDING'
  ).length;
  const openAppealsCount = adminData.governanceAppeals.filter(
    (a) => a.status === 'OPEN' || a.status === 'UNDER_REVIEW'
  ).length;
  const pendingRecoveriesCount = (adminData.recoveryRequests ?? []).filter(
    (r) =>
      r.status === 'SUBMITTED' ||
      r.status === 'UNDER_REVIEW' ||
      r.status === 'RECOMMENDED_APPROVAL'
  ).length;
  const activeCategoriesCount = adminData.categories.filter((c) => c.isActive).length;
  const flaggedListingsCount = (adminData.listings ?? []).filter(
    (l) => l.moderationStatus !== 'APPROVED' || l.status === 'SUSPENDED'
  ).length;
  const isSuperAdmin = adminData.adminRole === 'SUPER_ADMIN';
  const isAnalystViewer = adminData.adminRole === 'ANALYST_VIEWER';
  const canModerateListings =
    adminData.adminRole === 'SUPER_ADMIN' ||
    adminData.adminRole === 'PLATFORM_ADMIN' ||
    adminData.adminRole === 'TRUST_AND_SAFETY';
  const canAdjudicateRecovery =
    adminData.adminRole === 'SUPER_ADMIN' ||
    adminData.adminRole === 'SUPPORT_OFFICER' ||
    adminData.adminRole === 'TRUST_AND_SAFETY';
  const selectedUser = adminData.users.find((u) => u.userId === selectedUserId) ?? null;

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="bg-card/85 backdrop-blur-md border-b border-border sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-4 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Workspace
            </Link>
            <span className="font-sans text-base sm:text-lg font-bold text-foreground">
              Nairascout Governance
            </span>
          </div>

          <nav aria-label="Admin Navigation" className="flex items-center gap-4 text-xs font-semibold shrink-0">
            {(
              [
                { href: '/admin', id: 'overview', label: 'Overview' },
                {
                  href: '/admin/verifications',
                  id: 'verifications',
                  label: `Verifications (${pendingVerificationsCount})`,
                },
                {
                  href: '/admin/listings',
                  id: 'listings',
                  label: `Listings (${flaggedListingsCount})`,
                },
                { href: '/admin/users', id: 'users', label: `Users & Trust (${openAbuseCount})` },
                {
                  href: '/admin/approvals',
                  id: 'approvals',
                  label: `Approvals (${pendingMakerCheckerCount})`,
                },
                {
                  href: '/admin/appeals',
                  id: 'appeals',
                  label: `Appeals (${openAppealsCount})`,
                },
                {
                  href: '/admin/recoveries',
                  id: 'recoveries',
                  label: `Recoveries (${pendingRecoveriesCount})`,
                },
                {
                  href: '/admin/categories',
                  id: 'categories',
                  label: `Categories (${activeCategoriesCount})`,
                },
                {
                  href: '/admin/content',
                  id: 'content',
                  label: `Policies & Help (${(adminData.policies?.length ?? 0) + (adminData.helpArticles?.length ?? 0)})`,
                },
                {
                  href: '/admin/attribution',
                  id: 'attribution',
                  label: 'Attribution & Commissions',
                },
                { href: '/admin/audit-logs', id: 'audit_logs', label: 'Audit Logs' },
              ] as const
            ).map((nav) => (
              <Link
                key={nav.id}
                href={nav.href}
                className={`py-2 border-b-2 transition-colors whitespace-nowrap ${
                  initialSection === nav.id
                    ? 'border-foreground text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {nav.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <span className="font-sans text-xs font-semibold text-success">
              {adminData.adminRole}
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        {isAnalystViewer && (
          <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2.5">
            <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>Read-Only Audit &amp; Metrics Mode (ANALYST_VIEWER):</strong> You can inspect
              aggregate operational metrics and Immutable Audit Logs. All write actions, verification
              document signing, suspensions, appeals, and role changes are hidden and blocked
              server-side.
            </span>
          </div>
        )}

        {feedback && (
          <div
            role="status"
            className={`p-3.5 rounded-xl border text-xs font-medium ${
              feedback.type === 'ok'
                ? 'bg-accent border-border text-accent-foreground'
                : 'bg-destructive/10 border-destructive/30 text-destructive'
            }`}
          >
            {feedback.message}
          </div>
        )}

        {initialSection === 'overview' && (
          <div className="space-y-8">
            <div className="border-b border-border pb-6">
              <h1 className="font-sans text-2xl md:text-3xl font-bold text-foreground">
                Platform Governance Overview
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Separation-of-duties governance console backed directly by PostgreSQL. Supports 9
                platform roles, Maker-Checker dual control, granular capability restrictions, and an
                independent Appeals Desk.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              <div className="bg-card border border-border rounded-2xl p-5">
                <p className="text-xs text-muted-foreground">Verification Queue</p>
                <p className="mt-1 font-numeric text-3xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                  {pendingVerificationsCount}
                </p>
                <Link
                  href="/admin/verifications"
                  className="mt-3 inline-block text-xs font-semibold text-foreground hover:underline"
                >
                  Open Queue →
                </Link>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <p className="text-xs text-muted-foreground">Maker-Checker Pending</p>
                <p className="mt-1 font-numeric text-3xl font-bold text-foreground tabular-nums">
                  {pendingMakerCheckerCount}
                </p>
                <Link
                  href="/admin/approvals"
                  className="mt-3 inline-block text-xs font-semibold text-foreground hover:underline"
                >
                  Open Dual Control →
                </Link>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <p className="text-xs text-muted-foreground">Open Appeals</p>
                <p className="mt-1 font-numeric text-3xl font-bold text-success tabular-nums">
                  {openAppealsCount}
                </p>
                <Link
                  href="/admin/appeals"
                  className="mt-3 inline-block text-xs font-semibold text-foreground hover:underline"
                >
                  Open Appeals Desk →
                </Link>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <p className="text-xs text-muted-foreground">Open Abuse Reports</p>
                <p className="mt-1 font-numeric text-3xl font-bold text-destructive tabular-nums">
                  {openAbuseCount}
                </p>
                <Link
                  href="/admin/users"
                  className="mt-3 inline-block text-xs font-semibold text-foreground hover:underline"
                >
                  Trust &amp; Safety →
                </Link>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <p className="text-xs text-muted-foreground">Account Recoveries</p>
                <p className="mt-1 font-numeric text-3xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                  {pendingRecoveriesCount}
                </p>
                <Link
                  href="/admin/recoveries"
                  className="mt-3 inline-block text-xs font-semibold text-foreground hover:underline"
                >
                  Open Recoveries →
                </Link>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <p className="text-xs text-muted-foreground">Listing Categories</p>
                <p className="mt-1 font-numeric text-3xl font-bold text-foreground tabular-nums">
                  {activeCategoriesCount}
                </p>
                <Link
                  href="/admin/categories"
                  className="mt-3 inline-block text-xs font-semibold text-foreground hover:underline"
                >
                  Manage Categories →
                </Link>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <p className="text-xs text-muted-foreground">Listing Moderation</p>
                <p className="mt-1 font-numeric text-3xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                  {flaggedListingsCount}
                </p>
                <Link
                  href="/admin/listings"
                  className="mt-3 inline-block text-xs font-semibold text-foreground hover:underline"
                >
                  Review Listings →
                </Link>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <p className="text-xs text-muted-foreground">Policies &amp; Help</p>
                <p className="mt-1 font-numeric text-3xl font-bold text-foreground tabular-nums">
                  {(adminData.policies?.length ?? 0) + (adminData.helpArticles?.length ?? 0)}
                </p>
                <Link
                  href="/admin/content"
                  className="mt-3 inline-block text-xs font-semibold text-foreground hover:underline"
                >
                  Manage Content →
                </Link>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <p className="text-xs text-muted-foreground">Users &amp; Restrictions</p>
                <p className="mt-1 font-numeric text-3xl font-bold text-foreground tabular-nums">
                  {adminData.users.length}
                </p>
                <Link
                  href="/admin/users"
                  className="mt-3 inline-block text-xs font-semibold text-foreground hover:underline"
                >
                  Manage Users →
                </Link>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <p className="text-xs text-muted-foreground">Attribution &amp; Commissions</p>
                <p className="mt-1 font-sans text-sm font-bold text-[#2E5339] dark:text-[#6E9470] pt-2">
                  13-Tier Engine
                </p>
                <Link
                  href="/admin/attribution"
                  className="mt-3 inline-block text-xs font-semibold text-foreground hover:underline"
                >
                  Open Governance →
                </Link>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <p className="text-xs text-muted-foreground">Audit Log Events</p>
                <p className="mt-1 font-numeric text-3xl font-bold text-foreground tabular-nums">
                  {adminData.auditLogs.length}
                </p>
                <Link
                  href="/admin/audit-logs"
                  className="mt-3 inline-block text-xs font-semibold text-foreground hover:underline"
                >
                  View Audit Trail →
                </Link>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Select any queue above or in the top navigation to focus on one governance workflow at a time.
            </p>
          </div>
        )}

        {initialSection === 'verifications' && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-success" aria-hidden="true" />
                <h2 className="font-sans text-xl md:text-2xl font-bold text-foreground">
                  8-State Verification Queue
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-1 p-1 bg-muted rounded-xl text-xs font-semibold">
                {(
                  [
                    'SUBMITTED',
                    'UNDER_REVIEW',
                    'ACTION_REQUIRED',
                    'VERIFIED',
                    'REJECTED',
                    'REVOKED',
                    'ALL',
                  ] as const
                ).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setVerifFilter(st)}
                    className={`px-2.5 py-1.5 rounded-lg cursor-pointer ${
                      verifFilter === st
                        ? 'bg-card text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {signedPreview && (
              <div className="p-4 bg-accent border border-border rounded-2xl flex items-center justify-between gap-4 text-xs text-accent-foreground">
                <div>
                  <p className="font-semibold">60-Second Short-Lived Signed Document Access</p>
                  <p className="font-sans mt-0.5">{signedPreview.path}</p>
                </div>
                {signedPreview.signedUrl && (
                  <a
                    href={signedPreview.signedUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-primary-foreground bg-primary border border-primary-border rounded-lg hover:bg-primary/90"
                  >
                    Open Signed Document
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}

            <div className="bg-card border border-border rounded-2xl divide-y divide-border">
              {filteredVerifications.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No verification records matching filter &ldquo;{verifFilter}&rdquo;.
                </div>
              ) : (
                filteredVerifications.map((v) => {
                  const isSelfRecord =
                    v.userId === adminData.adminUserId ||
                    v.sellerOwnerUserId === adminData.adminUserId;
                  return (
                    <div key={v.id} className="p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-2 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-sans text-xs font-semibold text-success">
                              {v.id} · {v.category} · {v.status}
                            </p>
                            {v.classification && (
                              <span className="px-2 py-0.5 rounded-md bg-muted text-[10px] font-semibold text-foreground">
                                {v.classification}
                              </span>
                            )}
                            {v.documentType && (
                              <span className="px-2 py-0.5 rounded-md border border-border text-[10px] text-muted-foreground">
                                Doc: {v.documentType}
                              </span>
                            )}
                            <span className="font-numeric text-[10px] text-muted-foreground tabular-nums">
                              Resubmissions: {v.resubmissionCount ?? 0}/3
                            </span>
                            {v.slaDueAt && (
                              <span className="font-numeric text-[10px] text-muted-foreground tabular-nums">
                                SLA Due: {v.slaDueAt.slice(0, 10)}
                              </span>
                            )}
                            {v.escalatedAt && (
                              <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-semibold">
                                Escalated (+5bd)
                              </span>
                            )}
                          </div>
                          <UserIdentityRow
                            avatarUrl={v.avatarUrl}
                            displayName={v.displayName}
                            username={v.username}
                            size="md"
                            subtitle={v.email}
                          />
                          {v.sellerName && (
                            <p className="text-xs text-muted-foreground">
                              Seller Profile: {v.sellerName} ({v.sellerClassification || v.sellerType}) · Seller Status:{' '}
                              <strong className="text-foreground">{v.sellerStatus}</strong>
                            </p>
                          )}
                          {v.rejectionCategory && (
                            <p className="text-[11px] font-semibold text-destructive">
                              Rejection Taxonomy: {v.rejectionCategory}
                            </p>
                          )}
                        </div>

                        {!isAnalystViewer && (
                          <div className="flex flex-wrap gap-2">
                            {v.evidencePaths.map((p) => (
                              <button
                                key={p}
                                type="button"
                                onClick={() => handleSignDocument(p)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans border border-border rounded-lg text-foreground hover:bg-muted cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5 text-foreground" />
                                Inspect (60s URL): {p.split('/').pop()}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {v.reviewerNotes && (
                        <p className="text-xs text-muted-foreground bg-muted/50 p-2.5 rounded-xl border border-border">
                          Last Reviewer Note: {v.reviewerNotes}
                        </p>
                      )}

                      {isSelfRecord && !isAnalystViewer && (
                        <div className="text-xs text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2">
                          Own verification record — separation of duties prohibits self-review or
                          self-approval. A second Verification Officer must decide this record.
                        </div>
                      )}

                      {!isAnalystViewer && (
                        <div className="space-y-3 pt-2 border-t border-border">
                          <div className="flex flex-col sm:flex-row gap-3">
                            <input
                              type="text"
                              value={notesByVerif[v.id] || ''}
                              onChange={(e) =>
                                setNotesByVerif((prev) => ({ ...prev, [v.id]: e.target.value }))
                              }
                              placeholder="Mandatory reviewer notes (logged in audit_logs)..."
                              disabled={isSelfRecord}
                              className="flex-1 px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl disabled:bg-muted"
                            />
                            <select
                              aria-label="Rejection Taxonomy"
                              value={rejectionCategoryByVerif[v.id] ?? 'CORRECTABLE'}
                              disabled={isSelfRecord}
                              onChange={(e) =>
                                setRejectionCategoryByVerif((prev) => ({
                                  ...prev,
                                  [v.id]: e.target.value as 'CORRECTABLE' | 'PROHIBITED_INELIGIBLE',
                                }))
                              }
                              className="px-[14px] py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                            >
                              <option value="CORRECTABLE">Rejection: Correctable Issue</option>
                              <option value="PROHIBITED_INELIGIBLE">
                                Rejection: Prohibited / Ineligible
                              </option>
                            </select>
                            <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs border border-border rounded-xl bg-background text-foreground cursor-pointer shrink-0">
                              <input
                                type="checkbox"
                                disabled={isSelfRecord}
                                checked={Boolean(escalateByVerif[v.id])}
                                onChange={(e) =>
                                  setEscalateByVerif((prev) => ({
                                    ...prev,
                                    [v.id]: e.target.checked,
                                  }))
                                }
                                className="accent-foreground"
                              />
                              Escalate (+5bd)
                            </label>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {v.status === 'SUBMITTED' && (
                              <button
                                type="button"
                                disabled={busy || isSelfRecord}
                                onClick={() => handleVerificationDecision(v.id, 'UNDER_REVIEW')}
                                className="px-3 py-2 text-xs font-semibold text-foreground border border-border rounded-xl hover:bg-muted disabled:opacity-40 cursor-pointer"
                              >
                                Claim Review
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={busy || isSelfRecord}
                              onClick={() => handleVerificationDecision(v.id, 'VERIFIED')}
                              className="px-3.5 py-2 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 disabled:opacity-40 cursor-pointer"
                            >
                              Verify (VERIFIED)
                            </button>
                            <button
                              type="button"
                              disabled={busy || isSelfRecord}
                              onClick={() => handleVerificationDecision(v.id, 'ACTION_REQUIRED')}
                              className="px-3.5 py-2 text-xs font-semibold text-amber-600 dark:text-amber-400 border border-amber-500/40 rounded-xl hover:bg-amber-500/10 disabled:opacity-40 cursor-pointer"
                            >
                              Request Action
                            </button>
                            <button
                              type="button"
                              disabled={busy || isSelfRecord}
                              onClick={() => handleVerificationDecision(v.id, 'REJECTED')}
                              className="px-3.5 py-2 text-xs font-semibold text-destructive border border-destructive/30 rounded-xl hover:bg-destructive/10 disabled:opacity-40 cursor-pointer"
                            >
                              Reject
                            </button>
                            {v.status === 'VERIFIED' && (
                              <button
                                type="button"
                                disabled={busy || isSelfRecord}
                                onClick={() => handleVerificationDecision(v.id, 'REVOKED')}
                                className="px-3.5 py-2 text-xs font-semibold bg-destructive text-destructive-foreground rounded-xl hover:bg-destructive/90 disabled:opacity-40 cursor-pointer"
                              >
                                Revoke Verification
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}

        {initialSection === 'users' && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-foreground" aria-hidden="true" />
                <h2 className="font-sans text-xl md:text-2xl font-bold text-foreground">
                  User, Seller &amp; Granular Capability Governance
                </h2>
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Filter users or sellers..."
                  className="pl-8 pr-3 py-2 text-xs bg-card text-foreground border border-border rounded-xl w-60"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-card border border-border rounded-2xl overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-border text-muted-foreground">
                        <th className="py-3 px-4 font-medium">Identity</th>
                        <th className="py-3 px-4 font-medium">Account Status</th>
                        <th className="py-3 px-4 font-medium">Seller / Plan</th>
                        <th className="py-3 px-4 font-medium text-right">Ledger</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredUsers.map((u) => (
                        <tr
                          key={u.userId}
                          onClick={() => setSelectedUserId(u.userId)}
                          className={`cursor-pointer hover:bg-muted/40 ${
                            selectedUserId === u.userId ? 'bg-accent/70' : ''
                          }`}
                        >
                          <td className="py-3 px-4">
                            <UserIdentityRow
                              avatarUrl={u.avatarUrl}
                              displayName={u.displayName || u.email}
                              username={u.username || 'user'}
                              size="sm"
                              subtitle={`${u.email}${u.adminRole ? ` · ${u.adminRole}` : ''}`}
                            />
                          </td>
                          <td className="py-3 px-4 font-sans font-semibold text-foreground">
                            {u.accountStatus}
                          </td>
                          <td className="py-3 px-4 font-sans text-muted-foreground">
                            {u.sellerStatus
                              ? `${u.sellerStatus} (${u.subscriptionPlan} · ${u.subscriptionStatus})`
                              : '—'}
                          </td>
                          <td className="py-3 px-4 text-right font-numeric tabular-nums text-foreground">
                            {u.ledgerEntriesCount} rows
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Active Capability Restrictions Ledger */}
                <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <ShieldAlert
                      className="w-4 h-4 text-amber-600 dark:text-amber-400"
                      aria-hidden="true"
                    />
                    <h3 className="font-sans text-base font-bold text-foreground">
                      Granular Capability Restrictions ({adminData.restrictions.length})
                    </h3>
                  </div>
                  {adminData.restrictions.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      No capability restrictions imposed yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-border">
                      {adminData.restrictions.map((r) => (
                        <div
                          key={r.id}
                          className="py-3 first:pt-0 flex items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <p className="font-sans font-semibold text-foreground">
                              @{r.userHandle} · {r.capabilityCode} ({r.scope}) ·{' '}
                              <span
                                className={
                                  r.status === 'ACTIVE' ? 'text-destructive' : 'text-success'
                                }
                              >
                                {r.status}
                              </span>
                            </p>
                            <p className="text-muted-foreground mt-0.5">{r.reason}</p>
                            <p className="font-sans text-[11px] text-muted-foreground">
                              By @{r.imposedByHandle}
                              {r.expiresAt ? ` · Expires ${r.expiresAt.slice(0, 10)}` : ''}
                            </p>
                          </div>
                          {r.status === 'ACTIVE' && !isAnalystViewer && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                handleManageRestriction({ operation: 'LIFT', restrictionId: r.id })
                              }
                              className="px-3 py-1.5 text-xs font-semibold text-foreground border border-border rounded-lg hover:bg-muted cursor-pointer shrink-0"
                            >
                              Lift Restriction
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-6">
                {selectedUser && !isAnalystViewer && (
                  <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground">Selected Identity</p>
                      <UserIdentityRow
                        avatarUrl={selectedUser.avatarUrl}
                        displayName={selectedUser.displayName || selectedUser.email}
                        username={selectedUser.username || 'user'}
                        size="md"
                      />
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Account: <strong className="text-foreground">{selectedUser.accountStatus}</strong> · Seller:{' '}
                        <strong className="text-foreground">{selectedUser.sellerStatus || 'None'}</strong>
                        {selectedUser.sellerClassification
                          ? ` (${selectedUser.sellerClassification})`
                          : ''}
                        {selectedUser.subscriptionStatus
                          ? ` · Billing: ${selectedUser.subscriptionStatus}`
                          : ''}
                      </p>
                      {selectedUser.sellerProfileId && (
                        <div className="flex flex-wrap gap-1.5 text-[11px]">
                          {selectedUser.isStorePaused && (
                            <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold">
                              Store Paused
                            </span>
                          )}
                          {selectedUser.gracePeriodEndsAt && (
                            <span className="px-2 py-0.5 rounded-md bg-destructive/10 text-destructive font-semibold">
                              Grace Ends: {selectedUser.gracePeriodEndsAt.slice(0, 10)}
                            </span>
                          )}
                          {selectedUser.scheduledDowngradePlan && (
                            <span className="px-2 py-0.5 rounded-md bg-muted text-foreground font-semibold">
                              Scheduled Downgrade → {selectedUser.scheduledDowngradePlan}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div>
                        <label
                          htmlFor="gov-reason-category"
                          className="block text-xs font-medium text-muted-foreground mb-1"
                        >
                          Governance Reason Category
                        </label>
                        <div className="relative">
                          <select
                            id="gov-reason-category"
                            value={reasonCategory}
                            onChange={(e) =>
                              setReasonCategory(e.target.value as GovernanceReasonCategory)
                            }
                            className="w-full appearance-none pl-3.5 pr-10 py-2 text-xs border border-input rounded-xl bg-background text-foreground font-sans"
                          >
                            <option value="GENERAL">General Governance</option>
                            <option value="FRAUD_INVESTIGATION">
                              Fraud Investigation (Auto-Hold Pending Commissions)
                            </option>
                            <option value="SPAM_ABUSE">Spam / Referral Abuse</option>
                            <option value="DISPUTE">Order / Fulfilment Dispute</option>
                          </select>
                          <ChevronDown
                            className="w-3.5 h-3.5 text-muted-foreground absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1">
                          Documented Governance Reason (Required)
                        </label>
                        <input
                          type="text"
                          value={govReason}
                          onChange={(e) => setGovReason(e.target.value)}
                          placeholder="e.g., Fraud investigation or referral spam trigger..."
                          className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                        />
                      </div>
                    </div>

                    {/* Granular Restriction Composer */}
                    <div className="space-y-2.5 pt-2 border-t border-border">
                      <p className="text-xs font-semibold text-foreground">
                        Impose Granular Capability Restriction (Least-Privilege)
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="relative">
                          <select
                            value={restrictionCapability}
                            onChange={(e) =>
                              setRestrictionCapability(e.target.value as CapabilityCode)
                            }
                            className="w-full appearance-none pl-3.5 pr-10 py-1.5 text-xs border border-input rounded-lg bg-background text-foreground font-sans"
                          >
                            <option value="CREATE_REFERRAL">CREATE_REFERRAL</option>
                            <option value="PUBLISH_LISTING">PUBLISH_LISTING</option>
                            <option value="REQUEST_WITHDRAWAL">REQUEST_WITHDRAWAL</option>
                            <option value="INITIATE_PURCHASE">INITIATE_PURCHASE</option>
                            <option value="MANAGE_TEAM">MANAGE_TEAM</option>
                          </select>
                          <ChevronDown
                            className="w-3.5 h-3.5 text-muted-foreground absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                          />
                        </div>
                        <div className="relative">
                          <select
                            value={restrictionScope}
                            onChange={(e) =>
                              setRestrictionScope(e.target.value as RestrictionScope)
                            }
                            className="w-full appearance-none pl-3.5 pr-10 py-1.5 text-xs border border-input rounded-lg bg-background text-foreground font-sans"
                          >
                            <option value="CAPABILITY">CAPABILITY</option>
                            <option value="ROLE">ROLE</option>
                            <option value="ACCOUNT">ACCOUNT</option>
                          </select>
                          <ChevronDown
                            className="w-3.5 h-3.5 text-muted-foreground absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          value={restrictionDays}
                          onChange={(e) => setRestrictionDays(e.target.value)}
                          placeholder="Days (optional)"
                          className="w-28 px-2.5 py-1.5 text-xs font-numeric tabular-nums bg-background text-foreground border border-input rounded-lg"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            handleManageRestriction({
                              operation: 'IMPOSE',
                              targetUserId: selectedUser.userId,
                            })
                          }
                          className="flex-1 py-1.5 px-3 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-lg hover:bg-primary/90 cursor-pointer"
                        >
                          Impose Capability Restriction
                        </button>
                      </div>
                    </div>

                    {selectedUser.sellerProfileId && (
                      <div className="space-y-3 pt-2 border-t border-border">
                        <div>
                          <p className="text-xs font-semibold text-foreground mb-1.5">
                            Seller-Only Status (Scout role stays independent)
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {(['ACTIVE', 'RESTRICTED', 'SUSPENDED'] as SellerStatus[]).map((st) => (
                              <button
                                key={st}
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  handleUserGovernance({
                                    targetUserId: selectedUser.userId,
                                    actionType: 'SET_SELLER_STATUS',
                                    sellerStatus: st,
                                  })
                                }
                                className="px-2.5 py-1.5 text-xs font-medium border border-border rounded-lg hover:bg-muted cursor-pointer"
                              >
                                Seller → {st}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-semibold text-foreground mb-1.5">
                            Subscription Status (EXPIRED downgrades excess listings)
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {(
                              ['ACTIVE', 'PAST_DUE', 'GRACE_PERIOD', 'EXPIRED'] as SubscriptionStatus[]
                            ).map((subSt) => (
                              <button
                                key={subSt}
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  handleUserGovernance({
                                    targetUserId: selectedUser.userId,
                                    actionType: 'SET_SUBSCRIPTION_STATUS',
                                    subscriptionStatus: subSt,
                                  })
                                }
                                className="px-2 py-1 text-[11px] font-sans border border-border rounded-lg hover:bg-muted cursor-pointer"
                              >
                                {subSt}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="space-y-2 pt-2 border-t border-border">
                      <p className="text-xs font-semibold text-foreground">
                        Account Status &amp; Financial Holds
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Suspending an account or selecting Fraud Investigation automatically moves
                        all Pending commissions into On Hold while keeping ledger rows and referral
                        ancestry intact.
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {(['ACTIVE', 'RESTRICTED', 'SUSPENDED'] as AccountStatus[]).map((st) => (
                          <button
                            key={st}
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleUserGovernance({
                                targetUserId: selectedUser.userId,
                                actionType: 'SET_ACCOUNT_STATUS',
                                accountStatus: st,
                              })
                            }
                            className="px-2.5 py-1.5 text-xs font-medium border border-border rounded-lg hover:bg-muted cursor-pointer"
                          >
                            Account → {st}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            handleUserGovernance({
                              targetUserId: selectedUser.userId,
                              actionType: 'HOLD_PENDING_COMMISSIONS',
                            })
                          }
                          className="px-2.5 py-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 border border-amber-500/40 rounded-lg hover:bg-amber-500/10 cursor-pointer"
                        >
                          Hold Pending Commissions
                        </button>
                      </div>
                    </div>

                    {isSuperAdmin && selectedUser.accountStatus === 'CLOSED' && (
                      <div className="space-y-2 pt-2 border-t border-border">
                        <p className="text-xs font-semibold text-foreground">
                          Super Admin Reinstatement (CLOSED Account)
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          CLOSED accounts cannot reactivate via normal login or registration. Use
                          this audited workflow to reinstate Account status to ACTIVE while
                          preserving permanent referral ancestry.
                        </p>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleReinstateClosedAccount(selectedUser.userId)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          Reinstate CLOSED Account → ACTIVE
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-destructive" aria-hidden="true" />
                    <h3 className="font-sans text-base font-bold text-foreground">
                      Abuse Reports ({adminData.abuseReports.length})
                    </h3>
                  </div>
                  {adminData.abuseReports.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No abuse reports filed.</p>
                  ) : (
                    <div className="divide-y divide-border">
                      {adminData.abuseReports.map((rep) => {
                        const selectedRisk =
                          abuseRiskById[rep.id] ?? (rep.riskLevel || 'LOW');
                        const currentNotes =
                          abuseNotesById[rep.id] ?? (rep.adminNotes || '');
                        const isClosed = rep.status === 'RESOLVED' || rep.status === 'DISMISSED';
                        return (
                          <div key={rep.id} className="py-3.5 first:pt-0 space-y-2 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2 font-sans">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-semibold text-foreground">
                                  {rep.category || rep.reason}
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                    selectedRisk === 'CRITICAL' || selectedRisk === 'HIGH'
                                      ? 'bg-destructive/15 text-destructive'
                                      : selectedRisk === 'MEDIUM'
                                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                        : 'bg-muted text-muted-foreground'
                                  }`}
                                >
                                  {selectedRisk}
                                </span>
                              </div>
                              <span className="font-semibold text-amber-600 dark:text-amber-400">
                                {rep.status}
                              </span>
                            </div>

                            <p>
                              @{rep.reporterHandle} reported <strong>@{rep.reportedHandle}</strong>
                              {rep.invitationId ? ' · Invitation linked' : ''}
                              {rep.referralEventId ? ' · Referral linked' : ''}
                            </p>
                            <p className="text-muted-foreground">{rep.description}</p>

                            {rep.evidencePaths && rep.evidencePaths.length > 0 && !isAnalystViewer && (
                              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                <span className="text-[11px] font-medium text-muted-foreground">
                                  Evidence ({rep.evidencePaths.length}):
                                </span>
                                {rep.evidencePaths.map((evPath, idx) => (
                                  <a
                                    key={evPath}
                                    href={`/api/scouts/reports/attachments?path=${encodeURIComponent(evPath)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-border bg-muted/40 text-[11px] font-medium text-foreground hover:bg-muted"
                                  >
                                    <Download className="w-3 h-3" aria-hidden="true" />
                                    File {idx + 1}
                                  </a>
                                ))}
                              </div>
                            )}

                            {!isClosed && !isAnalystViewer && (
                              <div className="space-y-2 pt-1">
                                <div className="flex flex-col sm:flex-row gap-2">
                                  <div className="relative sm:w-36 shrink-0">
                                    <select
                                      aria-label={`Risk level for report ${rep.id}`}
                                      value={selectedRisk}
                                      onChange={(e) =>
                                        setAbuseRiskById((p) => ({
                                          ...p,
                                          [rep.id]: e.target.value as AbuseReportRiskLevel,
                                        }))
                                      }
                                      className="w-full appearance-none pl-3 pr-8 py-1.5 text-[11px] border border-input rounded-lg bg-background text-foreground"
                                    >
                                      <option value="LOW">LOW</option>
                                      <option value="MEDIUM">MEDIUM</option>
                                      <option value="HIGH">HIGH</option>
                                      <option value="CRITICAL">CRITICAL</option>
                                    </select>
                                    <ChevronDown
                                      className="w-3 h-3 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                      aria-hidden="true"
                                    />
                                  </div>
                                  <input
                                    type="text"
                                    value={currentNotes}
                                    onChange={(e) =>
                                      setAbuseNotesById((p) => ({
                                        ...p,
                                        [rep.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="Trust & Safety investigation notes..."
                                    className="flex-1 px-2.5 py-1.5 text-[11px] border border-input rounded-lg bg-background text-foreground"
                                  />
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {rep.status === 'OPEN' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleUserGovernance({
                                          targetUserId: rep.reportedUserId,
                                          actionType: 'RESOLVE_ABUSE_REPORT',
                                          abuseReportId: rep.id,
                                          abuseResolution: 'UNDER_REVIEW',
                                          abuseRiskLevel: selectedRisk,
                                          adminNotes: currentNotes,
                                          reasonOverride:
                                            currentNotes.trim() || 'Placed under Trust & Safety review',
                                        })
                                      }
                                      className="px-2.5 py-1 text-xs font-medium border border-border rounded-lg hover:bg-muted cursor-pointer"
                                    >
                                      Mark Under Review
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUserGovernance({
                                        targetUserId: rep.reportedUserId,
                                        actionType: 'RESOLVE_ABUSE_REPORT',
                                        abuseReportId: rep.id,
                                        abuseResolution: 'RESOLVED',
                                        abuseRiskLevel: selectedRisk,
                                        adminNotes: currentNotes,
                                        reasonOverride:
                                          currentNotes.trim() ||
                                          'Trust & Safety investigation resolved report',
                                      })
                                    }
                                    className="px-2.5 py-1 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-lg hover:bg-primary/90 cursor-pointer"
                                  >
                                    Resolve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUserGovernance({
                                        targetUserId: rep.reportedUserId,
                                        actionType: 'RESOLVE_ABUSE_REPORT',
                                        abuseReportId: rep.id,
                                        abuseResolution: 'DISMISSED',
                                        abuseRiskLevel: selectedRisk,
                                        adminNotes: currentNotes,
                                        reasonOverride:
                                          currentNotes.trim() || 'Dismissed after review',
                                      })
                                    }
                                    className="px-2.5 py-1 text-xs font-medium border border-border rounded-lg cursor-pointer"
                                  >
                                    Dismiss
                                  </button>
                                </div>
                              </div>
                            )}
                            {isClosed && rep.adminNotes && (
                              <p className="text-[11px] text-muted-foreground italic">
                                Notes: {rep.adminNotes}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* NS-PRD12-018: Product Referral Moderation (Restrict / Restore) */}
                <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    <h3 className="font-sans text-base font-bold text-foreground">
                      Product Referral Moderation ({(adminData.referralModerationEvents ?? []).length})
                    </h3>
                  </div>
                  {(adminData.referralModerationEvents ?? []).length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      No flagged or restricted product referrals at this time.
                    </p>
                  ) : (
                    <div className="divide-y divide-border">
                      {(adminData.referralModerationEvents ?? []).map((ev) => {
                        const isRestricted = ev.lifecycleStatus === 'RESTRICTED';
                        const reasonText = refModReasonById[ev.id] ?? (ev.restrictionReason || '');
                        return (
                          <div key={ev.id} className="py-3.5 first:pt-0 space-y-2 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-numeric font-semibold text-foreground">
                                {ev.id.slice(0, 8)}… · @{ev.senderHandle} → @{ev.recipientHandle}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  isRestricted
                                    ? 'bg-destructive/15 text-destructive'
                                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                }`}
                              >
                                {ev.lifecycleStatus} · {ev.messageModerationStatus}
                              </span>
                            </div>
                            {ev.note && (
                              <p className="text-muted-foreground italic bg-muted/40 px-2.5 py-1.5 rounded-lg border border-border">
                                &ldquo;{ev.note}&rdquo;
                              </p>
                            )}
                            {!isAnalystViewer && (
                              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                                <input
                                  type="text"
                                  value={reasonText}
                                  onChange={(e) =>
                                    setRefModReasonById((p) => ({ ...p, [ev.id]: e.target.value }))
                                  }
                                  placeholder="Moderation reason (required)..."
                                  className="flex-1 px-2.5 py-1.5 text-[11px] border border-input rounded-lg bg-background text-foreground"
                                />
                                {isRestricted ? (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleRestrictReferral(ev.id, 'RESTORE')}
                                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#2E5339] text-white dark:bg-[#3A6B49] cursor-pointer disabled:opacity-50"
                                  >
                                    Restore Referral
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleRestrictReferral(ev.id, 'RESTRICT')}
                                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-destructive text-destructive-foreground cursor-pointer disabled:opacity-50"
                                  >
                                    Restrict Referral
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {initialSection === 'approvals' && (
          <section className="space-y-6">
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-foreground" aria-hidden="true" />
              <div>
                <h2 className="font-sans text-xl md:text-2xl font-bold text-foreground">
                  Maker-Checker Dual-Control Queue
                </h2>
                <p className="text-xs text-muted-foreground">
                  High-impact financial, role, and ancestry operations require two distinct officers
                  (<span className="font-sans font-medium">maker_id !== checker_id</span>).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {!isAnalystViewer && (
                <form
                  onSubmit={handleCreateMakerChecker}
                  className="lg:col-span-5 bg-card border border-border rounded-2xl p-5 space-y-4 self-start"
                >
                  <h3 className="font-sans text-base font-bold text-foreground">
                    Submit Maker Request
                  </h3>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Dual-Control Action Type
                    </label>
                    <div className="relative">
                      <select
                        value={mcActionType}
                        onChange={(e) => setMcActionType(e.target.value as MakerCheckerActionType)}
                        className="w-full appearance-none pl-3.5 pr-10 py-2 text-xs font-sans border border-input rounded-xl bg-background text-foreground"
                      >
                        <option value="COMMISSION_ADJUSTMENT">COMMISSION_ADJUSTMENT</option>
                        <option value="WALLET_CORRECTION">WALLET_CORRECTION</option>
                        <option value="EXCEPTIONAL_PAYOUT">EXCEPTIONAL_PAYOUT</option>
                        <option value="REFUND_EXCEPTION">REFUND_EXCEPTION</option>
                        <option value="ROLE_ASSIGNMENT">ROLE_ASSIGNMENT</option>
                        <option value="ANCESTRY_OVERRIDE">ANCESTRY_OVERRIDE</option>
                        <option value="RESTORE_SCOUT_RELATIONSHIP">
                          RESTORE_SCOUT_RELATIONSHIP
                        </option>
                      </select>
                      <ChevronDown
                        className="w-3.5 h-3.5 text-muted-foreground absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Target Account
                    </label>
                    <div className="relative">
                      <select
                        value={mcTargetUserId}
                        onChange={(e) => setMcTargetUserId(e.target.value)}
                        className="w-full appearance-none pl-3.5 pr-10 py-2 text-xs border border-input rounded-xl bg-background text-foreground"
                      >
                        {adminData.users.map((u) => (
                          <option key={u.userId} value={u.userId}>
                            @{u.username} ({u.email})
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="w-3.5 h-3.5 text-muted-foreground absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {mcActionType === 'ROLE_ASSIGNMENT' ? (
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">
                        Platform Role (9 Operational Roles)
                      </label>
                      <div className="relative">
                        <select
                          value={mcAdminRole}
                          onChange={(e) => setMcAdminRole(e.target.value as AdminRole)}
                          className="w-full appearance-none pl-3.5 pr-10 py-2 text-xs font-sans border border-input rounded-xl bg-background text-foreground"
                        >
                          {ALL_PLATFORM_ADMIN_ROLES.map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="w-3.5 h-3.5 text-muted-foreground absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  ) : mcActionType === 'ANCESTRY_OVERRIDE' ? (
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">
                        New Direct Referrer User UUID (blank for Organic)
                      </label>
                      <input
                        type="text"
                        value={mcDirectReferrerId}
                        onChange={(e) => setMcDirectReferrerId(e.target.value)}
                        placeholder="UUID..."
                        className="w-full px-3 py-2 text-xs font-sans bg-background text-foreground border border-input rounded-xl"
                      />
                    </div>
                  ) : mcActionType === 'RESTORE_SCOUT_RELATIONSHIP' ? (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1">
                          Second Scout Account (to reconnect)
                        </label>
                        <div className="relative">
                          <select
                            value={mcSecondUserId}
                            onChange={(e) => setMcSecondUserId(e.target.value)}
                            className="w-full appearance-none pl-3.5 pr-10 py-2 text-xs border border-input rounded-xl bg-background text-foreground"
                          >
                            {adminData.users
                              .filter((u) => u.userId !== mcTargetUserId)
                              .map((u) => (
                                <option key={u.userId} value={u.userId}>
                                  @{u.username} ({u.email})
                                </option>
                              ))}
                          </select>
                          <ChevronDown
                            className="w-3.5 h-3.5 text-muted-foreground absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1">
                          Incident / Support Reference (Optional)
                        </label>
                        <input
                          type="text"
                          value={mcIncidentRef}
                          onChange={(e) => setMcIncidentRef(e.target.value)}
                          placeholder="e.g. SUP-2026-0412"
                          className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">
                        Amount (₦, negative for debit/reversal)
                      </label>
                      <input
                        type="number"
                        required
                        value={mcAmountNaira}
                        onChange={(e) => setMcAmountNaira(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-numeric tabular-nums bg-background text-foreground border border-input rounded-xl"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Maker Justification (Required)
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={mcReason}
                      onChange={(e) => setMcReason(e.target.value)}
                      placeholder="Document audit evidence and justification..."
                      className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-2.5 px-4 text-xs font-semibold text-commerce-foreground bg-commerce rounded-xl hover:bg-commerce/90 cursor-pointer"
                  >
                    Submit Maker Request for Checker Approval
                  </button>
                </form>
              )}

              <div
                className={`${
                  isAnalystViewer ? 'lg:col-span-12' : 'lg:col-span-7'
                } bg-card border border-border rounded-2xl divide-y divide-border`}
              >
                {adminData.makerCheckerRequests.length === 0 ? (
                  <div className="p-8 text-center text-sm text-muted-foreground">
                    No Maker-Checker dual-control requests yet.
                  </div>
                ) : (
                  adminData.makerCheckerRequests.map((m) => {
                    const isSelfMaker = m.makerId === adminData.adminUserId;
                    return (
                      <div key={m.id} className="p-5 space-y-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-sans font-semibold text-foreground">
                            {m.actionType} → @{m.targetHandle}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md font-sans font-semibold ${
                              m.status === 'EXECUTED'
                                ? 'bg-accent text-accent-foreground'
                                : m.status === 'REJECTED'
                                  ? 'bg-destructive/15 text-destructive'
                                  : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {m.status}
                          </span>
                        </div>
                        <p className="text-muted-foreground">{m.reason}</p>
                        <p className="font-sans text-[11px] text-muted-foreground">
                          Maker: @{m.makerHandle} · Payload: {JSON.stringify(m.payload)}
                        </p>

                        {m.status === 'PENDING' && !isAnalystViewer && (
                          <div className="pt-2 border-t border-border space-y-2">
                            {isSelfMaker ? (
                              <p className="text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2">
                                Dual-control enforcement: you created this Maker request. A second
                                distinct officer must act as Checker.
                              </p>
                            ) : (
                              <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="text"
                                  value={checkerNotesById[m.id] || ''}
                                  onChange={(e) =>
                                    setCheckerNotesById((p) => ({
                                      ...p,
                                      [m.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Mandatory Checker verification notes..."
                                  className="flex-1 px-3 py-1.5 text-xs bg-background text-foreground border border-input rounded-xl"
                                />
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleDecideMakerChecker(m.id, 'APPROVED')}
                                  className="px-3 py-1.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 cursor-pointer"
                                >
                                  Approve &amp; Execute
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleDecideMakerChecker(m.id, 'REJECTED')}
                                  className="px-3 py-1.5 text-xs font-semibold text-destructive border border-destructive/30 rounded-xl cursor-pointer"
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </section>
        )}

        {initialSection === 'appeals' && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Gavel className="w-5 h-5 text-foreground" aria-hidden="true" />
              <div>
                <h2 className="font-sans text-xl md:text-2xl font-bold text-foreground">
                  Independent Appeals Desk
                </h2>
                <p className="text-xs text-muted-foreground">
                  Adjudicates appeals on Verification rejections, capability restrictions, and
                  suspensions. Original decision officers are blocked from reviewing their own
                  decisions.
                </p>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl divide-y divide-border">
              {adminData.governanceAppeals.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No governance appeals submitted yet.
                </div>
              ) : (
                adminData.governanceAppeals.map((a) => {
                  const conflict =
                    a.originalReviewerId === adminData.adminUserId ||
                    a.appellantUserId === adminData.adminUserId;
                  return (
                    <div key={a.id} className="p-5 space-y-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-sans font-semibold text-foreground">
                          @{a.appellantHandle} · {a.targetType} ({a.targetRecordId.slice(0, 8)}…)
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md font-sans font-semibold ${
                            a.status === 'OVERTURNED'
                              ? 'bg-accent text-accent-foreground'
                              : a.status === 'UPHELD'
                                ? 'bg-destructive/15 text-destructive'
                                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {a.status}
                        </span>
                      </div>
                      <p className="text-muted-foreground">{a.appealReason}</p>
                      <p className="font-sans text-[11px] text-muted-foreground">
                        Original Officer:{' '}
                        {a.originalReviewerHandle ? `@${a.originalReviewerHandle}` : 'Unassigned'}
                        {a.appealsOfficerHandle ? ` · Adjudicated by @${a.appealsOfficerHandle}` : ''}
                      </p>

                      {(a.status === 'OPEN' || a.status === 'UNDER_REVIEW') && !isAnalystViewer && (
                        <div className="pt-2 border-t border-border space-y-2">
                          {conflict ? (
                            <p className="text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2">
                              Independent review conflict (appeals_officer_id !==
                              original_reviewer_id): the original reviewer or appellant cannot
                              adjudicate this appeal.
                            </p>
                          ) : (
                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                type="text"
                                value={appealNotesById[a.id] || ''}
                                onChange={(e) =>
                                  setAppealNotesById((p) => ({ ...p, [a.id]: e.target.value }))
                                }
                                placeholder="Independent Appeals Officer rationale..."
                                className="flex-1 px-3 py-1.5 text-xs bg-background text-foreground border border-input rounded-xl"
                              />
                              {a.status === 'OPEN' && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleDecideAppeal(a.id, 'UNDER_REVIEW')}
                                  className="px-3 py-1.5 text-xs font-medium border border-border rounded-xl cursor-pointer"
                                >
                                  Start Review
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDecideAppeal(a.id, 'UPHELD')}
                                className="px-3 py-1.5 text-xs font-semibold text-destructive border border-destructive/30 rounded-xl cursor-pointer"
                              >
                                Uphold
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDecideAppeal(a.id, 'OVERTURNED')}
                                className="px-3 py-1.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 cursor-pointer"
                              >
                                Overturn &amp; Lift
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}

        {initialSection === 'recoveries' && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <LifeBuoy className="w-5 h-5 text-foreground" aria-hidden="true" />
              <div>
                <h2 className="font-sans text-xl md:text-2xl font-bold text-foreground">
                  Support-Assisted Account Recoveries
                </h2>
                <p className="text-xs text-muted-foreground">
                  Dual-officer lost-email recovery queue (SUPPORT_OFFICER, TRUST_AND_SAFETY,
                  SUPER_ADMIN). Reviewing and approving officers must be distinct. Approval revokes
                  all sessions and triggers a 24-hour cooling-off lock.
                </p>
              </div>
            </div>

            {signedPreview && initialSection === 'recoveries' && (
              <div className="p-4 bg-card border border-border rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-foreground">
                    60-Second Signed Recovery Evidence Preview
                  </p>
                  <p className="font-sans text-muted-foreground">{signedPreview.path}</p>
                </div>
                {signedPreview.signedUrl && (
                  <a
                    href={signedPreview.signedUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl"
                  >
                    Open Signed Evidence
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}

            <div className="bg-card border border-border rounded-2xl divide-y divide-border">
              {(adminData.recoveryRequests ?? []).length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No account recovery requests submitted yet.
                </div>
              ) : (
                (adminData.recoveryRequests ?? []).map((r) => {
                  const isSameReviewer = r.reviewedBy === adminData.adminUserId;
                  return (
                    <div key={r.id} className="p-5 space-y-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <span className="font-sans font-semibold text-foreground">
                            Claimed: {r.claimedEmail}
                            {r.claimedUsername ? ` (@${r.claimedUsername})` : ''} → Contact:{' '}
                            {r.contactEmailForUpdates}
                          </span>
                          <p className="text-[11px] text-muted-foreground">
                            Matched Account:{' '}
                            {r.targetHandle ? `@${r.targetHandle}` : 'Lookup on approval'} ·
                            Submitted {r.createdAt.slice(0, 10)}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-md font-sans font-semibold ${
                            r.status === 'APPROVED'
                              ? 'bg-accent text-accent-foreground'
                              : r.status === 'REJECTED'
                                ? 'bg-destructive/15 text-destructive'
                                : r.status === 'RECOMMENDED_APPROVAL'
                                  ? 'bg-[#F2F6F2] text-[#2E5339] dark:bg-[#1F2E24] dark:text-[#6E9470]'
                                  : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {r.status}
                        </span>
                      </div>

                      <p className="text-foreground/90">{r.reason}</p>

                      <div className="flex flex-wrap items-center gap-2">
                        {r.evidencePaths.map((path) => (
                          <button
                            key={path}
                            type="button"
                            onClick={() => handleSignDocument(path)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium border border-border rounded-lg bg-background text-foreground hover:bg-muted cursor-pointer"
                          >
                            <FileText className="w-3 h-3" aria-hidden="true" />
                            Inspect Evidence ({path.split('/').pop()})
                          </button>
                        ))}
                      </div>

                      {(r.reviewedByHandle || r.approvedByHandle) && (
                        <p className="text-[11px] text-muted-foreground">
                          {r.reviewedByHandle && (
                            <span>
                              Reviewed by @{r.reviewedByHandle}
                              {r.reviewerNotes ? ` ("${r.reviewerNotes}")` : ''}
                            </span>
                          )}
                          {r.approvedByHandle && (
                            <span>
                              {' '}
                              · Approved by @{r.approvedByHandle}
                              {r.approvalNotes ? ` ("${r.approvalNotes}")` : ''}
                            </span>
                          )}
                        </p>
                      )}

                      {canAdjudicateRecovery &&
                        !isAnalystViewer &&
                        r.status !== 'APPROVED' &&
                        r.status !== 'REJECTED' && (
                          <div className="pt-2 border-t border-border space-y-2">
                            {r.status === 'RECOMMENDED_APPROVAL' && isSameReviewer ? (
                              <p className="text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2">
                                Dual-officer enforcement (approved_by !== reviewed_by): you
                                recommended approval for this recovery. A second distinct Support,
                                Trust &amp; Safety, or Super Admin officer must execute final
                                approval.
                              </p>
                            ) : (
                              <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="text"
                                  value={recoveryNotesById[r.id] || ''}
                                  onChange={(e) =>
                                    setRecoveryNotesById((p) => ({ ...p, [r.id]: e.target.value }))
                                  }
                                  placeholder={
                                    r.status === 'RECOMMENDED_APPROVAL'
                                      ? 'Distinct approver justification...'
                                      : 'Reviewer verification notes...'
                                  }
                                  className="flex-1 px-3 py-1.5 text-xs bg-background text-foreground border border-input rounded-xl"
                                />

                                {r.status === 'SUBMITTED' && (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleReviewRecovery(r.id, 'UNDER_REVIEW')}
                                    className="px-3 py-1.5 text-xs font-medium border border-border rounded-xl cursor-pointer"
                                  >
                                    Start Review
                                  </button>
                                )}

                                {(r.status === 'SUBMITTED' || r.status === 'UNDER_REVIEW') && (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                      handleReviewRecovery(r.id, 'RECOMMENDED_APPROVAL')
                                    }
                                    className="px-3 py-1.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 cursor-pointer"
                                  >
                                    Recommend Approval
                                  </button>
                                )}

                                {r.status === 'RECOMMENDED_APPROVAL' && (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleApproveRecovery(r.id)}
                                    className="px-3 py-1.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 cursor-pointer"
                                  >
                                    Approve &amp; Reassign Email (24h Lock)
                                  </button>
                                )}

                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleReviewRecovery(r.id, 'REJECTED')}
                                  className="px-3 py-1.5 text-xs font-semibold text-destructive border border-destructive/30 rounded-xl cursor-pointer"
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}

        {initialSection === 'listings' && (
          <section className="space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-foreground" aria-hidden="true" />
                <div>
                  <h2 className="font-sans text-xl md:text-2xl font-bold text-foreground">
                    Product Listing Moderation &amp; Governance
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Review automated screening holds, approve or suspend marketplace listings, and
                    inspect append-only listing &amp; inventory history.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={listingSearch}
                    onChange={(e) => setListingSearch(e.target.value)}
                    placeholder="Search title, seller, ID, brand..."
                    className="pl-8 pr-3 py-1.5 text-xs bg-card text-foreground border border-border rounded-xl w-56"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1 p-1 bg-muted rounded-xl text-xs font-semibold">
                  {(
                    [
                      'ALL',
                      'PENDING_REVIEW',
                      'CHANGES_REQUIRED',
                      'REJECTED',
                      'APPROVED',
                      'SUSPENDED',
                    ] as const
                  ).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setListingModFilter(st)}
                      className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                        listingModFilter === st
                          ? 'bg-card text-foreground shadow-xs'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {st.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {!canModerateListings && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-xs text-amber-800 dark:text-amber-200">
                Read-only view ({adminData.adminRole}): Moderating product listings is restricted to{' '}
                <strong>PLATFORM_ADMIN</strong>, <strong>TRUST_AND_SAFETY</strong>, and{' '}
                <strong>SUPER_ADMIN</strong>.
              </div>
            )}

            <div className="bg-card border border-border rounded-2xl divide-y divide-border">
              {filteredManagedListings.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No product listings match the active moderation filter.
                </div>
              ) : (
                filteredManagedListings.map((lst) => (
                  <div key={lst.id} className="p-5 space-y-3 text-xs">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-foreground">{lst.id}</span>
                          <span className="text-muted-foreground">
                            {lst.category}
                            {lst.subcategory ? ` / ${lst.subcategory}` : ''}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-muted font-semibold text-foreground">
                            Status: {lst.status}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md font-semibold ${
                              lst.moderationStatus === 'APPROVED'
                                ? 'bg-accent text-accent-foreground'
                                : lst.moderationStatus === 'PENDING_REVIEW'
                                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                  : 'bg-destructive/10 text-destructive'
                            }`}
                          >
                            {lst.moderationStatus.replace(/_/g, ' ')}
                          </span>
                          <span className="px-2 py-0.5 rounded-md border border-border text-muted-foreground">
                            {lst.availabilityStatus.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <p className="font-sans text-sm font-bold text-foreground">{lst.title}</p>
                        {lst.shortDescription && (
                          <p className="text-muted-foreground">{lst.shortDescription}</p>
                        )}
                        <p className="text-muted-foreground font-numeric tabular-nums">
                          {formatWholeNaira(lst.priceKobo)} (+{formatWholeNaira(lst.deliveryFeeKobo)}{' '}
                          delivery) · {lst.stock} stock · Seller: {lst.sellerName} (@
                          {lst.sellerHandle}, {lst.sellerCity})
                          {lst.brand ? ` · Brand: ${lst.brand}` : ''}
                          {lst.modelNumber ? ` · Model: ${lst.modelNumber}` : ''}
                          {lst.condition ? ` · ${lst.condition}` : ''}
                        </p>
                        {lst.moderationNotes && (
                          <p className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-200">
                            <strong>Last Moderation Note:</strong> {lst.moderationNotes}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleAdminListingHistory(lst.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-border rounded-xl text-foreground hover:bg-muted cursor-pointer"
                        >
                          <History className="w-3.5 h-3.5" aria-hidden="true" />
                          {adminHistoryListingId === lst.id ? 'Hide History' : 'Inspect History'}
                        </button>
                      </div>
                    </div>

                    {adminHistoryListingId === lst.id && (
                      <div className="p-3.5 rounded-xl border border-border bg-muted/30 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-foreground">
                            Append-Only History &amp; Inventory Ledger
                          </span>
                          <button
                            type="button"
                            onClick={() => setAdminHistoryListingId(null)}
                            className="text-muted-foreground hover:text-foreground cursor-pointer"
                            aria-label="Close listing history"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        {adminHistoryLoadingId === lst.id ? (
                          <p className="text-muted-foreground flex items-center gap-1.5">
                            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                            Loading history...
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="space-y-1 max-h-48 overflow-y-auto">
                              <p className="text-[10px] font-semibold uppercase text-muted-foreground">
                                Listing History ({adminHistoryByListingId[lst.id]?.history.length ?? 0})
                              </p>
                              {(adminHistoryByListingId[lst.id]?.history ?? []).map((h) => (
                                <div
                                  key={h.id}
                                  className="p-2 rounded-lg border border-border bg-background"
                                >
                                  <div className="flex justify-between gap-2">
                                    <span className="font-semibold text-foreground">
                                      {h.eventType}
                                    </span>
                                    <span className="font-numeric text-[10px] text-muted-foreground">
                                      {h.createdAt.slice(0, 19).replace('T', ' ')}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-muted-foreground">
                                    @{h.actorHandle} ({h.actorRole})
                                    {h.reason ? ` — ${h.reason}` : ''}
                                  </p>
                                </div>
                              ))}
                            </div>
                            <div className="space-y-1 max-h-48 overflow-y-auto">
                              <p className="text-[10px] font-semibold uppercase text-muted-foreground">
                                Inventory Ledger ({adminHistoryByListingId[lst.id]?.inventory.length ?? 0})
                              </p>
                              {(adminHistoryByListingId[lst.id]?.inventory ?? []).map((inv) => (
                                <div
                                  key={inv.id}
                                  className="p-2 rounded-lg border border-border bg-background"
                                >
                                  <div className="flex justify-between gap-2">
                                    <span className="font-semibold text-foreground">
                                      {inv.source} ({inv.delta >= 0 ? `+${inv.delta}` : inv.delta})
                                    </span>
                                    <span className="font-numeric text-[10px] text-muted-foreground">
                                      {inv.previousStock} → {inv.newStock}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-muted-foreground">
                                    {inv.reason || (inv.orderId ? `Order ${inv.orderId}` : null) || inv.createdAt.slice(0, 19).replace('T', ' ')}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {canModerateListings && !isAnalystViewer && (
                      <div className="pt-2 border-t border-border flex flex-col lg:flex-row gap-2">
                        <input
                          type="text"
                          value={listingModNotesById[lst.id] || ''}
                          onChange={(e) =>
                            setListingModNotesById((p) => ({ ...p, [lst.id]: e.target.value }))
                          }
                          placeholder="Moderation note / compliance reason..."
                          className="flex-1 px-3 py-1.5 text-xs bg-background text-foreground border border-input rounded-xl"
                        />
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleModerateListing(lst.id, 'APPROVE')}
                            className="px-3 py-1.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleModerateListing(lst.id, 'REQUEST_CHANGES')}
                            className="px-3 py-1.5 text-xs font-semibold border border-amber-500/40 text-amber-700 dark:text-amber-300 rounded-xl hover:bg-amber-500/10 cursor-pointer"
                          >
                            Request Changes
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleModerateListing(lst.id, 'REJECT')}
                            className="px-3 py-1.5 text-xs font-semibold border border-destructive/30 text-destructive rounded-xl hover:bg-destructive/10 cursor-pointer"
                          >
                            Reject
                          </button>
                          {lst.status !== 'SUSPENDED' ? (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleModerateListing(lst.id, 'SUSPEND')}
                              className="px-3 py-1.5 text-xs font-semibold bg-destructive text-destructive-foreground rounded-xl hover:opacity-90 cursor-pointer"
                            >
                              Suspend
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleModerateListing(lst.id, 'REINSTATE')}
                              className="px-3 py-1.5 text-xs font-semibold border border-border text-foreground rounded-xl hover:bg-muted cursor-pointer"
                            >
                              Reinstate
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {initialSection === 'categories' && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Tags className="w-5 h-5 text-foreground" aria-hidden="true" />
                <div>
                  <h2 className="font-sans text-xl md:text-2xl font-bold text-foreground">
                    Listing Categories &amp; Subcategories
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Manage top-level categories, level-2 subcategories, category specification
                    schemas, and listing migrations in PostgreSQL.
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-muted-foreground">
                {activeCategoriesCount} active / {adminData.categories.length} total
              </span>
            </div>

            {!isSuperAdmin && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-xs text-amber-800 dark:text-amber-200">
                Read-only view ({adminData.adminRole}): Creating, editing, migrating, or toggling
                listing categories is restricted to <strong>SUPER_ADMIN</strong>.
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {isSuperAdmin && !isAnalystViewer && (
                <div className="lg:col-span-5 space-y-6 self-start">
                  <form
                    onSubmit={handleCreateCategory}
                    className="bg-card border border-border rounded-2xl p-5 space-y-4"
                  >
                    <div className="flex items-center gap-2">
                      <Plus className="w-4 h-4 text-foreground" aria-hidden="true" />
                      <h3 className="font-sans text-base font-bold text-foreground">
                        Add Listing Category / Subcategory
                      </h3>
                    </div>

                    <div>
                      <label
                        htmlFor="cat-parent"
                        className="block text-xs font-medium text-muted-foreground mb-1"
                      >
                        Parent Category (Optional — leave blank for Top-Level)
                      </label>
                      <select
                        id="cat-parent"
                        disabled={busy}
                        value={newCatParentId}
                        onChange={(e) => setNewCatParentId(e.target.value)}
                        className="w-full px-[14px] py-2 text-xs bg-background text-foreground border border-input rounded-xl disabled:opacity-50"
                      >
                        <option value="">None (Top-Level Category)</option>
                        {adminData.categories
                          .filter((c) => !c.parentId)
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="cat-name"
                        className="block text-xs font-medium text-muted-foreground mb-1"
                      >
                        Category Name
                      </label>
                      <input
                        id="cat-name"
                        type="text"
                        required
                        disabled={busy}
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        placeholder="e.g., Sports & Fitness or Sneakers"
                        className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cat-desc"
                        className="block text-xs font-medium text-muted-foreground mb-1"
                      >
                        Description (Optional)
                      </label>
                      <textarea
                        id="cat-desc"
                        rows={2}
                        disabled={busy}
                        value={newCatDesc}
                        onChange={(e) => setNewCatDesc(e.target.value)}
                        placeholder="Short category summary..."
                        className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cat-specs"
                        className="block text-xs font-medium text-muted-foreground mb-1"
                      >
                        Category Spec Schema Fields (Comma-separated; append * for required)
                      </label>
                      <input
                        id="cat-specs"
                        type="text"
                        disabled={busy}
                        value={newCatSpecFields}
                        onChange={(e) => setNewCatSpecFields(e.target.value)}
                        placeholder="e.g., Storage*, RAM, Colour"
                        className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl disabled:opacity-50"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 items-end">
                      <div>
                        <label
                          htmlFor="cat-sort"
                          className="block text-xs font-medium text-muted-foreground mb-1"
                        >
                          Sort Order
                        </label>
                        <input
                          id="cat-sort"
                          type="number"
                          disabled={busy}
                          value={newCatSort}
                          onChange={(e) => setNewCatSort(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-numeric tabular-nums bg-background text-foreground border border-input rounded-xl disabled:opacity-50"
                        />
                      </div>
                      <label className="flex items-center gap-2 p-2.5 bg-muted/50 border border-border rounded-xl text-xs font-medium text-foreground cursor-pointer">
                        <input
                          type="checkbox"
                          disabled={busy}
                          checked={newCatActive}
                          onChange={(e) => setNewCatActive(e.target.checked)}
                          className="accent-foreground"
                        />
                        Active immediately
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full py-2.5 px-4 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 disabled:opacity-45 cursor-pointer"
                    >
                      {busy ? 'Saving Category...' : 'Add Category'}
                    </button>
                  </form>

                  <form
                    onSubmit={handleMigrateCategory}
                    className="bg-card border border-border rounded-2xl p-5 space-y-4"
                  >
                    <h3 className="font-sans text-base font-bold text-foreground">
                      Migrate &amp; Reassign Listings
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Safely reassign all listings from an old or retiring category into an active
                      destination category.
                    </p>
                    <div>
                      <label
                        htmlFor="migrate-from"
                        className="block text-xs font-medium text-muted-foreground mb-1"
                      >
                        From Category
                      </label>
                      <select
                        id="migrate-from"
                        disabled={busy}
                        value={migrateFromId}
                        onChange={(e) => setMigrateFromId(e.target.value)}
                        className="w-full px-[14px] py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                      >
                        <option value="">Select source category...</option>
                        {adminData.categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.isActive ? 'ACTIVE' : 'INACTIVE'})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="migrate-to"
                        className="block text-xs font-medium text-muted-foreground mb-1"
                      >
                        To Active Destination Category
                      </label>
                      <select
                        id="migrate-to"
                        disabled={busy}
                        value={migrateToId}
                        onChange={(e) => setMigrateToId(e.target.value)}
                        className="w-full px-[14px] py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                      >
                        <option value="">Select active target category...</option>
                        {adminData.categories
                          .filter((c) => c.isActive && c.id !== migrateFromId)
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                      </select>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={migrateDeactivateSource}
                        onChange={(e) => setMigrateDeactivateSource(e.target.checked)}
                        className="accent-foreground"
                      />
                      Deactivate source category after migration
                    </label>
                    <button
                      type="submit"
                      disabled={busy || !migrateFromId || !migrateToId}
                      className="w-full py-2.5 px-4 text-xs font-semibold border border-border rounded-xl text-foreground hover:bg-muted disabled:opacity-45 cursor-pointer"
                    >
                      Run Category Migration
                    </button>
                  </form>
                </div>
              )}

              <div
                className={`${
                  isSuperAdmin && !isAnalystViewer ? 'lg:col-span-7' : 'lg:col-span-12'
                } bg-card border border-border rounded-2xl divide-y divide-border`}
              >
                {adminData.categories.length === 0 ? (
                  <div className="p-8 text-center text-sm text-muted-foreground">
                    No listing categories found.
                  </div>
                ) : (
                  adminData.categories.map((cat) => {
                    const isEditing = editingCatId === cat.id;
                    const parentCat = cat.parentId
                      ? adminData.categories.find((p) => p.id === cat.parentId) ?? null
                      : null;
                    const specCount = cat.specSchema?.fields?.length ?? 0;

                    return (
                      <div key={cat.id} className="p-4 space-y-3 text-xs">
                        {isEditing ? (
                          <div className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              <input
                                type="text"
                                value={editCatName}
                                onChange={(e) => setEditCatName(e.target.value)}
                                placeholder="Category Name"
                                className="sm:col-span-2 px-3 py-1.5 text-xs bg-background text-foreground border border-input rounded-lg"
                              />
                              <input
                                type="number"
                                value={editCatSort}
                                onChange={(e) => setEditCatSort(e.target.value)}
                                placeholder="Sort Order"
                                className="px-3 py-1.5 text-xs font-numeric tabular-nums bg-background text-foreground border border-input rounded-lg"
                              />
                            </div>
                            <select
                              value={editCatParentId}
                              onChange={(e) => setEditCatParentId(e.target.value)}
                              className="w-full px-[14px] py-1.5 text-xs bg-background text-foreground border border-input rounded-lg"
                            >
                              <option value="">None (Top-Level Category)</option>
                              {adminData.categories
                                .filter((c) => !c.parentId && c.id !== cat.id)
                                .map((c) => (
                                  <option key={c.id} value={c.id}>
                                    Parent: {c.name}
                                  </option>
                                ))}
                            </select>
                            <input
                              type="text"
                              value={editCatDesc}
                              onChange={(e) => setEditCatDesc(e.target.value)}
                              placeholder="Optional description..."
                              className="w-full px-3 py-1.5 text-xs bg-background text-foreground border border-input rounded-lg"
                            />
                            <input
                              type="text"
                              value={editCatSpecFields}
                              onChange={(e) => setEditCatSpecFields(e.target.value)}
                              placeholder="Spec fields (comma-separated, append * for required)"
                              className="w-full px-3 py-1.5 text-xs bg-background text-foreground border border-input rounded-lg"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={busy || !editCatName.trim()}
                                onClick={() =>
                                  handleUpdateCategory({
                                    id: cat.id,
                                    parentId: editCatParentId.trim() || null,
                                    name: editCatName.trim(),
                                    description: editCatDesc.trim() || null,
                                    specSchema: parseSpecSchemaInput(editCatSpecFields),
                                    sortOrder: Number(editCatSort || 0),
                                  })
                                }
                                className="px-3 py-1.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-lg hover:bg-primary/90 cursor-pointer"
                              >
                                Save Changes
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingCatId(null)}
                                className="px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-sans text-sm font-semibold text-foreground">
                                  {cat.name}
                                </span>
                                {parentCat && (
                                  <span className="px-2 py-0.5 rounded-md bg-muted text-[11px] font-medium text-foreground">
                                    Subcategory of {parentCat.name}
                                  </span>
                                )}
                                <span className="font-numeric text-[11px] text-muted-foreground">
                                  #{cat.sortOrder} · {cat.slug}
                                </span>
                                {specCount > 0 && (
                                  <span className="px-2 py-0.5 rounded-md border border-border text-[11px] text-muted-foreground font-numeric tabular-nums">
                                    {specCount} spec field{specCount === 1 ? '' : 's'}
                                  </span>
                                )}
                                <span
                                  className={`px-2 py-0.5 rounded-md font-sans text-[11px] font-semibold ${
                                    cat.isActive
                                      ? 'bg-accent text-accent-foreground'
                                      : 'bg-muted text-muted-foreground'
                                  }`}
                                >
                                  {cat.isActive ? 'ACTIVE' : 'INACTIVE'}
                                </span>
                              </div>
                              {cat.description && (
                                <p className="text-muted-foreground">{cat.description}</p>
                              )}
                            </div>

                            {isSuperAdmin && (
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => {
                                    setEditingCatId(cat.id);
                                    setEditCatParentId(cat.parentId || '');
                                    setEditCatName(cat.name);
                                    setEditCatDesc(cat.description || '');
                                    setEditCatSpecFields(serializeSpecSchemaInput(cat.specSchema));
                                    setEditCatSort(String(cat.sortOrder));
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-border rounded-lg text-foreground hover:bg-muted cursor-pointer"
                                >
                                  <Pencil className="w-3 h-3" aria-hidden="true" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() =>
                                    handleUpdateCategory({
                                      id: cat.id,
                                      isActive: !cat.isActive,
                                    })
                                  }
                                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                                    cat.isActive
                                      ? 'border-destructive/30 text-destructive hover:bg-destructive/10'
                                      : 'border-primary-border bg-primary text-primary-foreground hover:bg-primary/90'
                                  }`}
                                >
                                  {cat.isActive ? 'Deactivate' : 'Activate'}
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </section>
        )}

        {initialSection === 'content' && (
          <AdminContentManager
            adminRole={adminData.adminRole}
            policies={adminData.policies ?? []}
            helpArticles={adminData.helpArticles ?? []}
            busy={busy}
            setBusy={setBusy}
            onFeedback={setFeedback}
            onAdminUpdated={setAdminData}
          />
        )}

        {initialSection === 'attribution' && (
          <AttributionCommissionAdminPanel />
        )}

        {initialSection === 'audit_logs' && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-success" aria-hidden="true" />
                <h2 className="font-sans text-xl md:text-2xl font-bold text-foreground">
                  Immutable Audit Logs
                </h2>
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={auditQuery}
                  onChange={(e) => setAuditQuery(e.target.value)}
                  placeholder="Filter action, handle, or reason..."
                  className="pl-8 pr-3 py-2 text-xs bg-card text-foreground border border-border rounded-xl w-64"
                />
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl overflow-x-auto">
              {filteredAuditLogs.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No audit log entries recorded yet.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-3 px-4 font-medium">Timestamp</th>
                      <th className="py-3 px-4 font-medium">Actor</th>
                      <th className="py-3 px-4 font-medium">Action</th>
                      <th className="py-3 px-4 font-medium">Affected User</th>
                      <th className="py-3 px-4 font-medium">Change / Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredAuditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-muted/40">
                        <td className="py-2.5 px-4 font-numeric text-muted-foreground whitespace-nowrap tabular-nums">
                          {log.createdAt.slice(0, 19).replace('T', ' ')}
                        </td>
                        <td className="py-2.5 px-4 font-sans text-foreground">@{log.actorHandle}</td>
                        <td className="py-2.5 px-4 font-sans font-semibold text-foreground">
                          {log.action}
                        </td>
                        <td className="py-2.5 px-4 font-sans text-foreground">@{log.affectedHandle}</td>
                        <td className="py-2.5 px-4 text-muted-foreground">
                          {log.reason || JSON.stringify(log.newValue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        )}
      </main>

      <SiteFooter className="pb-6 md:pb-0" />
    </div>
  );
}
