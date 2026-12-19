import { timingSafeEqual } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { assertAdminRole, AuthorizationError } from '@/lib/auth/rbac';
import {
  assertAdminAal2Session,
  extractSessionIdentityFromRequest,
  loadDbAuthContext,
} from '@/lib/auth/session';
import { sweepExpiredAttributionsAndCheckouts } from '@/lib/attribution-service';
import { runCommissionReconciliation } from '@/lib/commission-governance';
import { requireDb } from '@/lib/db';
import { ensureCommerceTables } from '@/lib/db/commerce-schema';

function matchesCronSecret(req: NextRequest): boolean {
  const configured = (process.env.CRON_SECRET || '').trim();
  if (!configured) return false;

  const authHeader = req.headers.get('authorization') || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const headerSecret = req.headers.get('x-cron-secret')?.trim() || '';
  const candidate = bearer || headerSecret;
  if (!candidate) return false;

  const a = Buffer.from(configured);
  const b = Buffer.from(candidate);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

async function handleCron(req: NextRequest) {
  try {
    if (!matchesCronSecret(req)) {
      const identity = await extractSessionIdentityFromRequest(req);
      if (!identity) {
        return NextResponse.json({ error: 'Unauthorized cron execution.' }, { status: 401 });
      }
      await assertAdminAal2Session(req);
      const ctx = await loadDbAuthContext(identity.userId);
      assertAdminRole(ctx, ['PLATFORM_ADMIN', 'FINANCE_OFFICER', 'OPERATIONS_MANAGER', 'SUPER_ADMIN']);
    }

    const db = requireDb();
    await ensureCommerceTables((q) => db.execute(q));

    const [sweep, reconciliation] = await Promise.all([
      sweepExpiredAttributionsAndCheckouts(db),
      runCommissionReconciliation(db, null, 'DAILY'),
    ]);

    return NextResponse.json({ ok: true, sweep, reconciliation });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: 'Attribution and commission cron sweep failed.' },
      { status: 500 }
    );
  }
}

// NS-BPG-011 & NS-M13-011: Scheduled attribution expiry sweep & daily commission ledger reconciliation
export async function GET(req: NextRequest) {
  return handleCron(req);
}

export async function POST(req: NextRequest) {
  return handleCron(req);
}
