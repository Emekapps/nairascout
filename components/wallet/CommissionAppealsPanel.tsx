'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, Clock, Gavel, Loader2, ShieldAlert } from '@/components/icons';
import { formatKoboToNaira } from '@/lib/commission-engine';
import { CommissionAppealModal } from './CommissionAppealModal';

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
  const [modalOpen, setModalOpen] = useState(false);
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
        <CommissionAppealModal
          onClose={() => setModalOpen(false)}
          onSubmitted={(text) => setFeedback({ type: 'ok', text })}
          onError={(text) => setFeedback({ type: 'err', text })}
        />
      )}
    </section>
  );
}
