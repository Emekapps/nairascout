import { loadServerPageSnapshot } from '@/lib/page-snapshot';
import NotificationsView from '@/components/NotificationsView';

export const dynamic = 'force-dynamic';

export default async function NotificationsPage() {
  const initialSnapshot = await loadServerPageSnapshot();
  return <NotificationsView initialSnapshot={initialSnapshot} />;
}
