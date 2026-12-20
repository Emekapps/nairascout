import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import { formatPostgresError } from '@/lib/db';
import {
  getNairaScoutSnapshot,
  publishSellerListingById,
} from '@/lib/nairascout-store';

// NS-SEL-003 & NS-VER-002: Fail-secure listing publication (requires SELLER VERIFIED & subscription plan caps)
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const listing = await publishSellerListingById(identity.userId, id);
    return NextResponse.json({
      ok: true,
      listing,
      snapshot: await getNairaScoutSnapshot(identity.userId),
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    const formatted = formatPostgresError(err);
    console.error('[POST /api/seller/listings/[id]/publish] Failed:', formatted.summary, err);
    return NextResponse.json(
      { error: formatted.message || 'Failed to publish listing.' },
      { status: 400 }
    );
  }
}
