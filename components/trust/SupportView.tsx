'use client';

// NS-UI-331 & NS-PRD10-021: Support & Order Dispute Case Page with Threads & Attachments
import { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  ExternalLink,
  LifeBuoy,
  LogIn,
  MessageSquare,
  Paperclip,
  Send,
  ShieldCheck,
  X,
} from '@/components/icons';
import {
  BUYER_SUPPORT_CATEGORIES,
  getSupportTopicLabel,
  MAX_SUPPORT_ATTACHMENT_BYTES,
  MAX_SUPPORT_ATTACHMENTS,
  SCOUT_SUPPORT_TOPICS,
  type SupportTopicCode,
} from '@/lib/buyer-commerce';
import {
  NAIRASCOUT_ACCOUNTING_BOUNDARY,
  NAIRASCOUT_EARNINGS_DISCLAIMER,
  NAIRASCOUT_TAGLINE,
} from '@/lib/constants/foundation-content';
import type {
  NairaScoutSnapshot,
  SupportAttachmentDTO,
  SupportCase,
} from '@/lib/nairascout-store';
import { ThemeToggle } from '../layout/ThemeToggle';
import { SiteFooter } from '../layout/SiteFooter';

interface SupportViewProps {
  initialSnapshot: NairaScoutSnapshot;
  initialOrderId?: string;
  initialCases?: SupportCase[];
}

