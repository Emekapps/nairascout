import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import {
  getNairaScoutSnapshot,
  updateSellerListingById,
  withdrawSellerListingById,
} from '@/lib/nairascout-store';

// NS-SEL-074: Edit listing details (price, stock, copy, media) without consuming monthly publication quota
export async function PATCH(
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
    const body = await req.json();
    const listing = await updateSellerListingById(identity.userId, id, {
      title: body.title !== undefined ? String(body.title) : undefined,
      category: body.category !== undefined ? String(body.category) : undefined,
      priceNaira: body.priceNaira !== undefined ? Number(body.priceNaira) : undefined,
      deliveryFeeNaira:
        body.deliveryFeeNaira !== undefined ? Number(body.deliveryFeeNaira) : undefined,
      stock: body.stock !== undefined ? Number(body.stock) : undefined,
      description: body.description !== undefined ? String(body.description) : undefined,
      imageUrls: Array.isArray(body.imageUrls) ? body.imageUrls.map(String) : undefined,
      videoLinks: Array.isArray(body.videoLinks) ? body.videoLinks : undefined,
    });

    return NextResponse.json({
      ok: true,
      listing,
      snapshot: await getNairaScoutSnapshot(identity.userId),
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Failed to update listing.' }, { status: 400 });
  }
}

// NS-SEL-073: Withdraw published listing early (never refunds monthly publication allowance)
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
    const body = await req.json();
    const action = String(body?.action || '');

    if (action !== 'withdraw') {
      return NextResponse.json({ error: 'Unsupported listing action.' }, { status: 400 });
    }

    const listing = await withdrawSellerListingById(identity.userId, id);
    return NextResponse.json({
      ok: true,
      listing,
      snapshot: await getNairaScoutSnapshot(identity.userId),
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Failed to withdraw listing.' }, { status: 400 });
  }
}
