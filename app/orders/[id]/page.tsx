import Link from 'next/link';
import { redirect } from 'next/navigation';
import { loadServerPageSnapshot } from '@/lib/page-snapshot';
import {
  getBuyerAddressesForActor,
  getBuyerOrderDetailForActor,
} from '@/lib/nairascout-store';
import OrderDetailView from '@/components/orders/OrderDetailView';

export const dynamic = 'force-dynamic';

// NS-PRD10-012..017: Protected Buyer Order Detail Page (/orders/[id])
export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orderId = decodeURIComponent(id);
  const snapshot = await loadServerPageSnapshot();

  if (!snapshot.authenticated || !snapshot.activeScout) {
    redirect(`/auth/login?next=${encodeURIComponent(`/orders/${orderId}`)}`);
  }

  const [detail, addresses] = await Promise.all([
    getBuyerOrderDetailForActor(snapshot.activeScout.userId, orderId),
    getBuyerAddressesForActor(snapshot.activeScout.userId),
  ]);

  if (!detail) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-card border border-border rounded-2xl p-8 text-center space-y-4">
          <h1 className="font-sans text-xl font-bold text-foreground">Order Not Found</h1>
          <p className="text-xs text-muted-foreground">
            We could not find order <span className="font-semibold text-foreground">{orderId}</span>{' '}
            in your purchase history.
          </p>
          <div className="flex justify-center gap-2">
            <Link
              href="/orders"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#2E5339] text-white dark:bg-[#3A6B49]"
            >
              ← Back to My Orders
            </Link>
            <Link
              href="/"
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-border bg-background text-foreground"
            >
              Marketplace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <OrderDetailView
      initialSnapshot={snapshot}
      initialDetail={detail}
      initialAddresses={addresses}
    />
  );
}
