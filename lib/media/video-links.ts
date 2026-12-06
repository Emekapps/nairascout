// NS-SEL-006 & NS-UI-338: Safe YouTube, TikTok & uploaded listing video validation, plan enforcement, and embed construction

export type ListingVideoPlatform = 'YouTube' | 'TikTok' | 'Upload';

export interface ListingVideoLink {
  url: string;
  platform: ListingVideoPlatform;
}

export interface VideoEmbedInfo {
  platform: ListingVideoPlatform;
  embedUrl: string | null;
  safeHref: string;
  caption: string;
}

export const MAX_LISTING_IMAGES = 6;

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
]);

const TIKTOK_HOSTS = new Set([
  'tiktok.com',
  'www.tiktok.com',
  'm.tiktok.com',
  'vm.tiktok.com',
  'vt.tiktok.com',
]);

const SAFE_YT_ID_RE = /^[A-Za-z0-9_-]{6,20}$/;
const SAFE_TT_NUM_ID_RE = /^[0-9]{10,25}$/;
const SAFE_UPLOAD_VIDEO_EXT_RE = /\.(mp4|webm|mov)$/i;

export function isUploadedListingVideoUrl(parsed: URL): boolean {
  return (
    parsed.pathname.includes('/storage/v1/object/public/listing-media/') &&
    SAFE_UPLOAD_VIDEO_EXT_RE.test(parsed.pathname)
  );
}

export function extractYouTubeVideoId(parsed: URL): string | null {
  const host = parsed.hostname.toLowerCase();
  if (!YOUTUBE_HOSTS.has(host)) return null;

  if (host === 'youtu.be') {
    const seg = parsed.pathname.split('/').filter(Boolean)[0];
    return seg && SAFE_YT_ID_RE.test(seg) ? seg : null;
  }

  const vParam = parsed.searchParams.get('v');
  if (vParam && SAFE_YT_ID_RE.test(vParam)) {
    return vParam;
  }

  const parts = parsed.pathname.split('/').filter(Boolean);
  if (parts.length >= 2 && (parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live')) {
    return SAFE_YT_ID_RE.test(parts[1]) ? parts[1] : null;
  }

  return null;
}

export function extractTikTokVideoId(parsed: URL): { videoId: string | null; validTikTokUrl: boolean } {
  const host = parsed.hostname.toLowerCase();
  if (!TIKTOK_HOSTS.has(host)) {
    return { videoId: null, validTikTokUrl: false };
  }

  const parts = parsed.pathname.split('/').filter(Boolean);
  const videoIdx = parts.indexOf('video');
  if (videoIdx !== -1 && parts[videoIdx + 1] && SAFE_TT_NUM_ID_RE.test(parts[videoIdx + 1])) {
    return { videoId: parts[videoIdx + 1], validTikTokUrl: true };
  }

  if (parts[0] === 'embed' && parts[1] === 'v2' && parts[2] && SAFE_TT_NUM_ID_RE.test(parts[2])) {
    return { videoId: parts[2], validTikTokUrl: true };
  }

  if ((host === 'vm.tiktok.com' || host === 'vt.tiktok.com') && parts.length >= 1) {
    return { videoId: null, validTikTokUrl: /^[A-Za-z0-9_-]{4,32}$/.test(parts[0]) };
  }
  if (parts[0] === 't' && parts[1]) {
    return { videoId: null, validTikTokUrl: /^[A-Za-z0-9_-]{4,32}$/.test(parts[1]) };
  }

  return { videoId: null, validTikTokUrl: false };
}

export function parseAndNormalizeVideoLink(rawUrl: string): ListingVideoLink | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  parsed.protocol = 'https:';

  if (isUploadedListingVideoUrl(parsed)) {
    return {
      url: parsed.toString(),
      platform: 'Upload',
    };
  }

  const ytId = extractYouTubeVideoId(parsed);
  if (ytId) {
    return {
      url: `https://www.youtube.com/watch?v=${ytId}`,
      platform: 'YouTube',
    };
  }

  const tt = extractTikTokVideoId(parsed);
  if (tt.validTikTokUrl) {
    return {
      url: parsed.toString(),
      platform: 'TikTok',
    };
  }

  return null;
}

export function getVideoEmbedInfo(
  link: ListingVideoLink,
  options?: { autoplay?: boolean }
): VideoEmbedInfo {
  const autoplay = options?.autoplay ? '1' : '0';
  let parsed: URL | null = null;
  try {
    parsed = new URL(link.url);
  } catch {
    parsed = null;
  }

  if (link.platform === 'Upload' && parsed && isUploadedListingVideoUrl(parsed)) {
    return {
      platform: 'Upload',
      embedUrl: parsed.toString(),
      safeHref: parsed.toString(),
      caption: 'Uploaded product video clip',
    };
  }

  if (link.platform === 'YouTube' && parsed) {
    const ytId = extractYouTubeVideoId(parsed);
    const safeHref = ytId ? `https://www.youtube.com/watch?v=${ytId}` : 'https://www.youtube.com';
    return {
      platform: 'YouTube',
      embedUrl: ytId
        ? `https://www.youtube.com/embed/${ytId}?autoplay=${autoplay}&rel=0&playsinline=1`
        : null,
      safeHref,
      caption: 'Video hosted on YouTube',
    };
  }

  if (link.platform === 'TikTok' && parsed) {
    const tt = extractTikTokVideoId(parsed);
    const safeHref = tt.validTikTokUrl ? parsed.toString() : 'https://www.tiktok.com';
    return {
      platform: 'TikTok',
      embedUrl: tt.videoId
        ? `https://www.tiktok.com/embed/v2/${tt.videoId}?autoplay=${autoplay}`
        : null,
      safeHref,
      caption: 'Video hosted on TikTok',
    };
  }

  return {
    platform: 'YouTube',
    embedUrl: null,
    safeHref: 'https://www.youtube.com',
    caption: 'Video hosted on YouTube',
  };
}

export function getVideoThumbnailUrl(link: ListingVideoLink): string | null {
  let parsed: URL | null = null;
  try {
    parsed = new URL(link.url);
  } catch {
    return null;
  }

  if (link.platform === 'YouTube') {
    const ytId = extractYouTubeVideoId(parsed);
    return ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : null;
  }

  return null;
}

export function sanitizeListingImageUrls(rawUrls: unknown): string[] {
  if (!Array.isArray(rawUrls)) return [];
  const cleaned: string[] = [];
  for (const item of rawUrls) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        cleaned.push(parsed.toString());
      }
    } catch {
      // Ignore malformed URLs
    }
    if (cleaned.length >= MAX_LISTING_IMAGES) break;
  }
  return Array.from(new Set(cleaned));
}

export function sanitizeStoredVideoLinks(rawLinks: unknown): ListingVideoLink[] {
  if (!Array.isArray(rawLinks)) return [];
  const out: ListingVideoLink[] = [];
  for (const entry of rawLinks) {
    if (typeof entry === 'string') {
      const parsed = parseAndNormalizeVideoLink(entry);
      if (parsed) out.push(parsed);
    } else if (entry && typeof entry === 'object') {
      const rawUrl = (entry as { url?: unknown }).url;
      if (typeof rawUrl === 'string') {
        const parsed = parseAndNormalizeVideoLink(rawUrl);
        if (parsed) out.push(parsed);
      }
    }
  }
  return out;
}
