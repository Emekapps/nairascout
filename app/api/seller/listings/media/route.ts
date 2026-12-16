import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  AuthorizationError,
  assertCanManageSellerDrafts,
  getEffectivePlanEntitlements,
} from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  loadDbAuthContext,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import { formatPostgresError } from '@/lib/db';
import { validateAndStripListingImage } from '@/lib/media/image-processor';
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from '@/lib/supabase/server';

const MAX_BUCKET_FILE_BYTES = 1024 * 1024 * 1024; // 1 GB max for Growth Plus video uploads
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);
const BUCKET_NAME = 'listing-media';

type DetectedMediaFormat =
  | { kind: 'image'; mimeType: 'image/jpeg' | 'image/png' | 'image/webp'; ext: 'jpg' | 'png' | 'webp' }
  | { kind: 'video'; mimeType: 'video/mp4' | 'video/webm' | 'video/quicktime'; ext: 'mp4' | 'webm' | 'mov' };

function detectMediaFormat(bytes: Uint8Array, declaredMime?: string): DetectedMediaFormat | null {
  if (bytes.length < 12) return null;

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { kind: 'image', mimeType: 'image/jpeg', ext: 'jpg' };
  }

  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return { kind: 'image', mimeType: 'image/png', ext: 'png' };
  }

  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { kind: 'image', mimeType: 'image/webp', ext: 'webp' };
  }

  // WebM EBML header
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
    return { kind: 'video', mimeType: 'video/webm', ext: 'webm' };
  }

  // ISO BMFF / MP4 / QuickTime MOV (`ftyp` box at offset 4)
  if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
    const isQuickTimeBrand =
      bytes[8] === 0x71 && bytes[9] === 0x74 && bytes[10] === 0x20 && bytes[11] === 0x20;
    if (isQuickTimeBrand || declaredMime === 'video/quicktime') {
      return { kind: 'video', mimeType: 'video/quicktime', ext: 'mov' };
    }
    return { kind: 'video', mimeType: 'video/mp4', ext: 'mp4' };
  }

  return null;
}

