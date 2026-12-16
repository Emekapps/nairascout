import { notFound } from 'next/navigation';
import { loadServerPageSnapshot } from '@/lib/page-snapshot';
import { getPublicSellerProfile } from '@/lib/nairascout-store';
import SellerPublicProfileView from '@/components/seller/SellerPublicProfileView';

export const dynamic = 'force-dynamic';

interface SellerProfilePageProps {
  params: Promise<{ id: string }>;
}

// NS-UI-344: Public Seller Business Profile route (/sellers/[id])
export default async function SellerProfilePage({ params }: SellerProfilePageProps) {
  const { id } = await params;
  const sellerProfileId = decodeURIComponent(id);

  const [snapshot, profileData] = await Promise.all([
    loadServerPageSnapshot(),
    getPublicSellerProfile(sellerProfileId).catch((err) => {
      console.error('[SellerProfilePage] getPublicSellerProfile failed:', err);
      return null;
    }),
  ]);

  if (!profileData) {
    notFound();
  }

  return (
    <SellerPublicProfileView
      initialSnapshot={snapshot}
      seller={profileData.seller}
      listings={profileData.listings}
    />
  );
}
