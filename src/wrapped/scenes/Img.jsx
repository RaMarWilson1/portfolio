import React from "react";

/* ── images ── */
export default function Img({ im, className, eager, sizes, alt }) {
  if (!im) return null;
  return (
    <img
      className={className}
      src={im.src}
      alt={alt ?? im.alt}
      width={im.width}
      height={im.height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      sizes={sizes}
    />
  );
}