export default function SupportView({
  initialSnapshot,
  initialOrderId = '',
  initialCases,
}: SupportViewProps) {
  const [snapshot, setSnapshot] = useState<NairaScoutSnapshot>(initialSnapshot);
  const [cases, setCases] = useState<SupportCase[]>(
    initialCases ?? initialSnapshot.supportCases
  );
  const isSuspended = snapshot.activeScout?.accountStatus === 'SUSPENDED';

  const [orderId, setOrderId] = useState<string>(initialOrderId);
  const [topic, setTopic] = useState<SupportTopicCode>(() => {
    if (initialSnapshot.activeScout?.accountStatus === 'SUSPENDED') {
      return 'suspended_account_order_help';
    }
    if (initialOrderId) {
      return 'order_not_delivered';
    }
    return 'commission';
  });
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [attachments, setAttachments] = useState<SupportAttachmentDTO[]>([]);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyBusyCaseId, setReplyBusyCaseId] = useState<string | null>(null);

  const unreadNotificationsCount = snapshot.notifications.filter(
    (n) => !(n.isRead ?? n.read)
  ).length;

  const buyerOrders = snapshot.orders.filter(
    (o) => !snapshot.activeScout || o.buyerScoutId === snapshot.activeScout.id
  );
  const selectableOrders = buyerOrders.length > 0 ? buyerOrders : snapshot.orders;

  const handleFileAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    if (attachments.length + files.length > MAX_SUPPORT_ATTACHMENTS) {
      setFeedback({
        type: 'err',
        text: `You can attach up to ${MAX_SUPPORT_ATTACHMENTS} files per case.`,
      });
      return;
    }

    setUploadingAttachment(true);
    setFeedback(null);
    try {
      const uploaded: SupportAttachmentDTO[] = [];
      for (const file of files) {
        if (file.size > MAX_SUPPORT_ATTACHMENT_BYTES) {
          setFeedback({
            type: 'err',
            text: `"${file.name}" exceeds the 10 MB attachment limit.`,
          });
          continue;
        }
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch('/api/support/attachments', {
          method: 'POST',
          headers: { 'X-Requested-With': 'NairaScout' },
          body: formData,
        });
        const data = await res.json();
        if (!res.ok || !data?.attachment) {
          setFeedback({
            type: 'err',
            text: data?.error || `Could not upload "${file.name}".`,
          });
          continue;
        }
        uploaded.push(data.attachment as SupportAttachmentDTO);
      }
      if (uploaded.length > 0) {
        setAttachments((prev) =>
          [...prev, ...uploaded].slice(0, MAX_SUPPORT_ATTACHMENTS)
        );
      }
    } catch {
      setFeedback({ type: 'err', text: 'Network error while uploading evidence file.' });
    } finally {
      setUploadingAttachment(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !details.trim()) return;
    if (isSuspended && !orderId.trim()) {
      setFeedback({
        type: 'err',
        text: 'Suspended accounts must link support inquiries to an existing order ID.',
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({
          action: 'create',
          topic,
          subject: subject.trim(),
          details: details.trim(),
          orderId: orderId.trim() || null,
          attachments,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data?.error || 'Could not submit support case.' });
      } else {
        if (data.snapshot) setSnapshot(data.snapshot);
        if (Array.isArray(data.cases)) setCases(data.cases);
        setSubject('');
        setDetails('');
        setAttachments([]);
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

  const handleSendReply = async (caseId: string) => {
    const message = (replyDrafts[caseId] || '').trim();
    if (!message) return;

    setReplyBusyCaseId(caseId);
    setFeedback(null);
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({
          action: 'reply',
          caseId,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data?.error || 'Could not send reply.' });
        return;
      }
      if (Array.isArray(data.cases)) setCases(data.cases);
      if (data.snapshot) setSnapshot(data.snapshot);
      setReplyDrafts((prev) => ({ ...prev, [caseId]: '' }));
    } catch {
      setFeedback({ type: 'err', text: 'Network error while posting reply.' });
    } finally {
      setReplyBusyCaseId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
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

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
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
              ? `Signed in as ${snapshot.activeScout.displayName} (@${snapshot.activeScout.handle}) · Nairascout… ${NAIRASCOUT_TAGLINE}`
              : `Raise attribution, fulfilment, commission, or abuse review cases · Nairascout… ${NAIRASCOUT_TAGLINE}`}
          </p>
        </div>

        {isSuspended && (
          <div className="p-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-900 dark:text-amber-200 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              Suspended Account — Order-Linked Support Access Active
            </p>
            <p>
              While your account is suspended, you can still open and reply to support cases
              linked to an existing order ID. Please select your affected order below.
            </p>
          </div>
        )}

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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="support-topic"
                    className="block text-xs font-semibold text-muted-foreground mb-1.5"
                  >
                    Support Category / Topic
                  </label>
                  <select
                    id="support-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value as SupportTopicCode)}
                    className="w-full appearance-none px-3.5 py-2.5 text-sm border border-input rounded-xl bg-background text-foreground"
                  >
                    <optgroup label="Buyer &amp; Order Support">
                      {BUYER_SUPPORT_CATEGORIES.map((item) => (
                        <option key={item.code} value={item.code}>
                          {item.label}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Scout &amp; Platform Topics">
                      {SCOUT_SUPPORT_TOPICS.map((item) => (
                        <option key={item.code} value={item.code}>
                          {item.label}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="support-order"
                    className="block text-xs font-semibold text-muted-foreground mb-1.5"
                  >
                    Linked Order {isSuspended ? '*' : '(Optional)'}
                  </label>
                  <select
                    id="support-order"
                    value={orderId}
                    required={isSuspended}
                    onChange={(e) => setOrderId(e.target.value)}
                    className="w-full appearance-none px-3.5 py-2.5 text-sm border border-input rounded-xl bg-background text-foreground"
                  >
                    <option value="">
                      {isSuspended ? 'Select an affected order...' : 'No specific order (general)'}
                    </option>
                    {initialOrderId &&
                      !selectableOrders.some((o) => o.id === initialOrderId) && (
                        <option value={initialOrderId}>{initialOrderId} (Linked Order)</option>
                      )}
                    {selectableOrders.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.id} — {o.productTitle} ({o.fulfilmentStatus})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="support-subject"
                  className="block text-xs font-semibold text-muted-foreground mb-1.5"
                >
                  Subject
                </label>
                <input
                  id="support-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Order ID, Referral Event ID, or concise summary..."
                  className="w-full px-3.5 py-2.5 text-sm bg-background border border-input rounded-xl text-foreground"
                />
              </div>

              <div>
                <label
                  htmlFor="support-details"
                  className="block text-xs font-semibold text-muted-foreground mb-1.5"
                >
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

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground cursor-pointer">
                    <Paperclip className="w-3.5 h-3.5" aria-hidden="true" />
                    {uploadingAttachment
                      ? 'Uploading Evidence...'
                      : `Attach Evidence (${attachments.length}/${MAX_SUPPORT_ATTACHMENTS})`}
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      disabled={
                        uploadingAttachment || attachments.length >= MAX_SUPPORT_ATTACHMENTS
                      }
                      onChange={handleFileAttach}
                      className="sr-only"
                    />
                  </label>
                  <span className="text-[11px] text-muted-foreground">
                    Up to 5 files · JPEG, PNG, WebP, or PDF (max 10 MB each)
                  </span>
                </div>

                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {attachments.map((att) => (
                      <span
                        key={att.path}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border bg-[#F7F5F0] dark:bg-[#222925] text-xs text-foreground"
                      >
                        <Paperclip className="w-3 h-3 text-muted-foreground" aria-hidden="true" />
                        <span className="truncate max-w-[180px]">{att.name}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${att.name}`}
                          onClick={() =>
                            setAttachments((prev) => prev.filter((a) => a.path !== att.path))
                          }
                          className="p-0.5 text-muted-foreground hover:text-destructive cursor-pointer"
                        >
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting || uploadingAttachment}
                className="w-full sm:w-auto px-6 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#2E5339] dark:bg-[#3A6B49] rounded-xl hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Support Case'}
              </button>
            </form>
          )}
        </section>

        {cases.length > 0 && (
          <section className="bg-card border border-border rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="font-sans text-base font-bold text-foreground">
              Submitted Cases ({cases.length})
            </h2>
            <div className="space-y-4">
              {cases.map((c) => {
                const caseAttachments = c.attachments ?? [];
                const caseMessages = c.messages ?? [];
                const draftText = replyDrafts[c.id] ?? '';
                const canReply = snapshot.authenticated && c.status !== 'Resolved';

                return (
                  <div
                    key={c.id}
                    className="p-4 bg-[#F7F5F0] dark:bg-[#222925] border border-border rounded-xl space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-numeric font-bold text-foreground">{c.id}</span>
                        <span className="px-2 py-0.5 rounded-md bg-card border border-border text-[11px] font-medium text-muted-foreground">
                          {getSupportTopicLabel(c.topic)}
                        </span>
                        {c.orderId && (
                          <Link
                            href={`/orders/${encodeURIComponent(c.orderId)}`}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F2F6F2] dark:bg-[#1F2E24] border border-[#5C7C5D]/40 text-[11px] font-semibold text-[#2E5339] dark:text-[#6E9470] hover:underline"
                          >
                            Order {c.orderId}
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                      <span className="px-2.5 py-0.5 rounded-md bg-card border border-border text-[11px] font-semibold text-foreground">
                        {c.status}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-foreground">{c.subject}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                        {c.details}
                      </p>
                    </div>

                    {caseAttachments.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {caseAttachments.map((att) => (
                          <a
                            key={att.path}
                            href={`/api/support/attachments?caseId=${encodeURIComponent(
                              c.id
                            )}&path=${encodeURIComponent(att.path)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border bg-card text-[11px] font-medium text-foreground hover:bg-muted"
                          >
                            <Paperclip className="w-3 h-3 text-muted-foreground" aria-hidden="true" />
                            <span>{att.name}</span>
                            <ExternalLink className="w-3 h-3 text-muted-foreground" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    )}

                    {caseMessages.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-border/70">
                        <p className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                          Case Updates &amp; Messages
                        </p>
                        <div className="space-y-2">
                          {caseMessages.map((msg) => (
                            <div
                              key={msg.id}
                              className={`p-2.5 rounded-xl border text-xs ${
                                msg.authorRole === 'SUPPORT'
                                  ? 'bg-[#F2F6F2] dark:bg-[#1F2E24] border-[#5C7C5D]/40'
                                  : 'bg-card border-border'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground mb-1">
                                <span className="font-semibold text-foreground">
                                  {msg.authorRole === 'SUPPORT'
                                    ? 'Trust & Safety Support'
                                    : msg.authorRole === 'SELLER'
                                      ? 'Seller'
                                      : 'You'}
                                </span>
                                <span className="tabular-nums">{msg.createdAt.slice(0, 16).replace('T', ' ')}</span>
                              </div>
                              <p className="text-foreground leading-relaxed">{msg.message}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {canReply && (
                      <div className="flex items-center gap-2 pt-2 border-t border-border/70">
                        <input
                          type="text"
                          value={draftText}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))
                          }
                          placeholder="Add a follow-up message or tracking detail..."
                          className="flex-1 px-3 py-2 text-xs bg-card border border-input rounded-xl text-foreground"
                        />
                        <button
                          type="button"
                          disabled={replyBusyCaseId === c.id || !draftText.trim()}
                          onClick={() => handleSendReply(c.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#2E5339] text-white dark:bg-[#3A6B49] cursor-pointer disabled:opacity-50"
                        >
                          <Send className="w-3.5 h-3.5" aria-hidden="true" />
                          {replyBusyCaseId === c.id ? 'Sending...' : 'Reply'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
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

      <SiteFooter className="pb-6 md:pb-0" />
    </div>
  );
}
