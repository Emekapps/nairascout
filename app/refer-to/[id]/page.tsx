import Link from 'next/link';
import { ArrowLeft, Package } from '@/components/icons';
import { extractSessionIdentityFromRequest } from '@/lib/auth/session';
import { formatPostgresError, isPostgresConfigured } from '@/lib/db';
import { ensureUserProvisionedInDb, getNairaScoutSnapshot } from '@/lib/nairascout-store';
import ReferToPageView from '@/components/referrals/ReferToPageView';

export const dynamic = 'force-dynamic';

interface ReferToPageProps {
  params: Promise<{ id: string }>;
}

// NS-UI-346 / NS-PRD9-013: Dedicated "Refer To" page opened from PDP / Seller Profile SHARE button
export default async function ReferToPage({ params }: ReferToPageProps) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  const identity = await extractSessionIdentityFromRequest();

  if (identity && isPostgresConfigured()) {
    try {
      await ensureUserProvisionedInDb(identity);
    } catch (err) {
      console.error('[ReferToPage] PostgreSQL provisioning failed:', formatPostgresError(err), err);
    }
  }

  const snapshot = await getNairaScoutSnapshot(identity?.userId ?? null);
  const product =
    snapshot.products.find((p) => p.id === decodedId || p.productId === decodedId) ??
    snapshot.sellerListings.find((p) => p.id === decodedId || p.productId === decodedId) ??
    null;

  if (!product) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
        <div className="bg-card border border-border rounded-2xl max-w-md w-full p-8 text-center space-y-4">
          <Package className="w-8 h-8 text-muted-foreground mx-auto" aria-hidden="true" />
          <h1 className="font-sans text-xl font-bold text-foreground">
            Product Listing Unavailable
          </h1>
          <p className="text-sm text-muted-foreground">
            This listing may have expired, been withdrawn, or does not exist.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl bg-[#2E5339] text-[#FFFFFF] dark:bg-[#3A6B49] dark:text-[#FFFFFF]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Feed
          </Link>
        </div>
      </div>
    );
  }

  return <ReferToPageView initialSnapshot={snapshot} product={product} />;
}
