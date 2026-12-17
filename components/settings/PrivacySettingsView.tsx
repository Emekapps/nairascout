'use client';

// NS-UI-310, NS-UI-321 & NS-SCT-015: Dedicated Privacy Settings View
import { useState } from 'react';
import Link from 'next/link';
import { BellOff, CheckCircle2, Lock } from '@/components/icons';
import type { ProfileVisibility } from '@/lib/auth/rbac';
import type { InvitationPolicy, NairaScoutSnapshot } from '@/lib/nairascout-store';
import { UserIdentityRow } from '@/components/shared/UserIdentityRow';

interface PrivacySettingsViewProps {
  snapshot: NairaScoutSnapshot;
  onSnapshotUpdated: (next: NairaScoutSnapshot) => void;
}

export default function PrivacySettingsView({
  snapshot,
  onSnapshotUpdated,
}: PrivacySettingsViewProps) {
  const scout = snapshot.activeScout;

  const [profileVisibility, setProfileVisibility] = useState<ProfileVisibility>(
    scout?.profileVisibility || 'PRIVATE'
  );
  const [invitationPolicy, setInvitationPolicy] = useState<InvitationPolicy>(
    scout?.invitePolicy || 'EVERYONE'
  );
  const [muteReferrals, setMuteReferrals] = useState(scout?.muteReferrals ?? false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; message: string } | null>(null);

  if (!snapshot.authenticated || !scout) {
    return (
      <div className="bg-card border border-border rounded-2xl p-10 text-center space-y-3">
        <Lock className="w-8 h-8 text-foreground mx-auto" aria-hidden="true" />
        <h1 className="font-sans text-xl md:text-2xl font-bold text-foreground">
          Sign In to Manage Privacy Controls
        </h1>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Control profile visibility, Scouts List invitation permissions, referral muting, and
          blocked accounts once signed in.
        </p>
        <Link
          href="/auth/login"
          className="inline-block px-4 py-2 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const patchPrivacy = async (payload: Record<string, unknown>, okMsg: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', message: data.error || 'Could not save privacy settings.' });
        return;
      }
      if (data.snapshot) {
        onSnapshotUpdated(data.snapshot);
      }
      setFeedback({ type: 'ok', message: okMsg });
    } catch {
      setFeedback({ type: 'err', message: 'Network error while updating privacy preferences.' });
    } finally {
      setBusy(false);
    }
  };

  const handleUnmuteScout = async (targetUserId: string, username: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/nairascout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'NairaScout',
        },
        body: JSON.stringify({
          action: 'mute_scout',
          targetUserId,
          muted: false,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', message: data.error || 'Could not unmute Scout.' });
        return;
      }
      if (data.snapshot) {
        onSnapshotUpdated(data.snapshot);
      }
      setFeedback({ type: 'ok', message: `Notifications unmuted for @${username}.` });
    } catch {
      setFeedback({ type: 'err', message: 'Network error while updating mute preferences.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="font-sans text-xl md:text-2xl font-bold tracking-tight text-foreground">
          Privacy Controls
        </h1>
        <Link
          href="/settings"
          className="text-xs font-semibold text-foreground hover:underline shrink-0"
        >
          All Account Settings →
        </Link>
      </div>

      {feedback && (
        <div
          role="status"
          className={`p-3.5 rounded-xl border text-xs font-medium ${
            feedback.type === 'ok'
              ? 'bg-accent border-border text-accent-foreground'
              : 'bg-destructive/10 border-destructive/30 text-destructive'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Blocked Users Card at Top */}
      <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
        <h2 className="font-sans text-base font-bold text-foreground">
          Blocked Users ({snapshot.blockedUsers.length})
        </h2>
        <p className="text-xs text-muted-foreground">
          Blocked accounts cannot view your directory entry, send invitations, or refer products
          to you.
        </p>

        {snapshot.blockedUsers.length === 0 ? (
          <p className="text-xs text-muted-foreground py-2">You have not blocked any users.</p>
        ) : (
          <div className="divide-y divide-border">
            {snapshot.blockedUsers.map((b) => (
              <div key={b.userId} className="py-3 flex items-center justify-between gap-3">
                <UserIdentityRow
                  displayName={b.displayName}
                  username={b.username}
                  size="sm"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void patchPrivacy(
                      { section: 'unblock', targetUserId: b.userId },
                      `Unblocked @${b.username}.`
                    )
                  }
                  className="px-3 py-1.5 text-xs font-semibold border border-border rounded-lg text-foreground hover:bg-muted cursor-pointer"
                >
                  Unblock
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* NS-PRD11-011 (A2): Per-Scout Notification-Only Muted List */}
      <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <BellOff className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
          <h2 className="font-sans text-base font-bold text-foreground">
            Muted Scouts ({snapshot.mutedScouts?.length ?? 0})
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Muted Scouts remain in your Scouts List and can still deliver product shares, while
          referral and invitation notifications from them are silenced.
        </p>

        {!snapshot.mutedScouts || snapshot.mutedScouts.length === 0 ? (
          <p className="text-xs text-muted-foreground py-2">
            You have not muted notifications from any individual Scouts.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {snapshot.mutedScouts.map((m) => (
              <div key={m.userId} className="py-3 flex items-center justify-between gap-3">
                <UserIdentityRow
                  avatarUrl={m.avatarUrl}
                  displayName={m.displayName}
                  username={m.username}
                  size="sm"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleUnmuteScout(m.userId, m.username)}
                  className="px-3 py-1.5 text-xs font-semibold border border-border rounded-lg text-foreground hover:bg-muted cursor-pointer"
                >
                  Unmute
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void patchPrivacy(
            {
              section: 'privacy',
              invitationPolicy,
              muteReferrals,
              profileVisibility,
            },
            'Privacy and referral preferences saved.'
          );
        }}
        className="space-y-4"
      >
        <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
          <h2 className="font-sans text-base font-bold text-foreground">
            Scout Profile Visibility
          </h2>
          <div className="space-y-2.5">
            {(
              [
                {
                  value: 'PRIVATE',
                  label: 'Private (Default)',
                  desc: 'Hide optional bio, State/LGA and categories',
                },
                {
                  value: 'NETWORK_ONLY',
                  label: 'Scouts List Only',
                  desc: 'Share optional details with contacts',
                },
                {
                  value: 'PUBLIC',
                  label: 'Public Directory',
                  desc: 'Share optional details in Scouts search',
                },
              ] as const
            ).map((opt) => {
              const selected = profileVisibility === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setProfileVisibility(opt.value)}
                  aria-pressed={selected}
                  className={`w-full text-left rounded-xl p-3.5 flex items-start justify-between gap-3 transition-all cursor-pointer ${
                    selected
                      ? 'border-2 border-[#5C7C5D] bg-[#F2F6F2] dark:bg-[#1F2E24]'
                      : 'border border-[#E2DDD5] dark:border-[#2E3631] bg-background hover:bg-muted/40'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-sans text-sm font-bold text-foreground">{opt.label}</p>
                    <p className="font-sans text-xs text-muted-foreground mt-0.5">{opt.desc}</p>
                  </div>
                  {selected && (
                    <CheckCircle2
                      className="w-4 h-4 text-[#5C7C5D] dark:text-[#6E9470] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            Email address, phone number, Scouts List connections, referral ancestry, and wallet figures remain strictly private regardless of visibility mode.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
          <div>
            <h2 className="font-sans text-base font-bold text-foreground">
              Scouts List Invitation
            </h2>
            <p className="font-sans text-xs text-muted-foreground mt-0.5">
              Who can send you invitations?
            </p>
          </div>
          <div className="space-y-2.5">
            {(
              [
                {
                  value: 'EVERYONE',
                  label: 'Everyone',
                  desc: 'Any active Scout can invite you',
                },
                {
                  value: 'CONTACTS_ONLY',
                  label: 'Contacts Only',
                  desc: 'Only Scouts sharing a mutual contact',
                },
                {
                  value: 'NOBODY',
                  label: 'Nobody',
                  desc: 'Disable all incoming Scouts List invites',
                },
              ] as const
            ).map((opt) => {
              const selected = invitationPolicy === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setInvitationPolicy(opt.value)}
                  aria-pressed={selected}
                  className={`w-full text-left rounded-xl p-3.5 flex items-start justify-between gap-3 transition-all cursor-pointer ${
                    selected
                      ? 'border-2 border-[#5C7C5D] bg-[#F2F6F2] dark:bg-[#1F2E24]'
                      : 'border border-[#E2DDD5] dark:border-[#2E3631] bg-background hover:bg-muted/40'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-sans text-sm font-bold text-foreground">{opt.label}</p>
                    <p className="font-sans text-xs text-muted-foreground mt-0.5">{opt.desc}</p>
                  </div>
                  {selected && (
                    <CheckCircle2
                      className="w-4 h-4 text-[#5C7C5D] dark:text-[#6E9470] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-start gap-3 p-4 rounded-2xl border border-border bg-card cursor-pointer">
          <input
            type="checkbox"
            checked={muteReferrals}
            onChange={(e) => setMuteReferrals(e.target.checked)}
            className="mt-0.5 accent-[#2E5339]"
          />
          <div className="text-xs">
            <p className="font-semibold text-foreground">Mute Incoming Product Referrals</p>
            <p className="text-muted-foreground mt-0.5 leading-relaxed">
              When enabled, other Scouts cannot dispatch new product referral cards to your inbox.
              Your permanent ancestry links remain unaffected
            </p>
          </div>
        </label>

        <div className="pt-1">
          <button
            type="submit"
            disabled={busy}
            className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold text-primary-foreground bg-primary border border-primary-border rounded-xl hover:bg-primary/90 cursor-pointer disabled:opacity-50"
          >
            {busy ? 'Saving...' : 'Save Privacy Preferences'}
          </button>
        </div>
      </form>
    </div>
  );
}
