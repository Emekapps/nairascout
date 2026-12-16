import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import {
  assertAccountAllowsOrderHistoryAndSupport,
  AuthorizationError,
} from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import { MAX_SUPPORT_ATTACHMENT_BYTES } from '@/lib/buyer-commerce';
import { getDb } from '@/lib/db';
import { supportCases } from '@/lib/db/commerce-schema';
import { loadDbAuthContext } from '@/lib/nairascout-store';
import { createSupabaseAdminClient } from '@/lib/supabase/server';

const SUPPORT_BUCKET = 'support-attachments';
const ALLOWED_SUPPORT_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];

function detectSupportAttachmentFormat(
  bytes: Uint8Array
): { mimeType: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf'; ext: string } | null {
  if (bytes.length < 5) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mimeType: 'image/jpeg', ext: 'jpg' };
  }

  // PNG: 89 50 4E 47
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return { mimeType: 'image/png', ext: 'png' };
  }

  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mimeType: 'image/webp', ext: 'webp' };
  }

  // PDF: %PDF- (25 50 44 46 2D)
  if (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return { mimeType: 'application/pdf', ext: 'pdf' };
  }

  return null;
}

async function ensurePrivateSupportBucket() {
  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    throw new AuthorizationError(
      'File storage service is unavailable.',
      503,
      'STORAGE_UNAVAILABLE'
    );
  }
  const { data: bucket } = await adminClient.storage.getBucket(SUPPORT_BUCKET);
  if (!bucket) {
    await adminClient.storage.createBucket(SUPPORT_BUCKET, {
      public: false,
      fileSizeLimit: MAX_SUPPORT_ATTACHMENT_BYTES,
      allowedMimeTypes: ALLOWED_SUPPORT_MIME_TYPES,
    });
  }
  return adminClient;
}

// NS-PRD10-021: Private support attachment upload & RBAC-checked download
export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const ctx = await loadDbAuthContext(identity.userId);
    assertAccountAllowsOrderHistoryAndSupport(ctx);

    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Please select a JPEG, PNG, WebP, or PDF file to attach.' },
        { status: 400 }
      );
    }
    if (file.size <= 0 || file.size > MAX_SUPPORT_ATTACHMENT_BYTES) {
      return NextResponse.json(
        { error: 'Attachment must be between 1 byte and 10 MB.' },
        { status: 400 }
      );
    }

    const buffer = new Uint8Array(await file.arrayBuffer());
    const detected = detectSupportAttachmentFormat(buffer);
    if (!detected) {
      return NextResponse.json(
        { error: 'Unsupported file format. Only valid JPEG, PNG, WebP, or PDF files are allowed.' },
        { status: 400 }
      );
    }

    const adminClient = await ensurePrivateSupportBucket();
    const safeName = (file.name || `evidence.${detected.ext}`)
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .slice(0, 80);
    const objectPath = `${identity.userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${detected.ext}`;

    const { error: uploadError } = await adminClient.storage
      .from(SUPPORT_BUCKET)
      .upload(objectPath, buffer, {
        contentType: detected.mimeType,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: uploadError.message || 'Could not store support attachment.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        attachment: {
          path: objectPath,
          name: safeName,
          mimeType: detected.mimeType,
          sizeBytes: file.size,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not upload support attachment.' }, { status: 400 });
  }
}

export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const ctx = await loadDbAuthContext(identity.userId);
    assertAccountAllowsOrderHistoryAndSupport(ctx);

    const objectPath = (req.nextUrl.searchParams.get('path') || '').trim();
    const caseId = (req.nextUrl.searchParams.get('caseId') || '').trim();
    if (!objectPath || objectPath.includes('..')) {
      return NextResponse.json({ error: 'Invalid attachment path.' }, { status: 400 });
    }

    let authorized = objectPath.startsWith(`${identity.userId}/`) || Boolean(ctx.adminRole);
    if (!authorized && caseId) {
      const db = getDb();
      if (db) {
        const [caseRow] = await db
          .select()
          .from(supportCases)
          .where(eq(supportCases.id, caseId))
          .limit(1);
        if (
          caseRow &&
          (caseRow.userId === identity.userId || caseRow.sellerScoutId === identity.userId)
        ) {
          authorized = true;
        }
      }
    }

    if (!authorized) {
      return NextResponse.json({ error: 'Access denied to this attachment.' }, { status: 403 });
    }

    const adminClient = await ensurePrivateSupportBucket();
    const { data, error } = await adminClient.storage.from(SUPPORT_BUCKET).download(objectPath);
    if (error || !data) {
      return NextResponse.json({ error: 'Attachment not found.' }, { status: 404 });
    }

    const arrayBuffer = await data.arrayBuffer();
    const ext = objectPath.split('.').pop()?.toLowerCase();
    const contentType =
      ext === 'pdf'
        ? 'application/pdf'
        : ext === 'png'
          ? 'image/png'
          : ext === 'webp'
            ? 'image/webp'
            : 'image/jpeg';

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': 'inline',
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Could not retrieve support attachment.' }, { status: 500 });
  }
}
