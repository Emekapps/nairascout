import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationError } from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import {
  addSupportCaseReplyForActor,
  getNairaScoutSnapshot,
  getSupportCasesWithMessagesForActor,
  submitSupportCaseForActor,
  type SupportAttachmentDTO,
  type SupportCase,
} from '@/lib/nairascout-store';

// NS-PRD10-021: Order-linked Support Cases, Chronological Replies & Private Attachments
export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const cases = await getSupportCasesWithMessagesForActor(identity.userId);
    return NextResponse.json({ cases });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not load support cases.' }, { status: 500 });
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

    if (action === 'reply') {
      const message = await addSupportCaseReplyForActor(identity.userId, {
        caseId: String(body?.caseId || ''),
        message: String(body?.message || ''),
        attachments: Array.isArray(body?.attachments)
          ? (body.attachments as SupportAttachmentDTO[])
          : [],
      });
      const [cases, snapshot] = await Promise.all([
        getSupportCasesWithMessagesForActor(identity.userId),
        getNairaScoutSnapshot(identity.userId),
      ]);
      return NextResponse.json({ ok: true, message, cases, snapshot }, { status: 201 });
    }

    const supportCase = await submitSupportCaseForActor(identity.userId, {
      topic: String(body?.topic || 'commission') as SupportCase['topic'],
      subject: String(body?.subject || ''),
      details: String(body?.details || ''),
      orderId: body?.orderId ? String(body.orderId) : null,
      orderItemId: body?.orderItemId ? String(body.orderItemId) : null,
      productListingId: body?.productListingId ? String(body.productListingId) : null,
      attachments: Array.isArray(body?.attachments)
        ? (body.attachments as SupportAttachmentDTO[])
        : [],
    });
    const [cases, snapshot] = await Promise.all([
      getSupportCasesWithMessagesForActor(identity.userId),
      getNairaScoutSnapshot(identity.userId),
    ]);
    return NextResponse.json({ ok: true, supportCase, cases, snapshot }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not submit support request.' }, { status: 400 });
  }
}
