import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import {
  deleteSellerDraftListingById,
  getNairaScoutSnapshot,
  updateSellerListingById,
  withdrawSellerListingById,
} from '@/lib/nairascout-store';

// NS-SEL-074 & NS-PRD8-017: Edit listing details (price, stock, availability, copy, media) without consuming monthly publication quota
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
      shortDescription:
        body.shortDescription !== undefined
          ? body.shortDescription === null
            ? null
            : String(body.shortDescription)
          : undefined,
      category: body.category !== undefined ? String(body.category) : undefined,
      subcategory:
        body.subcategory !== undefined
          ? body.subcategory === null
            ? null
            : String(body.subcategory)
          : undefined,
      brand:
        body.brand !== undefined ? (body.brand === null ? null : String(body.brand)) : undefined,
      modelNumber:
        body.modelNumber !== undefined
          ? body.modelNumber === null
            ? null
            : String(body.modelNumber)
          : undefined,
      condition:
        body.condition !== undefined
          ? body.condition === null
            ? null
            : String(body.condition)
          : undefined,
      structuredSpecs: Array.isArray(body.structuredSpecs) ? body.structuredSpecs : undefined,
      priceNaira: body.priceNaira !== undefined ? Number(body.priceNaira) : undefined,
      deliveryFeeNaira:
        body.deliveryFeeNaira !== undefined ? Number(body.deliveryFeeNaira) : undefined,
      stock: body.stock !== undefined ? Number(body.stock) : undefined,
      lowStockThreshold:
        body.lowStockThreshold !== undefined ? Number(body.lowStockThreshold) : undefined,
      availabilityOverride:
        body.availabilityOverride === 'AUTO' ||
        body.availabilityOverride === 'TEMPORARILY_UNAVAILABLE' ||
        body.availabilityOverride === 'DISCONTINUED'
          ? body.availabilityOverride
          : undefined,
      description: body.description !== undefined ? String(body.description) : undefined,
      imageUrls: Array.isArray(body.imageUrls) ? body.imageUrls.map(String) : undefined,
      videoLinks: Array.isArray(body.videoLinks) ? body.videoLinks : undefined,
      deliveryCoverage:
        body.deliveryCoverage !== undefined && typeof body.deliveryCoverage === 'object'
          ? body.deliveryCoverage
          : undefined,
      returnPolicyTemplate:
        body.returnPolicyTemplate !== undefined
          ? body.returnPolicyTemplate === null
            ? null
            : String(body.returnPolicyTemplate)
          : undefined,
      returnPolicyCustomNote:
        body.returnPolicyCustomNote !== undefined
          ? body.returnPolicyCustomNote === null
            ? null
            : String(body.returnPolicyCustomNote)
          : undefined,
      warrantyTemplate:
        body.warrantyTemplate !== undefined
          ? body.warrantyTemplate === null
            ? null
            : String(body.warrantyTemplate)
          : undefined,
      warrantyDuration:
        body.warrantyDuration !== undefined
          ? body.warrantyDuration === null
            ? null
            : String(body.warrantyDuration)
          : undefined,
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
    return NextResponse.json(
      { error: err instanceof Error && err.message ? err.message : 'Failed to update listing.' },
      { status: 400 }
    );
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

// NS-PRD8-012 (8.12.4): Safe Delete Draft exclusively for DRAFT listings with zero orders or referrals
export async function DELETE(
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
    const result = await deleteSellerDraftListingById(identity.userId, id);
    return NextResponse.json({
      ok: true,
      deletedId: result.deletedId,
      snapshot: await getNairaScoutSnapshot(identity.userId),
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: err instanceof Error && err.message ? err.message : 'Failed to delete draft.' },
      { status: 400 }
    );
  }
}
