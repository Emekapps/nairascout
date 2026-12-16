import { cookies } from 'next/headers';
import { extractSessionIdentityFromRequest } from '@/lib/auth/session';
import { formatPostgresError, isPostgresConfigured } from '@/lib/db';
import {
  ensureUserProvisionedInDb,
  getNairaScoutSnapshot,
  getSupportCasesWithMessagesForActor,
  type SupportCase,
} from '@/lib/nairascout-store';
import SupportView from '@/components/trust/SupportView';

export const dynamic = 'force-dynamic';

// NS-UI-331 & NS-PRD10-021: Dedicated Support & Appeal Case route (/support)
export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const sp = await searchParams;
  const cookieStore = await cookies();
  const identity = await extractSessionIdentityFromRequest();

  if (identity && isPostgresConfigured()) {
    try {
      await ensureUserProvisionedInDb(identity, {
        referralEventId: cookieStore.get('ns_ref_event')?.value || null,
        referralScoutUsername: cookieStore.get('ns_ref_scout')?.value || null,
      });
    } catch (err) {
      console.error('[SupportPage] PostgreSQL provisioning failed:', formatPostgresError(err), err);
    }
  }

  const snapshot = await getNairaScoutSnapshot(identity?.userId ?? null);
  let initialCases: SupportCase[] = snapshot.supportCases;
  if (identity) {
    try {
      initialCases = await getSupportCasesWithMessagesForActor(identity.userId);
    } catch {
      initialCases = snapshot.supportCases;
    }
  }

  return (
    <SupportView
      initialSnapshot={snapshot}
      initialOrderId={sp.orderId ? String(sp.orderId) : ''}
      initialCases={initialCases}
    />
  );
}
