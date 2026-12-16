import React, { useState } from "react";
import { OPTIMIZE, WIDTHS, isBlobPhoto, optimizedUrl } from "./images";

// Photos live in Vercel Blob as full-size originals (~5 MB each). In production
// they're served through Vercel's image optimizer (configured in vercel.json →
// "images"), which resizes and converts them to AVIF/WebP. Widths and qualities
// here must stay within that config. If the optimizer is unavailable (local dev,
// or a failed transform) the <img> falls back to the original file.

export default function BlobImage({ src, widths = [384, 640, 960], sizes, quality = 70, alt, onError, ...rest }) {
  // Remember *which* src failed, so a new src (e.g. the next photo in the
  // lightbox) gets the optimizer again instead of inheriting the fallback.
  const [failedSrc, setFailedSrc] = useState(null);
  const ws = (widths || []).filter((w) => WIDTHS.includes(w));
  const useOptimizer = OPTIMIZE && failedSrc !== src && isBlobPhoto(src) && ws.length > 0;
  return (
    <img
      {...rest}
      alt={alt}
      src={useOptimizer ? optimizedUrl(src, ws[ws.length - 1], quality) : src}
      srcSet={useOptimizer ? ws.map((w) => `${optimizedUrl(src, w, quality)} ${w}w`).join(", ") : undefined}
      sizes={useOptimizer ? sizes : undefined}
      onError={(e) => {
        if (useOptimizer) setFailedSrc(src);
        else onError?.(e);
      }}
    />
  );
}
