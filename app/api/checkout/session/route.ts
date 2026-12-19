import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import type { DeliveryAddressInput, DeliveryMethod } from '@/lib/buyer-commerce';
import {
  cancelCheckoutSessionWithAttribution,
  findConflictingCheckoutForProducts,
  resumeCheckoutSessionWithAttribution,
} from '@/lib/attribution-service';
import { ensureCommerceTables } from '@/lib/db/commerce-schema';
import { requireDb } from '@/lib/db';
import {
  confirmCheckoutSessionForActor,
  createOrRefreshCheckoutSessionForActor,
  getActiveCheckoutSessionForActor,
  getCartForActor,
  getNairaScoutSnapshot,
} from '@/lib/nairascout-store';

// NS-PRD10-007 & NS-BPG-008: DB-backed Checkout Sessions (30-min inactivity expiry, 7-day referral attribution protection, explicit Resume/Cancel)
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

  let requestedProductListingId: string | undefined;

  try {
    const body = await req.json();
    const action = String(body?.action || 'create');
    requestedProductListingId = body?.productListingId
      ? String(body.productListingId)
      : undefined;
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

    if (action === 'cancel') {
      const db = requireDb();
      await ensureCommerceTables((q) => db.execute(q));
      const result = await cancelCheckoutSessionWithAttribution(
        db,
        identity.userId,
        String(body?.sessionId || ''),
        typeof body?.reason === 'string' && body.reason.trim()
          ? body.reason.trim()
          : 'Buyer explicitly cancelled checkout session'
      );
      return NextResponse.json({ ok: true, ...result });
    }

    if (action === 'resume') {
      const db = requireDb();
      await ensureCommerceTables((q) => db.execute(q));
      await resumeCheckoutSessionWithAttribution(
        db,
        identity.userId,
        String(body?.sessionId || '')
      );
      const session = await getActiveCheckoutSessionForActor(
        identity.userId,
        String(body?.sessionId || '')
      );
      return NextResponse.json({ ok: true, session });
    }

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
      productListingId: requestedProductListingId,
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
      if (err.code === 'ABANDONED_CHECKOUT_EXISTS') {
        try {
          const db = requireDb();
          await ensureCommerceTables((q) => db.execute(q));
          const productIds = requestedProductListingId ? [requestedProductListingId] : [];
          let conflictingSession = null;
          if (productIds.length > 0) {
            conflictingSession = await findConflictingCheckoutForProducts(
              db,
              identity.userId,
              productIds
            );
          } else {
            const cart = await getCartForActor(identity.userId).catch(() => null);
            const cartProductIds =
              cart?.items?.map((item) => item.productListingId).filter(Boolean) || [];
            if (cartProductIds.length > 0) {
              conflictingSession = await findConflictingCheckoutForProducts(
                db,
                identity.userId,
                cartProductIds
              );
            }
          }
          return NextResponse.json(
            { error: err.message, code: err.code, conflictingSession },
            { status: err.statusCode }
          );
        } catch {
          return NextResponse.json(
            { error: err.message, code: err.code },
            { status: err.statusCode }
          );
        }
      }
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not process checkout session.' }, { status: 400 });
  }
}
