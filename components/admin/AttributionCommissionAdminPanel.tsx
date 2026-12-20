'use client';

import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  CheckCircle2,
  Gavel,
  Loader2,
  RotateCcw,
  Scale,
  ShieldAlert,
} from '@/components/icons';
import { formatKoboToNaira } from '@/lib/commission-engine';
import {
  GovernanceDataTable,
  type GovernanceColumnDef,
} from './GovernanceDataTable';

type AdminGovOverview = {
  attributions: Array<{
    id: string;
    orderId: string | null;
    productListingId: string;
    originType: string;
    status: string;
    ruleVersion: string;
    createdAt: string;
  }>;
  calculations: Array<{
    id: string;
    orderId: string;
    eligibleMerchandiseKobo: number;
    platformCommissionKobo: number;
    referralPoolKobo: number;
    activeGenerations: number;
    scheduleVersion: string;
    calculatedAt: string;
  }>;
  assessments: Array<{
    id: string;
    orderId: string;
    tier: number;
    beneficiaryScoutId: string;
    outcome: string;
    reasonCode: string;
    allocatedKobo: number;
    assessedAt: string;
  }>;
  holds: Array<{
    id: string;
    beneficiaryScoutId: string;
    orderId: string | null;
    holdType: string;
    reason: string;
    status: string;
    createdAt: string;
  }>;
  disqualifications: Array<{
    id: string;
    scoutUserId: string;
    scope: string;
    reason: string;
    status: string;
  }>;
  appeals: Array<{
    id: string;
    appellantUserId: string;
    appealType: string;
    reason: string;
    status: string;
    slaDueAt: string;
  }>;
  fraudAlerts: Array<{
    id: string;
    orderId: string | null;
    signalType: string;
    severity: string;
    status: string;
    detailsJson?: unknown;
  }>;
  corrections: Array<{
    id: string;
    attributionId: string;
    correctedOriginType: string;
    reason: string;
    status: string;
    requestedBy: string;
  }>;
  reconciliations: Array<{
    id: string;
    reportType: string;
    totalCalculatedPoolKobo: number;
    totalLedgerAllocatedKobo: number;
    discrepancyKobo: number;
    status: string;
    createdAt: string;
  }>;
  reversals: Array<{
    id: string;
    orderId: string;
    refundedMerchandiseKobo: number;
    reversedTotalKobo: number;
    refundReference: string;
  }>;
  offsets: Array<{
    id: string;
    beneficiaryScoutId: string;
    orderId: string;
    amountKobo: number;
    recoveredKobo: number;
    status: string;
  }>;
};

type SubView =
  | 'overview'
  | 'fraud_holds'
  | 'appeals_corrections'
  | 'refunds_reconciliation';

