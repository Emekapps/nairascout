'use client';

// NS-UI-331: Dedicated Support & Appeal Case Page moved out of Trust & 13-Gen Guide
import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Bell, LifeBuoy, LogIn, ShieldCheck } from 'lucide-react';
import {
  NAIRASCOUT_ACCOUNTING_BOUNDARY,
  NAIRASCOUT_EARNINGS_DISCLAIMER,
  NAIRASCOUT_TAGLINE,
} from '@/lib/constants/foundation-content';
import type { NairaScoutSnapshot, SupportCase } from '@/lib/nairascout-store';
import { ThemeToggle } from '../layout/ThemeToggle';
import { VerifiedSellerFab } from '../seller/VerifiedSellerFab';

interface SupportViewProps {
  initialSnapshot: NairaScoutSnapshot;
}

export default function SupportView({ initialSnapshot }: SupportViewProps) {
  const [snapshot, setSnapshot] = useState<NairaScoutSnapshot>(initialSnapshot);
  const [topic, setTopic] = useState<SupportCase['topic']>('commission');
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const unreadNotificationsCount = snapshot.notifications.filter(
    (n) => !(n.isRead ?? n.read)
  ).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !details.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/nairascout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit_support',
          topic,
          subject: subject.trim(),
          details: details.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data?.error || 'Could not submit support case.' });
      } else {
        if (data.snapshot) setSnapshot(data.snapshot);
        setSubject('');
        setDetails('');
        setFeedback({
          type: 'ok',
          text: `Support case ${data.supportCase?.id || ''} logged for Trust & Safety review.`,
        });
      }
    } catch {
      setFeedback({ type: 'err', text: 'Network error while submitting your support case.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-28">
      <header className="border-b border-border bg-card/85 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Home
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="relative w-10 h-10 inline-flex items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-muted transition-colors"
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 px-1 min-w-[16px] h-[16px] rounded-full bg-[#5C7C5D] dark:bg-[#6E9470] text-white font-numeric text-[10px] font-bold tabular-nums flex items-center justify-center">
                  {unreadNotificationsCount > 99 ? '99+' : unreadNotificationsCount}
                </span>
              )}
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5C7C5D] dark:text-[#6E9470]">
            <LifeBuoy className="w-4 h-4" aria-hidden="true" />
            <span>Trust, Attribution &amp; Order Support</span>
          </div>
          <h1 className="font-sans text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Support
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
            {snapshot.activeScout
              ? `Signed in as ${snapshot.activeScout.displayName} (@${snapshot.activeScout.handle}) · NairaScout… ${NAIRASCOUT_TAGLINE}`
              : `Raise attribution, fulfilment, commission, or abuse review cases · NairaScout… ${NAIRASCOUT_TAGLINE}`}
          </p>
        </div>

        <section className="bg-card border border-border rounded-2xl p-5 sm:p-6 space-y-5">
          {!snapshot.authenticated ? (
            <div className="py-4 space-y-3">
              <p className="text-sm text-muted-foreground">
                Please sign in to submit or track a support or appeal case tied to your account.
              </p>
              <Link
                href="/auth/login"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-primary text-primary-foreground border border-primary-border"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                Sign In to Submit Case
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {feedback && (
                <div
                  role="status"
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-medium border ${
                    feedback.type === 'ok'
                      ? 'bg-[#F2F6F2] dark:bg-[#1F2E24] border-[#5C7C5D]/40 text-foreground'
                      : 'bg-destructive/10 border-destructive/30 text-destructive'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <div>
                <label htmlFor="support-topic" className="block text-xs font-semibold text-muted-foreground mb-1.5">
                  Appeal or Inquiry Topic
                </label>
                <select
                  id="support-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value as SupportCase['topic'])}
                  className="w-full appearance-none pl-3.5 pr-3.5 py-2.5 text-sm border border-input rounded-xl bg-background text-foreground"
                >
                  <option value="commission">Commission Calculation / Ancestry</option>
                  <option value="attribution">Referral-Card Attribution</option>
                  <option value="payout">Monthly Payout / Bank Verification</option>
                  <option value="fulfilment">Order Fulfilment / Dispute</option>
                  <option value="abuse">Abuse / Spam Report</option>
                </select>
              </div>

              <div>
                <label htmlFor="support-subject" className="block text-xs font-semibold text-muted-foreground mb-1.5">
                  Subject
                </label>
                <input
                  id="support-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Order ID, Referral Event ID, or ledger reference..."
                  className="w-full px-3.5 py-2.5 text-sm bg-background border border-input rounded-xl text-foreground"
                />
              </div>

              <div>
                <label htmlFor="support-details" className="block text-xs font-semibold text-muted-foreground mb-1.5">
                  Details &amp; Evidence
                </label>
                <textarea
                  id="support-details"
                  rows={4}
                  required
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Describe the transaction, delivery concern, or attribution issue..."
                  className="w-full px-3.5 py-2.5 text-sm bg-background border border-input rounded-xl text-foreground"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#2E5339] dark:bg-[#3A6B49] rounded-xl hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Support Case'}
              </button>
            </form>
          )}
        </section>

        {snapshot.supportCases.length > 0 && (
          <section className="bg-card border border-border rounded-2xl p-5 sm:p-6 space-y-3">
            <h2 className="font-sans text-base font-bold text-foreground">Submitted Cases</h2>
            <div className="space-y-2.5">
              {snapshot.supportCases.map((c) => (
                <div
                  key={c.id}
                  className="p-3.5 bg-[#F7F5F0] dark:bg-[#222925] border border-border rounded-xl space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-numeric font-bold text-foreground">{c.id}</span>
                    <span className="px-2 py-0.5 rounded-md bg-card border border-border text-[11px] font-semibold text-foreground">
                      {c.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-foreground">{c.subject}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{c.details}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="bg-card border border-border rounded-2xl p-5 space-y-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <ShieldCheck className="w-4 h-4 text-[#5C7C5D] dark:text-[#6E9470]" aria-hidden="true" />
            <span>Platform Boundary &amp; Consumer Protection</span>
          </div>
          <p className="leading-relaxed">{NAIRASCOUT_ACCOUNTING_BOUNDARY}</p>
          <p className="leading-relaxed pt-1 border-t border-border/60">{NAIRASCOUT_EARNINGS_DISCLAIMER}</p>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
          <Link href="/guide" className="font-semibold text-foreground hover:underline">
            Read Program Guide →
          </Link>
          <Link href="/help" className="font-semibold text-foreground hover:underline">
            Browse Help Centre →
          </Link>
        </div>
      </main>

      <VerifiedSellerFab
        authenticated={snapshot.authenticated}
        activeScout={snapshot.activeScout}
      />
    </div>
  );
}
