'use client';

// NS-M13-005 (B5): Reusable Appeal Eligibility / Dispute Attribution modal shared by /wallet and /wallet/ledger
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { X } from '@/components/icons';

export interface CommissionAppealModalProps {
  onClose: () => void;
  onSubmitted: (message: string) => void;
  onError?: (message: string) => void;
  initialAppealType?: 'COMMISSION_ELIGIBILITY' | 'ATTRIBUTION_DISPUTE';
  initialOrderId?: string | null;
  initialLedgerReference?: string | null;
  initialAttributionId?: string | null;
  contextSummary?: string | null;
}

export function CommissionAppealModal({
  onClose,
  onSubmitted,
  onError,
  initialAppealType = 'COMMISSION_ELIGIBILITY',
  initialOrderId,
  initialLedgerReference,
  initialAttributionId,
  contextSummary,
}: CommissionAppealModalProps) {
  const queryClient = useQueryClient();
  const [appealType, setAppealType] = useState<'COMMISSION_ELIGIBILITY' | 'ATTRIBUTION_DISPUTE'>(
    initialAppealType
  );
  const [orderId, setOrderId] = useState(initialOrderId ?? '');
  const [attributionId, setAttributionId] = useState(initialAttributionId ?? '');
  const [ledgerReference, setLedgerReference] = useState(initialLedgerReference ?? '');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    setSubmitting(true);
    setLocalError(null);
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
        const msg = payload.error || 'Could not submit appeal.';
        setLocalError(msg);
        onError?.(msg);
      } else {
        await queryClient.invalidateQueries({ queryKey: ['commissions-appeals'] });
        onSubmitted(
          ledgerReference.trim()
            ? `Appeal submitted for ${ledgerReference.trim()} — independent review within 5 business days.`
            : 'Appeal submitted for independent review (5-business-day SLA).'
        );
        onClose();
      }
    } catch {
      const msg = 'Network error while submitting appeal.';
      setLocalError(msg);
      onError?.(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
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
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg hover:bg-muted cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {contextSummary && (
          <div className="p-3 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Selected Entry:</span> {contextSummary}
          </div>
        )}

        {localError && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-xs font-medium text-destructive"
          >
            {localError}
          </div>
        )}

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
                placeholder="e.g. LED-..."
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
              onClick={onClose}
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
  );
}
