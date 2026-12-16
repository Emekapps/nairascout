import { redirect } from 'next/navigation';
import { loadServerPageSnapshot } from '@/lib/page-snapshot';
import { listBuyerOrdersForActor } from '@/lib/nairascout-store';
import OrdersDashboardView from '@/components/orders/OrdersDashboardView';

export const dynamic = 'force-dynamic';

// NS-PRD10-011: Protected Buyer Order Dashboard (/orders)
export default async function OrdersPage() {
  const snapshot = await loadServerPageSnapshot();
  if (!snapshot.authenticated || !snapshot.activeScout) {
    redirect('/auth/login?next=/orders');
  }

  const ordersResult = await listBuyerOrdersForActor(snapshot.activeScout.userId, {
    limit: 20,
  });

  return (
    <OrdersDashboardView
      initialSnapshot={snapshot}
      initialOrdersResult={ordersResult}
    />
  );
}
