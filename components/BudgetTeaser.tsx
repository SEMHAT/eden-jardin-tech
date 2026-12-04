"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { recommend, Priority } from "@/lib/finder";
import { fcfa } from "@/lib/catalog";

const PR: { id: Priority; label: string }[] = [
  { id: "photo", label: "📸 Photo" }, { id: "battery", label: "🔋 Batterie" }, { id: "gaming", label: "🎮 Jeux" }, { id: "work", label: "💼 Travail" }, { id: "value", label: "💰 Prix" },
];

export default function BudgetTeaser() {
  const [budget, setBudget] = useState(250000);
  const [prio, setPrio] = useState<Priority>("photo");
  const top = useMemo(() => recommend({ category: "phones", budget, priorities: [prio, "value", "battery"] })[0], [budget, prio]);
  return (
    <div className="card" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", minHeight: 520 }} data-teaser>
      <div className="pad" style={{ padding: "clamp(24px,4vw,56px)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 32 }}>
        <div className="stack">
          <span className="eyebrow">Find your Phone · aperçu</span>
          <h3 className="h2">Votre budget. Votre usage. <em>Le bon</em> téléphone.</h3>
        </div>
        <div className="stack">
          <div className="row between"><span className="mono small muted">BUDGET MAX</span><b className="serif" style={{ fontSize: 34 }}>{fcfa(budget)}</b></div>
          <input type="range" min={80000} max={950000} step={5000} value={budget} onChange={(e) => setBudget(+e.target.value)} aria-label="Budget maximum" />
          <div className="row" style={{ gap: 8 }}>{PR.map((p) => <button key={p.id} className={`chip ${prio === p.id ? "on" : ""}`} onClick={() => setPrio(p.id)}>{p.label}</button>)}</div>
          <Link href={`/find?budget=${budget}&p=${prio}`} className="btn" style={{ alignSelf: "flex-start" }}>Affiner avec le conseiller <span className="arr">→</span></Link>
        </div>
      </div>
      <div style={{ position: "relative", minHeight: 360, background: "var(--sous-bois)" }}>
        <AnimatePresence mode="wait">
          {top && (
            <motion.div key={top.product.id} initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .6 }} style={{ position: "absolute", inset: 0 }}>
              <Image src={top.product.image} alt={top.product.name} fill className="img-cover" sizes="50vw" />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 30%, rgba(7,17,13,.92))" }} />
              <div style={{ position: "absolute", left: 24, right: 24, bottom: 24 }} className="stack">
                <div className="row"><span className="tag seve">{top.match}% compatible</span><span className="tag">{top.product.brand}</span></div>
                <div className="h3" style={{ fontSize: 30 }}>{top.product.name}</div>
                <p className="muted small">{top.reasons[0]}</p>
                <Link href={`/produit/${top.product.slug}`} className="btn ivoire sm" style={{ alignSelf: "flex-start" }}>{fcfa(top.product.price)} · Voir <span className="arr">→</span></Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <style>{`@media (max-width: 860px){ [data-teaser]{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
