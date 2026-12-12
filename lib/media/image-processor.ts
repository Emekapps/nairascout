// NS-SEL-002 & NS-PRD8-003: Pure TypeScript image validation (10 MB max, 600x600 min,
// animated image rejection) and EXIF/XMP/IPTC/GPS metadata stripping for JPEG, PNG, and WebP.

export const MAX_LISTING_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MIN_LISTING_IMAGE_WIDTH = 600;
export const MIN_LISTING_IMAGE_HEIGHT = 600;

export type SupportedListingImageMime = 'image/jpeg' | 'image/png' | 'image/webp';

export interface ProcessedListingImage {
  ok: true;
  cleanBytes: Uint8Array;
  mimeType: SupportedListingImageMime;
  ext: 'jpg' | 'png' | 'webp';
  width: number;
  height: number;
  strippedMetadata: boolean;
}

export interface RejectedListingImage {
  ok: false;
  error: string;
}

export type ImageValidationResult = ProcessedListingImage | RejectedListingImage;

function readUint16BE(buf: Uint8Array, offset: number): number {
  return (buf[offset] << 8) | buf[offset + 1];
}

function readUint32BE(buf: Uint8Array, offset: number): number {
  return (
    ((buf[offset] << 24) |
      (buf[offset + 1] << 16) |
      (buf[offset + 2] << 8) |
      buf[offset + 3]) >>>
    0
  );
}

function readUint32LE(buf: Uint8Array, offset: number): number {
  return (
    (buf[offset] |
      (buf[offset + 1] << 8) |
      (buf[offset + 2] << 16) |
      (buf[offset + 3] << 24)) >>>
    0
  );
}

function writeUint32LE(buf: Uint8Array, offset: number, val: number): void {
  buf[offset] = val & 0xff;
  buf[offset + 1] = (val >>> 8) & 0xff;
  buf[offset + 2] = (val >>> 16) & 0xff;
  buf[offset + 3] = (val >>> 24) & 0xff;
}

function concatUint8Arrays(chunks: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const c of chunks) total += c.length;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}

function isJpegSofMarker(marker: number): boolean {
  if (marker < 0xc0 || marker > 0xcf) return false;
  return marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
}

function processJpeg(bytes: Uint8Array): ImageValidationResult {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return { ok: false, error: 'Invalid JPEG file header.' };
  }

  const keptSegments: Uint8Array[] = [bytes.subarray(0, 2)];
  let pos = 2;
  let width = 0;
  let height = 0;
  let strippedMetadata = false;
  let sawSos = false;

  while (pos < bytes.length) {
    // Skip any 0xFF fill bytes before marker
    while (pos < bytes.length && bytes[pos] === 0xff) {
      pos += 1;
    }
    if (pos >= bytes.length) break;

    const marker = bytes[pos];
    pos += 1;

    if (marker === 0x00) {
      continue;
    }

    // Standalone markers (RST0..RST7, TEM, SOI)
    if ((marker >= 0xd0 && marker <= 0xd7) || marker === 0x01 || marker === 0xd8) {
      keptSegments.push(new Uint8Array([0xff, marker]));
      continue;
    }

    if (marker === 0xd9) {
      // EOI
      keptSegments.push(new Uint8Array([0xff, 0xd9]));
      break;
    }

    if (marker === 0xda) {
      // SOS (Start of Scan): remainder of image stream up to EOI is kept intact
      keptSegments.push(new Uint8Array([0xff, 0xda]));
      keptSegments.push(bytes.subarray(pos));
      sawSos = true;
      break;
    }

    if (pos + 2 > bytes.length) {
      return { ok: false, error: 'Corrupted JPEG segment.' };
    }
    const segLen = readUint16BE(bytes, pos);
    if (segLen < 2 || pos + segLen > bytes.length) {
      return { ok: false, error: 'Corrupted JPEG segment length.' };
    }

    const segmentStart = pos - 2;
    const segmentEnd = pos + segLen;
    const payloadStart = pos + 2;

    if (isJpegSofMarker(marker) && pos + 7 <= bytes.length) {
      height = readUint16BE(bytes, payloadStart + 1);
      width = readUint16BE(bytes, payloadStart + 3);
    }

    // Strip EXIF/XMP (APP1=0xE1), IPTC (APP13=0xED), COM (0xFE), and unknown APP3..APP12/APP15
    const isMetadataSegment =
      marker === 0xe1 ||
      marker === 0xed ||
      marker === 0xfe ||
      (marker >= 0xe3 && marker <= 0xec) ||
      marker === 0xef;

    if (isMetadataSegment) {
      strippedMetadata = true;
    } else {
      keptSegments.push(bytes.subarray(segmentStart, segmentEnd));
    }

    pos = segmentEnd;
  }

  if (!sawSos || width <= 0 || height <= 0) {
    return { ok: false, error: 'Could not read valid dimensions from JPEG image.' };
  }

  if (width < MIN_LISTING_IMAGE_WIDTH || height < MIN_LISTING_IMAGE_HEIGHT) {
    return {
      ok: false,
      error: `Image resolution (${width}×${height}px) is too small. Minimum required is ${MIN_LISTING_IMAGE_WIDTH}×${MIN_LISTING_IMAGE_HEIGHT}px.`,
    };
  }

  const cleanBytes = strippedMetadata ? concatUint8Arrays(keptSegments) : bytes;

  return {
    ok: true,
    cleanBytes,
    mimeType: 'image/jpeg',
    ext: 'jpg',
    width,
    height,
    strippedMetadata,
  };
}

