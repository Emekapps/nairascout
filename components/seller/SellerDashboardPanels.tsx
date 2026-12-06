'use client';

// NS-BIZ-001..110: Modular Seller Dashboard Panels (Overview, Analytics, Finance, Settings & 8-Group Notifications)
import { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  CheckCheck,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Loader2,
  Lock,
  Package,
  PackagePlus,
  Pause,
  Play,
  ReceiptText,
  ShieldCheck,
  Store,
  TrendingUp,
} from '@/components/icons';
import type {
  SellerDashboardData,
  SellerNotificationGroupId,
} from '@/lib/seller-dashboard';
import type { NairaScoutSnapshot } from '@/lib/nairascout-store';
import { formatKoboToNaira, formatWholeNaira } from '@/lib/commission-engine';
import {
  DEFAULT_LISTING_CATEGORIES_SEED,
  NIGERIAN_STATES_SEED,
} from '@/lib/constants/nigeria-and-categories';

export function SellerOverviewPanel({
  dashboard,
  snapshot,
  onSelectTab,
}: {
  dashboard: SellerDashboardData;
  snapshot: NairaScoutSnapshot;
  onSelectTab: (tab: 'overview' | 'analytics' | 'finance' | 'plans' | 'settings' | 'team') => void;
}) {
  const {
    permissions,
    businessOverview,
    readinessChecklist,
    actionAlerts,
    productSummary,
    orderSummary,
    salesPerformance,
    financialSummary,
  } = dashboard;

  const activePct = Math.min(
    100,
    Math.round((productSummary.activeListingsUsed / Math.max(1, productSummary.maxActiveListings)) * 100)
  );
  const cyclePubPct = Math.min(
    100,
    Math.round(
      (productSummary.cyclePublicationsUsed / Math.max(1, productSummary.monthlyPublicationsLimit)) *
        100
    )
  );

  return (
    <div className="space-y-6">
      {/* 1. Primary KPI Grid (Role-Aware) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <p className="text-xs text-muted-foreground">Period Orders ({dashboard.period.label})</p>
          <p className="mt-1 font-numeric text-2xl font-bold text-foreground tabular-nums">
            {orderSummary.periodOrdersCount}
          </p>
          <p className="mt-1 text-xs text-muted-foreground tabular-nums">
            {orderSummary.openOrdersCount} open · {orderSummary.overdueSlaCount} overdue SLA
          </p>
        </div>

        {permissions.canViewAnalytics && salesPerformance && (
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
            <p className="text-xs text-muted-foreground">Eligible Merchandise Sales</p>
            <p className="mt-1 font-numeric text-2xl font-bold text-foreground tabular-nums">
              {formatKoboToNaira(salesPerformance.eligibleMerchandiseSalesKobo)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">
              Direct: {formatWholeNaira(salesPerformance.directSalesKobo)} · Referral:{' '}
              {formatWholeNaira(salesPerformance.referralGeneratedSalesKobo)}
            </p>
          </div>
        )}

        {permissions.canViewFinancials && financialSummary && (
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
            <p className="text-xs text-muted-foreground">Net Seller Proceeds (90% Period)</p>
            <p className="mt-1 font-numeric text-2xl font-bold text-success tabular-nums">
              {formatKoboToNaira(financialSummary.periodSellerProceeds90Kobo)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Available: {formatWholeNaira(financialSummary.availablePayableProceedsKobo)}
            </p>
          </div>
        )}

        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <p className="text-xs text-muted-foreground">Active Listings Capacity</p>
          <p className="mt-1 font-numeric text-2xl font-bold text-foreground tabular-nums">
            {productSummary.activeListingsUsed} / {productSummary.maxActiveListings}
          </p>
          <p className="mt-1 text-xs text-muted-foreground tabular-nums">
            {productSummary.draftCount} drafts · {productSummary.outOfStockCount} out of stock
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <p className="text-xs text-muted-foreground">30-Day Billing-Cycle Publications</p>
          <p className="mt-1 font-numeric text-2xl font-bold text-foreground tabular-nums">
            {productSummary.cyclePublicationsUsed} / {productSummary.monthlyPublicationsLimit}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {productSummary.publicationCycleLabel} (no carryover)
          </p>
        </div>

        {permissions.canViewAnalytics && salesPerformance && (
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
            <p className="text-xs text-muted-foreground">Nairascout 10% Commission</p>
            <p className="mt-1 font-numeric text-2xl font-bold text-foreground tabular-nums">
              {formatKoboToNaira(salesPerformance.platformCommission10Kobo)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Scout 2% pool is paid out of this 10%
            </p>
          </div>
        )}
      </section>

      {/* 2. Operational Action Alerts (Always Current State) */}
      {actionAlerts.length > 0 && (
        <section className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-sans text-base font-bold text-foreground flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              Operational Action Alerts ({actionAlerts.length})
            </h2>
            <span className="text-[11px] text-muted-foreground">Live storefront state</span>
          </div>
          <div className="space-y-2.5">
            {actionAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                  alert.severity === 'critical'
                    ? 'border-destructive/40 bg-destructive/10 text-destructive'
                    : alert.severity === 'warning'
                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200'
                      : 'border-border bg-muted/50 text-foreground'
                }`}
              >
                <div className="space-y-0.5">
                  <p className="font-bold">{alert.title}</p>
                  <p className="opacity-90">{alert.message}</p>
                </div>
                <Link
                  href={alert.actionHref}
                  className="px-3 py-1.5 rounded-lg bg-card border border-border text-foreground font-semibold hover:bg-muted shrink-0 self-start sm:self-center"
                >
                  {alert.actionLabel}
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Quick Actions & Readiness Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-6 rounded-2xl border border-border bg-card p-5 space-y-3.5">
          <h2 className="font-sans text-base font-bold text-foreground">Quick Navigation</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {permissions.canManageListings && (
              <>
                <Link
                  href="/seller/listings/new"
                  className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] font-semibold hover:opacity-90"
                >
                  <span className="flex items-center gap-2">
                    <PackagePlus className="w-4 h-4" aria-hidden="true" />
                    Create Listing
                  </span>
                  <span>→</span>
                </Link>
                <Link
                  href="/seller/listings"
                  className="flex items-center justify-between gap-2 p-3 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-foreground"
                >
                  <span className="flex items-center gap-2">
                    <Package className="w-4 h-4" aria-hidden="true" />
                    Manage Listings ({productSummary.totalListings})
                  </span>
                  <span>→</span>
                </Link>
              </>
            )}

            {permissions.canManageOrders && (
              <Link
                href="/seller/orders"
                className="flex items-center justify-between gap-2 p-3 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-foreground"
              >
                <span className="flex items-center gap-2">
                  <ReceiptText className="w-4 h-4" aria-hidden="true" />
                  Order Fulfilment ({orderSummary.openOrdersCount} open)
                </span>
                <span>→</span>
              </Link>
            )}

            <Link
              href={`/sellers/${encodeURIComponent(businessOverview.sellerProfileId)}`}
              className="flex items-center justify-between gap-2 p-3 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-foreground"
            >
              <span className="flex items-center gap-2">
                <Store className="w-4 h-4" aria-hidden="true" />
                Public Storefront
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
            </Link>

            {permissions.canViewAnalytics && (
              <button
                type="button"
                onClick={() => onSelectTab('analytics')}
                className="flex items-center justify-between gap-2 p-3 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-foreground text-left cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" aria-hidden="true" />
                  Sales &amp; Referral Analytics
                </span>
                <span>→</span>
              </button>
            )}

            {permissions.canViewFinancials && (
              <button
                type="button"
                onClick={() => onSelectTab('finance')}
                className="flex items-center justify-between gap-2 p-3 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-foreground text-left cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" aria-hidden="true" />
                  Seller Financial Summary
                </span>
                <span>→</span>
              </button>
            )}
          </div>
        </section>

        <section className="lg:col-span-6 rounded-2xl border border-border bg-card p-5 space-y-3">
          <h2 className="font-sans text-base font-bold text-foreground">
            Storefront Readiness Checklist
          </h2>
          <div className="space-y-2">
            {readinessChecklist.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="flex items-start justify-between gap-3 p-2.5 rounded-xl border border-border bg-background hover:bg-muted/60 transition-colors text-xs"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {item.done ? (
                    <CheckCircle2
                      className="w-4 h-4 text-[#5C7C5D] dark:text-[#6E9470] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <Clock
                      className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{item.label}</p>
                    <p className="text-muted-foreground mt-0.5">{item.detail}</p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#2E5339] dark:text-[#6E9470] shrink-0">
                  {item.done ? 'Complete' : 'Action →'}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* 4. Billing-Cycle Entitlement & Plan Usage Meters */}
      <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-sans text-base font-bold text-foreground">
              Plan Usage &amp; 30-Day Billing-Cycle Allowance ({businessOverview.subscriptionPlanName})
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Publication cycle: <strong>{productSummary.publicationCycleLabel}</strong> · Unused
              cycle allowances expire at cycle end with zero carryover.
            </p>
          </div>
          {productSummary.upgradeRecommended && (
            <button
              type="button"
              onClick={() => onSelectTab('plans')}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] hover:opacity-90 cursor-pointer"
            >
              Upgrade Plan
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-xl border border-border bg-background space-y-2">
            <div className="flex items-center justify-between font-semibold text-foreground tabular-nums">
              <span>Active Listings</span>
              <span className="font-numeric">
                {productSummary.activeListingsUsed} / {productSummary.maxActiveListings}
              </span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-[#2E5339] dark:bg-[#6E9470] rounded-full"
                style={{ width: `${activePct}%` }}
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-background space-y-2">
            <div className="flex items-center justify-between font-semibold text-foreground tabular-nums">
              <span>Cycle Publications</span>
              <span className="font-numeric">
                {productSummary.cyclePublicationsUsed} / {productSummary.monthlyPublicationsLimit}
              </span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-[#5C7C5D] dark:bg-[#6E9470] rounded-full"
                style={{ width: `${cyclePubPct}%` }}
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-background space-y-2">
            <div className="flex items-center justify-between font-semibold text-foreground tabular-nums">
              <span>Active Categories</span>
              <span className="font-numeric">
                {productSummary.categoriesUsed} /{' '}
                {productSummary.maxCategoriesLimit === 'ALL'
                  ? 'All'
                  : productSummary.maxCategoriesLimit}
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Each published listing runs for 10 calendar days before expiring.
            </p>
          </div>
        </div>

        {productSummary.upgradeReason && (
          <div className="rounded-xl border border-[#5C7C5D]/40 bg-[#F2F6F2] dark:bg-[#1F2E24] p-3 text-xs text-foreground">
            {productSummary.upgradeReason}
          </div>
        )}
      </section>

      {/* 5. Order Status Breakdown */}
      {(permissions.canManageOrders || permissions.canViewAnalytics) && (
        <section className="rounded-2xl border border-border bg-card p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-sans text-base font-bold text-foreground">
              Order &amp; Fulfilment Pipeline ({orderSummary.totalAllTimeOrders} total)
            </h2>
            {permissions.canManageOrders && (
              <Link
                href="/seller/orders"
                className="text-xs font-semibold text-[#2E5339] dark:text-[#6E9470] hover:underline"
              >
                Open Fulfilment Queue →
              </Link>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
            {[
              { label: 'Paid (Action)', value: orderSummary.paidNeedsProcessingCount },
              { label: 'Processing', value: orderSummary.processingCount },
              { label: 'Dispatched', value: orderSummary.dispatchedCount },
              { label: 'Delivered', value: orderSummary.deliveredCount },
              { label: 'Disputed', value: orderSummary.disputedCount },
              { label: 'Refunded', value: orderSummary.refundedCount },
            ].map((st) => (
              <div
                key={st.label}
                className="p-3 rounded-xl border border-border bg-background text-center"
              >
                <p className="text-[11px] text-muted-foreground">{st.label}</p>
                <p className="mt-1 font-numeric text-lg font-bold text-foreground tabular-nums">
                  {st.value}
                </p>
              </div>
            ))}
          </div>
          {permissions.canManageOrders && snapshot.orders.length > 0 && (
            <div className="divide-y divide-border pt-1">
              {snapshot.orders.slice(0, 3).map((ord) => (
                <div
                  key={ord.id}
                  className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-foreground">
                      {ord.productTitle} (×{ord.quantity})
                    </p>
                    <p className="text-muted-foreground">
                      {ord.id} · Due {ord.fulfilmentDeadline.slice(0, 10)}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-muted font-semibold text-foreground">
                    {ord.fulfilmentStatus}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export function SellerAnalyticsPanel({
  dashboard,
  onUpgradeClick,
}: {
  dashboard: SellerDashboardData;
  onUpgradeClick: () => void;
}) {
  if (!dashboard.permissions.canViewAnalytics || !dashboard.salesPerformance || !dashboard.referralPerformance) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center space-y-2">
        <Lock className="w-7 h-7 text-muted-foreground mx-auto" aria-hidden="true" />
        <h2 className="font-sans text-base font-bold text-foreground">Analytics Permission Required</h2>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">
          Your current team seat does not include sales &amp; referral analytics access. Ask the Business Owner to enable View Analytics.
        </p>
      </div>
    );
  }

  const sp = dashboard.salesPerformance;
  const rp = dashboard.referralPerformance;
  const totalEligible = Math.max(1, sp.eligibleMerchandiseSalesKobo);
  const directPct = Math.round((sp.directSalesKobo / totalEligible) * 100);
  const referralPct = Math.max(0, 100 - directPct);
  const maxDailyGross = Math.max(1, ...sp.dailySeries.map((d) => d.grossSalesKobo));

  const csvExportHref = `/api/seller/dashboard?period=${encodeURIComponent(
    dashboard.period.key
  )}&from=${encodeURIComponent(dashboard.period.fromDateLagos)}&to=${encodeURIComponent(
    dashboard.period.toDateLagos
  )}&format=csv`;

  return (
    <div className="space-y-6">
      {/* Sales Performance Section */}
      <section className="rounded-2xl border border-border bg-card p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-sans text-lg font-bold text-foreground">
              Sales Performance ({dashboard.period.label})
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Merchandise metrics exclude delivery fees. Direct marketplace vs referral-generated breakdown.
            </p>
          </div>
          {sp.advancedReportingEnabled ? (
            <a
              href={csvExportHref}
              download
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] hover:opacity-90"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export Summary CSV (Growth Plus)
            </a>
          ) : (
            <button
              type="button"
              onClick={onUpgradeClick}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-border bg-background text-foreground hover:bg-muted cursor-pointer"
            >
              Growth Plus CSV Export
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl border border-border bg-background">
            <p className="text-[11px] text-muted-foreground">Gross Merchandise Sales</p>
            <p className="mt-1 font-numeric text-xl font-bold text-foreground tabular-nums">
              {formatKoboToNaira(sp.grossMerchandiseSalesKobo)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {sp.totalOrders} order(s) placed in period
            </p>
          </div>
          <div className="p-4 rounded-xl border border-border bg-background">
            <p className="text-[11px] text-muted-foreground">Eligible Merchandise Revenue</p>
            <p className="mt-1 font-numeric text-xl font-bold text-foreground tabular-nums">
              {formatKoboToNaira(sp.eligibleMerchandiseSalesKobo)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Excludes delivery &amp; {sp.refundedOrders} refunded order(s)
            </p>
          </div>
          <div className="p-4 rounded-xl border border-border bg-background">
            <p className="text-[11px] text-muted-foreground">Seller 90% Proceeds</p>
            <p className="mt-1 font-numeric text-xl font-bold text-success tabular-nums">
              {formatKoboToNaira(sp.sellerProceeds90Kobo)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              10% Nairascout fee: {formatWholeNaira(sp.platformCommission10Kobo)}
            </p>
          </div>
          <div className="p-4 rounded-xl border border-border bg-background">
            <p className="text-[11px] text-muted-foreground">Average Order Value</p>
            <p className="mt-1 font-numeric text-xl font-bold text-foreground tabular-nums">
              {formatKoboToNaira(sp.averageOrderValueKobo)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {sp.completedOrders} delivered · {sp.pendingOrders} pending · {sp.disputedOrders} disputed
            </p>
          </div>
        </div>

        {/* Direct vs Referral Channel Split */}
        <div className="p-4 rounded-xl border border-border bg-background space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-foreground">
              Direct ({directPct}% · {formatWholeNaira(sp.directSalesKobo)}) vs Referral-Generated (
              {referralPct}% · {formatWholeNaira(sp.referralGeneratedSalesKobo)})
            </span>
            <span className="text-muted-foreground">Scout pool funded from 10% platform commission</span>
          </div>
          <div className="h-2.5 rounded-full bg-muted overflow-hidden flex">
            <div className="h-full bg-[#1E241E] dark:bg-[#F4F2ED]" style={{ width: `${directPct}%` }} />
            <div className="h-full bg-[#5C7C5D] dark:bg-[#6E9470]" style={{ width: `${referralPct}%` }} />
          </div>
        </div>

        {/* Advanced Daily Series Chart (Growth & Growth Plus) */}
        {sp.advancedAnalyticsEnabled ? (
          <div className="p-4 rounded-xl border border-border bg-background space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-foreground">
                Daily Revenue Trend ({dashboard.businessOverview.subscriptionPlanName} Analytics)
              </span>
              <span className="text-muted-foreground">Africa/Lagos daily buckets</span>
            </div>
            {sp.dailySeries.length === 0 ? (
              <p className="text-xs text-muted-foreground">No non-refunded sales recorded in this period.</p>
            ) : (
              <div className="space-y-2">
                {sp.dailySeries.map((d) => {
                  const widthPct = Math.max(4, Math.round((d.grossSalesKobo / maxDailyGross) * 100));
                  return (
                    <div key={d.date} className="grid grid-cols-12 items-center gap-2 text-xs">
                      <span className="col-span-3 sm:col-span-2 font-numeric text-muted-foreground tabular-nums">
                        {d.date}
                      </span>
                      <div className="col-span-5 sm:col-span-7 h-2.5 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#2E5339] dark:bg-[#6E9470]"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                      <span className="col-span-4 sm:col-span-3 text-right font-numeric font-semibold text-foreground tabular-nums">
                        {formatWholeNaira(d.grossSalesKobo)} ({d.ordersCount})
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 rounded-xl border border-border bg-muted/40 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-semibold text-foreground">
                Daily Revenue Breakdown Requires Growth or Growth Plus
              </p>
              <p className="text-muted-foreground mt-0.5">
                Upgrade to Growth or Growth Plus for day-by-day revenue trends and operational exports.
              </p>
            </div>
            <button
              type="button"
              onClick={onUpgradeClick}
              className="px-3.5 py-2 rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] font-semibold cursor-pointer"
            >
              Explore Plans
            </button>
          </div>
        )}

        {/* Product-level Sales Breakdown */}
        <div className="space-y-2">
          <h3 className="font-sans text-sm font-bold text-foreground">Product Sales Breakdown</h3>
          {sp.productBreakdown.length === 0 ? (
            <p className="text-xs text-muted-foreground">No product sales in the selected reporting period.</p>
          ) : (
            <div className="overflow-x-auto border border-border rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/50 text-muted-foreground border-b border-border">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Product</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Orders</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Units</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Eligible Sales</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Seller 90%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {sp.productBreakdown.map((item) => (
                    <tr key={item.listingId}>
                      <td className="py-2.5 px-3 font-medium text-foreground">
                        {item.title}
                        <span className="block text-[11px] text-muted-foreground">{item.category}</span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-numeric tabular-nums">
                        {item.ordersCount}
                      </td>
                      <td className="py-2.5 px-3 text-right font-numeric tabular-nums">
                        {item.unitsSold}
                      </td>
                      <td className="py-2.5 px-3 text-right font-numeric tabular-nums">
                        {formatWholeNaira(item.grossSalesKobo)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-numeric font-semibold text-success tabular-nums">
                        {formatWholeNaira(item.sellerProceeds90Kobo)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="text-[11px] text-muted-foreground">
          Comprehensive cross-account audit exports and historical reporting archives are governed by Nairascout Platform Reporting.
        </p>
      </section>

      {/* Referral Performance Section (Privacy-Safe Aggregate Only per 7.11.5.4) */}
      <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-sans text-lg font-bold text-foreground">
              Referral Performance (Aggregate Product Metrics)
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">{rp.privacyNotice}</p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F2F6F2] dark:bg-[#1F2E24] border border-[#5C7C5D]/40 text-[#2E5339] dark:text-[#6E9470] text-[11px] font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Scout Privacy Protected
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl border border-border bg-background">
            <p className="text-[11px] text-muted-foreground">Referral Cards Sent &amp; Delivered</p>
            <p className="mt-1 font-numeric text-xl font-bold text-foreground tabular-nums">
              {rp.referralsSentCount}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground tabular-nums">
              {rp.referralsOpenedCount} opened ({rp.referralOpenRatePct}% open rate)
            </p>
          </div>
          <div className="p-4 rounded-xl border border-border bg-background">
            <p className="text-[11px] text-muted-foreground">Referral-Attributed Orders</p>
            <p className="mt-1 font-numeric text-xl font-bold text-foreground tabular-nums">
              {rp.referralOrdersCount}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Orders placed via active referral cards
            </p>
          </div>
          <div className="p-4 rounded-xl border border-border bg-background">
            <p className="text-[11px] text-muted-foreground">Referral Merchandise Revenue</p>
            <p className="mt-1 font-numeric text-xl font-bold text-foreground tabular-nums">
              {formatKoboToNaira(rp.referralMerchandiseKobo)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Merchandise generated via Scout sharing
            </p>
          </div>
          <div className="p-4 rounded-xl border border-border bg-background">
            <p className="text-[11px] text-muted-foreground">Referral Purchase Conversion Rate</p>
            <p className="mt-1 font-numeric text-xl font-bold text-[#2E5339] dark:text-[#6E9470] tabular-nums">
              {rp.referralPurchaseConversionRatePct}%
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground tabular-nums">
              {rp.conversionFormulaLabel}
            </p>
          </div>
        </div>

        {rp.productBreakdown.length > 0 && (
          <div className="overflow-x-auto border border-border rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 text-muted-foreground border-b border-border">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Product</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Sent</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Opened</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Orders</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Conversion Rate</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Referral Sales</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rp.productBreakdown.map((item) => (
                  <tr key={item.listingId}>
                    <td className="py-2.5 px-3 font-medium text-foreground">{item.title}</td>
                    <td className="py-2.5 px-3 text-right font-numeric tabular-nums">
                      {item.referralsSentCount}
                    </td>
                    <td className="py-2.5 px-3 text-right font-numeric tabular-nums">
                      {item.referralsOpenedCount}
                    </td>
                    <td className="py-2.5 px-3 text-right font-numeric tabular-nums">
                      {item.referralOrdersCount}
                    </td>
                    <td className="py-2.5 px-3 text-right font-numeric tabular-nums">
                      {item.conversionRatePct}% ({item.referralOrdersCount}/{item.referralsDeliveredCount})
                    </td>
                    <td className="py-2.5 px-3 text-right font-numeric font-semibold text-foreground tabular-nums">
                      {formatWholeNaira(item.referralMerchandiseKobo)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export function SellerFinancePanel({ dashboard }: { dashboard: SellerDashboardData }) {
  if (!dashboard.permissions.canViewFinancials || !dashboard.financialSummary) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center space-y-2">
        <Lock className="w-7 h-7 text-muted-foreground mx-auto" aria-hidden="true" />
        <h2 className="font-sans text-base font-bold text-foreground">
          Financial Summary Restricted
        </h2>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">
          Only Business Owners and authorized Finance Managers can inspect Seller proceeds, settlements, and refund adjustments.
        </p>
      </div>
    );
  }

  const fs = dashboard.financialSummary;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-sans text-lg font-bold text-foreground">
              Seller Financial Summary
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Separate from Scout Commission Wallet. Balances are tracked in integer kobo across fulfilment stages.
            </p>
          </div>
          <Link
            href="/settings?tab=verification"
            className="px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground"
          >
            Payout Bank Verification
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl border border-border bg-background space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Pending Seller Proceeds
            </p>
            <p className="font-numeric text-xl font-bold text-amber-700 dark:text-amber-300 tabular-nums">
              {formatKoboToNaira(fs.pendingProceedsKobo)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Pending fulfilment or open dispute resolution
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border bg-background space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Available / Payable Proceeds
            </p>
            <p className="font-numeric text-xl font-bold text-success tabular-nums">
              {formatKoboToNaira(fs.availablePayableProceedsKobo)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Delivered orders eligible for verified settlement ({fs.nextSettlementScheduleLabel})
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border bg-background space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Transferred Proceeds
            </p>
            <p className="font-numeric text-xl font-bold text-foreground tabular-nums">
              {formatKoboToNaira(fs.transferredProceedsKobo)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {fs.settledTransfersCount} verified bank payout settlement(s) completed
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border bg-background space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Adjustments &amp; Refunds
            </p>
            <p className="font-numeric text-xl font-bold text-destructive tabular-nums">
              {formatKoboToNaira(fs.adjustmentsAndRefundsKobo)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              90% proceeds reversed on refunded orders
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#5C7C5D]/40 bg-[#F2F6F2] dark:bg-[#1F2E24] p-4 space-y-2 text-xs">
          <p className="font-bold text-[#2E5339] dark:text-[#F4F2ED]">
            Period Revenue &amp; Commission Split ({dashboard.period.label})
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 font-numeric tabular-nums">
            <div>
              <span className="text-muted-foreground block">Eligible Merchandise Revenue</span>
              <span className="text-base font-bold text-foreground">
                {formatKoboToNaira(fs.periodGrossMerchandiseKobo)}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block">Seller Share (90%)</span>
              <span className="text-base font-bold text-success">
                {formatKoboToNaira(fs.periodSellerProceeds90Kobo)}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block">Nairascout Commission (10%)</span>
              <span className="text-base font-bold text-foreground">
                {formatKoboToNaira(fs.periodPlatformCommission10Kobo)}
              </span>
            </div>
          </div>
          <p className="text-foreground/90 pt-1">{fs.scoutPool2PctNote}</p>
        </div>
      </section>
    </div>
  );
}

export function SellerSettingsAndNotificationsPanel({
  dashboard,
  snapshot,
  onUpdateSellerSettings,
  onToggleStorePause,
  onRefreshDashboard,
  onSnapshotUpdated,
}: {
  dashboard: SellerDashboardData;
  snapshot: NairaScoutSnapshot;
  onUpdateSellerSettings?: (patch: {
    sellerName?: string;
    description?: string;
    businessCategory?: string;
    businessContactEmail?: string | null;
    businessContactPhone?: string | null;
    sellerState?: string | null;
    sellerLga?: string | null;
    businessAddress?: string | null;
    authorisedRepName?: string | null;
    authorisedRepContact?: string | null;
  }) => Promise<boolean>;
  onToggleStorePause?: (
    paused: boolean,
    options?: { reason?: string | null; reopenAt?: string | null }
  ) => Promise<void>;
  onRefreshDashboard: () => void;
  onSnapshotUpdated?: (next: NairaScoutSnapshot) => void;
}) {
  const ov = dashboard.businessOverview;
  const activeCategoryNames =
    snapshot.categories && snapshot.categories.length > 0
      ? snapshot.categories.filter((c) => c.isActive).map((c) => c.name)
      : DEFAULT_LISTING_CATEGORIES_SEED.map((c) => c.name);
  const availableStates =
    snapshot.states && snapshot.states.length > 0
      ? snapshot.states.map((s) => s.name)
      : NIGERIAN_STATES_SEED.map((s) => s.name);

  const [sellerName, setSellerName] = useState(ov.sellerName);
  const [description, setDescription] = useState(ov.description);
  const [businessCategory, setBusinessCategory] = useState(ov.businessCategory);
  const [contactEmail, setContactEmail] = useState(ov.businessContactEmail || '');
  const [contactPhone, setContactPhone] = useState(ov.businessContactPhone || '');
  const [sellerState, setSellerState] = useState(ov.sellerState || 'Lagos');
  const [sellerLga, setSellerLga] = useState(ov.sellerLga || '');
  const [businessAddress, setBusinessAddress] = useState(ov.businessAddress || '');
  const [authRepName, setAuthRepName] = useState(ov.authorisedRepName || '');
  const [authRepContact, setAuthRepContact] = useState(ov.authorisedRepContact || '');
  const [savingSettings, setSavingSettings] = useState(false);

  const [pauseReason, setPauseReason] = useState(ov.storePauseReason || '');
  const [pauseReopenDate, setPauseReopenDate] = useState(
    ov.storeReopenAt ? ov.storeReopenAt.slice(0, 10) : ''
  );
  const [pauseBusy, setPauseBusy] = useState(false);

  const [activeNotifGroup, setActiveNotifGroup] = useState<SellerNotificationGroupId | 'all'>('all');
  const [notifBusy, setNotifBusy] = useState<string | null>(null);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateSellerSettings) return;
    setSavingSettings(true);
    await onUpdateSellerSettings({
      sellerName,
      description,
      businessCategory,
      businessContactEmail: contactEmail.trim() || null,
      businessContactPhone: contactPhone.trim() || null,
      sellerState: sellerState.trim() || null,
      sellerLga: sellerLga.trim() || null,
      businessAddress: businessAddress.trim() || null,
      authorisedRepName: authRepName.trim() || null,
      authorisedRepContact: authRepContact.trim() || null,
    });
    setSavingSettings(false);
    onRefreshDashboard();
  };

  const handleMarkNotificationRead = async (options: {
    notificationId?: string;
    markAll?: boolean;
  }) => {
    setNotifBusy(options.markAll ? 'all' : options.notificationId ?? 'one');
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify(options),
      });
      const data = await res.json();
      if (res.ok && data.notifications && onSnapshotUpdated) {
        onSnapshotUpdated({ ...snapshot, notifications: data.notifications });
      }
      onRefreshDashboard();
    } finally {
      setNotifBusy(null);
    }
  };

  const visibleNotifGroups =
    activeNotifGroup === 'all'
      ? dashboard.notificationGroups
      : dashboard.notificationGroups.filter((g) => g.id === activeNotifGroup);

  return (
    <div className="space-y-6">
      {/* 1. Temporary Storefront Pause Control (7.11.5.10) */}
      <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-sans text-base font-bold text-foreground">
              Temporary Storefront Pause &amp; Reopening Control
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Pausing your storefront disables new buyer purchases while keeping listings inspectable
              and keeping open orders + 10-day SLAs active.
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
              ov.isStorePaused
                ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                : 'bg-[#F2F6F2] text-[#2E5339] dark:bg-[#1F2E24] dark:text-[#6E9470]'
            }`}
          >
            {ov.isStorePaused ? 'Storefront Paused' : 'Storefront Open'}
          </span>
        </div>

        {dashboard.permissions.canManageSettings && onToggleStorePause && ov.sellerStatus === 'ACTIVE' ? (
          <div className="space-y-3">
            {!ov.isStorePaused && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-muted-foreground font-medium mb-1">
                    Pause Reason (Optional, shown to shoppers)
                  </label>
                  <input
                    type="text"
                    maxLength={240}
                    value={pauseReason}
                    onChange={(e) => setPauseReason(e.target.value)}
                    placeholder="e.g., Restocking inventory / Seasonal break"
                    className="w-full px-3 py-2 bg-background text-foreground border border-input rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-muted-foreground font-medium mb-1">
                    Expected Reopening Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={pauseReopenDate}
                    onChange={(e) => setPauseReopenDate(e.target.value)}
                    className="w-full px-3 py-2 bg-background text-foreground border border-input rounded-xl"
                  />
                </div>
              </div>
            )}

            {ov.isStorePaused && (ov.storePauseReason || ov.storeReopenAt) && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200 space-y-0.5">
                {ov.storePauseReason && <p>Reason: {ov.storePauseReason}</p>}
                {ov.storeReopenAt && (
                  <p>Expected reopening: {ov.storeReopenAt.slice(0, 10)}</p>
                )}
              </div>
            )}

            <button
              type="button"
              disabled={pauseBusy}
              onClick={async () => {
                setPauseBusy(true);
                await onToggleStorePause(!ov.isStorePaused, {
                  reason: !ov.isStorePaused ? pauseReason : null,
                  reopenAt: !ov.isStorePaused && pauseReopenDate ? pauseReopenDate : null,
                });
                setPauseBusy(false);
                onRefreshDashboard();
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer disabled:opacity-50 ${
                ov.isStorePaused
                  ? 'bg-[#2E5339] text-white dark:bg-[#3A6B49]'
                  : 'border border-border bg-background text-foreground hover:bg-muted'
              }`}
            >
              {ov.isStorePaused ? (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  Resume Storefront Purchases
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  Pause Storefront Purchases
                </>
              )}
            </button>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            Only the Business Owner or Business Admin can pause or resume an active storefront.
          </p>
        )}
      </section>

      {/* 2. Business Profile & Contact Settings Form */}
      <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div>
          <h2 className="font-sans text-base font-bold text-foreground">
            Business Profile &amp; Contact Settings
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Update public storefront details, fulfilment address, and business contact information.
          </p>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-muted-foreground font-medium mb-1">
                Storefront / Business Name
              </label>
              <input
                type="text"
                required
                disabled={!dashboard.permissions.canManageSettings}
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-muted-foreground font-medium mb-1">
                Primary Category
              </label>
              <select
                disabled={!dashboard.permissions.canManageSettings}
                value={businessCategory}
                onChange={(e) => setBusinessCategory(e.target.value)}
                className="w-full px-[14px] py-2 text-sm bg-background text-foreground border border-input rounded-xl disabled:opacity-60"
              >
                {activeCategoryNames.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-muted-foreground font-medium mb-1">
                Business Contact Email
              </label>
              <input
                type="email"
                disabled={!dashboard.permissions.canManageSettings}
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="orders@business.ng"
                className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-muted-foreground font-medium mb-1">
                Business Contact Phone
              </label>
              <input
                type="tel"
                disabled={!dashboard.permissions.canManageSettings}
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+234..."
                className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-muted-foreground font-medium mb-1">State</label>
              <select
                disabled={!dashboard.permissions.canManageSettings}
                value={sellerState}
                onChange={(e) => setSellerState(e.target.value)}
                className="w-full px-[14px] py-2 text-sm bg-background text-foreground border border-input rounded-xl disabled:opacity-60"
              >
                {availableStates.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-muted-foreground font-medium mb-1">LGA</label>
              <input
                type="text"
                disabled={!dashboard.permissions.canManageSettings}
                value={sellerLga}
                onChange={(e) => setSellerLga(e.target.value)}
                placeholder="e.g., Ikeja, Eti-Osa"
                className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label className="block text-muted-foreground font-medium mb-1">
              Business / Fulfilment Address
            </label>
            <input
              type="text"
              disabled={!dashboard.permissions.canManageSettings}
              value={businessAddress}
              onChange={(e) => setBusinessAddress(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl disabled:opacity-60"
            />
          </div>

          {ov.sellerType === 'BUSINESS' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-muted-foreground font-medium mb-1">
                  Authorised Representative Name
                </label>
                <input
                  type="text"
                  disabled={!dashboard.permissions.canManageSettings}
                  value={authRepName}
                  onChange={(e) => setAuthRepName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl disabled:opacity-60"
                />
              </div>
              <div>
                <label className="block text-muted-foreground font-medium mb-1">
                  Authorised Rep Contact
                </label>
                <input
                  type="text"
                  disabled={!dashboard.permissions.canManageSettings}
                  value={authRepContact}
                  onChange={(e) => setAuthRepContact(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl disabled:opacity-60"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-muted-foreground font-medium mb-1">
              Business Description
            </label>
            <textarea
              rows={3}
              maxLength={800}
              disabled={!dashboard.permissions.canManageSettings}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-background text-foreground border border-input rounded-xl disabled:opacity-60"
            />
          </div>

          {dashboard.permissions.canManageSettings && onUpdateSellerSettings && (
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl bg-[#2E5339] text-white dark:bg-[#3A6B49] hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {savingSettings && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
              {savingSettings ? 'Saving Settings...' : 'Save Business Settings'}
            </button>
          )}
        </form>
      </section>

      {/* 3. Grouped Seller Notifications Across All 8 Operational Categories (7.11.5.8) */}
      <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-sans text-base font-bold text-foreground flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
              Seller Notifications by Category ({dashboard.totalUnreadNotifications} unread)
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Grouped across Orders, Products &amp; Inventory, Buyers &amp; Returns, Referrals,
              Finance, Subscription, Account &amp; Verification, and Platform.
            </p>
          </div>

          {dashboard.totalUnreadNotifications > 0 && (
            <button
              type="button"
              disabled={notifBusy !== null}
              onClick={() => handleMarkNotificationRead({ markAll: true })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-border bg-background hover:bg-muted text-foreground cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Mark All Read
            </button>
          )}
        </div>

        <div className="-mx-1 px-1 overflow-x-auto no-scrollbar scrollbar-none">
          <div className="flex items-center gap-1.5 w-max text-xs">
            <button
              type="button"
              onClick={() => setActiveNotifGroup('all')}
              className={`px-3 py-1.5 rounded-full border cursor-pointer whitespace-nowrap ${
                activeNotifGroup === 'all'
                  ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] font-semibold'
                  : 'bg-background text-foreground border-border'
              }`}
            >
              All 8 Groups ({dashboard.totalUnreadNotifications})
            </button>
            {dashboard.notificationGroups.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveNotifGroup(g.id)}
                className={`px-3 py-1.5 rounded-full border cursor-pointer whitespace-nowrap ${
                  activeNotifGroup === g.id
                    ? 'bg-[#2E5339] text-white border-[#2E5339] dark:bg-[#3A6B49] font-semibold'
                    : 'bg-background text-foreground border-border'
                }`}
              >
                {g.label} {g.unreadCount > 0 ? `(${g.unreadCount})` : `(${g.totalCount})`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {visibleNotifGroups.map((group) => (
            <div
              key={group.id}
              className="rounded-xl border border-border bg-background p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-foreground">{group.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full font-numeric text-[11px] font-semibold tabular-nums ${
                    group.unreadCount > 0
                      ? 'bg-[#5C7C5D] text-white dark:bg-[#6E9470]'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {group.unreadCount} unread · {group.totalCount} total
                </span>
              </div>

              {group.items.length === 0 ? (
                <p className="text-[11px] text-muted-foreground">No alerts in this category.</p>
              ) : (
                <div className="space-y-2">
                  {group.items.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className={`p-2.5 rounded-lg border text-xs space-y-1 ${
                        item.isRead
                          ? 'border-border/70 bg-card/50 text-muted-foreground'
                          : 'border-[#5C7C5D]/40 bg-[#F2F6F2] dark:bg-[#1F2E24] text-foreground'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-foreground">{item.title}</p>
                        {!item.isRead && (
                          <button
                            type="button"
                            disabled={notifBusy === item.id}
                            onClick={() => handleMarkNotificationRead({ notificationId: item.id })}
                            className="text-[11px] font-semibold text-[#2E5339] dark:text-[#6E9470] hover:underline shrink-0 cursor-pointer"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] opacity-90">{item.body}</p>
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-0.5">
                        <span>{item.createdAt.slice(0, 10)}</span>
                        {item.actionUrl && (
                          <Link
                            href={item.actionUrl}
                            className="font-semibold text-[#2E5339] dark:text-[#6E9470] hover:underline"
                          >
                            Open →
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 4. Privacy & Voluntary Closure Links */}
      <section className="rounded-2xl border border-border bg-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs">
          <p className="font-bold text-foreground">Privacy, Security &amp; Seller Capability Closure</p>
          <p className="text-muted-foreground mt-0.5">
            Manage notification/privacy settings or close only Seller capabilities while keeping your Scout account active.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/settings/privacy"
            className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-border bg-background hover:bg-muted text-foreground"
          >
            Privacy Settings
          </Link>
          <Link
            href="/settings/closure"
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Close Seller Capabilities
          </Link>
        </div>
      </section>
    </div>
  );
}
