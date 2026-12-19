'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, Clock, Gavel, Loader2, ShieldAlert, X } from '@/components/icons';
import { formatKoboToNaira } from '@/lib/commission-engine';

interface AppealRow {
  id: string;
  appealType: string;
  orderId: string | null;
  attributionId: string | null;
  ledgerReference: string | null;
  reason: string;
  status: string;
  slaDueAt: string;
  decisionNotes: string | null;
  createdAt: string;
}

interface HoldRow {
  id: string;
  orderId: string | null;
  ledgerReference: string | null;
  holdType: string;
  reason: string;
  status: string;
  createdAt: string;
}

interface OffsetRow {
  id: string;
  orderId: string;
  ledgerReference: string | null;
  amountKobo: number;
  recoveredKobo: number;
  status: string;
  reason: string;
  createdAt: string;
}

interface CommissionAppealsResponse {
  appeals: AppealRow[];
  holds: HoldRow[];
  offsets: OffsetRow[];
}

interface CommissionAppealsPanelProps {
  authenticated: boolean;
  currentMonthAvailableKobo?: number;
  activeOffsetKobo?: number;
}

// NS-M13-005 & NS-M13-010 (A5, B5, B10): Preceding-month payout note, recovery offsets, holds, and appeal modal
export function CommissionAppealsPanel({
  authenticated,
  currentMonthAvailableKobo = 0,
  activeOffsetKobo = 0,
}: CommissionAppealsPanelProps) {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [appealType, setAppealType] = useState<'COMMISSION_ELIGIBILITY' | 'ATTRIBUTION_DISPUTE'>(
    'COMMISSION_ELIGIBILITY'
  );
  const [orderId, setOrderId] = useState('');
  const [attributionId, setAttributionId] = useState('');
  const [ledgerReference, setLedgerReference] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const { data, isLoading } = useQuery<CommissionAppealsResponse>({
    queryKey: ['commissions-appeals'],
    enabled: authenticated,
    staleTime: 60_000,
    queryFn: async () => {
      const res = await fetch('/api/commissions/appeals', { cache: 'no-store' });
      if (!res.ok) throw new Error('Could not load appeals.');
      return res.json();
    },
  });

  if (!authenticated) return null;

  const appeals = data?.appeals ?? [];
  const holds = data?.holds ?? [];
  const offsets = data?.offsets ?? [];
  const activeHolds = holds.filter((h) => h.status === 'ACTIVE');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/commissions/appeals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({
          appealType,
          orderId: orderId.trim() || null,
          attributionId: attributionId.trim() || null,
          ledgerReference: ledgerReference.trim() || null,
          reason: reason.trim(),
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: payload.error || 'Could not submit appeal.' });
      } else {
        setFeedback({
          type: 'ok',
          text: 'Appeal submitted for independent review (5-business-day SLA).',
        });
        setOrderId('');
        setAttributionId('');
        setLedgerReference('');
        setReason('');
        setModalOpen(false);
        await queryClient.invalidateQueries({ queryKey: ['commissions-appeals'] });
      }
    } catch {
      setFeedback({ type: 'err', text: 'Network error while submitting appeal.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-card border border-border rounded-2xl p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Gavel className="w-4 h-4 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
            <h2 className="font-sans text-base font-bold text-foreground">
              Payout Window, Holds &amp; Appeals
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Only balances that became Available in the preceding calendar month (Africa/Lagos)
            qualify for the next 15th payout run. Disputes have a 14-day filing window and
            5-business-day independent review SLA.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            setModalOpen(true);
          }}
          className="shrink-0 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#2E5339] text-[#FFFFFF] dark:bg-[#3A6B49] hover:opacity-90 cursor-pointer"
        >
          Appeal Eligibility / Dispute Attribution
        </button>
      </div>

      {(currentMonthAvailableKobo > 0 || activeOffsetKobo > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentMonthAvailableKobo > 0 && (
            <div className="p-3.5 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border">
              <p className="text-[11px] font-medium text-muted-foreground">
                Current-Month Available (Next Cycle)
              </p>
              <p className="mt-1 font-numeric text-base font-bold text-foreground tabular-nums">
                {formatKoboToNaira(currentMonthAvailableKobo)}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Qualifies in next month&apos;s 15th payout run
              </p>
            </div>
          )}
          {activeOffsetKobo > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
              <p className="text-[11px] font-medium text-amber-800 dark:text-amber-200">
                Active Recovery Offset (Post-Payout Refund)
              </p>
              <p className="mt-1 font-numeric text-base font-bold text-amber-900 dark:text-amber-100 tabular-nums">
                {formatKoboToNaira(activeOffsetKobo)}
              </p>
              <p className="mt-0.5 text-[11px] text-amber-800/80 dark:text-amber-200/80">
                Automatically deducted from future qualifying payouts
              </p>
            </div>
          )}
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'bg-[#F2F6F2] dark:bg-[#1F2E24] border-[#5C7C5D]/40 text-foreground'
              : 'bg-destructive/10 border-destructive/30 text-destructive'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#5C7C5D]" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          <span>Loading holds and appeals...</span>
        </div>
      ) : (
        <div className="space-y-3">
          {activeHolds.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                Active Commission Holds ({activeHolds.length})
              </p>
              {activeHolds.map((hold) => (
                <div
                  key={hold.id}
                  className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">{hold.holdType}</span>
                    <span className="font-numeric text-[11px] text-muted-foreground">
                      {hold.ledgerReference || hold.orderId || 'Account-level'}
                    </span>
                  </div>
                  <p className="text-muted-foreground">{hold.reason}</p>
                </div>
              ))}
            </div>
          )}

          {offsets.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Payout Recovery Offsets ({offsets.length})
              </p>
              {offsets.slice(0, 5).map((off) => (
                <div
                  key={off.id}
                  className="p-3 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                >
                  <div>
                    <span className="font-semibold text-foreground">{off.status}</span>
                    <span className="text-muted-foreground"> · {off.reason}</span>
                  </div>
                  <span className="font-numeric font-bold text-foreground tabular-nums">
                    {formatKoboToNaira(Math.max(0, off.amountKobo - off.recoveredKobo))} remaining
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Your Appeals &amp; Disputes ({appeals.length})
            </p>
            {appeals.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No commission eligibility appeals or attribution disputes submitted.
              </p>
            ) : (
              <div className="divide-y divide-border rounded-xl border border-border bg-background/40">
                {appeals.slice(0, 8).map((appeal) => (
                  <div key={appeal.id} className="p-3 text-xs space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">
                        {appeal.appealType === 'ATTRIBUTION_DISPUTE'
                          ? 'Attribution Dispute'
                          : 'Commission Eligibility Appeal'}
                      </span>
                      <span className="font-semibold text-[#5C7C5D] dark:text-[#6E9470]">
                        {appeal.status}
                      </span>
                    </div>
                    <p className="text-muted-foreground">{appeal.reason}</p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        SLA Due: {new Date(appeal.slaDueAt).toLocaleDateString()}
                      </span>
                      {appeal.decisionNotes && <span>Notes: {appeal.decisionNotes}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Appeal Eligibility or Dispute Attribution"
        >
          <div className="w-full max-w-md bg-card border border-border rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-sans text-base font-bold text-foreground">
                Appeal Eligibility / Dispute Attribution
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg hover:bg-muted cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Appeal Type
                </label>
                <select
                  value={appealType}
                  onChange={(e) =>
                    setAppealType(
                      e.target.value === 'ATTRIBUTION_DISPUTE'
                        ? 'ATTRIBUTION_DISPUTE'
                        : 'COMMISSION_ELIGIBILITY'
                    )
                  }
                  className="w-full px-3.5 py-2.5 text-xs bg-background text-foreground border border-input rounded-xl"
                >
                  <option value="COMMISSION_ELIGIBILITY">Commission Eligibility Appeal</option>
                  <option value="ATTRIBUTION_DISPUTE">Attribution Dispute</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    Order ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    placeholder="Order ID"
                    className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    Ledger Ref (Optional)
                  </label>
                  <input
                    type="text"
                    value={ledgerReference}
                    onChange={(e) => setLedgerReference(e.target.value)}
                    placeholder="e.g. ORD-..."
                    className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                  />
                </div>
              </div>

              {appealType === 'ATTRIBUTION_DISPUTE' && (
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    Attribution ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={attributionId}
                    onChange={(e) => setAttributionId(e.target.value)}
                    placeholder="UUID"
                    className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Reason &amp; Supporting Details
                </label>
                <textarea
                  required
                  rows={4}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Describe why this commission eligibility decision or order attribution should be reviewed..."
                  className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-border bg-secondary text-secondary-foreground cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !reason.trim()}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#2E5339] text-[#FFFFFF] dark:bg-[#3A6B49] hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Submit Appeal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
