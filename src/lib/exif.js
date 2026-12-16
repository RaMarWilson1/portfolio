// Lossless JPEG metadata removal for Studio uploads.
//
// Gallery originals are public ("View original" links straight to the file), so
// anything a phone embeds — GPS coordinates, device serials, capture time, XMP,
// IPTC — would be published with the photo. This walks the JPEG's marker
// segments and rebuilds the header without them. Pixel data is copied byte for
// byte, so there is no re-encode and no quality loss.
//
// Kept:    APP0 (JFIF), APP2 ICC_PROFILE (colour), APP14 (Adobe colour transform),
//          and the tables/frames/scans needed to decode.
// Removed: APP1 (Exif + XMP), APP2 MPF, APP3–APP13, APP15, COM, and anything after
//          the first image's EOI (iPhone gain maps / depth images carry their own Exif).
// The EXIF Orientation tag alone is re-added so portrait photos don't turn sideways.

const SOI = 0xd8, EOI = 0xd9, SOS = 0xda;

const ascii = (b, i, s) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0));

function readOrientation(b, start, end) {
  // start → "Exif\0\0"; TIFF header follows.
  const t = start + 6;
  if (t + 8 > end) return 1;
  const le = b[t] === 0x49;
  const u16 = (i) => (le ? b[i] | (b[i + 1] << 8) : (b[i] << 8) | b[i + 1]);
  const u32 = (i) => (le ? (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24)) >>> 0 : ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0);
  const ifd = t + u32(t + 4);
  if (ifd + 2 > end) return 1;
  const n = u16(ifd);
  for (let k = 0; k < n; k++) {
    const e = ifd + 2 + k * 12;
    if (e + 12 > end) break;
    if (u16(e) === 0x0112) {
      const v = u16(e + 8);
      return v >= 1 && v <= 8 ? v : 1;
    }
  }
  return 1;
}

// Minimal big-endian Exif APP1 holding only Orientation.
function orientationSegment(o) {
  return Uint8Array.from([
    0xff, 0xe1, 0x00, 0x22, // APP1, length 34
    0x45, 0x78, 0x69, 0x66, 0x00, 0x00, // "Exif\0\0"
    0x4d, 0x4d, 0x00, 0x2a, 0x00, 0x00, 0x00, 0x08, // "MM", 42, IFD0 at 8
    0x00, 0x01, // one entry
    0x01, 0x12, 0x00, 0x03, 0x00, 0x00, 0x00, 0x01, 0x00, o, 0x00, 0x00, // Orientation SHORT = o
    0x00, 0x00, 0x00, 0x00, // no next IFD
  ]);
}

function keepSegment(b, marker, i, len) {
  if (marker === 0xe0 || marker === 0xee) return true; // APP0 JFIF, APP14 Adobe
  if (marker === 0xe2) return ascii(b, i + 4, "ICC_PROFILE\0"); // colour profile yes, MPF no
  if (marker >= 0xe1 && marker <= 0xef) return false; // every other APPn
  if (marker === 0xfe) return false; // COM
  return len >= 2; // DQT, DHT, SOFn, DRI, …
}

/**
 * @param {Uint8Array} bytes  a JPEG file
 * @returns {{ bytes: Uint8Array, changed: boolean }}  `bytes` unchanged if not a parseable JPEG
 */
export function stripJpegMetadata(bytes) {
  const b = bytes;
  if (!(b instanceof Uint8Array) || b.length < 4 || b[0] !== 0xff || b[1] !== SOI) return { bytes, changed: false };

  const kept = [];
  let orientation = 1;
  let firstApp0 = false;
  let i = 2;
  let changed = false;

  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) return { bytes, changed: false }; // corrupt header: leave untouched
    const marker = b[i + 1];
    if (marker === 0xff) { i++; continue; } // fill byte
    if (marker === SOS) break;
    if (marker === EOI) return { bytes, changed: false };
    const len = (b[i + 2] << 8) | b[i + 3];
    if (len < 2 || i + 2 + len > b.length) return { bytes, changed: false };
    if (marker === 0xe1 && ascii(b, i + 4, "Exif\0\0")) orientation = readOrientation(b, i + 4, i + 2 + len);
    if (keepSegment(b, marker, i, len)) {
      if (kept.length === 0 && marker === 0xe0) firstApp0 = true;
      kept.push(b.subarray(i, i + 2 + len));
    } else changed = true;
    i += 2 + len;
  }
  if (i + 4 > b.length || b[i + 1] !== SOS) return { bytes, changed: false };

  // Scan data runs to the first real EOI (0xFF00 is a stuffed byte, FFD0–D7 are restarts).
  let end = -1;
  for (let j = i; j + 1 < b.length; j++) {
    if (b[j] === 0xff && b[j + 1] === EOI) { end = j + 2; break; }
  }
  if (end === -1) end = b.length;
  if (end < b.length) changed = true; // trailing embedded images dropped

  if (!changed) return { bytes, changed: false };

  const parts = [Uint8Array.from([0xff, SOI])];
  if (firstApp0) parts.push(kept.shift());
  if (orientation !== 1) parts.push(orientationSegment(orientation));
  parts.push(...kept, b.subarray(i, end));

  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  // Already clean (e.g. a second pass that only re-wrote the orientation tag): report no change.
  if (out.length === b.length && out.every((v, k) => v === b[k])) return { bytes, changed: false };
  return { bytes: out, changed: true };
}

/** Orientation value (1–8) of a JPEG, 1 when absent. Used by tests. */
export function jpegOrientation(b) {
  let i = 2;
  while (i + 4 <= b.length && b[i] === 0xff) {
    const m = b[i + 1];
    if (m === SOS || m === EOI) break;
    const len = (b[i + 2] << 8) | b[i + 3];
    if (m === 0xe1 && ascii(b, i + 4, "Exif\0\0")) return readOrientation(b, i + 4, i + 2 + len);
    i += 2 + len;
  }
  return 1;
}
