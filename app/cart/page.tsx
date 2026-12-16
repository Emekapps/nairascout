import { redirect } from 'next/navigation';
import { loadServerPageSnapshot } from '@/lib/page-snapshot';
import {
  getActiveCheckoutSessionForActor,
  getBuyerAddressesForActor,
  getCartForActor,
} from '@/lib/nairascout-store';
import CartView from '@/components/orders/CartView';

export const dynamic = 'force-dynamic';

// NS-PRD10-006..010: Protected Multi-Seller Shopping Cart & Checkout Session Page
export default async function CartPage() {
  const snapshot = await loadServerPageSnapshot();
  if (!snapshot.authenticated || !snapshot.activeScout) {
    redirect('/auth/login?next=/cart');
  }

  const userId = snapshot.activeScout.userId;
  const [cart, addresses, activeSession] = await Promise.all([
    getCartForActor(userId),
    getBuyerAddressesForActor(userId),
    getActiveCheckoutSessionForActor(userId),
  ]);

  return (
    <CartView
      initialSnapshot={snapshot}
      initialCart={cart}
      initialAddresses={addresses}
      initialCheckoutSession={activeSession}
    />
  );
}
