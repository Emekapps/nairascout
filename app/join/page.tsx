import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface JoinRedirectPageProps {
  searchParams: Promise<{ ref?: string | string[] }>;
}

// NS-BPG-009 (B9): Preserve Scout recruitment referral code via /join?ref=CODE -> /auth/register?refCode=CODE
export default async function JoinRedirectPage({ searchParams }: JoinRedirectPageProps) {
  const params = await searchParams;
  const raw = Array.isArray(params.ref) ? params.ref[0] : params.ref;
  const cleaned = (raw || '').trim().toUpperCase().slice(0, 24);
  if (cleaned) {
    redirect(`/auth/register?refCode=${encodeURIComponent(cleaned)}`);
  }
  redirect('/auth/register');
}
