import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import {
  activateSellerOnboarding,
  getNairaScoutSnapshot,
  saveSellerRegistrationDraft,
  SellerClassification,
  SellerPlanId,
  VerificationDocumentType,
} from '@/lib/nairascout-store';

// NS-SEL-011: Save or clear partial Seller registration draft across sessions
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
    const draft =
      body?.draft && typeof body.draft === 'object' && !Array.isArray(body.draft)
        ? (body.draft as Record<string, unknown>)
        : null;
    const saved = await saveSellerRegistrationDraft(identity.userId, draft);
    return NextResponse.json({
      ok: true,
      savedAt: saved.savedAt,
      snapshot: await getNairaScoutSnapshot(identity.userId),
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Failed to save registration draft.' }, { status: 400 });
  }
}

// NS-SEL-001, NS-SEL-010..035 & NS-VER-001: Seller capability activation & classification-aware SELLER verification initiation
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
    if (body?.action === 'save_draft') {
      const draft =
        body?.draft && typeof body.draft === 'object' && !Array.isArray(body.draft)
          ? (body.draft as Record<string, unknown>)
          : null;
      const saved = await saveSellerRegistrationDraft(identity.userId, draft);
      return NextResponse.json({
        ok: true,
        savedAt: saved.savedAt,
        snapshot: await getNairaScoutSnapshot(identity.userId),
      });
    }

    const rawClassification = String(body.sellerClassification || '');
    const sellerClassification: SellerClassification | undefined =
      rawClassification === 'INDIVIDUAL' ||
      rawClassification === 'BUSINESS_NAME' ||
      rawClassification === 'LLC'
        ? rawClassification
        : undefined;

    const seller = await activateSellerOnboarding(identity.userId, {
      sellerType:
        sellerClassification === 'INDIVIDUAL'
          ? 'INDIVIDUAL'
          : sellerClassification
            ? 'BUSINESS'
            : body.sellerType === 'BUSINESS'
              ? 'BUSINESS'
              : 'INDIVIDUAL',
      sellerClassification,
      legalFirstName: body.legalFirstName ? String(body.legalFirstName) : undefined,
      legalLastName: body.legalLastName ? String(body.legalLastName) : undefined,
      country: body.country ? String(body.country) : undefined,
      sellerState: body.sellerState ? String(body.sellerState) : undefined,
      sellerLga: body.sellerLga ? String(body.sellerLga) : undefined,
      authorisedRepName: body.authorisedRepName ? String(body.authorisedRepName) : undefined,
      authorisedRepContact: body.authorisedRepContact
        ? String(body.authorisedRepContact)
        : undefined,
      sellerName: String(body.sellerName || ''),
      logoUrl: typeof body.logoUrl === 'string' ? body.logoUrl : null,
      description: String(body.description || ''),
      businessCategory: String(body.businessCategory || 'Fashion & Apparel'),
      businessRegNumber: body.businessRegNumber ? String(body.businessRegNumber) : undefined,
      businessAddress: body.businessAddress ? String(body.businessAddress) : undefined,
      businessContactEmail: body.businessContactEmail
        ? String(body.businessContactEmail)
        : undefined,
      businessContactPhone: body.businessContactPhone
        ? String(body.businessContactPhone)
        : undefined,
      planId: (body.planId || 'starter') as SellerPlanId,
      documentType: body.documentType
        ? (String(body.documentType) as VerificationDocumentType)
        : undefined,
      evidencePaths: Array.isArray(body.evidencePaths)
        ? body.evidencePaths.map(String)
        : [],
      termsAccepted: Boolean(body.termsAccepted),
    });

    return NextResponse.json({
      ok: true,
      seller,
      snapshot: await getNairaScoutSnapshot(identity.userId),
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Seller onboarding failed.' }, { status: 400 });
  }
}
