'use client';

// NS-UI-310 & NS-UI-320: Dedicated Scouts List, Ancestry & 13-Gen Commission Calculator Views
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Ban,
  BellOff,
  BellRing,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Flag,
  GitBranch,
  History,
  Link2,
  Loader2,
  Lock,
  Paperclip,
  Search,
  Send,
  Store,
  Upload,
  UserPlus,
  X,
} from '@/components/icons';
import type {
  NairaScoutSnapshot,
  ProductListing,
  ScoutSearchResultItem,
} from '@/lib/nairascout-store';
import {
  ABUSE_REPORT_CATEGORIES,
  MAX_ABUSE_REPORT_ATTACHMENTS,
  SCOUTS_INVITATION_MESSAGE_MAX_LENGTH,
} from '@/lib/scouts-list-governance';
import { CommissionBreakdown, formatKoboToNaira } from '@/lib/commission-engine';
import { DEFAULT_LISTING_CATEGORIES_SEED } from '@/lib/constants/nigeria-and-categories';
import {
  NAIRASCOUT_EARNINGS_DISCLAIMER,
  NAIRASCOUT_TAGLINE,
} from '@/lib/constants/foundation-content';
import { DismissibleNoticePanel } from './shared/DismissibleNoticePanel';
import { ScoutReferralCodeCard } from './network/ScoutReferralCodeCard';
import { UserIdentityRow } from './shared/UserIdentityRow';

export type NetworkSubTab = 'explorer' | 'scouts_list' | 'simulator';
export type NetworkViewMode = 'all' | 'scouts' | 'ancestry' | 'calculator';

interface NetworkViewProps {
  snapshot: NairaScoutSnapshot;
  viewMode?: NetworkViewMode;
  externalSubTab?: NetworkSubTab;
  onExternalSubTabChange?: (tab: NetworkSubTab) => void;
  externalScoutSearch?: string;
  onExternalScoutSearchChange?: (q: string) => void;
  onInviteScout: (
    targetScoutId: string,
    interestCategories?: string[],
    personalMessage?: string
  ) => Promise<void>;
  onRespondInvite: (invitationId: string, decision: 'accept' | 'reject' | 'withdraw') => Promise<void>;
  onManageContact: (payload: {
    contactId?: string;
    targetUserId?: string;
    operation: 'remove' | 'block' | 'unblock';
  }) => Promise<void>;
  onMuteScout?: (targetUserId: string, muted: boolean) => Promise<boolean>;
  onReportAbuse: (payload: {
    reportedUserId: string;
    invitationId?: string | null;
    category?: string;
    reason: string;
    description: string;
    evidencePaths?: string[];
  }) => Promise<boolean>;
  onOpenReferForProduct: (product: ProductListing) => void;
  onSendReferralToContact?: (payload: {
    productListingId: string;
    recipientScoutIds: string[];
    note: string;
  }) => Promise<unknown>;
  onSnapshotUpdated?: (next: NairaScoutSnapshot) => void;
}

