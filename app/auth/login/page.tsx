import { LoginForm } from '@/components/AuthForms';

export const dynamic = 'force-dynamic';

interface LoginPageProps {
  searchParams: Promise<{ error?: string; reason?: string; next?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath =
    params.next && params.next.startsWith('/') && !params.next.startsWith('//')
      ? params.next
      : null;
  return (
    <LoginForm
      initialError={params.error ?? null}
      reason={params.reason ?? null}
      nextPath={nextPath}
    />
  );
}
