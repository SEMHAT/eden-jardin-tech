"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { MagnifyingGlass, SlidersHorizontal } from "@phosphor-icons/react";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, Product, fcfa } from "@/lib/catalog";

export default function ShopClient({ products }: { products: Product[] }) {
  const sp = useSearchParams();
  const maxPrice = Math.max(100000, ...products.map((p) => p.price));
  const [cat, setCat] = useState<string>(sp.get("cat") || "all");
  const [q, setQ] = useState("");
  const [max, setMax] = useState(maxPrice);
  const [brand, setBrand] = useState("all");
  const [sort, setSort] = useState("pop");
  useEffect(() => { setCat(sp.get("cat") || "all"); }, [sp]);
  const brands = useMemo(() => Array.from(new Set(products.filter((p) => cat === "all" || p.category === cat).map((p) => p.brand))).sort(), [products, cat]);

  const shown = useMemo(() => {
    let l = products.filter((p) => (cat === "all" || p.category === cat) && (brand === "all" || p.brand === brand) && p.price <= max && (p.name + " " + p.brand + " " + p.tagline).toLowerCase().includes(q.toLowerCase()));
    if (sort === "asc") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "desc") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "promo") l = [...l].sort((a, b) => Number(!!b.oldPrice) - Number(!!a.oldPrice));
    return l;
  }, [products, cat, brand, q, max, sort]);

  return (
    <div className="wrap">
      <div className="pagehead">
        <span className="eyebrow">Shop</span>
        <h1 className="h1" style={{ marginTop: 14 }}>Cueillez la tech qui vous <em>ressemble</em>.</h1>
      </div>
      <div className="scroller" style={{ marginBottom: 14 }}>
        <button className={`chip ${cat === "all" ? "on" : ""}`} onClick={() => { setCat("all"); setBrand("all"); }}>Tout <span className="muted tiny">{products.length}</span></button>
        {CATEGORIES.map((c) => { const n = products.filter((p) => p.category === c.id).length; return n ? <button key={c.id} className={`chip ${cat === c.id ? "on" : ""}`} onClick={() => { setCat(c.id); setBrand("all"); }}>{c.label} <span className="tiny" style={{ opacity: .6 }}>{n}</span></button> : null; })}
      </div>
      <div className="card" style={{ padding: 14, marginBottom: 32, display: "grid", gridTemplateColumns: "minmax(0,1.4fr) minmax(0,.8fr) minmax(0,1fr) minmax(0,.8fr)", gap: 12, alignItems: "center" }} data-filters>
        <label className="row" style={{ gap: 10, flexWrap: "nowrap", padding: "0 6px" }}><MagnifyingGlass size={18} color="#6f6a62" />
          <input className="input" style={{ border: 0, padding: "10px 0", background: "transparent", boxShadow: "none" }} placeholder="Rechercher un modèle, une marque…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Recherche" /></label>
        <select className="select" value={brand} onChange={(e) => setBrand(e.target.value)} aria-label="Marque"><option value="all">Toutes les marques</option>{brands.map((b) => <option key={b}>{b}</option>)}</select>
        <div><div className="row between tiny"><span className="muted row" style={{ gap: 6 }}><SlidersHorizontal size={14} />Jusqu&rsquo;à</span><b className="num">{fcfa(max)}</b></div><input type="range" min={20000} max={maxPrice} step={10000} value={max} onChange={(e) => setMax(+e.target.value)} aria-label="Prix maximum" /></div>
        <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Trier">
          <option value="pop">Recommandés</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option><option value="promo">Promotions d&rsquo;abord</option>
        </select>
      </div>
      <p className="small muted" style={{ marginBottom: 18 }}>{shown.length} produit{shown.length > 1 ? "s" : ""}</p>
      <motion.div layout className="grid g4" style={{ minHeight: 300 }}>
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <motion.div key={p.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, delay: Math.min(i, 8) * 0.025 }}>
              <ProductCard p={p} priority={i < 4} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {!shown.length && (
        <div style={{ textAlign: "center", padding: "40px 0" }} className="stack">
          <img src="/ill/the-void.svg" alt="" style={{ width: 220, margin: "0 auto" }} />
          <p className="muted">Aucun produit avec ces filtres. Élargissez le budget ou la recherche.</p>
        </div>
      )}
      <div style={{ height: 100 }} />
      <style>{`@media (max-width: 860px){ [data-filters]{ grid-template-columns: 1fr 1fr !important; } [data-filters] > :first-child{ grid-column: 1/-1 } }`}</style>
    </div>
  );
}
