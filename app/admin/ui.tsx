"use client";
import { useState } from "react";
import { X, UploadSimple, Trash, ArrowLeft, ArrowRight } from "@phosphor-icons/react";

export function Drawer({ title, onClose, children, footer }: { title: string; onClose: () => void; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(27,26,23,.45)", display: "flex", justifyContent: "flex-end" }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: "min(720px, 100%)", height: "100%", background: "var(--papier)", display: "flex", flexDirection: "column", boxShadow: "-20px 0 60px rgba(0,0,0,.2)" }}>
        <div className="row between" style={{ padding: "18px 24px", borderBottom: "1px solid var(--ligne)" }}><b className="serif" style={{ fontSize: 26 }}>{title}</b><button className="icon-btn" onClick={onClose} aria-label="Fermer"><X size={18} /></button></div>
        <div className="stack" style={{ padding: 24, overflowY: "auto", flex: 1 }}>{children}</div>
        <div className="row between" style={{ padding: "14px 24px", borderTop: "1px solid var(--ligne)", background: "var(--craie)" }}>{footer}</div>
      </div>
    </div>
  );
}

// Redimensionne l'image dans le navigateur (WebP, 1600 px max) avant l'envoi : rapide même en 3G.
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob((b) => res(b!), "image/webp", 0.82));
}
export async function uploadImage(file: File): Promise<string> {
  const blob = await shrink(file).catch(() => file);
  const fd = new FormData(); fd.append("file", new File([blob], "photo.webp", { type: blob.type || "image/webp" }));
  const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const j = await r.json(); if (!r.ok) throw new Error(j.error); return j.url;
}

export function Images({ value, onChange, max = 8 }: { value: string[]; onChange: (v: string[]) => void; max?: number }) {
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  const add = async (files: FileList | null) => {
    if (!files) return; setBusy(true); setErr(null);
    try { const urls: string[] = []; for (const f of Array.from(files).slice(0, max - value.length)) urls.push(await uploadImage(f)); onChange([...value, ...urls]); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  const move = (i: number, d: number) => { const v = [...value]; const j = i + d; if (j < 0 || j >= v.length) return; [v[i], v[j]] = [v[j], v[i]]; onChange(v); };
  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="row" style={{ gap: 10 }}>
        {value.map((src, i) => (
          <div key={src + i} className="ratio" style={{ width: 104, height: 104, borderRadius: 14, outline: i === 0 ? "2px solid var(--encre)" : "none", outlineOffset: 2 }}>
            <img src={src} alt="" className="img-cover" style={{ position: "absolute", inset: 0 }} />
            <div className="row" style={{ position: "absolute", bottom: 4, left: 4, right: 4, gap: 2, justifyContent: "space-between" }}>
              <button type="button" className="tag" style={{ padding: 4 }} onClick={() => move(i, -1)} aria-label="Avancer"><ArrowLeft size={12} /></button>
              <button type="button" className="tag rouge" style={{ padding: 4 }} onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Retirer"><Trash size={12} /></button>
              <button type="button" className="tag" style={{ padding: 4 }} onClick={() => move(i, 1)} aria-label="Reculer"><ArrowRight size={12} /></button>
            </div>
          </div>
        ))}
        {value.length < max && (
          <label className="ratio" style={{ width: 104, height: 104, borderRadius: 14, border: "1.5px dashed var(--ligne-2)", background: "transparent", display: "grid", placeItems: "center", cursor: "pointer" }}>
            <span className="stack tiny muted" style={{ textAlign: "center", gap: 4 }}><UploadSimple size={22} style={{ margin: "0 auto" }} />{busy ? "Envoi" : "Ajouter"}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => add(e.target.files)} />
          </label>
        )}
      </div>
      <p className="tiny muted">La première photo est la photo principale. Les images sont compressées automatiquement.</p>
      {err && <p className="err">{err}</p>}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="row small" style={{ gap: 10, cursor: "pointer" }}>
      <span onClick={() => onChange(!checked)} style={{ width: 40, height: 24, borderRadius: 12, background: checked ? "var(--feuille)" : "var(--sable)", position: "relative", transition: "background .2s", flexShrink: 0 }}>
        <span style={{ position: "absolute", top: 3, left: checked ? 19 : 3, width: 18, height: 18, borderRadius: 9, background: "#fff", transition: "left .2s" }} />
      </span>{label}
    </label>
  );
}
