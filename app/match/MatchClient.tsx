"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { PRODUCTS, fcfa } from "@/lib/catalog";
import { compare } from "@/lib/finder";

export default function MatchClient() {
  const sp = useSearchParams();
  const [a, setA] = useState("galaxy-a56");
  const [b, setB] = useState("iphone-16");
  useEffect(() => { const x = sp.get("a"); if (x && PRODUCTS.some((p) => p.slug === x)) { setA(x); const pa = PRODUCTS.find((p) => p.slug === x)!; const other = PRODUCTS.find((p) => p.category === pa.category && p.slug !== x && p.price > pa.price) ?? PRODUCTS.find((p) => p.category === pa.category && p.slug !== x); if (other) setB(other.slug); } }, [sp]);
  const A = PRODUCTS.find((p) => p.slug === a)!, B = PRODUCTS.find((p) => p.slug === b)!;
  const c = useMemo(() => compare(A, B), [A, B]);
  const specKeys = Array.from(new Set([...Object.keys(A.specs), ...Object.keys(B.specs)]));
  const Sel = ({ v, set }: { v: string; set: (s: string) => void }) => (
    <select className="select" value={v} onChange={(e) => set(e.target.value)} aria-label="Choisir un appareil">
      {["phones", "laptops", "tablets", "audio", "wearables", "gaming"].map((cat) => <optgroup key={cat} label={cat}>{PRODUCTS.filter((p) => p.category === cat).map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}</optgroup>)}
    </select>
  );
  return (
    <div className="wrap">
      <div className="pagehead">
        <span className="eyebrow">Match your device</span>
        <h1 className="h1">Celui que vous voulez <em>contre</em> celui qu&rsquo;il vous faut.</h1>
      </div>
      <div className="grid" style={{ gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: 16 }}>
        {[{ p: A, v: a, s: setA, w: c.wins.a }, null, { p: B, v: b, s: setB, w: c.wins.b }].map((x, i) => x === null ? <div key={i} className="serif" style={{ fontSize: "clamp(36px,6vw,80px)", fontStyle: "italic", color: "var(--pomme)" }}>vs</div> : (
          <div key={i} className="card">
            <div style={{ position: "relative", aspectRatio: "4/3" }}><Image src={x.p.image} alt={x.p.name} fill className="img-cover" sizes="45vw" />
              {x.w > (i === 0 ? c.wins.b : c.wins.a) && <span className="tag seve" style={{ position: "absolute", top: 12, left: 12 }}>Gagne {x.w} critères</span>}</div>
            <div className="stack" style={{ padding: 18 }}><Sel v={x.v} set={x.s} /><div className="row between"><b className="h3">{x.p.name}</b><b style={{ color: "var(--seve)" }}>{fcfa(x.p.price)}</b></div></div>
          </div>
        ))}
      </div>
      <div className="card pad" style={{ marginTop: 24 }}>
        {c.rows.map((r) => (
          <div key={r.key} className="grid" style={{ gridTemplateColumns: "1fr minmax(84px,150px) 1fr", gap: 10, alignItems: "center", padding: "14px 0", borderBottom: "1px solid var(--ligne)" }}>
            <div className="bar" style={{ transform: "scaleX(-1)" }}><motion.i initial={{ width: 0 }} animate={{ width: `${r.a * 10}%` }} transition={{ duration: 1 }} style={{ opacity: r.a >= r.b ? 1 : .4 }} /></div>
            <div style={{ textAlign: "center" }} className="small"><b>{r.a}</b> <span className="muted">· {r.label} ·</span> <b>{r.b}</b></div>
            <div className="bar"><motion.i initial={{ width: 0 }} animate={{ width: `${r.b * 10}%` }} transition={{ duration: 1 }} style={{ opacity: r.b >= r.a ? 1 : .4 }} /></div>
          </div>
        ))}
        <div className="stack" style={{ marginTop: 24 }}>
          <span className="eyebrow">Le conseil Eden</span>
          <p className="serif" style={{ fontSize: "clamp(22px,2.6vw,34px)", lineHeight: 1.25 }}>{c.advice}</p>
        </div>
      </div>
      <div className="card pad" style={{ marginTop: 24 }}>
        <div className="mono small muted" style={{ marginBottom: 10 }}>FICHES TECHNIQUES</div>
        {specKeys.map((k) => <div key={k} className="grid small" style={{ gridTemplateColumns: "1fr minmax(84px,140px) 1fr", gap: 10, padding: "10px 0", borderBottom: "1px solid var(--ligne)" }}><span style={{ textAlign: "right" }}>{A.specs[k] ?? "—"}</span><span className="muted" style={{ textAlign: "center" }}>{k}</span><span>{B.specs[k] ?? "—"}</span></div>)}
      </div>
      <div className="row" style={{ justifyContent: "center", margin: "32px 0 100px" }}>
        <Link href={`/produit/${A.slug}`} className="btn ghost">Choisir le {A.name}</Link><Link href={`/produit/${B.slug}`} className="btn">Choisir le {B.name}</Link>
      </div>
    </div>
  );
}
