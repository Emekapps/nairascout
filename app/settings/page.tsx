import { loadServerPageSnapshot } from '@/lib/page-snapshot';
import SettingsView from '@/components/SettingsView';

export const dynamic = 'force-dynamic';

interface SettingsPageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const params = await searchParams;
  const initialSnapshot = await loadServerPageSnapshot();
  return <SettingsView initialSnapshot={initialSnapshot} initialTab={params.tab} />;
}
