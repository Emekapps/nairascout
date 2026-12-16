import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import type { DeliveryAddressInput, DeliveryMethod } from '@/lib/buyer-commerce';
import {
  confirmCheckoutSessionForActor,
  createOrRefreshCheckoutSessionForActor,
  getActiveCheckoutSessionForActor,
  getCartForActor,
  getNairaScoutSnapshot,
} from '@/lib/nairascout-store';

// NS-PRD10-007: DB-backed Checkout Sessions (30-min inactivity expiry & 7-day referral attribution protection)
export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const sessionId = req.nextUrl.searchParams.get('id');
    const session = await getActiveCheckoutSessionForActor(identity.userId, sessionId);
    return NextResponse.json({ session });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not load checkout session.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const action = String(body?.action || 'create');
    const deliveryMethod: DeliveryMethod | undefined =
      body?.deliveryMethod === 'PICKUP'
        ? 'PICKUP'
        : body?.deliveryMethod === 'DELIVERY'
          ? 'DELIVERY'
          : undefined;
    const inlineAddress =
      body?.inlineAddress && typeof body.inlineAddress === 'object'
        ? (body.inlineAddress as DeliveryAddressInput)
        : null;

    if (action === 'confirm') {
      const result = await confirmCheckoutSessionForActor(identity.userId, {
        sessionId: String(body?.sessionId || ''),
        deliveryMethod,
        addressId:
          body?.addressId !== undefined
            ? body.addressId
              ? String(body.addressId)
              : null
            : undefined,
        inlineAddress,
        allowDirectFallback: Boolean(body?.allowDirectFallback),
      });

      const [cart, snapshot] = await Promise.all([
        getCartForActor(identity.userId),
        getNairaScoutSnapshot(identity.userId),
      ]);
      return NextResponse.json({
        ok: true,
        orderGroupId: result.orderGroupId,
        orders: result.orders,
        cart,
        snapshot,
      });
    }

    const session = await createOrRefreshCheckoutSessionForActor(identity.userId, {
      source: body?.source === 'direct_buy' ? 'direct_buy' : 'cart',
      productListingId: body?.productListingId ? String(body.productListingId) : undefined,
      quantity: body?.quantity !== undefined ? Number(body.quantity) : undefined,
      selectedVariantLabel:
        typeof body?.selectedVariantLabel === 'string' ? body.selectedVariantLabel : null,
      referralEventId: body?.referralEventId ? String(body.referralEventId) : null,
      allowDirectFallback: Boolean(body?.allowDirectFallback),
      deliveryMethod,
      addressId: body?.addressId ? String(body.addressId) : null,
      inlineAddress,
    });

    return NextResponse.json({ session });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not process checkout session.' }, { status: 400 });
  }
}
