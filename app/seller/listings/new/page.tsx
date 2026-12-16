import { loadServerPageSnapshot } from '@/lib/page-snapshot';
import CreateListingWizard from '@/components/seller/CreateListingWizard';

export const dynamic = 'force-dynamic';

export default async function NewSellerListingPage() {
  const initialSnapshot = await loadServerPageSnapshot();
  return <CreateListingWizard initialSnapshot={initialSnapshot} />;
}
