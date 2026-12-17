import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import { extractSessionIdentityFromRequest, verifyMutationOrigin } from '@/lib/auth/session';
import {
  createExternalInviteLinkForActor,
  getExternalInvitePreviewByToken,
  getNairaScoutSnapshot,
  respondToExternalInviteTokenForActor,
} from '@/lib/nairascout-store';

// NS-PRD11-004 (B2): Read-only external invite link preview & explicit authenticated response
export async function GET(req: NextRequest) {
  const token = (req.nextUrl.searchParams.get('token') || '').trim();
  if (!token) {
    return NextResponse.json({ error: 'Invitation token is required.' }, { status: 400 });
  }

  try {
    const identity = await extractSessionIdentityFromRequest(req);
    const preview = await getExternalInvitePreviewByToken(token, identity?.userId ?? null);
    if (!preview) {
      return NextResponse.json({ error: 'Invitation link not found.' }, { status: 404 });
    }
    return NextResponse.json({ invite: preview });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Failed to load invitation details.' }, { status: 400 });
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

    if (action === 'respond') {
      const decision = body?.decision === 'reject' ? 'reject' : 'accept';
      const res = await respondToExternalInviteTokenForActor(identity.userId, {
        token: String(body?.token || ''),
        decision,
      });
      return NextResponse.json({
        ...res,
        snapshot: await getNairaScoutSnapshot(identity.userId),
      });
    }

    const created = await createExternalInviteLinkForActor(identity.userId, {
      targetScoutId: body?.targetScoutId ? String(body.targetScoutId) : null,
      interestCategories: Array.isArray(body?.interestCategories)
        ? body.interestCategories.map(String)
        : [],
      personalMessage: typeof body?.personalMessage === 'string' ? body.personalMessage : null,
    });

    return NextResponse.json({
      ...created,
      snapshot: await getNairaScoutSnapshot(identity.userId),
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'External invitation request failed.' }, { status: 400 });
  }
}
