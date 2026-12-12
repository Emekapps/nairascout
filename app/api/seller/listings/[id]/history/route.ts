import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import { extractSessionIdentityFromRequest } from '@/lib/auth/session';
import { getSellerListingHistory } from '@/lib/nairascout-store';

// NS-PRD8-018: Read append-only Listing History & Inventory Ledger for Seller owner or Platform Admin
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const result = await getSellerListingHistory(identity.userId, id);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Failed to load listing history.' }, { status: 400 });
  }
}
