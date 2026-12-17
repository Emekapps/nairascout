import { NextRequest, NextResponse } from 'next/server';
import { assertActiveAccount, assertAdminRole, AuthorizationError } from '@/lib/auth/rbac';
import {
  assertAdminAal2Session,
  extractSessionIdentityFromRequest,
  loadDbAuthContext,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import {
  ALLOWED_ABUSE_ATTACHMENT_MIME_TYPES,
  MAX_ABUSE_REPORT_ATTACHMENT_BYTES,
} from '@/lib/scouts-list-governance';
import { createSupabaseAdminClient } from '@/lib/supabase/server';

const ABUSE_EVIDENCE_BUCKET = 'abuse-report-evidence';

function detectEvidenceFormat(
  bytes: Uint8Array
): { mimeType: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf'; ext: string } | null {
  if (bytes.length < 5) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mimeType: 'image/jpeg', ext: 'jpg' };
  }
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return { mimeType: 'image/png', ext: 'png' };
  }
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

async function ensurePrivateAbuseBucket() {
  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    throw new AuthorizationError(
      'File storage service is unavailable.',
      503,
      'STORAGE_UNAVAILABLE'
    );
  }
  const { data: bucket } = await adminClient.storage.getBucket(ABUSE_EVIDENCE_BUCKET);
  if (!bucket) {
    await adminClient.storage.createBucket(ABUSE_EVIDENCE_BUCKET, {
      public: false,
      fileSizeLimit: MAX_ABUSE_REPORT_ATTACHMENT_BYTES,
      allowedMimeTypes: [...ALLOWED_ABUSE_ATTACHMENT_MIME_TYPES],
    });
  }
  return adminClient;
}

// NS-PRD11-013 (B7): Private abuse report evidence upload (authenticated active users) & Trust & Safety admin-only retrieval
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
    assertActiveAccount(ctx);

    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Please select a JPEG, PNG, WebP, or PDF file to attach.' },
        { status: 400 }
      );
    }
    if (file.size <= 0 || file.size > MAX_ABUSE_REPORT_ATTACHMENT_BYTES) {
      return NextResponse.json(
        { error: 'Evidence file must be between 1 byte and 10 MB.' },
        { status: 400 }
      );
    }

    const buffer = new Uint8Array(await file.arrayBuffer());
    const detected = detectEvidenceFormat(buffer);
    if (!detected) {
      return NextResponse.json(
        { error: 'Unsupported format. Only valid JPEG, PNG, WebP, or PDF files are permitted.' },
        { status: 400 }
      );
    }

    const adminClient = await ensurePrivateAbuseBucket();
    const safeName = (file.name || `evidence.${detected.ext}`)
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .slice(0, 80);
    const objectPath = `${identity.userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${detected.ext}`;

    const { error: uploadError } = await adminClient.storage
      .from(ABUSE_EVIDENCE_BUCKET)
      .upload(objectPath, buffer, {
        contentType: detected.mimeType,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: uploadError.message || 'Could not store evidence file.' },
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
    return NextResponse.json({ error: 'Could not upload abuse report evidence.' }, { status: 400 });
  }
}

export async function GET(req: NextRequest) {
  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    await assertAdminAal2Session(req);
    const ctx = await loadDbAuthContext(identity.userId);
    assertAdminRole(ctx, [
      'TRUST_AND_SAFETY',
      'PLATFORM_ADMIN',
      'APPEALS_OFFICER',
      'SUPPORT_OFFICER',
    ]);

    const objectPath = (req.nextUrl.searchParams.get('path') || '').trim();
    if (!objectPath || objectPath.includes('..')) {
      return NextResponse.json({ error: 'Invalid evidence path.' }, { status: 400 });
    }

    const adminClient = await ensurePrivateAbuseBucket();
    const { data, error } = await adminClient.storage
      .from(ABUSE_EVIDENCE_BUCKET)
      .download(objectPath);
    if (error || !data) {
      return NextResponse.json({ error: 'Evidence file not found.' }, { status: 404 });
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
    return NextResponse.json({ error: 'Could not retrieve abuse evidence.' }, { status: 500 });
  }
}
