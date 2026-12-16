import { loadServerPageSnapshot } from '@/lib/page-snapshot';
import { getPublishedPlatformPolicies } from '@/lib/nairascout-store';
import ProgrammeRulesView from '@/components/trust/ProgrammeRulesView';

export const dynamic = 'force-dynamic';

// NS-UI-332: Dedicated Program Guide route (/guide)
export default async function GuidePage({
  searchParams,
}: {
  searchParams: Promise<{ policy?: string }>;
}) {
  const params = await searchParams;
  const snapshot = await loadServerPageSnapshot();
  const policies = await getPublishedPlatformPolicies().catch(() => snapshot.platformPolicies ?? []);

  return (
    <ProgrammeRulesView
      initialPolicies={policies}
      initialSnapshot={snapshot}
      initialPolicySlug={params.policy || 'programme-rules'}
    />
  );
}
