import { loadServerPageSnapshot } from '@/lib/page-snapshot';
import { getPublishedHelpArticles } from '@/lib/nairascout-store';
import HelpCentreView from '@/components/trust/HelpCentreView';

export const dynamic = 'force-dynamic';

// NS-FND-005: Public Help Centre & Knowledge Base route (/help)
export default async function HelpCentrePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; article?: string }>;
}) {
  const params = await searchParams;
  const [articles, snapshot] = await Promise.all([
    getPublishedHelpArticles().catch(() => []),
    loadServerPageSnapshot(),
  ]);

  return (
    <HelpCentreView
      initialArticles={articles}
      initialSnapshot={snapshot}
      initialQuery={params.q || ''}
      initialCategory={params.category || 'ALL'}
      initialArticleSlug={params.article || ''}
    />
  );
}
