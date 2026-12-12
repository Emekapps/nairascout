import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import {
  createSellerDraftListing,
  getNairaScoutSnapshot,
  publishSellerListingById,
} from '@/lib/nairascout-store';

// NS-SEL-002, NS-SEL-006 & NS-UI-337: Seller listing creation (Save Draft or immediate Publish with VERIFIED gate)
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
    const draft = await createSellerDraftListing(identity.userId, {
      title: String(body.title || ''),
      shortDescription:
        typeof body.shortDescription === 'string' ? body.shortDescription : null,
      category: String(body.category || 'Fashion & Apparel'),
      subcategory: typeof body.subcategory === 'string' ? body.subcategory : null,
      brand: typeof body.brand === 'string' ? body.brand : null,
      modelNumber: typeof body.modelNumber === 'string' ? body.modelNumber : null,
      condition: typeof body.condition === 'string' ? body.condition : undefined,
      structuredSpecs: Array.isArray(body.structuredSpecs) ? body.structuredSpecs : undefined,
      priceNaira: Number(body.priceNaira || 0),
      deliveryFeeNaira: Number(body.deliveryFeeNaira || 0),
      stock: Number(body.stock ?? 1),
      lowStockThreshold:
        body.lowStockThreshold !== undefined ? Number(body.lowStockThreshold) : undefined,
      description: String(body.description || ''),
      imageUrls: Array.isArray(body.imageUrls) ? body.imageUrls : undefined,
      videoLinks: Array.isArray(body.videoLinks) ? body.videoLinks : undefined,
      deliveryCoverage:
        body.deliveryCoverage && typeof body.deliveryCoverage === 'object'
          ? body.deliveryCoverage
          : undefined,
      returnPolicyTemplate:
        typeof body.returnPolicyTemplate === 'string' ? body.returnPolicyTemplate : undefined,
      returnPolicyCustomNote:
        typeof body.returnPolicyCustomNote === 'string' ? body.returnPolicyCustomNote : null,
      warrantyTemplate:
        typeof body.warrantyTemplate === 'string' ? body.warrantyTemplate : undefined,
      warrantyDuration:
        typeof body.warrantyDuration === 'string' ? body.warrantyDuration : null,
    });

    const publishNow = body.publishNow === true;
    const listing = publishNow
      ? await publishSellerListingById(identity.userId, draft.id)
      : draft;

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
      { error: err instanceof Error && err.message ? err.message : 'Failed to save listing.' },
      { status: 400 }
    );
  }
}
