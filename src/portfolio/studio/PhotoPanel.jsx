import React, { useCallback, useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import BlobImage from "../../lib/BlobImage";
import { stripJpegMetadata } from "../../lib/exif";
import { C, btn, card, confirmDelete, dangerBtn, fresh, h2, hint, input, label, listHead, statusStyle } from "./shared";

// Must match the server's allowed pattern in api/photo-upload.js.
const cleanBase = (name) =>
  name
    .replace(/\.[^.]+$/, "")
    .replace(/[^A-Za-z0-9 _().-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120) || "photo";

// Gallery originals are public, so nothing location- or device-identifying may
// ride along. JPEGs are cleaned losslessly; HEIC (which most browsers can't
// display anyway) is converted to JPEG where the browser can decode it — the
// canvas re-encode carries no metadata. Anything else is uploaded as-is.
async function prepareForUpload(file) {
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (file.type === "image/jpeg" || ext === "jpg" || ext === "jpeg") {
    const { bytes } = stripJpegMetadata(new Uint8Array(await file.arrayBuffer()));
    return { file: new File([bytes], file.name, { type: "image/jpeg" }), ext: ext === "jpeg" ? "jpeg" : "jpg" };
  }
  if (file.type === "image/heic" || file.type === "image/heif" || ext === "heic" || ext === "heif") {
    let bitmap;
    try {
      bitmap = await createImageBitmap(file); // applies EXIF orientation to the pixels
    } catch {
      throw new Error("this browser can’t convert HEIC. Upload from Safari, or export the photo as JPEG first.");
    }
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext("2d").drawImage(bitmap, 0, 0);
    bitmap.close?.();
    const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.92));
    if (!blob) throw new Error("couldn’t convert this HEIC photo to JPEG.");
    return { file: new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" }), ext: "jpg" };
  }
  return { file, ext: ext || "jpg" };
}

export default function PhotoPanel({ request, verifySession }) {
  const [category, setCategory] = useState("");
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const [photos, setPhotos] = useState(null);
  const [listError, setListError] = useState("");
  const [deleting, setDeleting] = useState(null); // photo id being deleted
  const inputRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const d = await request(fresh("/api/photos"));
      setPhotos(d.photos || []);
      setListError("");
    } catch (err) {
      setListError(`Could not load photos: ${err.message}`);
    }
  }, [request]);

  useEffect(() => {
    load();
  }, [load]);

  async function uploadPhotos() {
    if (uploading) return;
    if (!files.length) return setStatus("Failed: pick at least one image.");
    const cat = (category.trim().split(/\s+/)[0] || "misc").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 32) || "misc";
    setUploading(true);
    setStatus(`Uploading 0 / ${files.length}…`);
    let done = 0;
    for (const [index, file] of files.entries()) {
      try {
        const prepared = await prepareForUpload(file);
        const pathname = `photography/${cat} ${cleanBase(file.name)}.${prepared.ext}`;
        await upload(pathname, prepared.file, { access: "public", handleUploadUrl: "/api/photo-upload", contentType: prepared.file.type || undefined });
        done += 1;
        setStatus(`Uploading ${done} / ${files.length}…`);
      } catch (err) {
        setUploading(false);
        if (!(await verifySession())) return; // session expired → Studio locks itself
        // Keep only the files that haven't gone up yet, so "Upload" again retries
        // the rest instead of colliding with the ones that already succeeded.
        const remaining = files.slice(index);
        setFiles(remaining);
        const dup = /already exists/i.test(err.message);
        const reason = dup
          ? "a photo with that name already exists. Rename the file or delete the old one first."
          : err.message;
        const progress = done ? `Uploaded ${done} of ${done + remaining.length}. ` : "";
        setStatus(`Failed on “${file.name}”: ${reason} ${progress}${remaining.length} file${remaining.length === 1 ? " is" : "s are"} still selected — fix it and press Upload to retry.`);
        if (done) load();
        return;
      }
    }
    setUploading(false);
    setFiles([]);
    if (inputRef.current) inputRef.current.value = "";
    setStatus(`Done — ${done} photo${done === 1 ? "" : "s"} uploaded. They’ll appear on the site within a minute.`);
    load();
  }

  async function remove(p) {
    const name = p.id.replace(/^photography\//, "");
    if (deleting || !confirmDelete("the photo", name, p.id)) return;
    setDeleting(p.id);
    try {
      await request("/api/photo-upload", { method: "DELETE", body: { pathname: p.id } });
      setStatus(`Deleted ${name}.`);
      await load();
    } catch (err) {
      setStatus(`Failed: ${err.message}`);
    } finally {
      setDeleting(null);
    }
  }

  return (
    <section style={card} aria-labelledby="studio-photos-h">
      <h2 id="studio-photos-h" style={h2}>Add photos</h2>
      <p style={hint}>
        Category becomes the filter tag on the gallery (one word, e.g. <em>cars</em>, <em>street</em>, <em>nature</em>).
      </p>
      <label style={label} htmlFor="photo-cat">Category</label>
      <input id="photo-cat" style={input} value={category} onChange={(e) => setCategory(e.target.value)} placeholder="nature" />
      <label style={{ ...label, marginTop: 16 }} htmlFor="photo-files">Images</label>
      <input
        ref={inputRef}
        id="photo-files"
        style={{ ...input, padding: 10 }}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,.heic"
        multiple
        onChange={(e) => { setFiles(Array.from(e.target.files || [])); setStatus(""); }}
      />
      {files.length > 0 && (
        <p style={{ color: C.muted, fontSize: 12, marginTop: 8, lineHeight: 1.5 }}>
          {files.length} file{files.length === 1 ? "" : "s"} selected
          {files.length <= 6 && <>: {files.map((f) => f.name).join(", ")}</>}
        </p>
      )}
      <p style={{ ...hint, margin: "8px 0 0" }}>Location and camera details are removed before upload. HEIC photos are converted to JPEG.</p>
      <button style={{ ...btn, marginTop: 16, opacity: uploading ? 0.6 : 1 }} onClick={uploadPhotos} disabled={uploading}>
        {uploading ? "Uploading…" : "Upload photos"}
      </button>
      {status && <p role="status" style={statusStyle(status)}>{status}</p>}

      <span style={listHead}>Published photos{photos ? ` · ${photos.length}` : ""}</span>
      {listError && <p style={statusStyle(listError)}>{listError}</p>}
      {!photos && !listError && <p style={{ color: C.muted, fontSize: 13 }}>Loading…</p>}
      {photos && photos.length === 0 && <p style={{ color: C.muted, fontSize: 13 }}>No photos yet.</p>}
      {photos && photos.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 12 }}>
          {photos.map((p) => (
            <figure key={p.id} style={{ margin: 0, border: `1px solid ${C.line}`, borderRadius: 10, overflow: "hidden", background: "rgba(255,255,255,.02)" }}>
              <BlobImage src={p.thumb} alt="" widths={[384]} sizes="150px" loading="lazy" decoding="async" style={{ width: "100%", height: 110, objectFit: "cover", display: "block" }} />
              <figcaption style={{ padding: "8px 10px 10px" }}>
                <div style={{ fontFamily: C.mono, fontSize: 9.5, letterSpacing: ".1em", textTransform: "uppercase", color: C.gold }}>{p.category}</div>
                <div title={p.id} style={{ fontSize: 12.5, marginTop: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {p.id.replace(/^photography\//, "")}
                </div>
                <button
                  style={{ ...dangerBtn, marginTop: 8, opacity: deleting === p.id ? 0.5 : 1 }}
                  onClick={() => remove(p)}
                  disabled={!!deleting}
                  aria-label={`Delete ${p.id.replace(/^photography\//, "")}`}
                >
                  {deleting === p.id ? "Deleting…" : "Delete"}
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
