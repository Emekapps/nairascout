import { loadServerPageSnapshot } from '@/lib/page-snapshot';
import ClosureView from '@/components/ClosureView';

export const dynamic = 'force-dynamic';

export default async function SettingsClosurePage() {
  const initialSnapshot = await loadServerPageSnapshot();
  return <ClosureView initialSnapshot={initialSnapshot} />;
}
