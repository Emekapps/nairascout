'use client';

// NS-PRD11-004 (B2): External shareable Scouts List invitation landing & explicit acceptance view
import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  LogIn,
  ShieldCheck,
  Store,
  UserPlus,
  X,
} from '@/components/icons';
import {
  NAIRASCOUT_EARNINGS_DISCLAIMER,
  NAIRASCOUT_TAGLINE,
} from '@/lib/constants/foundation-content';
import type { ExternalInvitePreviewDTO } from '@/lib/scouts-list-governance';
import { ThemeToggle } from '../layout/ThemeToggle';
import { SiteFooter } from '../layout/SiteFooter';
import { UserIdentityRow } from '../shared/UserIdentityRow';

interface ExternalInviteViewProps {
  invite: ExternalInvitePreviewDTO | null;
  isAuthenticated: boolean;
  token: string;
}

function formatExpiryDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-NG', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Africa/Lagos',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export default function ExternalInviteView({
  invite,
  isAuthenticated,
  token,
}: ExternalInviteViewProps) {
  const [submitting, setSubmitting] = useState<'accept' | 'reject' | null>(null);
  const [decisionResult, setDecisionResult] = useState<'accept' | 'reject' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loginHref = `/auth/login?next=${encodeURIComponent(`/invite/${token}`)}`;
  const registerHref = `/auth/register?next=${encodeURIComponent(`/invite/${token}`)}`;

  const handleDecision = async (decision: 'accept' | 'reject') => {
    if (!invite || !invite.actionable || submitting) return;
    setSubmitting(decision);
    setError(null);
    try {
      const res = await fetch('/api/scouts/invite-links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({
          action: 'respond',
          token: invite.token,
          decision,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Could not process your response to this invitation.');
        return;
      }
      setDecisionResult(decision);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error. Please try again.');
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Marketplace
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="font-brand font-extrabold text-[22px] tracking-tight text-accent-foreground dark:text-white"
            >
              NairaScout
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-8 sm:py-12 space-y-6">
        {!invite ? (
          <section className="bg-card text-card-foreground border border-border rounded-2xl p-6 sm:p-8 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-destructive uppercase tracking-wider">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
              Invitation Unavailable
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground">
              Scouts List Invitation Not Found
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              This shareable Scouts List link is invalid or has been withdrawn. Ask your contact to
              send a fresh invitation from their Scouts List.
            </p>
            <div className="pt-2 flex flex-wrap gap-2.5">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-primary text-primary-foreground border border-primary-border hover:bg-primary/90"
              >
                Explore Marketplace
              </Link>
              <Link
                href="/network/scouts"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-background text-foreground border border-border hover:bg-muted"
              >
                Open Scouts List
              </Link>
            </div>
          </section>
        ) : (
          <section className="bg-card text-card-foreground border border-border rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-success inline-flex items-center gap-1.5">
                  <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  Scouts List Invitation
                </p>
                <h1 className="mt-1 text-xl sm:text-2xl font-bold text-foreground">
                  Connect on NairaScout
                </h1>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary border border-border text-[11px] font-bold text-muted-foreground">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                Expires {formatExpiryDate(invite.expiresAt)}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-secondary/70 border border-border space-y-3">
              <UserIdentityRow
                avatarUrl={invite.senderAvatarUrl}
                displayName={invite.senderDisplayName}
                username={invite.senderHandle}
                subtitle={invite.senderLocation ? `Based in ${invite.senderLocation}` : undefined}
                badge={
                  invite.senderIsSellerVerified ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent text-accent-foreground border border-border text-[10px] font-bold">
                      <Store className="w-3 h-3" aria-hidden="true" />
                      Verified Seller
                    </span>
                  ) : undefined
                }
              />

              {invite.personalMessage && (
                <blockquote className="p-3 rounded-xl bg-card border border-border text-sm text-foreground italic leading-relaxed">
                  &ldquo;{invite.personalMessage}&rdquo;
                </blockquote>
              )}

              {invite.interestCategories.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Proposed Shared Categories
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {invite.interestCategories.map((cat) => (
                      <span
                        key={cat}
                        className="px-2.5 py-1 rounded-full bg-card border border-border text-xs font-medium text-foreground"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/30 text-xs font-medium text-destructive flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {decisionResult === 'accept' ? (
              <div className="p-4 rounded-2xl bg-accent border border-border space-y-3">
                <div className="flex items-start gap-2.5 text-accent-foreground">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold">
                      You are now connected with @{invite.senderHandle}
                    </p>
                    <p className="text-xs leading-relaxed">
                      You can now share product listings directly with each other in Scouts List
                      and earn commission shares when contacts in your chain purchase.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <Link
                    href="/network/scouts"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-primary text-primary-foreground border border-primary-border hover:bg-primary/90"
                  >
                    View Scouts List
                  </Link>
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-card text-foreground border border-border hover:bg-muted"
                  >
                    Browse Products to Share
                  </Link>
                </div>
              </div>
            ) : decisionResult === 'reject' ? (
              <div className="p-4 rounded-2xl bg-secondary border border-border space-y-3">
                <p className="text-sm font-bold text-foreground">Invitation declined</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  You declined this Scouts List invitation. A 30-day cooldown applies before this
                  Scout can send another invitation.
                </p>
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-primary text-primary-foreground border border-primary-border hover:bg-primary/90"
                >
                  Return to Marketplace
                </Link>
              </div>
            ) : !invite.actionable ? (
              <div className="p-4 rounded-2xl bg-secondary border border-border space-y-3">
                <p className="text-sm font-bold text-foreground">
                  This invitation cannot be accepted
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {invite.unavailableReason || 'This Scouts List invitation is no longer active.'}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-primary text-primary-foreground border border-primary-border hover:bg-primary/90"
                  >
                    Browse Marketplace
                  </Link>
                  <Link
                    href="/network/scouts"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-card text-foreground border border-border hover:bg-muted"
                  >
                    Open Scouts List
                  </Link>
                </div>
              </div>
            ) : !isAuthenticated ? (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-secondary/60 border border-border text-xs text-muted-foreground flex items-start gap-2.5 leading-relaxed">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-success" aria-hidden="true" />
                  <span>
                    For your security, Scouts List connections require explicit confirmation after
                    you sign in or create a free NairaScout account. Opening this link never
                    connects accounts automatically.
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link
                    href={loginHref}
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold bg-primary text-primary-foreground border border-primary-border hover:bg-primary/90"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    Sign In to Respond
                  </Link>
                  <Link
                    href={registerHref}
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold bg-commerce text-commerce-foreground hover:bg-commerce/90"
                  >
                    <UserPlus className="w-4 h-4" aria-hidden="true" />
                    Create Free Account
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Connecting adds both of you to each other&apos;s{' '}
                  <strong className="text-foreground">Scouts List</strong> so you can share
                  curated product referrals directly. Accepting is always optional and explicit.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={submitting !== null}
                    onClick={() => handleDecision('accept')}
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold bg-primary text-primary-foreground border border-primary-border hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                  >
                    {submitting === 'accept' ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Check className="w-4 h-4" aria-hidden="true" />
                    )}
                    {submitting === 'accept' ? 'Connecting...' : 'Accept & Connect'}
                  </button>
                  <button
                    type="button"
                    disabled={submitting !== null}
                    onClick={() => handleDecision('reject')}
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold bg-background text-foreground border border-border hover:bg-muted disabled:opacity-50 cursor-pointer"
                  >
                    {submitting === 'reject' ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <X className="w-4 h-4" aria-hidden="true" />
                    )}
                    {submitting === 'reject' ? 'Declining...' : 'Decline Invitation'}
                  </button>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-border space-y-1">
              <p className="text-xs font-bold text-foreground">
                NairaScout… {NAIRASCOUT_TAGLINE}
              </p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {NAIRASCOUT_EARNINGS_DISCLAIMER}
              </p>
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
