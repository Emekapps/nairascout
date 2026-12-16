import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import {
  createBuyerAddressForActor,
  deleteBuyerAddressForActor,
  getBuyerAddressesForActor,
  getNairaScoutSnapshot,
  updateBuyerAddressForActor,
} from '@/lib/nairascout-store';

// NS-PRD10-003: Buyer Nigerian Delivery Address Book CRUD (max 5 addresses)
export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const addresses = await getBuyerAddressesForActor(identity.userId);
    return NextResponse.json({ addresses });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not load delivery addresses.' }, { status: 500 });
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
    const address = await createBuyerAddressForActor(identity.userId, {
      label: typeof body?.label === 'string' ? body.label : undefined,
      recipientName: String(body?.recipientName || ''),
      phone: String(body?.phone || ''),
      addressLine1: String(body?.addressLine1 || ''),
      addressLine2: typeof body?.addressLine2 === 'string' ? body.addressLine2 : null,
      city: String(body?.city || ''),
      state: String(body?.state || ''),
      lga: String(body?.lga || ''),
      landmark: typeof body?.landmark === 'string' ? body.landmark : null,
      isDefault: Boolean(body?.isDefault),
    });

    const [addresses, snapshot] = await Promise.all([
      getBuyerAddressesForActor(identity.userId),
      getNairaScoutSnapshot(identity.userId),
    ]);

    return NextResponse.json({ address, addresses, snapshot }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not save delivery address.' }, { status: 400 });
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
    const addressId = String(body?.id || body?.addressId || '');
    const address = await updateBuyerAddressForActor(identity.userId, addressId, {
      label: typeof body?.label === 'string' ? body.label : undefined,
      recipientName: String(body?.recipientName || ''),
      phone: String(body?.phone || ''),
      addressLine1: String(body?.addressLine1 || ''),
      addressLine2: typeof body?.addressLine2 === 'string' ? body.addressLine2 : null,
      city: String(body?.city || ''),
      state: String(body?.state || ''),
      lga: String(body?.lga || ''),
      landmark: typeof body?.landmark === 'string' ? body.landmark : null,
      isDefault: Boolean(body?.isDefault),
    });

    const [addresses, snapshot] = await Promise.all([
      getBuyerAddressesForActor(identity.userId),
      getNairaScoutSnapshot(identity.userId),
    ]);

    return NextResponse.json({ address, addresses, snapshot });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not update delivery address.' }, { status: 400 });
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
    let addressId = req.nextUrl.searchParams.get('id') || '';
    if (!addressId) {
      try {
        const body = await req.json();
        addressId = String(body?.id || body?.addressId || '');
      } catch {
        // Optional body when query param is omitted
      }
    }

    const addresses = await deleteBuyerAddressForActor(identity.userId, addressId);
    const snapshot = await getNairaScoutSnapshot(identity.userId);
    return NextResponse.json({ addresses, snapshot });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not delete delivery address.' }, { status: 400 });
  }
}
