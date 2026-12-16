import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import { extractSessionIdentityFromRequest } from '@/lib/auth/session';
import { listBuyerOrdersForActor } from '@/lib/nairascout-store';

// NS-PRD10-011: Buyer Order Dashboard (20-order cursor pagination, filters, strict Buyer redaction)
export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const sp = req.nextUrl.searchParams;
    const result = await listBuyerOrdersForActor(identity.userId, {
      cursor: sp.get('cursor'),
      limit: sp.get('limit') ? Number(sp.get('limit')) : 20,
      status: sp.get('status'),
      search: sp.get('search'),
      seller: sp.get('seller'),
      from: sp.get('from'),
      to: sp.get('to'),
      attribution: sp.get('attribution'),
    });

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not load orders.' }, { status: 500 });
  }
}