function extractScopedStoragePath(publicUrl: string | null, userId: string): string | null {
  if (!publicUrl) return null;
  const marker = `/storage/v1/object/public/${BUCKET_NAME}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  const rawPath = decodeURIComponent(publicUrl.slice(idx + marker.length).split('?')[0]);
  if (!rawPath.startsWith(`${userId}/`) || rawPath.includes('..')) {
    return null;
  }
  return rawPath;
}

async function getStorageClientForActor(req: NextRequest) {
  const adminClient = createSupabaseAdminClient();
  if (adminClient) {
    const { data: bucket } = await adminClient.storage.getBucket(BUCKET_NAME);
    const allowedMimes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'video/mp4',
      'video/webm',
      'video/quicktime',
    ];
    if (!bucket) {
      await adminClient.storage
        .createBucket(BUCKET_NAME, {
          public: true,
          fileSizeLimit: MAX_BUCKET_FILE_BYTES,
          allowedMimeTypes: allowedMimes,
        })
        .catch(() =>
          adminClient.storage.createBucket(BUCKET_NAME, {
            public: true,
            fileSizeLimit: 50 * 1024 * 1024,
            allowedMimeTypes: allowedMimes,
          })
        );
    } else if ((bucket.file_size_limit ?? 0) < MAX_BUCKET_FILE_BYTES) {
      await adminClient.storage
        .updateBucket(BUCKET_NAME, {
          public: true,
          fileSizeLimit: MAX_BUCKET_FILE_BYTES,
          allowedMimeTypes: allowedMimes,
        })
        .catch(() => undefined);
    }
    return adminClient;
  }

  const authHeader = req.headers.get('authorization');
  if (
    authHeader?.toLowerCase().startsWith('bearer ') &&
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        global: { headers: { Authorization: authHeader } },
        auth: { persistSession: false, autoRefreshToken: false },
      }
    );
  }

  return await createSupabaseServerClient();
}

// NS-SEL-002, NS-SEL-006, NS-PRD8-003 & NS-UI-338: Product listing image/video upload into Supabase Storage `listing-media`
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
    assertCanManageSellerDrafts(ctx);

    const entitlements = getEffectivePlanEntitlements(
      ctx!.seller!.subscriptionPlan,
      ctx!.seller!.subscriptionStatus
    );

    const formData = await req.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Please select a product image or video to upload.' },
        { status: 400 }
      );
    }

    if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Only JPG, PNG, WebP images or MP4, WebM, MOV videos are supported.' },
        { status: 400 }
      );
    }

    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const detected = detectMediaFormat(bytes, file.type);

    if (!detected) {
      return NextResponse.json(
        { error: 'Unsupported or corrupted media file. Use JPG/PNG/WebP or MP4/WebM/MOV.' },
        { status: 400 }
      );
    }

    let uploadBytes: Uint8Array<ArrayBuffer> = bytes;
    let width: number | undefined;
    let height: number | undefined;

    if (detected.kind === 'image') {
      const processed = validateAndStripListingImage(bytes);
      if (!processed.ok) {
        return NextResponse.json({ error: processed.error }, { status: 400 });
      }
      uploadBytes = new Uint8Array(processed.cleanBytes);
      width = processed.width;
      height = processed.height;
    } else {
      if (entitlements.maxVideosPerListing <= 0 || entitlements.maxVideoSizeMb <= 0) {
        return NextResponse.json(
          {
            error:
              'Your current plan (Starter) does not include product video uploads. Upgrade to Traction, Growth, or Growth Plus.',
            code: 'VIDEO_PLAN_UPGRADE_REQUIRED',
          },
          { status: 403 }
        );
      }
      const maxVideoBytes = entitlements.maxVideoSizeMb * 1024 * 1024;
      if (file.size <= 0 || file.size > maxVideoBytes) {
        return NextResponse.json(
          {
            error: `Product video must be ${entitlements.maxVideoSizeMb} MB or smaller on your active plan.`,
          },
          { status: 400 }
        );
      }
    }

    const storageClient = await getStorageClientForActor(req);
    if (!storageClient) {
      return NextResponse.json(
        { error: 'Supabase Storage is not configured on this server.' },
        { status: 503 }
      );
    }

    const randomSuffix = crypto.randomBytes(6).toString('hex');
    const objectPath = `${identity.userId}/listing-${Date.now()}-${randomSuffix}.${detected.ext}`;

    const { error: uploadError } = await storageClient.storage
      .from(BUCKET_NAME)
      .upload(objectPath, uploadBytes, {
        contentType: detected.mimeType,
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        {
          error: `Listing media upload failed: ${uploadError.message}. Ensure the public "listing-media" Supabase Storage bucket and policies exist.`,
        },
        { status: 400 }
      );
    }

    const { data: urlData } = storageClient.storage
      .from(BUCKET_NAME)
      .getPublicUrl(objectPath);

    const publicUrl = urlData?.publicUrl;
    if (!publicUrl || (!publicUrl.startsWith('https://') && !publicUrl.startsWith('http://'))) {
      return NextResponse.json(
        { error: 'Failed to resolve public media URL from Supabase Storage.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      url: publicUrl,
      mediaKind: detected.kind,
      ...(width && height ? { width, height } : {}),
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.statusCode }
      );
    }
    console.error('[POST /api/seller/listings/media] Failed:', formatPostgresError(err), err);
    return NextResponse.json(
      { error: 'Could not upload product image. Please try again.' },
      { status: 500 }
    );
  }
}

// NS-SEL-002 & NS-ACC-017: Scoped removal of uploaded listing media with live Seller privilege check
export async function DELETE(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const ctx = await loadDbAuthContext(identity.userId);
    assertCanManageSellerDrafts(ctx);

    const body = await req.json();
    const url = typeof body?.url === 'string' ? body.url : null;
    const objectPath = extractScopedStoragePath(url, identity.userId);

    if (objectPath) {
      const storageClient = await getStorageClientForActor(req);
      if (storageClient) {
        await storageClient.storage.from(BUCKET_NAME).remove([objectPath]).catch(() => undefined);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.statusCode }
      );
    }
    console.error('[DELETE /api/seller/listings/media] Failed:', formatPostgresError(err), err);
    return NextResponse.json({ error: 'Could not remove listing image.' }, { status: 500 });
  }
}
