import Link from 'next/link';
import { ArrowLeft, Package } from '@/components/icons';
import { loadServerPageSnapshot } from '@/lib/page-snapshot';
import ProductDetailView from '@/components/products/ProductDetailView';

export const dynamic = 'force-dynamic';

interface ProductPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ref?: string; refEvent?: string; refScout?: string }>;
}

// NS-UI-023 & NS-PRD10-005: Dedicated Product Detail Page (/products/[id]) with explicit referral context (no silent cookie fallback)
export default async function ProductDetailPage({ params, searchParams }: ProductPageProps) {
  const { id } = await params;
  const query = await searchParams;
  const explicitRefEvent = query.ref || query.refEvent || null;
  const snapshot = await loadServerPageSnapshot({
    referralEventQuery: explicitRefEvent,
    referralScoutUsername: query.refScout || null,
  });
  const refEvent = explicitRefEvent;
  const decodedId = decodeURIComponent(id);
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
            This product listing may have expired, been unpublished, or does not exist.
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

  const activeReferralEvent = refEvent
    ? (snapshot.referralsInbox.find(
        (r) =>
          (r.id === refEvent || r.referralToken === refEvent) &&
          r.productListingId === product.id
      ) ?? null)
    : null;

  return (
    <ProductDetailView
      initialSnapshot={snapshot}
      product={product}
      initialReferralEvent={activeReferralEvent}
    />
  );
}
