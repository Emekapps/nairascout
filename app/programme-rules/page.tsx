import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

// NS-UI-332: Redirect legacy /programme-rules deep links cleanly to /guide
export default async function ProgrammeRulesRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ policy?: string }>;
}) {
  const params = await searchParams;
  if (params.policy) {
    redirect(`/guide?policy=${encodeURIComponent(params.policy)}`);
  }
  redirect('/guide');
}
