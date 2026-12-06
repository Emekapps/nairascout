// NS-UI-351: Safe Server Proxy for YouTube/TikTok Video Thumbnail Resolution
import { NextRequest, NextResponse } from 'next/server';
import { getVideoThumbnailUrl, parseAndNormalizeVideoLink } from '@/lib/media/video-links';

const THUMBNAIL_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 500;

const thumbnailCache = new Map<string, { thumbnailUrl: string | null; expiresAt: number }>();

function setCachedThumbnail(key: string, thumbnailUrl: string | null) {
  if (thumbnailCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = thumbnailCache.keys().next().value;
    if (firstKey) thumbnailCache.delete(firstKey);
  }
  thumbnailCache.set(key, {
    thumbnailUrl,
    expiresAt: Date.now() + THUMBNAIL_CACHE_TTL_MS,
  });
}

export async function GET(req: NextRequest) {
  const rawUrl = req.nextUrl.searchParams.get('url') ?? '';
  const parsedLink = parseAndNormalizeVideoLink(rawUrl);

  if (!parsedLink) {
    return NextResponse.json({ thumbnailUrl: null }, { status: 400 });
  }

  const directThumb = getVideoThumbnailUrl(parsedLink);
  if (directThumb) {
    return NextResponse.json({ thumbnailUrl: directThumb });
  }

  if (parsedLink.platform !== 'TikTok') {
    return NextResponse.json({ thumbnailUrl: null });
  }

  const cached = thumbnailCache.get(parsedLink.url);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json({ thumbnailUrl: cached.thumbnailUrl });
  }

  try {
    const oembedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(parsedLink.url)}`;
    const res = await fetch(oembedUrl, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) {
      setCachedThumbnail(parsedLink.url, null);
      return NextResponse.json({ thumbnailUrl: null });
    }
    const data = (await res.json()) as { thumbnail_url?: unknown };
    const candidate = typeof data?.thumbnail_url === 'string' ? data.thumbnail_url.trim() : '';
    let safeThumbnail: string | null = null;
    if (candidate) {
      try {
        const parsedThumb = new URL(candidate);
        if (parsedThumb.protocol === 'https:') {
          safeThumbnail = parsedThumb.toString();
        }
      } catch {
        safeThumbnail = null;
      }
    }
    setCachedThumbnail(parsedLink.url, safeThumbnail);
    return NextResponse.json({ thumbnailUrl: safeThumbnail });
  } catch {
    setCachedThumbnail(parsedLink.url, null);
    return NextResponse.json({ thumbnailUrl: null });
  }
}
