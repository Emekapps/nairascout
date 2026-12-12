import { renderAdminPage } from '../_loader';

export const dynamic = 'force-dynamic';

export default async function AdminListingsPage() {
  return renderAdminPage('listings');
}
