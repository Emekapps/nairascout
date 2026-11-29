'use client';

// NS-FND-001, NS-UI-342: Global NairaScout Footer with Tagline, Subtext & 6 Required Menu Items
import Link from 'next/link';
import {
  NAIRASCOUT_EARNINGS_DISCLAIMER,
  NAIRASCOUT_TAGLINE,
  NAIRASCOUT_VALUE_PROPOSITION,
} from '@/lib/constants/foundation-content';

interface SiteFooterProps {
  onOpenCalculator?: () => void;
  className?: string;
}

export function SiteFooter({ onOpenCalculator, className = 'pb-24 md:pb-0' }: SiteFooterProps) {
  return (
    <footer className={`border-t border-border bg-card/70 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-xs text-muted-foreground">
        <div className="space-y-1.5 max-w-2xl">
          <p className="font-semibold text-foreground">
            NairaScout… {NAIRASCOUT_TAGLINE}
          </p>
          <p className="leading-relaxed">{NAIRASCOUT_VALUE_PROPOSITION}</p>
          <p className="text-[11px] opacity-90">{NAIRASCOUT_EARNINGS_DISCLAIMER}</p>
        </div>
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 shrink-0"
        >
          <Link
            href="/guide?policy=programme-rules"
            className="hover:text-foreground transition-colors whitespace-nowrap"
          >
            Guide
          </Link>
          {onOpenCalculator ? (
            <button
              type="button"
              onClick={onOpenCalculator}
              className="hover:text-foreground transition-colors cursor-pointer whitespace-nowrap"
            >
              Commission Calculator
            </button>
          ) : (
            <Link
              href="/network/calculator"
              className="hover:text-foreground transition-colors whitespace-nowrap"
            >
              Commission Calculator
            </Link>
          )}
          <Link
            href="/guide?policy=payout-policy"
            className="hover:text-foreground transition-colors whitespace-nowrap"
          >
            Payout Policy
          </Link>
          <Link
            href="/guide?policy=platform-boundaries"
            className="hover:text-foreground transition-colors whitespace-nowrap"
          >
            Platform Boundaries
          </Link>
          <Link
            href="/help"
            className="hover:text-foreground transition-colors whitespace-nowrap"
          >
            Help Centre
          </Link>
          <Link
            href="/support"
            className="hover:text-foreground transition-colors whitespace-nowrap"
          >
            Support
          </Link>
        </nav>
      </div>
    </footer>
  );
}
