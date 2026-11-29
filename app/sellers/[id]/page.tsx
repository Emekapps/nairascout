import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { extractSessionIdentityFromRequest } from '@/lib/auth/session';
import { formatPostgresError, isPostgresConfigured } from '@/lib/db';
import {
  ensureUserProvisionedInDb,
  getNairaScoutSnapshot,
  getPublicSellerProfile,
} from '@/lib/nairascout-store';
import SellerPublicProfileView from '@/components/seller/SellerPublicProfileView';

export const dynamic = 'force-dynamic';

interface SellerProfilePageProps {
  params: Promise<{ id: string }>;
}

// NS-UI-344: Public Seller Business Profile route (/sellers/[id])
export default async function SellerProfilePage({ params }: SellerProfilePageProps) {
  const { id } = await params;
  const sellerProfileId = decodeURIComponent(id);
  const cookieStore = await cookies();
  const identity = await extractSessionIdentityFromRequest();

  if (identity && isPostgresConfigured()) {
    try {
      await ensureUserProvisionedInDb(identity, {
        referralEventId: cookieStore.get('ns_ref_event')?.value || null,
        referralScoutUsername: cookieStore.get('ns_ref_scout')?.value || null,
      });
    } catch (err) {
      console.error(
        '[SellerProfilePage] PostgreSQL provisioning failed:',
        formatPostgresError(err),
        err
      );
    }
  }

  const [snapshot, profileData] = await Promise.all([
    getNairaScoutSnapshot(identity?.userId ?? null),
    getPublicSellerProfile(sellerProfileId),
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
