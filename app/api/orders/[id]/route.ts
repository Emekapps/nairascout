import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import type { DeliveryAddressInput } from '@/lib/buyer-commerce';
import {
  advanceOrderStatus,
  getBuyerOrderDetailForActor,
  getNairaScoutSnapshot,
  requestOrderAddressChangeForActor,
  respondToOrderAddressChangeForActor,
} from '@/lib/nairascout-store';

// NS-PRD10-012..017: Buyer Order Detail, Confirm Receipt, Open Dispute & Delivery Address Change Requests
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
    const detail = await getBuyerOrderDetailForActor(identity.userId, decodeURIComponent(id));
    if (!detail) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }
    return NextResponse.json(detail);
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not load order details.' }, { status: 500 });
  }
}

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
    const orderId = decodeURIComponent(id);
    const body = await req.json();
    const action = String(body?.action || '');

    if (action === 'confirm_receipt') {
      const order = await advanceOrderStatus(identity.userId, {
        orderId,
        nextStatus: 'Completed',
      });
      const [detail, snapshot] = await Promise.all([
        getBuyerOrderDetailForActor(identity.userId, orderId),
        getNairaScoutSnapshot(identity.userId),
      ]);
      return NextResponse.json({ ok: true, order, detail, snapshot });
    }

    if (action === 'open_dispute') {
      const order = await advanceOrderStatus(identity.userId, {
        orderId,
        nextStatus: 'Disputed',
      });
      const [detail, snapshot] = await Promise.all([
        getBuyerOrderDetailForActor(identity.userId, orderId),
        getNairaScoutSnapshot(identity.userId),
      ]);
      return NextResponse.json({ ok: true, order, detail, snapshot });
    }

    if (action === 'request_address_change') {
      const requestRecord = await requestOrderAddressChangeForActor(identity.userId, {
        orderId,
        addressId: body?.addressId ? String(body.addressId) : null,
        inlineAddress:
          body?.inlineAddress && typeof body.inlineAddress === 'object'
            ? (body.inlineAddress as DeliveryAddressInput)
            : null,
        reason: String(body?.reason || ''),
      });
      const [detail, snapshot] = await Promise.all([
        getBuyerOrderDetailForActor(identity.userId, orderId),
        getNairaScoutSnapshot(identity.userId),
      ]);
      return NextResponse.json({ ok: true, request: requestRecord, detail, snapshot }, { status: 201 });
    }

    if (action === 'respond_address_change') {
      const decision = body?.decision === 'APPROVED' ? 'APPROVED' : 'REJECTED';
      const requestRecord = await respondToOrderAddressChangeForActor(identity.userId, {
        requestId: String(body?.requestId || ''),
        decision,
        reviewerNote: typeof body?.reviewerNote === 'string' ? body.reviewerNote : null,
      });
      const [detail, snapshot] = await Promise.all([
        getBuyerOrderDetailForActor(identity.userId, orderId),
        getNairaScoutSnapshot(identity.userId),
      ]);
      return NextResponse.json({ ok: true, request: requestRecord, detail, snapshot });
    }

    return NextResponse.json({ error: 'Unknown order action.' }, { status: 400 });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not update order.' }, { status: 400 });
  }
}
