"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import ProductCard from "@/components/ProductCard";
import { SplitTitle } from "@/components/Reveal";
import { CATEGORIES, PRODUCTS, Product, fcfa } from "@/lib/catalog";

export default function ShopClient() {
  const sp = useSearchParams();
  const [cat, setCat] = useState<string>(sp.get("cat") || "all");
  const [q, setQ] = useState("");
  const [max, setMax] = useState(1200000);
  const [sort, setSort] = useState("pop");
  const [list, setList] = useState<Product[]>(PRODUCTS);
  useEffect(() => { setCat(sp.get("cat") || "all"); }, [sp]);
  // stock en direct depuis l'API (base de données)
  useEffect(() => { fetch("/api/products").then((r) => r.json()).then((j) => j.products && setList(j.products)).catch(() => {}); }, []);

  const shown = useMemo(() => {
    let l = list.filter((p) => (cat === "all" || p.category === cat) && p.price <= max && (p.name + p.brand + p.tagline).toLowerCase().includes(q.toLowerCase()));
    if (sort === "asc") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "desc") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "value") l = [...l].sort((a, b) => b.scores.value - a.scores.value);
    return l;
  }, [list, cat, q, max, sort]);

  return (
    <div className="wrap">
      <div className="pagehead">
        <span className="eyebrow">Shop · {shown.length} articles</span>
        <SplitTitle as="h1" className="h1" text="Cueillez la _tech_ qui vous ressemble." />
      </div>
      <div className="glass" style={{ position: "sticky", top: 90, zIndex: 10, borderRadius: 24, padding: 14, marginBottom: 32 }}>
        <div className="row" style={{ gap: 8, overflowX: "auto", flexWrap: "nowrap", paddingBottom: 4 }}>
          <button className={`chip ${cat === "all" ? "on" : ""}`} onClick={() => setCat("all")}>Tout</button>
          {CATEGORIES.map((c) => <button key={c.id} className={`chip ${cat === c.id ? "on" : ""}`} onClick={() => setCat(c.id)}>{c.label}</button>)}
        </div>
        <div className="grid" style={{ gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr) minmax(0,.8fr)", marginTop: 12, alignItems: "center" }} data-filters>
          <input className="input" placeholder="Rechercher une marque, un modèle…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Recherche" />
          <div><div className="row between small"><span className="mono muted">MAX</span><b>{fcfa(max)}</b></div><input type="range" min={30000} max={1200000} step={10000} value={max} onChange={(e) => setMax(+e.target.value)} aria-label="Prix maximum" /></div>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Trier">
            <option value="pop">Recommandés</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option><option value="value">Meilleur rapport</option>
          </select>
        </div>
      </div>
      <motion.div layout className="grid g4" style={{ minHeight: 400 }}>
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <motion.div key={p.id} layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .95 }} transition={{ duration: .5, delay: Math.min(i, 8) * 0.03 }}>
              <ProductCard p={p} priority={i < 4} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {!shown.length && <p className="muted" style={{ textAlign: "center", padding: 60 }}>Rien ne pousse ici avec ces filtres. Élargissez le budget ou la recherche.</p>}
      <div style={{ height: 80 }} />
      <style>{`@media (max-width: 760px){ [data-filters]{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
