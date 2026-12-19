'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Link2, Loader2 } from '@/components/icons';

interface ScoutReferralCodeCardProps {
  authenticated: boolean;
}

// NS-BPG-009 (B9): Display Scout's unique NS-XXXXXX registration referral code and /join?ref=CODE link
export function ScoutReferralCodeCard({ authenticated }: ScoutReferralCodeCardProps) {
  const [code, setCode] = useState<string | null>(null);
  const [joinUrl, setJoinUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(authenticated);
  const [copiedKey, setCopiedKey] = useState<'code' | 'url' | null>(null);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    fetch('/api/referrals/code', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.code) return;
        setCode(data.code);
        setJoinUrl(data.joinUrl || null);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authenticated]);

  if (!authenticated) return null;

  const handleCopy = async (value: string, key: 'code' | 'url') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <section className="bg-card border border-border rounded-2xl p-4 sm:p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-sans text-sm font-bold text-foreground flex items-center gap-1.5">
            <Link2 className="w-4 h-4 text-[#2E5339] dark:text-[#6E9470]" aria-hidden="true" />
            Your Registration Referral Code
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Share this code or invite link so new Scouts join under your network ancestry.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          <span>Loading referral code...</span>
        </div>
      ) : code ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Code
              </p>
              <p className="font-numeric text-sm font-bold text-foreground tabular-nums">{code}</p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(code, 'code')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#2E5339] text-[#FFFFFF] dark:bg-[#3A6B49] hover:opacity-90 cursor-pointer"
            >
              {copiedKey === 'code' ? (
                <>
                  <Check className="w-3 h-3" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" aria-hidden="true" />
                  Copy
                </>
              )}
            </button>
          </div>

          {joinUrl && (
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#F7F5F0] dark:bg-[#222925] border border-border min-w-0">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Join Link
                </p>
                <p className="text-xs font-medium text-foreground truncate">{joinUrl}</p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(joinUrl, 'url')}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-secondary text-secondary-foreground border border-border hover:bg-muted cursor-pointer"
              >
                {copiedKey === 'url' ? (
                  <>
                    <Check className="w-3 h-3" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    Copy
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Referral code unavailable right now.</p>
      )}
    </section>
  );
}
