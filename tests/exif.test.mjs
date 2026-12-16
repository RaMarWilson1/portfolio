import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { stripJpegMetadata, jpegOrientation } from "../src/lib/exif.js";

const has = (bytes, s) => Buffer.from(bytes).includes(Buffer.from(s, "latin1"));

// Minimal JPEG: SOI, APP0, APP1 Exif (Orientation=6 + a GPS IFD pointer and a
// GPS marker string), APP13, COM, DQT, SOS + scan bytes, EOI, then a trailing
// "embedded image" that carries its own Exif (like an iPhone gain map).
function syntheticJpeg() {
  const seg = (m, payload) => [0xff, m, ((payload.length + 2) >> 8) & 255, (payload.length + 2) & 255, ...payload];
  const ascii = (s) => [...s].map((c) => c.charCodeAt(0));
  const tiff = [
    ...ascii("MM"), 0x00, 0x2a, 0, 0, 0, 8,
    0, 2, // two IFD0 entries
    0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0, // Orientation = 6
    0x88, 0x25, 0, 4, 0, 0, 0, 1, 0, 0, 0, 38, // GPS IFD pointer
    0, 0, 0, 0,
    ...ascii("GPSLAT40.7128N"),
  ];
  return Uint8Array.from([
    0xff, 0xd8,
    ...seg(0xe0, ascii("JFIF\0\x01\x01\0\0\x01\0\x01\0\0")),
    ...seg(0xe1, [...ascii("Exif\0\0"), ...tiff]),
    ...seg(0xed, ascii("Photoshop 3.0\0IPTC-CITY")),
    ...seg(0xfe, ascii("comment: serial 1234")),
    ...seg(0xdb, new Array(65).fill(1)),
    ...seg(0xda, [1, 1, 0, 0, 63, 0]),
    0x12, 0xff, 0x00, 0x34, 0xff, 0xd0, 0x56, // scan data w/ stuffed byte + restart
    0xff, 0xd9,
    0xff, 0xd8, ...seg(0xe1, [...ascii("Exif\0\0"), ...ascii("GPSLAT-trailing")]), 0xff, 0xd9,
  ]);
}

test("strips Exif/GPS, IPTC, comments and trailing images; keeps orientation and scan data", () => {
  const input = syntheticJpeg();
  assert.equal(jpegOrientation(input), 6);
  const { bytes, changed } = stripJpegMetadata(input);
  assert.equal(changed, true);
  for (const s of ["GPSLAT", "IPTC-CITY", "serial 1234", "Photoshop"]) assert.equal(has(bytes, s), false, s);
  assert.equal(jpegOrientation(bytes), 6, "orientation survives");
  assert.ok(has(bytes, "JFIF"), "JFIF kept");
  assert.deepEqual([...bytes.slice(-9)], [0x12, 0xff, 0x00, 0x34, 0xff, 0xd0, 0x56, 0xff, 0xd9], "scan bytes copied verbatim, ends at first EOI");
  assert.equal(stripJpegMetadata(bytes).changed, false, "idempotent");
});

test("leaves non-JPEG and malformed input untouched", () => {
  const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4]);
  assert.equal(stripJpegMetadata(png).bytes, png);
  const truncated = syntheticJpeg().slice(0, 30);
  assert.equal(stripJpegMetadata(truncated).changed, false);
});

test("real gallery photo: metadata removed, image data intact", () => {
  const dir = new URL("../upload/photography/", import.meta.url);
  const name = readdirSync(dir).find((f) => /\.jpe?g$/i.test(f));
  const input = new Uint8Array(readFileSync(new URL(name, dir)));
  const { bytes, changed } = stripJpegMetadata(input);
  assert.equal(changed, true);
  assert.equal(has(bytes, "Exif\0\0") && jpegOrientation(input) === 1, false, "no Exif left when orientation is normal");
  // The entropy-coded scan of the primary image is byte-identical.
  const sos = (b) => Buffer.from(b).indexOf(Buffer.from([0xff, 0xda]));
  const scanIn = Buffer.from(input).subarray(sos(input));
  const scanOut = Buffer.from(bytes).subarray(sos(bytes));
  assert.ok(scanIn.subarray(0, scanOut.length).equals(scanOut));
});
