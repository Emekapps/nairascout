import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import {
  ATTRIBUTION_SIGNED_COOKIE_NAME,
  getProductReferralAttributionDays,
  signAttributionCookieValue,
} from '@/lib/attribution-governance';
import {
  cancelCheckoutSessionWithAttribution,
  listUserAttributionsAndAbandonedCheckouts,
  recordCandidateAttributionForUser,
  resumeCheckoutSessionWithAttribution,
} from '@/lib/attribution-service';
import { requireDb } from '@/lib/db';
import { ensureCommerceTables } from '@/lib/db/commerce-schema';

function isHttpsRequest(req: NextRequest): boolean {
  return (
    req.headers.get('x-forwarded-proto') === 'https' ||
    req.nextUrl.protocol === 'https:'
  );
}

// NS-BPG-001 (B1, B2, A4): Read buyer purchase attributions & unexpired abandoned checkouts
export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const db = requireDb();
    await ensureCommerceTables((q) => db.execute(q));
    const data = await listUserAttributionsAndAbandonedCheckouts(db, identity.userId);
    return NextResponse.json(data);
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not load attribution history.' }, { status: 500 });
  }
}

// NS-BPG-002 (B1, B2, A4): Record candidate attribution (and HMAC HttpOnly cookie), or cancel/resume checkout session
export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const identity = await extractSessionIdentityFromRequest(req);
  try {
    const body = await req.json();
    const action = String(body?.action || 'record_candidate');

    if (action === 'record_candidate') {
      const referralEventKey = String(body?.referralEventId || body?.referralToken || '').trim();
      if (!referralEventKey) {
        return NextResponse.json({ error: 'referralEventId is required.' }, { status: 400 });
      }

      let candidate = null;
      if (identity) {
        const db = requireDb();
        await ensureCommerceTables((q) => db.execute(q));
        candidate = await recordCandidateAttributionForUser(db, identity.userId, referralEventKey);
      }

      const response = NextResponse.json({ ok: true, candidate });
      const signed = signAttributionCookieValue(referralEventKey);
      const secure = isHttpsRequest(req);
      response.cookies.set(ATTRIBUTION_SIGNED_COOKIE_NAME, signed, {
        httpOnly: true,
        sameSite: secure ? 'none' : 'lax',
        secure,
        path: '/',
        maxAge: getProductReferralAttributionDays() * 24 * 60 * 60,
      });
      return response;
    }

    if (!identity) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const db = requireDb();
    await ensureCommerceTables((q) => db.execute(q));

    if (action === 'cancel_checkout') {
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

    if (action === 'resume_checkout') {
      const result = await resumeCheckoutSessionWithAttribution(
        db,
        identity.userId,
        String(body?.sessionId || '')
      );
      return NextResponse.json({ ok: true, ...result });
    }

    return NextResponse.json({ error: 'Unsupported attribution action.' }, { status: 400 });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not process attribution request.' }, { status: 400 });
  }
}