function processPng(bytes: Uint8Array): ImageValidationResult {
  if (
    bytes.length < 33 ||
    bytes[0] !== 0x89 ||
    bytes[1] !== 0x50 ||
    bytes[2] !== 0x4e ||
    bytes[3] !== 0x47 ||
    bytes[4] !== 0x0d ||
    bytes[5] !== 0x0a ||
    bytes[6] !== 0x1a ||
    bytes[7] !== 0x0a
  ) {
    return { ok: false, error: 'Invalid PNG signature.' };
  }

  const keptChunks: Uint8Array[] = [bytes.subarray(0, 8)];
  let pos = 8;
  let width = 0;
  let height = 0;
  let strippedMetadata = false;

  while (pos + 12 <= bytes.length) {
    const length = readUint32BE(bytes, pos);
    const chunkType = String.fromCharCode(
      bytes[pos + 4],
      bytes[pos + 5],
      bytes[pos + 6],
      bytes[pos + 7]
    );
    const totalChunkSize = 12 + length;
    if (pos + totalChunkSize > bytes.length) {
      return { ok: false, error: 'Corrupted PNG chunk.' };
    }

    if (chunkType === 'IHDR') {
      if (length < 13) {
        return { ok: false, error: 'Invalid PNG IHDR chunk.' };
      }
      width = readUint32BE(bytes, pos + 8);
      height = readUint32BE(bytes, pos + 12);
    }

    if (chunkType === 'acTL') {
      return {
        ok: false,
        error: 'Animated PNG images are not permitted. Upload static JPG, PNG, or WebP photos.',
      };
    }

    const isMetadataChunk =
      chunkType === 'eXIf' ||
      chunkType === 'tEXt' ||
      chunkType === 'zTXt' ||
      chunkType === 'iTXt' ||
      chunkType === 'tIME';

    if (isMetadataChunk) {
      strippedMetadata = true;
    } else {
      keptChunks.push(bytes.subarray(pos, pos + totalChunkSize));
    }

    pos += totalChunkSize;
    if (chunkType === 'IEND') break;
  }

  if (width <= 0 || height <= 0) {
    return { ok: false, error: 'Could not read valid dimensions from PNG image.' };
  }

  if (width < MIN_LISTING_IMAGE_WIDTH || height < MIN_LISTING_IMAGE_HEIGHT) {
    return {
      ok: false,
      error: `Image resolution (${width}×${height}px) is too small. Minimum required is ${MIN_LISTING_IMAGE_WIDTH}×${MIN_LISTING_IMAGE_HEIGHT}px.`,
    };
  }

  const cleanBytes = strippedMetadata ? concatUint8Arrays(keptChunks) : bytes;

  return {
    ok: true,
    cleanBytes,
    mimeType: 'image/png',
    ext: 'png',
    width,
    height,
    strippedMetadata,
  };
}

