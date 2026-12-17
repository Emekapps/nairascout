// NS-PRD11-004 (B2): Read-only server route for shareable external Scouts List invitation links
import { extractSessionIdentityFromRequest } from '@/lib/auth/session';
import { getExternalInvitePreviewByToken } from '@/lib/nairascout-store';
import ExternalInviteView from '@/components/network/ExternalInviteView';

export const dynamic = 'force-dynamic';

interface ExternalInvitePageProps {
  params: Promise<{ token: string }>;
}

export default async function ExternalInvitePage({ params }: ExternalInvitePageProps) {
  const { token } = await params;
  const decodedToken = decodeURIComponent(token || '').trim();
  const identity = await extractSessionIdentityFromRequest();

  let invite = null;
  if (decodedToken) {
    try {
      invite = await getExternalInvitePreviewByToken(decodedToken, identity?.userId ?? null);
    } catch {
      invite = null;
    }
  }

  return (
    <ExternalInviteView
      invite={invite}
      isAuthenticated={Boolean(identity?.userId)}
      token={decodedToken}
    />
  );
}
