import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AlertTriangle, ArrowLeft } from '@/components/icons';
import { getReferralEventDestinationById } from '@/lib/nairascout-store';

export const dynamic = 'force-dynamic';

interface ReferralRedirectPageProps {
  params: Promise<{ referralEventId: string }>;
}

// NS-UI-023 & NS-PRD12-009: Route /r/[referralEventId] (UUID or external token) to /products/[id]?ref=[referralEventId]
export default async function ReferralRedirectPage({ params }: ReferralRedirectPageProps) {
  const { referralEventId } = await params;
  const decodedId = decodeURIComponent(referralEventId);
  const destination = await getReferralEventDestinationById(decodedId).catch(() => null);

  if (destination?.productListingId) {
    const query = new URLSearchParams({ ref: decodedId });
    if (destination.senderHandle) {
      query.set('refScout', destination.senderHandle);
    }
    redirect(`/products/${encodeURIComponent(destination.productListingId)}?${query.toString()}`);
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
      <div className="bg-card border border-border rounded-2xl max-w-md w-full p-8 text-center space-y-4">
        <AlertTriangle className="w-8 h-8 text-amber-600 dark:text-amber-400 mx-auto" aria-hidden="true" />
        <h1 className="font-sans text-xl font-bold text-foreground">
          Referral Link Unavailable
        </h1>
        <p className="text-sm text-muted-foreground">
          This product referral link is invalid, expired, or no longer available. You can still
          browse all active products directly on Nairascout.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl bg-[#2E5339] text-[#FFFFFF] dark:bg-[#3A6B49] dark:text-[#FFFFFF]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Browse Marketplace
        </Link>
      </div>
    </div>
  );
}
