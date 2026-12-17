import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import { extractSessionIdentityFromRequest, verifyMutationOrigin } from '@/lib/auth/session';
import {
  dismissSuggestedScoutForActor,
  searchScoutsDirectoryForActor,
} from '@/lib/nairascout-store';

// NS-PRD11-002 (A5 & B4): Rate-limited cursor-paginated Scout search & Suggested Scout dismissal
export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const query = req.nextUrl.searchParams.get('q') || '';
    const cursor = req.nextUrl.searchParams.get('cursor');
    const category = req.nextUrl.searchParams.get('category') || '';
    const limitParam = req.nextUrl.searchParams.get('limit');
    const limit = limitParam ? Number(limitParam) : undefined;

    const result = await searchScoutsDirectoryForActor(identity.userId, {
      query,
      cursor,
      category,
      limit,
    });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Failed to search Scouts directory.' }, { status: 400 });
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
    const res = await dismissSuggestedScoutForActor(
      identity.userId,
      String(body?.suggestedUserId || '')
    );
    return NextResponse.json(res);
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not dismiss suggestion.' }, { status: 400 });
  }
}
