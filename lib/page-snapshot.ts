import { cookies } from 'next/headers';
import { extractSessionIdentityFromRequest } from '@/lib/auth/session';
import { formatPostgresError, isPostgresConfigured } from '@/lib/db';
import {
  buildOfflineGuestSnapshot,
  ensureUserProvisionedInDb,
  getNairaScoutSnapshot,
  type NairaScoutSnapshot,
} from '@/lib/nairascout-store';

// NS-UI-310: Shared server page snapshot loader for dedicated App Router pages
export async function loadServerPageSnapshot(options?: {
  referralEventQuery?: string | null;
  referralScoutUsername?: string | null;
}): Promise<NairaScoutSnapshot> {
  const explicitRefEvent = options?.referralEventQuery || null;
  let onboardingRefEvent = explicitRefEvent;
  let refScout = options?.referralScoutUsername || null;

  try {
    const cookieStore = await cookies();
    onboardingRefEvent = explicitRefEvent || cookieStore.get('ns_ref_event')?.value || null;
    refScout = refScout || cookieStore.get('ns_ref_scout')?.value || null;
  } catch {
    // Ignore cookie store read errors
  }

  const identity = await extractSessionIdentityFromRequest();

  if (identity && isPostgresConfigured()) {
    try {
      await ensureUserProvisionedInDb(identity, {
        referralEventId: onboardingRefEvent,
        referralScoutUsername: refScout,
      });
    } catch (err) {
      console.error('[loadServerPageSnapshot] PostgreSQL provisioning failed:', formatPostgresError(err), err);
    }
  }

  try {
    return await getNairaScoutSnapshot(identity?.userId ?? null, explicitRefEvent);
  } catch (err) {
    console.error('[loadServerPageSnapshot] getNairaScoutSnapshot failed:', formatPostgresError(err), err);
    if (identity?.userId) {
      try {
        return await getNairaScoutSnapshot(null, explicitRefEvent);
      } catch (guestErr) {
        console.error(
          '[loadServerPageSnapshot] Guest fallback failed:',
          formatPostgresError(guestErr),
          guestErr
        );
      }
    }
    return buildOfflineGuestSnapshot();
  }
}
