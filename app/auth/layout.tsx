import { SiteFooter } from '@/components/layout/SiteFooter';

// NS-UI-342: Global Footer visible across all /auth/* routes
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <div className="flex-1 flex flex-col">{children}</div>
      <SiteFooter className="pb-6 md:pb-0" />
    </div>
  );
}
