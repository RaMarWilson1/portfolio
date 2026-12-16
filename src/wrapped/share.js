// Share a page: the native share sheet where there is one (phones, Safari),
// otherwise copy the link. Returns what happened so the UI can say so:
//   "shared" | "cancelled" | "copied" | "failed"
export async function shareOrCopy({ url, title, text }, nav = typeof navigator !== "undefined" ? navigator : undefined) {
  if (nav?.share) {
    const data = { url, title, text };
    if (!nav.canShare || nav.canShare(data)) {
      try {
        await nav.share(data);
        return "shared";
      } catch (err) {
        if (err?.name === "AbortError") return "cancelled";
        // NotAllowedError etc.: fall through to copying.
      }
    }
  }
  if (nav?.clipboard?.writeText) {
    try {
      await nav.clipboard.writeText(url);
      return "copied";
    } catch {
      /* permission denied / insecure context → try the old way */
    }
  }
  return legacyCopy(url) ? "copied" : "failed";
}

function legacyCopy(value) {
  if (typeof document === "undefined") return false;
  const ta = document.createElement("textarea");
  ta.value = value;
  ta.setAttribute("readonly", "");
  ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

export const shareMessage = (result, url) =>
  ({
    shared: "Thanks for sharing.",
    copied: "Link copied.",
    cancelled: "",
    failed: `Couldn’t copy automatically. The link is ${url}`,
  })[result] ?? "";