function processWebp(bytes: Uint8Array): ImageValidationResult {
  if (
    bytes.length < 24 ||
    bytes[0] !== 0x52 ||
    bytes[1] !== 0x49 ||
    bytes[2] !== 0x46 ||
    bytes[3] !== 0x46 ||
    bytes[8] !== 0x57 ||
    bytes[9] !== 0x45 ||
    bytes[10] !== 0x42 ||
    bytes[11] !== 0x50
  ) {
    return { ok: false, error: 'Invalid WebP RIFF header.' };
  }

  const keptChunks: Uint8Array[] = [];
  let pos = 12;
  let width = 0;
  let height = 0;
  let strippedMetadata = false;
  let vp8xChunkIdx = -1;

  while (pos + 8 <= bytes.length) {
    const fourcc = String.fromCharCode(bytes[pos], bytes[pos + 1], bytes[pos + 2], bytes[pos + 3]);
    const chunkSize = readUint32LE(bytes, pos + 4);
    const paddedSize = chunkSize + (chunkSize % 2);
    const chunkEnd = pos + 8 + paddedSize;
    if (pos + 8 + chunkSize > bytes.length) {
      return { ok: false, error: 'Corrupted WebP chunk.' };
    }

    const payloadStart = pos + 8;

    if (fourcc === 'ANIM' || fourcc === 'ANMF') {
      return {
        ok: false,
        error: 'Animated WebP images are not permitted. Upload static JPG, PNG, or WebP photos.',
      };
    }

    if (fourcc === 'VP8X' && chunkSize >= 10) {
      const flags = bytes[payloadStart];
      if ((flags & 0x02) !== 0) {
        return {
          ok: false,
          error: 'Animated WebP images are not permitted. Upload static JPG, PNG, or WebP photos.',
        };
      }
      width =
        1 +
        (bytes[payloadStart + 4] |
          (bytes[payloadStart + 5] << 8) |
          (bytes[payloadStart + 6] << 16));
      height =
        1 +
        (bytes[payloadStart + 7] |
          (bytes[payloadStart + 8] << 8) |
          (bytes[payloadStart + 9] << 16));
    } else if (fourcc === 'VP8 ' && chunkSize >= 10 && width === 0) {
      if (
        bytes[payloadStart + 3] === 0x9d &&
        bytes[payloadStart + 4] === 0x01 &&
        bytes[payloadStart + 5] === 0x2a
      ) {
        width = (bytes[payloadStart + 6] | (bytes[payloadStart + 7] << 8)) & 0x3fff;
        height = (bytes[payloadStart + 8] | (bytes[payloadStart + 9] << 8)) & 0x3fff;
      }
    } else if (fourcc === 'VP8L' && chunkSize >= 5 && width === 0) {
      if (bytes[payloadStart] === 0x2f) {
        const b = readUint32LE(bytes, payloadStart + 1);
        width = (b & 0x3fff) + 1;
        height = ((b >>> 14) & 0x3fff) + 1;
      }
    }

    if (fourcc === 'EXIF' || fourcc === 'XMP ') {
      strippedMetadata = true;
    } else {
      const sliceEnd = Math.min(bytes.length, chunkEnd);
      const chunkCopy = new Uint8Array(bytes.subarray(pos, sliceEnd));
      if (fourcc === 'VP8X') {
        vp8xChunkIdx = keptChunks.length;
      }
      keptChunks.push(chunkCopy);
    }

    pos = Math.min(bytes.length, chunkEnd);
  }

  if (width <= 0 || height <= 0) {
    return { ok: false, error: 'Could not read valid dimensions from WebP image.' };
  }

  if (width < MIN_LISTING_IMAGE_WIDTH || height < MIN_LISTING_IMAGE_HEIGHT) {
    return {
      ok: false,
      error: `Image resolution (${width}×${height}px) is too small. Minimum required is ${MIN_LISTING_IMAGE_WIDTH}×${MIN_LISTING_IMAGE_HEIGHT}px.`,
    };
  }

  let cleanBytes = bytes;
  if (strippedMetadata) {
    if (vp8xChunkIdx !== -1 && keptChunks[vp8xChunkIdx].length >= 9) {
      // Clear EXIF (0x08) and XMP (0x04) flags in VP8X header
      keptChunks[vp8xChunkIdx][8] = keptChunks[vp8xChunkIdx][8] & ~0x0c;
    }
    const body = concatUint8Arrays(keptChunks);
    const header = new Uint8Array(12);
    header.set(bytes.subarray(0, 12), 0);
    writeUint32LE(header, 4, 4 + body.length);
    cleanBytes = concatUint8Arrays([header, body]);
  }

  return {
    ok: true,
    cleanBytes,
    mimeType: 'image/webp',
    ext: 'webp',
    width,
    height,
    strippedMetadata,
  };
}

export function validateAndStripListingImage(bytes: Uint8Array): ImageValidationResult {
  if (bytes.length === 0) {
    return { ok: false, error: 'Image file is empty.' };
  }
  if (bytes.length > MAX_LISTING_IMAGE_BYTES) {
    return { ok: false, error: 'Product image must be 10 MB or smaller.' };
  }
  if (bytes.length < 12) {
    return { ok: false, error: 'Corrupted or incomplete image file.' };
  }

  // Reject GIFs explicitly
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38
  ) {
    return {
      ok: false,
      error: 'GIF and animated images are not supported. Use static JPG, PNG, or WebP photos.',
    };
  }

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return processJpeg(bytes);
  }
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return processPng(bytes);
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
    return processWebp(bytes);
  }

  return {
    ok: false,
    error: 'Unsupported image format. Upload static JPG, PNG, or WebP images only.',
  };
}