export default function NetworkView({
  snapshot,
  viewMode = 'all',
  externalSubTab,
  onExternalSubTabChange,
  externalScoutSearch,
  onExternalScoutSearchChange,
  onInviteScout,
  onRespondInvite,
  onManageContact,
  onMuteScout,
  onReportAbuse,
  onOpenReferForProduct,
  onSendReferralToContact,
  onSnapshotUpdated,
}: NetworkViewProps) {
  const [localSubTab, setLocalSubTab] = useState<NetworkSubTab>('explorer');
  const [inviteSubTab, setInviteSubTab] = useState<'received' | 'sent'>('received');
  const [scoutsTab, setScoutsTab] = useState<'contacts' | 'invite' | 'requests'>('contacts');
  const [localScoutSearch, setLocalScoutSearch] = useState('');

  const forcedSubTab: NetworkSubTab | null =
    viewMode === 'ancestry'
      ? 'explorer'
      : viewMode === 'scouts'
        ? 'scouts_list'
        : viewMode === 'calculator'
          ? 'simulator'
          : null;

  const subTab = forcedSubTab ?? externalSubTab ?? localSubTab;
  const setSubTab = onExternalSubTabChange ?? setLocalSubTab;
  const scoutSearch = externalScoutSearch !== undefined ? externalScoutSearch : localScoutSearch;
  const setScoutSearch = onExternalScoutSearchChange ?? setLocalScoutSearch;

  const [searchFocused, setSearchFocused] = useState(false);
  const searchDropdownRef = useRef<HTMLDivElement | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [inviteInterests, setInviteInterests] = useState<string[]>([]);
  const [personalMessage, setPersonalMessage] = useState('');

  // A3/A4: Remove & Block confirmation modal
  const [confirmRelAction, setConfirmRelAction] = useState<{
    operation: 'remove' | 'block';
    contactId?: string;
    targetUserId: string;
    handle: string;
    displayName: string;
  } | null>(null);

  // A7: Pre-targeted product picker modal from contact row Share button
  const [shareTargetContact, setShareTargetContact] = useState<{
    scoutId: string;
    handle: string;
    displayName: string;
  } | null>(null);
  const [shareProductQuery, setShareProductQuery] = useState('');
  const [shareSelectedProductId, setShareSelectedProductId] = useState('');
  const [shareNote, setShareNote] = useState('');
  const [shareBusy, setShareBusy] = useState(false);

  // A5: Server-backed cursor-paginated directory search
  const [serverSearchItems, setServerSearchItems] = useState<ScoutSearchResultItem[] | null>(null);
  const [serverSearchCursor, setServerSearchCursor] = useState<string | null>(null);
  const [serverSearchHasMore, setServerSearchHasMore] = useState(false);
  const [serverSearchLoading, setServerSearchLoading] = useState(false);
  const [serverSearchError, setServerSearchError] = useState<string | null>(null);

  // B4: Suggested Scouts local dismissal tracking
  const [dismissedSuggestedIds, setDismissedSuggestedIds] = useState<string[]>([]);

  // B2: External invite link generator
  const [externalLinkLoading, setExternalLinkLoading] = useState(false);
  const [generatedExternalUrl, setGeneratedExternalUrl] = useState<string | null>(null);
  const [externalLinkCopied, setExternalLinkCopied] = useState(false);
  const [externalLinkError, setExternalLinkError] = useState<string | null>(null);

  // B7: Expanded 8-category abuse report + up to 5 evidence attachments
  const [abuseTarget, setAbuseTarget] = useState<{
    userId: string;
    handle: string;
    invitationId?: string | null;
  } | null>(null);
  const [abuseCategory, setAbuseCategory] = useState<string>(ABUSE_REPORT_CATEGORIES[0]);
  const [abuseDesc, setAbuseDesc] = useState('');
  const [abuseAttachments, setAbuseAttachments] = useState<Array<{ path: string; name: string }>>([]);
  const [abuseUploading, setAbuseUploading] = useState(false);
  const [abuseUploadError, setAbuseUploadError] = useState<string | null>(null);

  // 11.16.4: Relationship History toggle
  const [showRelationshipHistory, setShowRelationshipHistory] = useState(false);

  const platformCategories = useMemo(
    () =>
      snapshot.categories && snapshot.categories.length > 0
        ? snapshot.categories.filter((c) => c.isActive).map((c) => c.name)
        : DEFAULT_LISTING_CATEGORIES_SEED.map((c) => c.name),
    [snapshot.categories]
  );

  const toggleInviteInterest = (cat: string) => {
    setInviteInterests((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        searchDropdownRef.current &&
        !searchDropdownRef.current.contains(event.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  // Simulator controls
  const [merchNaira, setMerchNaira] = useState<number>(100000);
  const [depth, setDepth] = useState<number>(13);
  const [isReferral, setIsReferral] = useState<boolean>(true);
  const [ineligibleGens, setIneligibleGens] = useState<number[]>([]);
  const [simResult, setSimResult] = useState<CommissionBreakdown | null>(null);
  const [simLoading, setSimLoading] = useState(false);

  const totalNetworkScouts = snapshot.downstreamGenerations.reduce(
    (sum, g) => sum + g.scoutCount,
    0
  );
  const directGen1Count = snapshot.downstreamGenerations[0]?.scoutCount ?? 0;

  useEffect(() => {
    let active = true;
    const runSim = async () => {
      setSimLoading(true);
      try {
        const res = await fetch('/api/nairascout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'simulate_commission',
            merchandiseNaira: merchNaira,
            depth,
            ineligibleGens,
            isReferral,
          }),
        });
        const data = await res.json();
        if (active && data.breakdown) {
          setSimResult(data.breakdown);
        }
      } finally {
        if (active) setSimLoading(false);
      }
    };
    void runSim();
    return () => {
      active = false;
    };
  }, [merchNaira, depth, ineligibleGens, isReferral]);

  const toggleGenIneligible = (gen: number) => {
    setIneligibleGens((prev) =>
      prev.includes(gen) ? prev.filter((g) => g !== gen) : [...prev, gen]
    );
  };

  // A5: Debounced server-backed cursor-paginated Scout search
  useEffect(() => {
    if (!snapshot.authenticated || subTab !== 'scouts_list') return;
    let active = true;
    const timer = setTimeout(async () => {
      setServerSearchLoading(true);
      setServerSearchError(null);
      try {
        const params = new URLSearchParams({
          q: scoutSearch.trim(),
          limit: '20',
        });
        const res = await fetch(`/api/scouts/search?${params.toString()}`);
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setServerSearchError(data.error || 'Could not search Scouts directory.');
          return;
        }
        setServerSearchItems(Array.isArray(data.items) ? data.items : []);
        setServerSearchCursor(data.nextCursor ?? null);
        setServerSearchHasMore(Boolean(data.hasMore));
      } catch {
        if (active) setServerSearchError('Network error while searching Scouts.');
      } finally {
        if (active) setServerSearchLoading(false);
      }
    }, 220);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [snapshot.authenticated, subTab, scoutSearch]);

  const handleLoadMoreSearch = async () => {
    if (!serverSearchCursor || serverSearchLoading) return;
    setServerSearchLoading(true);
    try {
      const params = new URLSearchParams({
        q: scoutSearch.trim(),
        cursor: serverSearchCursor,
        limit: '20',
      });
      const res = await fetch(`/api/scouts/search?${params.toString()}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.items)) {
        setServerSearchItems((prev) => {
          const existing = new Set((prev ?? []).map((i) => i.userId));
          const merged = [...(prev ?? [])];
          for (const item of data.items as ScoutSearchResultItem[]) {
            if (!existing.has(item.userId)) merged.push(item);
          }
          return merged;
        });
        setServerSearchCursor(data.nextCursor ?? null);
        setServerSearchHasMore(Boolean(data.hasMore));
      }
    } finally {
      setServerSearchLoading(false);
    }
  };

  const handleDismissSuggested = async (suggestedUserId: string) => {
    setDismissedSuggestedIds((prev) => [...prev, suggestedUserId]);
    try {
      await fetch('/api/scouts/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NairaScout' },
        body: JSON.stringify({ suggestedUserId }),
      });
    } catch {
      // Optimistic hide preserved
    }
  };

  const handleCreateExternalInviteLink = async () => {
    setExternalLinkLoading(true);
    setExternalLinkError(null);
    setExternalLinkCopied(false);
    try {
      const res = await fetch('/api/scouts/invite-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NairaScout' },
        body: JSON.stringify({
          interestCategories: inviteInterests,
          personalMessage: personalMessage.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setExternalLinkError(data.error || 'Could not generate invite link.');
        return;
      }
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const fullUrl = `${origin}${data.inviteUrlPath || ''}`;
      setGeneratedExternalUrl(fullUrl);
      if (data.snapshot && onSnapshotUpdated) {
        onSnapshotUpdated(data.snapshot);
      }
    } catch {
      setExternalLinkError('Network error while creating invite link.');
    } finally {
      setExternalLinkLoading(false);
    }
  };

  const handleUploadAbuseEvidence = async (file: File) => {
    if (abuseAttachments.length >= MAX_ABUSE_REPORT_ATTACHMENTS) {
      setAbuseUploadError(`Maximum ${MAX_ABUSE_REPORT_ATTACHMENTS} evidence files allowed.`);
      return;
    }
    setAbuseUploading(true);
    setAbuseUploadError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/scouts/reports/attachments', {
        method: 'POST',
        headers: { 'X-Requested-With': 'NairaScout' },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data?.attachment?.path) {
        setAbuseUploadError(data.error || 'Could not upload evidence file.');
        return;
      }
      setAbuseAttachments((prev) => [
        ...prev,
        { path: String(data.attachment.path), name: String(data.attachment.name || file.name) },
      ]);
    } catch {
      setAbuseUploadError('Network error while uploading evidence file.');
    } finally {
      setAbuseUploading(false);
    }
  };

  const filteredDirectory = useMemo(() => {
    if (serverSearchItems) return serverSearchItems;
    const q = scoutSearch.trim().toLowerCase();
    return snapshot.allScoutsDirectory.filter(
      (s) =>
        !q ||
        s.username.toLowerCase().includes(q) ||
        s.displayName.toLowerCase().includes(q) ||
        (s.locationState || '').toLowerCase().includes(q) ||
        (s.locationLga || '').toLowerCase().includes(q)
    );
  }, [serverSearchItems, snapshot.allScoutsDirectory, scoutSearch]);

  const visibleSuggestedScouts = useMemo(
    () =>
      (snapshot.suggestedScouts ?? []).filter(
        (s) => !dismissedSuggestedIds.includes(s.userId)
      ),
    [snapshot.suggestedScouts, dismissedSuggestedIds]
  );

  const shareableProducts = useMemo(() => {
    const q = shareProductQuery.trim().toLowerCase();
    return snapshot.products.filter(
      (p) =>
        p.status === 'PUBLISHED' &&
        !p.isStorePaused &&
        p.stock > 0 &&
        (!q ||
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.sellerName.toLowerCase().includes(q))
    );
  }, [snapshot.products, shareProductQuery]);

  const receivedInvites = snapshot.invitations.filter(
    (i) => i.direction === 'incoming' && i.status === 'pending'
  );
  const sentInvites = snapshot.invitations.filter((i) => i.direction === 'outgoing');

  const handleSubmitAbuse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!abuseTarget || !abuseDesc.trim()) return;
    const ok = await onReportAbuse({
      reportedUserId: abuseTarget.userId,
      invitationId: abuseTarget.invitationId ?? null,
      category: abuseCategory,
      reason: abuseCategory,
      description: abuseDesc,
      evidencePaths: abuseAttachments.map((a) => a.path),
    });
    if (ok) {
      setAbuseTarget(null);
      setAbuseDesc('');
      setAbuseAttachments([]);
      setAbuseUploadError(null);
    }
  };

  const pageTitle =
    viewMode === 'scouts'
      ? 'Scouts List'
      : viewMode === 'ancestry'
        ? 'Ancestry'
        : viewMode === 'calculator'
          ? 'Commission Calculator'
          : 'Scout Hub & Network';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <h1 className="font-sans text-xl md:text-2xl font-bold tracking-tight text-foreground">
          {pageTitle}
        </h1>

        {viewMode === 'all' ? (
          <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar scrollbar-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] max-w-full">
            <div className="flex items-center gap-1.5 p-1 bg-[#F7F5F0] dark:bg-[#222925] border border-border rounded-xl w-max">
              {(
                [
                  { id: 'explorer', label: 'Ancestry' },
                  { id: 'scouts_list', label: 'Scouts' },
                  { id: 'simulator', label: 'Calculator' },
                ] as { id: NetworkSubTab; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSubTab(item.id)}
                  className={`px-3.5 py-2 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    subTab === item.id
                      ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:text-[#FFFFFF] dark:border-[#3A6B49] font-semibold shadow-sm'
                      : 'bg-card text-foreground border-border font-medium hover:opacity-90'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            {viewMode !== 'scouts' && (
              <Link
                href="/network/scouts"
                className="text-[#2E5339] dark:text-[#6E9470] hover:underline"
              >
                Scouts List →
              </Link>
            )}
            {viewMode !== 'ancestry' && (
              <Link
                href="/network/ancestry"
                className="text-[#2E5339] dark:text-[#6E9470] hover:underline"
              >
                Ancestry →
              </Link>
            )}
            {viewMode !== 'calculator' && (
              <Link
                href="/network/calculator"
                className="text-[#2E5339] dark:text-[#6E9470] hover:underline"
              >
                Commission Calculator →
              </Link>
            )}
          </div>
        )}
      </div>

      <DismissibleNoticePanel
        storageKey="nairascout_network_explainer_notice_v1"
        description="Inspect your permanent referral ancestry, manage your Scouts List with private-by-default controls, or calculate 13-Gen commissions."
        ariaLabel="Network Explainer Notice"
      />

      {subTab === 'explorer' && (
        !snapshot.authenticated ? (
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-10 text-center space-y-3">
            <h2 className="font-sans text-xl font-bold text-foreground">
              Sign In to Inspect Your Permanent Referral Ancestry
            </h2>
            <p className="text-sm text-muted-foreground max-w-lg mx-auto">
              Your permanent direct-referrer ancestry and downstream Gen 1–13 counts are private to
              your Scout account. You can still test the 13-Gen Commission Calculator right away.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row sm:justify-center gap-3 w-full">
              <Link
                href="/auth/login"
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90"
              >
                Sign In/Join Free
              </Link>
              <Link
                href="/network/calculator"
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 text-xs font-semibold text-foreground border border-border bg-card rounded-xl hover:bg-muted"
              >
                Open Commission Calculator
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div
              className={
                viewMode === 'ancestry'
                  ? 'grid grid-cols-1 gap-3'
                  : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'
              }
            >
              <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                <p className="text-xs text-muted-foreground">Permanent Direct Referrer (Gen 1)</p>
                <p className="mt-1 font-sans text-lg font-semibold text-foreground">
                  {snapshot.upstreamAncestry[0]
                    ? snapshot.upstreamAncestry[0].displayName
                    : 'Organic Registration'}
                </p>
                <p className="mt-0.5 font-sans text-xs text-muted-foreground">
                  {snapshot.upstreamAncestry[0]
                    ? `@${snapshot.upstreamAncestry[0].handle} · Permanent`
                    : 'No direct referrer'}
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                <p className="text-xs text-muted-foreground">Upstream Ancestry Depth</p>
                <p className="mt-1 font-numeric text-2xl font-bold text-foreground tabular-nums">
                  {snapshot.upstreamAncestry.length} / 13
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Locked at registration</p>
              </div>
              <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                <p className="text-xs text-muted-foreground">Direct Downstream Scouts (Gen 1)</p>
                <p className="mt-1 font-numeric text-2xl font-bold text-foreground tabular-nums">
                  {directGen1Count}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Zero recruitment fees paid</p>
              </div>
              <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                <p className="text-xs text-muted-foreground">Total 13-Gen Network Reach</p>
                <p className="mt-1 font-numeric text-2xl font-bold text-success tabular-nums">
                  {totalNetworkScouts}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Aggregate counts only</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-sans text-lg font-bold text-foreground">
                    Downstream Network (Gen 1-13)
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    Your position above downstream Seller Scouts
                  </span>
                </div>

                <div className="bg-card border border-border rounded-2xl w-full overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs text-muted-foreground">
                        <th className="py-3 px-4 font-medium">Generation</th>
                        <th className="py-3 px-4 font-medium text-right">Scouts</th>
                        <th className="py-3 px-4 font-medium text-right">Eligible</th>
                        <th className="py-3 px-4 font-medium text-right">Pool Share (4–13)</th>
                        <th className="py-3 px-4 font-medium">Permitted Handles</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {snapshot.downstreamGenerations.map((row) => (
                        <tr key={row.generation} className="hover:bg-muted/40">
                          <td className="py-2.5 px-4 font-numeric text-xs font-semibold text-foreground">
                            Gen {row.generation}
                          </td>
                          <td className="py-2.5 px-4 font-numeric text-right tabular-nums text-foreground">
                            {row.scoutCount}
                          </td>
                          <td className="py-2.5 px-4 font-numeric text-right tabular-nums text-success font-semibold">
                            {row.eligibleCount}
                          </td>
                          <td className="py-2.5 px-4 font-numeric text-right tabular-nums text-muted-foreground">
                            {row.scheduleFractionAtFullDepth}
                          </td>
                          <td className="py-2.5 px-4 text-xs text-muted-foreground">
                            {row.sampleHandles.length > 0
                              ? row.sampleHandles.join(', ')
                              : 'Privacy-protected aggregate count'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-sans text-lg font-bold text-foreground">
                    Your Permanent Upstream Ancestry
                  </h2>
                  <Lock className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                </div>

                <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Private contact details, bank accounts, and individual earnings are never
                    exposed. Ineligible ancestors retain their fixed generation slot and receive
                    ₦0.00.
                  </p>

                  {snapshot.upstreamAncestry.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-4">
                      Registered organically with no upstream direct referrer.
                    </p>
                  ) : (
                    <div className="divide-y divide-border">
                      {snapshot.upstreamAncestry.map((node) => (
                        <div
                          key={node.generation}
                          className="py-2.5 flex items-center justify-between gap-3 text-sm"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-numeric text-xs font-semibold text-muted-foreground w-12 shrink-0">
                              Gen {node.generation}
                            </span>
                            <div className="min-w-0">
                              <p className="font-medium text-foreground truncate">
                                {node.displayName}
                              </p>
                              <p className="font-numeric text-xs text-muted-foreground">
                                @{node.handle}
                              </p>
                            </div>
                          </div>

                          <div className="shrink-0 flex items-center gap-1.5 text-xs">
                            {node.eligible ? (
                              <>
                                <CheckCircle2
                                  className="w-3.5 h-3.5 text-success"
                                  aria-hidden="true"
                                />
                                <span className="text-success font-medium">Eligible</span>
                              </>
                            ) : (
                              <>
                                <AlertTriangle
                                  className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400"
                                  aria-hidden="true"
                                />
                                <span className="text-amber-600 dark:text-amber-400 font-medium">
                                  Ineligible (₦0)
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {subTab === 'scouts_list' && (
        !snapshot.authenticated ? (
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-10 text-center space-y-3">
            <h2 className="font-sans text-xl font-bold text-foreground">
              Sign In to Manage Your Scouts List
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Search Scouts, send Scouts List invitations, manage blocks, and report abuse once
              signed in.
            </p>
            <Link
              href="/auth/login"
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90"
            >
              Sign In
            </Link>
          </div>
        ) : (
          <div
            className={
              viewMode === 'scouts'
                ? 'space-y-6'
                : 'grid grid-cols-1 lg:grid-cols-12 gap-8'
            }
          >
            {viewMode === 'scouts' && (
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F7F5F0] dark:bg-[#222925] border border-border rounded-xl w-max max-w-full text-xs">
                <button
                  type="button"
                  onClick={() => setScoutsTab('contacts')}
                  className={`px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer border ${
                    scoutsTab === 'contacts'
                      ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold shadow-sm'
                      : 'bg-card text-foreground border-border font-medium hover:opacity-90'
                  }`}
                >
                  My Scouts ({snapshot.scoutsList.length})
                </button>
                <button
                  type="button"
                  onClick={() => setScoutsTab('invite')}
                  className={`px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer border ${
                    scoutsTab === 'invite'
                      ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold shadow-sm'
                      : 'bg-card text-foreground border-border font-medium hover:opacity-90'
                  }`}
                >
                  Find &amp; Invite
                </button>
                <button
                  type="button"
                  onClick={() => setScoutsTab('requests')}
                  className={`px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer border ${
                    scoutsTab === 'requests'
                      ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold shadow-sm'
                      : 'bg-card text-foreground border-border font-medium hover:opacity-90'
                  }`}
                >
                  Requests ({receivedInvites.length + sentInvites.length})
                </button>
              </div>
            )}

            {/* Active Contacts & Sanitized Scout Directory Search */}
            <div
              className={
                viewMode === 'scouts'
                  ? scoutsTab === 'requests'
                    ? 'hidden'
                    : 'space-y-6'
                  : 'lg:col-span-7 space-y-8'
              }
            >
              {(viewMode !== 'scouts' || scoutsTab === 'invite') && (
                <ScoutReferralCodeCard authenticated={snapshot.authenticated} />
              )}
              {(viewMode !== 'scouts' || scoutsTab === 'contacts') && (
              <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <h2 className="font-sans text-lg font-bold text-foreground">
                    Scouts List
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    INVITE is separate from product SHARE
                  </span>
                </div>

                <div className="bg-card border border-border rounded-2xl divide-y divide-border">
                  {snapshot.scoutsList.length === 0 ? (
                    <div className="p-8 text-center text-sm text-muted-foreground">
                      No active contacts yet. Use the sanitized Scout Search below to send an
                      invitation.
                    </div>
                  ) : (
                    snapshot.scoutsList.map((contact) => {
                      const isMuted = Boolean(contact.isMutedByViewer);
                      return (
                        <div
                          key={contact.contactId}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <UserIdentityRow
                            avatarUrl={contact.avatarUrl}
                            displayName={contact.displayName}
                            username={contact.handle}
                            badge={
                              <>
                                {contact.hasActiveSellerBadge && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-success shrink-0">
                                    <Store className="w-3 h-3" aria-hidden="true" />
                                    Seller
                                  </span>
                                )}
                                {isMuted && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded shrink-0">
                                    <BellOff className="w-2.5 h-2.5" aria-hidden="true" />
                                    Muted
                                  </span>
                                )}
                              </>
                            }
                            subtitle={`${contact.city} · Added ${contact.addedAt}`}
                          />

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {snapshot.products.length > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const firstAvail =
                                    snapshot.products.find(
                                      (p) => p.status === 'PUBLISHED' && !p.isStorePaused && p.stock > 0
                                    ) ?? snapshot.products[0];
                                  setShareTargetContact({
                                    scoutId: contact.scoutId,
                                    handle: contact.handle,
                                    displayName: contact.displayName,
                                  });
                                  setShareSelectedProductId(firstAvail?.id || '');
                                  setShareProductQuery('');
                                  setShareNote('');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-lg hover:bg-primary/90 cursor-pointer"
                              >
                                <Send className="w-3 h-3" aria-hidden="true" />
                                Share
                              </button>
                            )}
                            {onMuteScout && (
                              <button
                                type="button"
                                disabled={busyId === `mute-${contact.scoutId}`}
                                title={
                                  isMuted
                                    ? 'Unmute referral & invitation notifications from this Scout'
                                    : 'Mute notifications from this Scout (keeps them on your Scouts List)'
                                }
                                onClick={async () => {
                                  setBusyId(`mute-${contact.scoutId}`);
                                  await onMuteScout(contact.scoutId, !isMuted);
                                  setBusyId(null);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-border rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                              >
                                {isMuted ? (
                                  <>
                                    <BellRing className="w-3 h-3" aria-hidden="true" />
                                    Unmute
                                  </>
                                ) : (
                                  <>
                                    <BellOff className="w-3 h-3" aria-hidden="true" />
                                    Mute
                                  </>
                                )}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmRelAction({
                                  operation: 'remove',
                                  contactId: contact.contactId,
                                  targetUserId: contact.scoutId,
                                  handle: contact.handle,
                                  displayName: contact.displayName,
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-border rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                            >
                              <X className="w-3 h-3" aria-hidden="true" />
                              Remove
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmRelAction({
                                  operation: 'block',
                                  targetUserId: contact.scoutId,
                                  handle: contact.handle,
                                  displayName: contact.displayName,
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-destructive/30 rounded-lg text-destructive hover:bg-destructive/10 cursor-pointer"
                            >
                              <Ban className="w-3 h-3" aria-hidden="true" />
                              Block
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setAbuseTarget({ userId: contact.scoutId, handle: contact.handle })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-border rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                            >
                              <Flag className="w-3 h-3" aria-hidden="true" />
                              Report
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
              )}

              {/* NS-PRD11-002 (B4): Dismissible Suggested Scouts (strictly PUBLIC operational accounts) */}
              {(viewMode !== 'scouts' || scoutsTab === 'invite') && (
              <>
              {visibleSuggestedScouts.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-sans text-base font-bold text-foreground">
                      Suggested Scouts
                    </h2>
                    <span className="text-[11px] text-muted-foreground">
                      Public profiles matched by interests
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {visibleSuggestedScouts.map((s) => (
                      <div
                        key={`suggested-${s.userId}`}
                        className="bg-card border border-border rounded-2xl p-3.5 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1.5">
                          <UserIdentityRow
                            avatarUrl={s.avatarUrl}
                            displayName={s.displayName}
                            username={s.username}
                            size="sm"
                            subtitle={`${s.locationState || 'Nigeria'} · ${s.workingWithCount} Scouts`}
                          />
                          {s.preferredCategories && s.preferredCategories.length > 0 && (
                            <p className="text-[11px] text-muted-foreground truncate">
                              {s.preferredCategories.slice(0, 3).join(' · ')}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={busyId === s.userId}
                            onClick={async () => {
                              setBusyId(s.userId);
                              await onInviteScout(s.userId, inviteInterests, personalMessage);
                              setBusyId(null);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-primary-foreground bg-primary border border-primary-border rounded-lg hover:bg-primary/90 cursor-pointer"
                          >
                            <UserPlus className="w-3 h-3" aria-hidden="true" />
                            Invite
                          </button>
                          <button
                            type="button"
                            aria-label={`Dismiss @${s.username}`}
                            onClick={() => void handleDismissSuggested(s.userId)}
                            className="p-1 text-muted-foreground hover:text-foreground rounded-md cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Sanitized Scout Search */}
              <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-sans text-lg font-bold text-foreground">
                      Invite
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Emails, phone numbers, and wallet balances are never exposed in directory
                      search.
                    </p>
                  </div>
                  <div ref={searchDropdownRef} className="relative w-full sm:w-72">
                    <Search
                      className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      role="combobox"
                      aria-autocomplete="list"
                      aria-controls="scout-suggestions-listbox"
                      value={scoutSearch}
                      onFocus={() => setSearchFocused(true)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') setSearchFocused(false);
                      }}
                      onChange={(e) => {
                        setScoutSearch(e.target.value);
                        setSearchFocused(true);
                      }}
                      placeholder="Search username or state..."
                      aria-label="Search public Scouts directory"
                      aria-expanded={searchFocused && scoutSearch.trim().length > 0}
                      className="pl-8 pr-8 py-2 text-xs bg-card text-foreground border border-border rounded-xl w-full focus:outline-none focus:border-ring"
                    />
                    {scoutSearch && (
                      <button
                        type="button"
                        onClick={() => setScoutSearch('')}
                        aria-label="Clear Scout search"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Smart Suggestion Dropdown */}
                    {searchFocused && scoutSearch.trim().length > 0 && (
                      <div
                        id="scout-suggestions-listbox"
                        role="listbox"
                        aria-label="Scout search suggestions"
                        className="absolute left-0 right-0 mt-1.5 z-40 bg-popover text-popover-foreground border border-border rounded-2xl shadow-xl overflow-hidden max-h-72 overflow-y-auto divide-y divide-border"
                      >
                        {filteredDirectory.length === 0 ? (
                          <p className="px-4 py-3 text-xs text-muted-foreground">
                            No Scouts matching &ldquo;{scoutSearch.trim()}&rdquo;.
                          </p>
                        ) : (
                          filteredDirectory.slice(0, 6).map((scout) => {
                            const alreadyContact = snapshot.scoutsList.some(
                              (c) => c.scoutId === scout.userId
                            );
                            const pendingInv = snapshot.invitations.some(
                              (i) => i.otherScoutId === scout.userId && i.status === 'pending'
                            );
                            return (
                              <div
                                key={`suggest-${scout.userId}`}
                                role="option"
                                aria-selected={false}
                                className="px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-muted/60 transition-colors"
                              >
                                <UserIdentityRow
                                  avatarUrl={scout.avatarUrl}
                                  displayName={scout.displayName}
                                  username={scout.username}
                                  size="sm"
                                  badge={
                                    scout.hasActiveSellerBadge ? (
                                      <span className="text-[10px] font-semibold text-success shrink-0">
                                        Seller
                                      </span>
                                    ) : undefined
                                  }
                                />
                                <div className="shrink-0">
                                  {alreadyContact ? (
                                    <span className="text-[11px] font-semibold text-success">
                                      Contact
                                    </span>
                                  ) : pendingInv ? (
                                    <span className="text-[11px] text-amber-600 dark:text-amber-400">
                                      Pending
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={busyId === scout.userId}
                                      onClick={async () => {
                                        setBusyId(scout.userId);
                                        await onInviteScout(
                                          scout.userId,
                                          inviteInterests,
                                          personalMessage
                                        );
                                        setBusyId(null);
                                        setSearchFocused(false);
                                      }}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-primary-foreground bg-primary border border-primary-border rounded-lg hover:bg-primary/90 cursor-pointer"
                                    >
                                      <UserPlus className="w-3 h-3" aria-hidden="true" />
                                      Invite
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* NS-UI-336 & NS-PRD11-005: Category Tags, Optional 250-char Personal Message & External Shareable Invite Link */}
                <div className="rounded-2xl border border-border bg-card/70 p-4 space-y-3">
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold text-foreground">
                      Tag product categories for invited Scouts (optional)
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {platformCategories.map((cat) => {
                        const active = inviteInterests.includes(cat);
                        return (
                          <button
                            key={`inv-cat-${cat}`}
                            type="button"
                            onClick={() => toggleInviteInterest(cat)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49] font-semibold'
                                : 'bg-background text-foreground border-border hover:bg-muted'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-border">
                    <div className="flex items-center justify-between text-[11px]">
                      <label htmlFor="invite-personal-msg" className="font-semibold text-foreground">
                        Optional personal note (plain text, max {SCOUTS_INVITATION_MESSAGE_MAX_LENGTH} chars)
                      </label>
                      <span className="font-numeric text-muted-foreground tabular-nums">
                        {personalMessage.length}/{SCOUTS_INVITATION_MESSAGE_MAX_LENGTH}
                      </span>
                    </div>
                    <input
                      id="invite-personal-msg"
                      type="text"
                      maxLength={SCOUTS_INVITATION_MESSAGE_MAX_LENGTH}
                      value={personalMessage}
                      onChange={(e) => setPersonalMessage(e.target.value)}
                      placeholder="Introduce yourself or share what categories you promote..."
                      className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl focus:outline-none focus:border-ring"
                    />
                  </div>

                  <div className="pt-2 border-t border-border space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold text-foreground">
                          Shareable External Invite Link (30-day expiry)
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Invite a trusted person outside the directory via WhatsApp or link copy.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={externalLinkLoading}
                        onClick={() => void handleCreateExternalInviteLink()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-lg hover:bg-primary/90 cursor-pointer disabled:opacity-50"
                      >
                        {externalLinkLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        Generate Invite Link
                      </button>
                    </div>
                    {externalLinkError && (
                      <p className="text-[11px] text-destructive">{externalLinkError}</p>
                    )}
                    {generatedExternalUrl && (
                      <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-background border border-border text-xs">
                        <span className="flex-1 min-w-[160px] truncate font-mono text-[11px] text-foreground">
                          {generatedExternalUrl}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            await navigator.clipboard?.writeText(generatedExternalUrl);
                            setExternalLinkCopied(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold border border-border rounded-lg hover:bg-muted cursor-pointer"
                        >
                          <Copy className="w-3 h-3" aria-hidden="true" />
                          {externalLinkCopied ? 'Copied' : 'Copy'}
                        </button>
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(
                            `Join my Scouts List on NairaScout: ${generatedExternalUrl}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-[#2E5339] rounded-lg hover:opacity-90"
                        >
                          WhatsApp
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {serverSearchError && (
                  <p className="text-xs text-destructive px-1">{serverSearchError}</p>
                )}

                <div className="bg-card border border-border rounded-2xl divide-y divide-border max-h-[420px] overflow-y-auto">
                  {serverSearchLoading && filteredDirectory.length === 0 ? (
                    <div className="p-6 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      Searching Scouts directory...
                    </div>
                  ) : filteredDirectory.length === 0 ? (
                    <div className="p-6 text-center text-xs text-muted-foreground">
                      No Scouts found matching your search.
                    </div>
                  ) : (
                    filteredDirectory.map((scout) => {
                      const serverRel =
                        'relationshipStatus' in scout
                          ? (scout as ScoutSearchResultItem).relationshipStatus
                          : undefined;
                      const alreadyContact =
                        serverRel === 'CONTACT' ||
                        snapshot.scoutsList.some((c) => c.scoutId === scout.userId);
                      const pendingInv =
                        serverRel === 'PENDING_OUTGOING' ||
                        serverRel === 'PENDING_INCOMING' ||
                        snapshot.invitations.some(
                          (i) => i.otherScoutId === scout.userId && i.status === 'pending'
                        );
                      return (
                        <div
                          key={scout.userId}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <UserIdentityRow
                            avatarUrl={scout.avatarUrl}
                            displayName={scout.displayName}
                            username={scout.username}
                            badge={
                              <>
                                {scout.hasActiveSellerBadge && (
                                  <span className="text-[11px] font-medium text-foreground shrink-0">
                                    Seller
                                  </span>
                                )}
                                {scout.isSellerVerified && (
                                  <span className="text-[11px] font-semibold text-success shrink-0">
                                    · KYC Verified
                                  </span>
                                )}
                              </>
                            }
                            subtitle={`${
                              scout.locationState
                                ? [scout.locationLga, scout.locationState].filter(Boolean).join(', ')
                                : 'Private location'
                            } · Working with ${scout.workingWithCount} Scouts · ${scout.totalSoldUnits} units sold${
                              scout.preferredCategories && scout.preferredCategories.length > 0
                                ? ` · ${scout.preferredCategories.slice(0, 2).join(', ')}`
                                : ''
                            }`}
                          />

                          <div className="flex items-center gap-2 shrink-0">
                            {alreadyContact ? (
                              <span className="text-xs font-semibold text-success">In Contacts</span>
                            ) : pendingInv ? (
                              <span className="text-xs text-amber-600 dark:text-amber-400">
                                Pending
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={busyId === scout.userId}
                                onClick={async () => {
                                  setBusyId(scout.userId);
                                  await onInviteScout(
                                    scout.userId,
                                    inviteInterests,
                                    personalMessage
                                  );
                                  setBusyId(null);
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-lg hover:bg-primary/90 cursor-pointer"
                              >
                                <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                                Invite
                              </button>
                            )}
                            <button
                              type="button"
                              title={`Report @${scout.username}`}
                              onClick={() =>
                                setAbuseTarget({ userId: scout.userId, handle: scout.username })
                              }
                              className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium border border-border rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                            >
                              <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                  {serverSearchHasMore && (
                    <div className="p-3 text-center">
                      <button
                        type="button"
                        disabled={serverSearchLoading}
                        onClick={() => void handleLoadMoreSearch()}
                        className="px-4 py-1.5 text-xs font-semibold border border-border rounded-lg hover:bg-muted cursor-pointer disabled:opacity-50"
                      >
                        {serverSearchLoading ? 'Loading...' : 'Load More Scouts'}
                      </button>
                    </div>
                  )}
                </div>
              </section>
              </>
              )}
            </div>

            {/* Pending Invitations (Received / Sent) + Privacy Controls */}
            <div
              className={
                viewMode === 'scouts'
                  ? scoutsTab === 'requests'
                    ? 'space-y-6'
                    : 'hidden'
                  : 'lg:col-span-5 space-y-6'
              }
            >
              <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-sans text-base font-semibold text-foreground">
                    Pending Invitations
                  </h3>
                  <div className="flex items-center gap-1 p-1 bg-[#F7F5F0] dark:bg-[#222925] border border-border rounded-lg text-xs overflow-x-auto no-scrollbar scrollbar-none">
                    <button
                      type="button"
                      onClick={() => setInviteSubTab('received')}
                      className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors whitespace-nowrap border ${
                        inviteSubTab === 'received'
                          ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:text-[#FFFFFF] dark:border-[#3A6B49] font-semibold shadow-sm'
                          : 'bg-card text-foreground border-border font-medium hover:opacity-90'
                      }`}
                    >
                      Received ({receivedInvites.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setInviteSubTab('sent')}
                      className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors whitespace-nowrap border ${
                        inviteSubTab === 'sent'
                          ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:text-[#FFFFFF] dark:border-[#3A6B49] font-semibold shadow-sm'
                          : 'bg-card text-foreground border-border font-medium hover:opacity-90'
                      }`}
                    >
                      Sent ({sentInvites.length})
                    </button>
                  </div>
                </div>

                {inviteSubTab === 'received' ? (
                  receivedInvites.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-4">
                      No pending incoming invitations.
                    </p>
                  ) : (
                    <div className="divide-y divide-border">
                      {receivedInvites.map((inv) => (
                        <div key={inv.id} className="py-3 first:pt-0 space-y-2.5">
                          <div className="flex items-start justify-between gap-3">
                            <UserIdentityRow
                              avatarUrl={inv.otherAvatarUrl}
                              displayName={inv.otherDisplayName}
                              username={inv.otherHandle}
                              size="sm"
                              subtitle={`${inv.otherCity} · Expires ${inv.expiresAt}`}
                            />
                            <button
                              type="button"
                              title={`Report invitation from @${inv.otherHandle}`}
                              onClick={() =>
                                setAbuseTarget({
                                  userId: inv.senderId,
                                  handle: inv.otherHandle,
                                  invitationId: inv.id,
                                })
                              }
                              className="p-1.5 text-muted-foreground hover:text-destructive rounded-lg cursor-pointer shrink-0"
                            >
                              <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          {inv.personalMessage && (
                            <p className="text-xs italic text-muted-foreground bg-muted/40 px-3 py-2 rounded-xl border border-border">
                              &ldquo;{inv.personalMessage}&rdquo;
                            </p>
                          )}
                          {inv.interestCategories && inv.interestCategories.length > 0 && (
                            <p className="text-[11px] text-muted-foreground">
                              Interests: {inv.interestCategories.join(', ')}
                            </p>
                          )}
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => onRespondInvite(inv.id, 'accept')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-lg hover:bg-primary/90 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => onRespondInvite(inv.id, 'reject')}
                              className="px-3 py-1.5 text-xs font-medium border border-border rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                ) : sentInvites.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-4">No outgoing invitations.</p>
                ) : (
                  <div className="divide-y divide-border">
                    {sentInvites.map((inv) => (
                      <div key={inv.id} className="py-3 first:pt-0 space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <UserIdentityRow
                            avatarUrl={inv.otherAvatarUrl}
                            displayName={inv.otherDisplayName}
                            username={inv.otherHandle}
                            size="sm"
                            subtitle={`${inv.otherCity} · Expires ${inv.expiresAt}`}
                          />
                          <div className="flex items-center gap-1.5 shrink-0">
                            {inv.invitationChannel === 'EXTERNAL_LINK' && (
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                                External Link
                              </span>
                            )}
                            <span className="text-xs capitalize text-muted-foreground">
                              {inv.status}
                            </span>
                          </div>
                        </div>
                        {inv.personalMessage && (
                          <p className="text-xs italic text-muted-foreground bg-muted/40 px-3 py-2 rounded-xl border border-border">
                            &ldquo;{inv.personalMessage}&rdquo;
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-2">
                          {inv.status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => onRespondInvite(inv.id, 'withdraw')}
                              className="px-3 py-1.5 text-xs font-medium border border-border rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                            >
                              Withdraw
                            </button>
                          )}
                          {inv.status === 'pending' &&
                            inv.invitationChannel === 'EXTERNAL_LINK' &&
                            inv.invitationToken && (
                              <button
                                type="button"
                                onClick={async () => {
                                  const origin =
                                    typeof window !== 'undefined' ? window.location.origin : '';
                                  await navigator.clipboard?.writeText(
                                    `${origin}/invite/${inv.invitationToken}`
                                  );
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-border rounded-lg hover:bg-muted cursor-pointer"
                              >
                                <Copy className="w-3 h-3" aria-hidden="true" />
                                Copy Link
                              </button>
                            )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
                <p className="text-xs font-semibold text-foreground">
                  Your Privacy &amp; Block Controls
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-[11px] text-muted-foreground">Invitation policy</p>
                    <p className="text-xs font-semibold text-foreground mt-0.5">
                      {snapshot.activeScout?.invitePolicy}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground">Blocked users</p>
                    <p className="font-numeric text-xs font-semibold text-foreground mt-0.5 tabular-nums">
                      {snapshot.blockedUsers.length}
                    </p>
                  </div>
                </div>
                <Link
                  href="/settings/privacy"
                  className="inline-block text-xs font-semibold text-foreground hover:underline"
                >
                  Configure privacy, muted Scouts &amp; unblock users →
                </Link>
              </div>

              {/* NS-PRD11-016 (11.16.4): Relationship History Audit Log */}
              <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                    <h3 className="font-sans text-sm font-semibold text-foreground">
                      Relationship History ({snapshot.relationshipHistory?.length ?? 0})
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowRelationshipHistory((v) => !v)}
                    className="text-xs font-semibold text-[#2E5339] dark:text-[#6E9470] hover:underline cursor-pointer"
                  >
                    {showRelationshipHistory ? 'Hide' : 'View'}
                  </button>
                </div>
                {showRelationshipHistory && (
                  !snapshot.relationshipHistory || snapshot.relationshipHistory.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      No relationship or invitation events recorded yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-border max-h-64 overflow-y-auto">
                      {snapshot.relationshipHistory.map((h) => (
                        <div key={h.id} className="py-2 text-xs space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-foreground">
                              {h.eventType.replace(/_/g, ' ')} · @{h.otherHandle}
                            </span>
                            <span className="text-[10px] font-numeric text-muted-foreground">
                              {h.createdAt.slice(0, 10)}
                            </span>
                          </div>
                          {h.reason && (
                            <p className="text-[11px] text-muted-foreground">{h.reason}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )
      )}

      {subTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-card border border-border rounded-2xl p-6 space-y-6 self-start">
            <div className="flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-foreground" aria-hidden="true" />
              <h2 className="font-sans text-base font-bold text-foreground">
                Commission Engine Parameters
              </h2>
            </div>

            <div className="space-y-2">
              <label htmlFor="sim-merch" className="block text-xs font-medium text-muted-foreground">
                Eligible Revenue (₦). *Excluding delivery &amp; tax
              </label>
              <input
                id="sim-merch"
                type="number"
                min={1000}
                step={5000}
                value={merchNaira}
                onChange={(e) => setMerchNaira(Math.max(0, Number(e.target.value)))}
                className="w-full px-3.5 py-2.5 font-numeric text-sm bg-background text-foreground border border-input rounded-xl focus:outline-none focus:border-ring tabular-nums"
              />
              <div className="flex items-center gap-2 pt-1">
                {[25000, 100000, 250000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setMerchNaira(preset)}
                    className="px-2.5 py-1 text-xs font-numeric bg-secondary hover:bg-muted rounded-lg text-secondary-foreground cursor-pointer"
                  >
                    ₦{preset.toLocaleString('en-NG')}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="sim-depth" className="font-medium text-muted-foreground">
                  Actual Seller Ancestry Depth
                </label>
                <span className="font-numeric font-semibold text-foreground">
                  {depth} {depth === 1 ? 'generation' : 'generations'}
                </span>
              </div>
              <input
                id="sim-depth"
                type="range"
                min={1}
                max={13}
                value={depth}
                onChange={(e) => setDepth(Number(e.target.value))}
                className="w-full accent-foreground cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-numeric text-muted-foreground">
                <span>1 (1/2)</span>
                <span>2 (1/4, 1/5)</span>
                <span>3 (1/5, 1/6, 1/10)</span>
                <span>4–13 (Extended)</span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Checkout Attribution Type</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsReferral(true)}
                  className={`py-2 px-3 text-xs font-semibold rounded-xl border cursor-pointer ${
                    isReferral
                      ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49]'
                      : 'bg-background text-muted-foreground border-border'
                  }`}
                >
                  Referral-Card Buy
                </button>
                <button
                  type="button"
                  onClick={() => setIsReferral(false)}
                  className={`py-2 px-3 text-xs font-semibold rounded-xl border cursor-pointer ${
                    !isReferral
                      ? 'bg-[#000000] text-[#FFFFFF] border-[#000000] dark:bg-[#FFFFFF] dark:text-[#000000] dark:border-[#FFFFFF]'
                      : 'bg-background text-muted-foreground border-border'
                  }`}
                >
                  Direct Marketplace
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-border">
              <p className="text-xs font-medium text-muted-foreground">
                Simulate Ineligible Ancestors (Verify No-Promotion Rule)
              </p>
              <div className="grid grid-cols-5 gap-1.5">
                {Array.from({ length: depth }, (_, i) => i + 1).map((g) => {
                  const off = ineligibleGens.includes(g);
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => toggleGenIneligible(g)}
                      className={`py-1.5 text-xs font-numeric rounded-lg border cursor-pointer ${
                        off
                          ? 'bg-destructive/10 border-destructive/30 text-destructive line-through'
                          : 'bg-muted/60 border-border text-foreground'
                      }`}
                    >
                      G{g}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            {simResult && (
              <>
                <div
                  className={
                    viewMode === 'calculator'
                      ? 'grid grid-cols-1 gap-3'
                      : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'
                  }
                >
                  <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                    <p className="text-xs text-muted-foreground">Seller Proceeds (90%)</p>
                    <p className="mt-1 font-numeric text-base font-bold text-foreground tabular-nums">
                      {formatKoboToNaira(simResult.sellerProceedsKobo)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                    <p className="text-xs text-muted-foreground">Nairascout Fee (10%)</p>
                    <p className="mt-1 font-numeric text-base font-bold text-foreground tabular-nums">
                      {formatKoboToNaira(simResult.marketplaceCommissionKobo)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                    <p className="text-xs text-muted-foreground">20% Referral Pool</p>
                    <p className="mt-1 font-numeric text-base font-bold text-success tabular-nums">
                      {formatKoboToNaira(simResult.referralPoolKobo)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                    <p className="text-xs text-muted-foreground">Retained (Undistributed)</p>
                    <p className="mt-1 font-numeric text-base font-bold text-muted-foreground tabular-nums">
                      {formatKoboToNaira(simResult.undistributedRetainedKobo)}
                    </p>
                  </div>
                </div>

                <div className="bg-card border border-border rounded-2xl overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-border flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">
                      {simResult.scheduleName === 'Extended 4–13 Generation Schedule'
                        ? '13 Generation Schedule'
                        : simResult.scheduleName}
                    </span>
                    {simLoading && (
                      <span className="font-numeric text-muted-foreground">Calculating...</span>
                    )}
                  </div>

                  {simResult.allocations.length === 0 ? (
                    <div className="p-8 text-center text-sm text-muted-foreground">
                      Direct marketplace purchase generates ₦0.00 referral pool and ₦0.00
                      generation commissions.
                    </div>
                  ) : (
                    <div className="w-full overflow-x-auto">
                      <table className="w-full min-w-[540px] text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-border text-xs text-muted-foreground">
                            <th className="py-2.5 px-4 font-medium">Generation</th>
                            <th className="py-2.5 px-4 font-medium">Fraction</th>
                            <th className="py-2.5 px-4 font-medium">Eligibility</th>
                            <th className="py-2.5 px-4 font-medium text-right">Allocation (₦)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {simResult.allocations.map((row) => (
                            <tr key={row.generation} className="hover:bg-muted/40">
                              <td className="py-2.5 px-4 font-numeric text-xs font-semibold text-foreground">
                                Gen {row.generation}
                              </td>
                              <td className="py-2.5 px-4 font-numeric text-xs text-muted-foreground">
                                {row.fractionLabel}
                              </td>
                              <td className="py-2.5 px-4 text-xs">
                                {row.eligible ? (
                                  <span className="text-success font-medium">Eligible</span>
                                ) : (
                                  <span className="text-amber-600 dark:text-amber-400 font-medium">
                                    Ineligible (Slot kept empty)
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 px-4 font-numeric text-right tabular-nums font-bold text-foreground">
                                {formatKoboToNaira(row.amountKobo)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="border-t border-border bg-muted/50 font-semibold">
                            <td colSpan={3} className="py-3 px-4 text-xs text-foreground">
                              Total Allocated to Eligible Scouts
                            </td>
                            <td className="py-3 px-4 font-numeric text-right tabular-nums text-success">
                              {formatKoboToNaira(simResult.totalAllocatedKobo)}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  )}
                </div>

                <div className="bg-card border border-border rounded-2xl p-4 text-xs text-muted-foreground leading-relaxed space-y-1">
                  <p className="font-semibold text-foreground">{NAIRASCOUT_TAGLINE}</p>
                  <p>{NAIRASCOUT_EARNINGS_DISCLAIMER}</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* NS-PRD11-012 & 016 (A3 & A4): Confirmation Modal before Remove or Block */}
      {confirmRelAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm relationship update"
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-card text-card-foreground border border-border rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-sans text-lg font-bold text-foreground">
                {confirmRelAction.operation === 'block'
                  ? `Block @${confirmRelAction.handle}?`
                  : `Remove @${confirmRelAction.handle} from Scouts List?`}
              </h3>
              <button
                type="button"
                onClick={() => setConfirmRelAction(null)}
                className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {confirmRelAction.operation === 'block'
                ? 'Blocking will reciprocally remove your Scouts List connection, cancel any pending invitations between you, and prevent future invitations or product shares between both accounts. Historical commission records and ancestry remain preserved.'
                : 'Removing a contact reciprocally closes the active Scouts List connection for both Scouts. Your permanent referral ancestry and historical ledger entries remain untouched.'}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmRelAction(null)}
                className="px-4 py-2 text-xs font-medium border border-border rounded-xl hover:bg-muted cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === 'confirm-rel'}
                onClick={async () => {
                  setBusyId('confirm-rel');
                  await onManageContact({
                    contactId: confirmRelAction.contactId,
                    targetUserId: confirmRelAction.targetUserId,
                    operation: confirmRelAction.operation,
                  });
                  setBusyId(null);
                  setConfirmRelAction(null);
                }}
                className={`px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer ${
                  confirmRelAction.operation === 'block'
                    ? 'bg-destructive text-destructive-foreground'
                    : 'bg-primary text-primary-foreground border border-primary-border'
                }`}
              >
                {confirmRelAction.operation === 'block' ? 'Confirm Block' : 'Confirm Remove'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* A7: Pre-Targeted Contact Product-Picker Modal */}
      {shareTargetContact && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Share product to @${shareTargetContact.handle}`}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-card text-card-foreground border border-border rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-sans text-lg font-bold text-foreground">
                  Share Product with @{shareTargetContact.handle}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Pick a listing from the marketplace to share directly with{' '}
                  {shareTargetContact.displayName}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShareTargetContact(null)}
                className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={shareProductQuery}
                onChange={(e) => setShareProductQuery(e.target.value)}
                placeholder="Filter available products by title or seller..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
              />
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-border border border-border rounded-xl max-h-60">
              {shareableProducts.length === 0 ? (
                <p className="p-4 text-xs text-muted-foreground text-center">
                  No matching published in-stock products found.
                </p>
              ) : (
                shareableProducts.map((p) => {
                  const selected = shareSelectedProductId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setShareSelectedProductId(p.id)}
                      className={`w-full text-left p-3 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#F2F6F2] dark:bg-[#1F2E24]'
                          : 'hover:bg-muted/40'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">{p.title}</p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {p.sellerName} · {p.category}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-numeric text-xs font-bold text-foreground tabular-nums">
                          {formatKoboToNaira(p.priceKobo)}
                        </p>
                        {selected && (
                          <span className="text-[10px] font-semibold text-[#5C7C5D] dark:text-[#6E9470]">
                            Selected
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                Optional Note
              </label>
              <input
                type="text"
                maxLength={200}
                value={shareNote}
                onChange={(e) => setShareNote(e.target.value)}
                placeholder={`Recommended for @${shareTargetContact.handle}`}
                className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const picked =
                    snapshot.products.find((p) => p.id === shareSelectedProductId) ||
                    snapshot.products[0];
                  setShareTargetContact(null);
                  if (picked) onOpenReferForProduct(picked);
                }}
                className="text-xs font-medium text-muted-foreground hover:text-foreground underline cursor-pointer"
              >
                Open multi-Scout share panel instead
              </button>
              <button
                type="button"
                disabled={!shareSelectedProductId || shareBusy}
                onClick={async () => {
                  const picked = snapshot.products.find((p) => p.id === shareSelectedProductId);
                  if (!picked) return;
                  if (onSendReferralToContact) {
                    setShareBusy(true);
                    await onSendReferralToContact({
                      productListingId: picked.id,
                      recipientScoutIds: [shareTargetContact.scoutId],
                      note:
                        shareNote.trim() ||
                        `Recommended ${picked.title} on NairaScout.`,
                    });
                    setShareBusy(false);
                    setShareTargetContact(null);
                  } else {
                    setShareTargetContact(null);
                    onOpenReferForProduct(picked);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                {shareBusy ? 'Sending...' : `Send Share to @${shareTargetContact.handle}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NS-PRD11-013 (B7): Expanded 8-Category Report Abuse Modal with Evidence Attachments */}
      {abuseTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Report Abuse"
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-card text-card-foreground border border-border rounded-2xl max-w-md w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-sans text-lg font-bold text-foreground">
                Report Abuse (@{abuseTarget.handle})
              </h3>
              <button
                type="button"
                onClick={() => setAbuseTarget(null)}
                className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitAbuse} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Category
                </label>
                <div className="relative">
                  <select
                    value={abuseCategory}
                    onChange={(e) => setAbuseCategory(e.target.value)}
                    className="w-full appearance-none pl-3.5 pr-10 py-2 text-sm border border-input rounded-xl bg-background text-foreground"
                  >
                    {ABUSE_REPORT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="w-4 h-4 text-muted-foreground absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={abuseDesc}
                  onChange={(e) => setAbuseDesc(e.target.value)}
                  placeholder="Describe what happened..."
                  className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    Evidence attachments ({abuseAttachments.length}/{MAX_ABUSE_REPORT_ATTACHMENTS}, optional)
                  </span>
                  <label className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold border border-border rounded-lg hover:bg-muted cursor-pointer">
                    {abuseUploading ? (
                      <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                    ) : (
                      <Upload className="w-3 h-3" aria-hidden="true" />
                    )}
                    Add File
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      className="sr-only"
                      disabled={
                        abuseUploading ||
                        abuseAttachments.length >= MAX_ABUSE_REPORT_ATTACHMENTS
                      }
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        if (f) void handleUploadAbuseEvidence(f);
                      }}
                    />
                  </label>
                </div>
                {abuseUploadError && (
                  <p className="text-[11px] text-destructive">{abuseUploadError}</p>
                )}
                {abuseAttachments.length > 0 && (
                  <div className="space-y-1">
                    {abuseAttachments.map((att) => (
                      <div
                        key={att.path}
                        className="flex items-center justify-between gap-2 px-2.5 py-1 rounded-lg bg-muted/40 border border-border text-[11px]"
                      >
                        <span className="inline-flex items-center gap-1 truncate">
                          <Paperclip className="w-3 h-3 shrink-0" aria-hidden="true" />
                          {att.name}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setAbuseAttachments((prev) =>
                              prev.filter((p) => p.path !== att.path)
                            )
                          }
                          className="text-muted-foreground hover:text-destructive cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="submit"
                disabled={abuseUploading}
                className="w-full py-2.5 text-xs font-semibold text-destructive-foreground bg-destructive rounded-xl cursor-pointer disabled:opacity-50"
              >
                Submit Report to Trust &amp; Safety
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
