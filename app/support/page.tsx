import { loadServerPageSnapshot } from '@/lib/page-snapshot';
import {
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
  const snapshot = await loadServerPageSnapshot();
  let initialCases: SupportCase[] = snapshot.supportCases;
  if (snapshot.authenticated && snapshot.activeScout?.id) {
    try {
      initialCases = await getSupportCasesWithMessagesForActor(snapshot.activeScout.id);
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
