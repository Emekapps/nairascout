import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import { formatPostgresError } from '@/lib/db';
import {
  getNairaScoutSnapshot,
  updateSellerBusinessSettings,
} from '@/lib/nairascout-store';

// NS-BIZ-085: Update Seller Business Profile & Contact Settings (Business Owner / Business Admin)
export async function PATCH(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json(
      { error: 'Authentication required.', code: 'UNAUTHENTICATED' },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const seller = await updateSellerBusinessSettings(identity.userId, {
      sellerName: typeof body?.sellerName === 'string' ? body.sellerName : undefined,
      description: typeof body?.description === 'string' ? body.description : undefined,
      businessCategory:
        typeof body?.businessCategory === 'string' ? body.businessCategory : undefined,
      businessContactEmail:
        body?.businessContactEmail !== undefined
          ? body.businessContactEmail === null
            ? null
            : String(body.businessContactEmail)
          : undefined,
      businessContactPhone:
        body?.businessContactPhone !== undefined
          ? body.businessContactPhone === null
            ? null
            : String(body.businessContactPhone)
          : undefined,
      sellerState:
        body?.sellerState !== undefined
          ? body.sellerState === null
            ? null
            : String(body.sellerState)
          : undefined,
      sellerLga:
        body?.sellerLga !== undefined
          ? body.sellerLga === null
            ? null
            : String(body.sellerLga)
          : undefined,
      businessAddress:
        body?.businessAddress !== undefined
          ? body.businessAddress === null
            ? null
            : String(body.businessAddress)
          : undefined,
      authorisedRepName:
        body?.authorisedRepName !== undefined
          ? body.authorisedRepName === null
            ? null
            : String(body.authorisedRepName)
          : undefined,
      authorisedRepContact:
        body?.authorisedRepContact !== undefined
          ? body.authorisedRepContact === null
            ? null
            : String(body.authorisedRepContact)
          : undefined,
    });

    return NextResponse.json({
      ok: true,
      seller,
      snapshot: await getNairaScoutSnapshot(identity.userId),
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.statusCode }
      );
    }
    console.error('[PATCH /api/seller/settings] Failed:', formatPostgresError(err), err);
    return NextResponse.json(
      { error: 'Failed to update Seller business settings.' },
      { status: 400 }
    );
  }
}