// NS-BPG-010 & NS-M13-010: Additive Admin Panel for Part G Attribution & Module 13 Commission Governance
export function AttributionCommissionAdminPanel() {
  const queryClient = useQueryClient();
  const [subView, setSubView] = useState<SubView>('overview');
  const [overviewTable, setOverviewTable] = useState<'calculations' | 'attributions' | 'assessments'>(
    'calculations'
  );
  const [busy, setBusy] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Partial refund reversal form
  const [refundOrderId, setRefundOrderId] = useState('');
  const [refundKobo, setRefundKobo] = useState('');
  const [refundRef, setRefundRef] = useState('');
  const [refundReason, setRefundReason] = useState('');

  // Quick hold / disqualification form
  const [holdScoutId, setHoldScoutId] = useState('');
  const [holdReason, setHoldReason] = useState('');

  const { data, isLoading, error } = useQuery<AdminGovOverview>({
    queryKey: ['admin-attribution-commissions'],
    staleTime: 30_000,
    queryFn: async () => {
      const res = await fetch('/api/admin/attribution-and-commissions', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not load governance data.');
      return json;
    },
  });

  const runAction = async (key: string, body: Record<string, unknown>, okMessage: string) => {
    setBusy(key);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/attribution-and-commissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || 'Action failed.' });
      } else {
        setFeedback({ type: 'ok', text: okMessage });
        await queryClient.invalidateQueries({ queryKey: ['admin-attribution-commissions'] });
      }
    } catch {
      setFeedback({ type: 'err', text: 'Network error while executing governance action.' });
    } finally {
      setBusy(null);
    }
  };

  const openFraudCount = (data?.fraudAlerts ?? []).filter((f) => f.status === 'OPEN').length;
  const activeHoldsCount = (data?.holds ?? []).filter((h) => h.status === 'ACTIVE').length;
  const pendingAppealsCount = (data?.appeals ?? []).filter((a) => a.status === 'OPEN').length;
  const pendingCorrectionsCount = (data?.corrections ?? []).filter(
    (c) => c.status === 'PENDING_CHECKER'
  ).length;

  const calculationColumns = useMemo<GovernanceColumnDef<AdminGovOverview['calculations'][number]>[]>(
    () => [
      {
        accessorKey: 'orderId',
        header: 'Order',
        cell: ({ getValue }) => <span className="font-numeric">{String(getValue() ?? '')}</span>,
      },
      {
        accessorFn: (row) => Number(row.eligibleMerchandiseKobo),
        id: 'eligibleMerchandiseKobo',
        header: 'Merchandise',
        cell: ({ getValue }) => (
          <span className="font-numeric tabular-nums">
            {formatKoboToNaira(Number(getValue() ?? 0))}
          </span>
        ),
      },
      {
        accessorFn: (row) => Number(row.referralPoolKobo),
        id: 'referralPoolKobo',
        header: 'Pool (2%)',
        cell: ({ getValue }) => (
          <span className="font-numeric tabular-nums">
            {formatKoboToNaira(Number(getValue() ?? 0))}
          </span>
        ),
      },
      {
        accessorFn: (row) => Number(row.activeGenerations),
        id: 'activeGenerations',
        header: 'Tiers',
        cell: ({ getValue }) => (
          <span className="font-numeric tabular-nums">{String(getValue() ?? 0)}</span>
        ),
      },
      {
        accessorKey: 'scheduleVersion',
        header: 'Schedule',
        cell: ({ getValue }) => (
          <span className="text-muted-foreground">{String(getValue() ?? '')}</span>
        ),
      },
      {
        accessorKey: 'calculatedAt',
        header: 'Calculated',
        cell: ({ getValue }) => {
          const val = String(getValue() ?? '');
          return (
            <span className="font-numeric text-muted-foreground tabular-nums">
              {val ? new Date(val).toLocaleDateString() : '—'}
            </span>
          );
        },
      },
    ],
    []
  );

  const attributionColumns = useMemo<GovernanceColumnDef<AdminGovOverview['attributions'][number]>[]>(
    () => [
      {
        accessorFn: (row) => row.orderId ?? '—',
        id: 'orderId',
        header: 'Order',
        cell: ({ getValue }) => <span className="font-numeric">{String(getValue())}</span>,
      },
      {
        accessorKey: 'originType',
        header: 'Origin',
        cell: ({ getValue }) => <span className="font-semibold">{String(getValue() ?? '')}</span>,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ getValue }) => (
          <span className="text-[#2E5339] dark:text-[#6E9470] font-semibold">
            {String(getValue() ?? '')}
          </span>
        ),
      },
      {
        accessorKey: 'productListingId',
        header: 'Listing',
        cell: ({ getValue }) => {
          const id = String(getValue() ?? '');
          return <span className="font-numeric text-muted-foreground">{id.slice(0, 12)}</span>;
        },
      },
      {
        accessorKey: 'ruleVersion',
        header: 'Rule Version',
        cell: ({ getValue }) => (
          <span className="text-muted-foreground">{String(getValue() ?? '')}</span>
        ),
      },
      {
        accessorKey: 'createdAt',
        header: 'Created',
        cell: ({ getValue }) => {
          const val = String(getValue() ?? '');
          return (
            <span className="font-numeric text-muted-foreground tabular-nums">
              {val ? new Date(val).toLocaleDateString() : '—'}
            </span>
          );
        },
      },
    ],
    []
  );

  const assessmentColumns = useMemo<GovernanceColumnDef<AdminGovOverview['assessments'][number]>[]>(
    () => [
      {
        accessorKey: 'orderId',
        header: 'Order',
        cell: ({ getValue }) => <span className="font-numeric">{String(getValue() ?? '')}</span>,
      },
      {
        accessorFn: (row) => Number(row.tier),
        id: 'tier',
        header: 'Tier',
        cell: ({ getValue }) => (
          <span className="font-numeric tabular-nums">Gen {String(getValue() ?? 0)}</span>
        ),
      },
      {
        accessorKey: 'outcome',
        header: 'Outcome',
        cell: ({ getValue }) => <span className="font-semibold">{String(getValue() ?? '')}</span>,
      },
      {
        accessorKey: 'reasonCode',
        header: 'Reason',
        cell: ({ getValue }) => (
          <span className="text-muted-foreground">{String(getValue() ?? '')}</span>
        ),
      },
      {
        accessorFn: (row) => Number(row.allocatedKobo),
        id: 'allocatedKobo',
        header: 'Allocated',
        cell: ({ getValue }) => (
          <span className="font-numeric tabular-nums">
            {formatKoboToNaira(Number(getValue() ?? 0))}
          </span>
        ),
      },
      {
        accessorKey: 'assessedAt',
        header: 'Assessed',
        cell: ({ getValue }) => {
          const val = String(getValue() ?? '');
          return (
            <span className="font-numeric text-muted-foreground tabular-nums">
              {val ? new Date(val).toLocaleDateString() : '—'}
            </span>
          );
        },
      },
    ],
    []
  );

  const reconciliationColumns = useMemo<GovernanceColumnDef<AdminGovOverview['reconciliations'][number]>[]>(
    () => [
      {
        accessorKey: 'reportType',
        header: 'Period',
        cell: ({ getValue }) => <span className="font-semibold">{String(getValue() ?? '')}</span>,
      },
      {
        accessorFn: (row) => Number(row.totalCalculatedPoolKobo),
        id: 'totalCalculatedPoolKobo',
        header: 'Calculated Pool',
        cell: ({ getValue }) => (
          <span className="font-numeric tabular-nums">
            {formatKoboToNaira(Number(getValue() ?? 0))}
          </span>
        ),
      },
      {
        accessorFn: (row) => Number(row.totalLedgerAllocatedKobo),
        id: 'totalLedgerAllocatedKobo',
        header: 'Ledger Allocated',
        cell: ({ getValue }) => (
          <span className="font-numeric tabular-nums">
            {formatKoboToNaira(Number(getValue() ?? 0))}
          </span>
        ),
      },
      {
        accessorFn: (row) => Number(row.discrepancyKobo),
        id: 'discrepancyKobo',
        header: 'Discrepancy',
        cell: ({ getValue }) => {
          const val = Number(getValue() ?? 0);
          return (
            <span
              className={`font-numeric tabular-nums ${
                val !== 0 ? 'font-bold text-destructive' : ''
              }`}
            >
              {formatKoboToNaira(val)}
            </span>
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ getValue }) => <span className="font-semibold">{String(getValue() ?? '')}</span>,
      },
      {
        accessorKey: 'createdAt',
        header: 'Run Date',
        cell: ({ getValue }) => {
          const val = String(getValue() ?? '');
          return (
            <span className="font-numeric text-muted-foreground tabular-nums">
              {val ? new Date(val).toLocaleDateString() : '—'}
            </span>
          );
        },
      },
    ],
    []
  );

  return (
    <section className="space-y-4 bg-card border border-border rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Scale className="w-5 h-5 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
          <div>
            <h2 className="font-sans text-xl font-bold text-foreground">
              Attribution &amp; 13-Tier Commission Governance
            </h2>
            <p className="text-xs text-muted-foreground">
              Part G &amp; Module 13 immutable records · Product-referral chain (Option 1) ·
              Dual-approved corrections &amp; reconciliation
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 bg-[#F7F5F0] dark:bg-[#222925] border border-border rounded-xl">
          {(
            [
              { id: 'overview', label: 'Snapshots & Calcs' },
              {
                id: 'fraud_holds',
                label: `Fraud & Holds (${openFraudCount + activeHoldsCount})`,
              },
              {
                id: 'appeals_corrections',
                label: `Appeals & Fixes (${pendingAppealsCount + pendingCorrectionsCount})`,
              },
              { id: 'refunds_reconciliation', label: 'Refunds & Reconcile' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubView(tab.id)}
              className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg cursor-pointer transition-colors ${
                subView === tab.id
                  ? 'bg-[#2E5339] text-[#FFFFFF] dark:bg-[#3A6B49]'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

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
        <div className="flex items-center gap-2 text-xs text-muted-foreground py-6">
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          <span>Loading Part G &amp; Module 13 governance records...</span>
        </div>
      ) : error ? (
        <p className="text-xs text-destructive py-4">
          {error instanceof Error ? error.message : 'Unable to load governance overview.'}
        </p>
      ) : (
        <>
          {subView === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border">
                  <p className="text-muted-foreground">Attributions</p>
                  <p className="mt-1 font-numeric text-lg font-bold tabular-nums">
                    {data?.attributions.length ?? 0}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border">
                  <p className="text-muted-foreground">Calculations</p>
                  <p className="mt-1 font-numeric text-lg font-bold tabular-nums">
                    {data?.calculations.length ?? 0}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border">
                  <p className="text-muted-foreground">Open Fraud Alerts</p>
                  <p className="mt-1 font-numeric text-lg font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                    {openFraudCount}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border">
                  <p className="text-muted-foreground">Pending Appeals</p>
                  <p className="mt-1 font-numeric text-lg font-bold tabular-nums">
                    {pendingAppealsCount}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      {
                        id: 'calculations',
                        label: `Calculations (${data?.calculations.length ?? 0})`,
                      },
                      {
                        id: 'attributions',
                        label: `Attributions (${data?.attributions.length ?? 0})`,
                      },
                      {
                        id: 'assessments',
                        label: `13-Tier Assessments (${data?.assessments.length ?? 0})`,
                      },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setOverviewTable(t.id)}
                      className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg border cursor-pointer transition-colors ${
                        overviewTable === t.id
                          ? 'bg-[#2E5339] text-[#FFFFFF] border-[#2E5339] dark:bg-[#3A6B49] dark:border-[#3A6B49]'
                          : 'bg-card text-foreground border-border hover:bg-muted'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {overviewTable === 'calculations' && (
                  <GovernanceDataTable
                    data={data?.calculations ?? []}
                    columns={calculationColumns}
                    searchPlaceholder="Search by order ID or schedule..."
                    emptyMessage="No commission calculations recorded yet."
                    initialSorting={[{ id: 'calculatedAt', desc: true }]}
                  />
                )}
                {overviewTable === 'attributions' && (
                  <GovernanceDataTable
                    data={data?.attributions ?? []}
                    columns={attributionColumns}
                    searchPlaceholder="Search by order, origin, or status..."
                    emptyMessage="No attribution snapshots recorded yet."
                    initialSorting={[{ id: 'createdAt', desc: true }]}
                  />
                )}
                {overviewTable === 'assessments' && (
                  <GovernanceDataTable
                    data={data?.assessments ?? []}
                    columns={assessmentColumns}
                    searchPlaceholder="Search by order, outcome, or reason..."
                    emptyMessage="No tier eligibility assessments recorded yet."
                    initialSorting={[{ id: 'assessedAt', desc: true }]}
                  />
                )}
              </div>
            </div>
          )}

          {subView === 'fraud_holds' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border space-y-2.5">
                <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-[#C88A2B]" aria-hidden="true" />
                  Place Manual Commission Hold
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={holdScoutId}
                    onChange={(e) => setHoldScoutId(e.target.value)}
                    placeholder="Scout User UUID"
                    className="px-3 py-2 text-xs bg-background border border-input rounded-lg"
                  />
                  <input
                    type="text"
                    value={holdReason}
                    onChange={(e) => setHoldReason(e.target.value)}
                    placeholder="Hold reason"
                    className="px-3 py-2 text-xs bg-background border border-input rounded-lg"
                  />
                  <button
                    type="button"
                    disabled={busy === 'hold_create' || !holdScoutId.trim() || !holdReason.trim()}
                    onClick={() =>
                      runAction(
                        'hold_create',
                        {
                          action: 'hold_create',
                          beneficiaryScoutId: holdScoutId.trim(),
                          holdType: 'FRAUD_REVIEW',
                          reason: holdReason.trim(),
                        },
                        'Commission hold placed.'
                      )
                    }
                    className="px-3 py-2 text-xs font-semibold rounded-lg bg-[#2E5339] text-[#FFFFFF] disabled:opacity-50 cursor-pointer"
                  >
                    Place Hold
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Fraud Alerts ({data?.fraudAlerts.length ?? 0})
                </p>
                {(data?.fraudAlerts ?? []).slice(0, 12).map((alert) => (
                  <div
                    key={alert.id}
                    className="p-3 rounded-xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-bold text-foreground">{alert.signalType}</span>
                      <span className="text-muted-foreground">
                        {' '}
                        · {alert.severity} · {alert.status} · Order {alert.orderId || 'N/A'}
                      </span>
                    </div>
                    {alert.status === 'OPEN' && (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          disabled={busy === alert.id}
                          onClick={() =>
                            runAction(
                              alert.id,
                              {
                                action: 'resolve_fraud_alert',
                                alertId: alert.id,
                                status: 'DISMISSED',
                                notes: 'Reviewed and cleared by admin.',
                              },
                              'Fraud alert dismissed.'
                            )
                          }
                          className="px-2.5 py-1 rounded-lg border border-border bg-secondary text-[11px] font-semibold cursor-pointer"
                        >
                          Dismiss
                        </button>
                        <button
                          type="button"
                          disabled={busy === alert.id}
                          onClick={() =>
                            runAction(
                              alert.id,
                              {
                                action: 'resolve_fraud_alert',
                                alertId: alert.id,
                                status: 'CONFIRMED_FRAUD',
                                notes: 'Confirmed suspicious activity.',
                              },
                              'Fraud alert confirmed.'
                            )
                          }
                          className="px-2.5 py-1 rounded-lg bg-destructive text-destructive-foreground text-[11px] font-semibold cursor-pointer"
                        >
                          Confirm Fraud
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                {(data?.fraudAlerts ?? []).length === 0 && (
                  <p className="text-xs text-muted-foreground">No fraud alerts logged.</p>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Commission Holds ({data?.holds.length ?? 0})
                </p>
                {(data?.holds ?? []).slice(0, 12).map((hold) => (
                  <div
                    key={hold.id}
                    className="p-3 rounded-xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-bold text-foreground">{hold.holdType}</span>
                      <span className="text-muted-foreground">
                        {' '}
                        · {hold.status} · {hold.reason}
                      </span>
                    </div>
                    {hold.status === 'ACTIVE' && (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          disabled={busy === hold.id}
                          onClick={() =>
                            runAction(
                              hold.id,
                              {
                                action: 'hold_release',
                                holdId: hold.id,
                                resolutionNotes: 'Hold cleared after review.',
                              },
                              'Hold released to Available.'
                            )
                          }
                          className="px-2.5 py-1 rounded-lg bg-[#2E5339] text-[#FFFFFF] text-[11px] font-semibold cursor-pointer"
                        >
                          Release
                        </button>
                        <button
                          type="button"
                          disabled={busy === hold.id}
                          onClick={() =>
                            runAction(
                              hold.id,
                              {
                                action: 'hold_forfeit',
                                holdId: hold.id,
                                resolutionNotes: 'Hold forfeited after review.',
                              },
                              'Hold forfeited.'
                            )
                          }
                          className="px-2.5 py-1 rounded-lg bg-destructive text-destructive-foreground text-[11px] font-semibold cursor-pointer"
                        >
                          Forfeit
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {subView === 'appeals_corrections' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Gavel className="w-3.5 h-3.5" aria-hidden="true" />
                  Commission &amp; Attribution Appeals ({data?.appeals.length ?? 0})
                </p>
                {(data?.appeals ?? []).slice(0, 12).map((appeal) => (
                  <div
                    key={appeal.id}
                    className="p-3 rounded-xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5">
                      <span className="font-bold text-foreground">{appeal.appealType}</span>
                      <span className="text-muted-foreground"> · {appeal.status}</span>
                      <p className="text-muted-foreground">{appeal.reason}</p>
                    </div>
                    {appeal.status === 'OPEN' && (
                      <div className="flex gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={busy === appeal.id}
                          onClick={() =>
                            runAction(
                              appeal.id,
                              {
                                action: 'decide_appeal',
                                appealId: appeal.id,
                                decision: 'OVERTURNED',
                                decisionNotes: 'Overturned following independent review.',
                              },
                              'Appeal overturned.'
                            )
                          }
                          className="px-2.5 py-1 rounded-lg bg-[#2E5339] text-[#FFFFFF] text-[11px] font-semibold cursor-pointer"
                        >
                          Overturn
                        </button>
                        <button
                          type="button"
                          disabled={busy === appeal.id}
                          onClick={() =>
                            runAction(
                              appeal.id,
                              {
                                action: 'decide_appeal',
                                appealId: appeal.id,
                                decision: 'UPHELD',
                                decisionNotes: 'Original decision upheld.',
                              },
                              'Appeal upheld.'
                            )
                          }
                          className="px-2.5 py-1 rounded-lg border border-border bg-secondary text-[11px] font-semibold cursor-pointer"
                        >
                          Uphold
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                {(data?.appeals ?? []).length === 0 && (
                  <p className="text-xs text-muted-foreground">No appeals queued.</p>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Attribution Corrections — Maker-Checker ({data?.corrections.length ?? 0})
                </p>
                {(data?.corrections ?? []).slice(0, 10).map((corr) => (
                  <div
                    key={corr.id}
                    className="p-3 rounded-xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-bold text-foreground">{corr.correctedOriginType}</span>
                      <span className="text-muted-foreground">
                        {' '}
                        · {corr.status} · {corr.reason}
                      </span>
                    </div>
                    {corr.status === 'PENDING_CHECKER' && (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          disabled={busy === corr.id}
                          onClick={() =>
                            runAction(
                              corr.id,
                              {
                                action: 'decide_correction',
                                correctionId: corr.id,
                                decision: 'APPROVED',
                                checkerNotes: 'Dual-approved by independent checker.',
                              },
                              'Attribution correction approved.'
                            )
                          }
                          className="px-2.5 py-1 rounded-lg bg-[#2E5339] text-[#FFFFFF] text-[11px] font-semibold cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busy === corr.id}
                          onClick={() =>
                            runAction(
                              corr.id,
                              {
                                action: 'decide_correction',
                                correctionId: corr.id,
                                decision: 'REJECTED',
                                checkerNotes: 'Correction rejected by checker.',
                              },
                              'Attribution correction rejected.'
                            )
                          }
                          className="px-2.5 py-1 rounded-lg border border-border bg-secondary text-[11px] font-semibold cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {subView === 'refunds_reconciliation' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border space-y-2.5">
                <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Partial Refund Commission Reversal (Integer Kobo)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  <input
                    type="text"
                    value={refundOrderId}
                    onChange={(e) => setRefundOrderId(e.target.value)}
                    placeholder="Order ID"
                    className="px-3 py-2 text-xs bg-background border border-input rounded-lg"
                  />
                  <input
                    type="number"
                    min={1}
                    value={refundKobo}
                    onChange={(e) => setRefundKobo(e.target.value)}
                    placeholder="Refunded Kobo"
                    className="px-3 py-2 text-xs bg-background border border-input rounded-lg"
                  />
                  <input
                    type="text"
                    value={refundRef}
                    onChange={(e) => setRefundRef(e.target.value)}
                    placeholder="Refund Reference"
                    className="px-3 py-2 text-xs bg-background border border-input rounded-lg"
                  />
                  <input
                    type="text"
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    placeholder="Reason"
                    className="px-3 py-2 text-xs bg-background border border-input rounded-lg"
                  />
                </div>
                <button
                  type="button"
                  disabled={
                    busy === 'partial_refund' ||
                    !refundOrderId.trim() ||
                    !refundKobo.trim() ||
                    !refundRef.trim() ||
                    !refundReason.trim()
                  }
                  onClick={() =>
                    runAction(
                      'partial_refund',
                      {
                        action: 'partial_refund_reversal',
                        orderId: refundOrderId.trim(),
                        refundedMerchandiseKobo: Math.floor(Number(refundKobo)),
                        refundReference: refundRef.trim(),
                        reason: refundReason.trim(),
                      },
                      'Partial refund reversal applied (already-Paid items recorded as payout offsets).'
                    )
                  }
                  className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-primary text-primary-foreground disabled:opacity-50 cursor-pointer"
                >
                  Apply Proportionate Reversal
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Reconciliation Reports ({data?.reconciliations.length ?? 0})
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy === 'recon_daily'}
                    onClick={() =>
                      runAction(
                        'recon_daily',
                        { action: 'run_reconciliation', reportType: 'DAILY' },
                        'Daily reconciliation completed.'
                      )
                    }
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#2E5339] text-[#FFFFFF] disabled:opacity-50 cursor-pointer"
                  >
                    Run Daily Reconciliation
                  </button>
                  <button
                    type="button"
                    disabled={busy === 'recon_monthly'}
                    onClick={() =>
                      runAction(
                        'recon_monthly',
                        { action: 'run_reconciliation', reportType: 'MONTHLY' },
                        'Monthly reconciliation completed.'
                      )
                    }
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-border bg-secondary text-xs disabled:opacity-50 cursor-pointer"
                  >
                    Run Monthly
                  </button>
                </div>
              </div>

              <GovernanceDataTable
                data={data?.reconciliations ?? []}
                columns={reconciliationColumns}
                searchPlaceholder="Search by period or status..."
                emptyMessage="No reconciliation reports generated yet."
                initialSorting={[{ id: 'createdAt', desc: true }]}
              />
            </div>
          )}
        </>
      )}
    </section>
  );
}
