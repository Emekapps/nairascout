import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import { extractSessionIdentityFromRequest } from '@/lib/auth/session';
import { ensureScoutReferralCode } from '@/lib/attribution-service';
import { requireDb } from '@/lib/db';
import { ensureCommerceTables } from '@/lib/db/commerce-schema';

// NS-BPG-009 (B9): Return authenticated Scout's unique NS-XXXXXX registration referral code and share URL
export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const db = requireDb();
    await ensureCommerceTables((q) => db.execute(q));
    const code = await ensureScoutReferralCode(db, identity.userId);
    const origin =
      process.env.NEXT_PUBLIC_APP_URL ||
      req.headers.get('origin') ||
      `${req.nextUrl.protocol}//${req.nextUrl.host}`;
    const joinUrl = `${origin.replace(/\/$/, '')}/join?ref=${encodeURIComponent(code)}`;

    return NextResponse.json({ code, joinUrl });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not load Scout referral code.' }, { status: 500 });
  }
}
