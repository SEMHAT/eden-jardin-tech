"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "@phosphor-icons/react";
import { CATEGORIES } from "@/lib/catalog";

export default function CategoryList({ counts }: { counts: Record<string, number> }) {
  const [hover, setHover] = useState<number>(0);
  return (
    <div className="grid" style={{ gridTemplateColumns: "minmax(0,1.1fr) minmax(0,1fr)", gap: "clamp(24px,5vw,80px)", alignItems: "center" }} data-cats>
      <div>
        {CATEGORIES.map((c, i) => (
          <Link key={c.id} href={`/shop?cat=${c.id}`} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)}
            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "20px 0", borderBottom: "1px solid var(--ligne)" }}>
            <span style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
              <span className="tiny muted num">0{i + 1}</span>
              <span className="serif" style={{ fontSize: "clamp(30px,3.6vw,52px)", lineHeight: 1, color: hover === i ? "var(--pomme)" : "var(--encre)", transition: "color .3s" }}>{c.label}</span>
            </span>
            <span className="row muted small" style={{ gap: 10 }}><span className="cat-count">{counts[c.id] ?? 0} produits</span><ArrowUpRight size={22} /></span>
          </Link>
        ))}
      </div>
      <div className="ratio cat-img" style={{ aspectRatio: "4/5" }}>
        <AnimatePresence mode="popLayout">
          <motion.div key={hover} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} style={{ position: "absolute", inset: 0 }}>
            <Image src={CATEGORIES[hover].image} alt={CATEGORIES[hover].label} fill className="img-cover" sizes="45vw" />
          </motion.div>
        </AnimatePresence>
        <div className="tag" style={{ position: "absolute", left: 16, bottom: 16 }}>{CATEGORIES[hover].blurb}</div>
      </div>
      <style>{`@media (max-width: 860px){ [data-cats]{ grid-template-columns: 1fr !important; } [data-cats] .cat-img{ display:none } }`}</style>
    </div>
  );
}
