import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import {
  clearCartForActor,
  getCartForActor,
  getNairaScoutSnapshot,
  removeCartItemForActor,
  upsertCartItemForActor,
} from '@/lib/nairascout-store';

// NS-PRD10-006: Server-Persisted Multi-Seller Shopping Cart API (/api/cart)
export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const cart = await getCartForActor(identity.userId);
    return NextResponse.json({ cart });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not load shopping cart.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json(
      { error: 'Please sign in to save items to your cart.', code: 'UNAUTHENTICATED' },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const cart = await upsertCartItemForActor(identity.userId, {
      productListingId: String(body?.productListingId || ''),
      quantity: body?.quantity !== undefined ? Number(body.quantity) : 1,
      selectedVariantLabel:
        typeof body?.selectedVariantLabel === 'string' ? body.selectedVariantLabel : null,
      referralEventId:
        body?.referralEventId !== undefined
          ? body.referralEventId
            ? String(body.referralEventId)
            : null
          : undefined,
      switchToDirect: Boolean(body?.switchToDirect),
      mode: body?.mode === 'set' ? 'set' : 'add',
    });

    const snapshot = await getNairaScoutSnapshot(identity.userId);
    return NextResponse.json({ cart, snapshot });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not update shopping cart.' }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const cart = await upsertCartItemForActor(identity.userId, {
      productListingId: String(body?.productListingId || ''),
      quantity: body?.quantity !== undefined ? Number(body.quantity) : 1,
      selectedVariantLabel:
        body?.selectedVariantLabel !== undefined
          ? body.selectedVariantLabel
            ? String(body.selectedVariantLabel)
            : null
          : undefined,
      referralEventId:
        body?.referralEventId !== undefined
          ? body.referralEventId
            ? String(body.referralEventId)
            : null
          : undefined,
      switchToDirect: Boolean(body?.switchToDirect),
      mode: 'set',
    });

    const snapshot = await getNairaScoutSnapshot(identity.userId);
    return NextResponse.json({ cart, snapshot });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not update cart item.' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    let itemId = req.nextUrl.searchParams.get('id') || '';
    if (!itemId) {
      try {
        const body = await req.json();
        itemId = String(body?.id || body?.cartItemId || body?.productListingId || '');
      } catch {
        // Clear entire cart when no ID supplied
      }
    }

    const cart = itemId
      ? await removeCartItemForActor(identity.userId, itemId)
      : await clearCartForActor(identity.userId);
    const snapshot = await getNairaScoutSnapshot(identity.userId);
    return NextResponse.json({ cart, snapshot });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not update shopping cart.' }, { status: 400 });
  }
}
