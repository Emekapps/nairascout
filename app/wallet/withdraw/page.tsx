// NS-UI-310 & NS-WAL-010: Dedicated single-job Withdrawal Request page (/wallet/withdraw)
import { loadServerPageSnapshot } from '@/lib/page-snapshot';
import DedicatedAppView from '@/components/DedicatedAppView';

export const dynamic = 'force-dynamic';

export default async function WalletWithdrawPage() {
  const initialSnapshot = await loadServerPageSnapshot();
  return <DedicatedAppView initialSnapshot={initialSnapshot} section="wallet-withdraw" />;
}
