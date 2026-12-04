"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, BatteryHigh, GameController, Briefcase, Coins, ArrowRight } from "@phosphor-icons/react";
import { recommend, Priority } from "@/lib/finder";
import { Product, fcfa } from "@/lib/catalog";

const PR: { id: Priority; label: string; Icon: typeof Camera }[] = [
  { id: "photo", label: "Photo", Icon: Camera }, { id: "battery", label: "Batterie", Icon: BatteryHigh },
  { id: "gaming", label: "Jeux", Icon: GameController }, { id: "work", label: "Travail", Icon: Briefcase }, { id: "value", label: "Prix", Icon: Coins },
];

export default function FinderTeaser({ products }: { products: Product[] }) {
  const [budget, setBudget] = useState(500000);
  const [prio, setPrio] = useState<Priority>("photo");
  const top = useMemo(() => recommend({ category: "phones", budget, priorities: [prio, "value", "battery"] }, products)[0], [budget, prio, products]);
  return (
    <div className="card" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", minHeight: 520 }} data-teaser>
      <div style={{ padding: "clamp(24px,4vw,56px)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 32 }}>
        <div className="stack">
          <span className="eyebrow">Find your Phone</span>
          <h3 className="h2">Votre budget, votre usage, <em>le bon</em> téléphone.</h3>
          <p className="muted">Bougez le curseur, choisissez ce qui compte : la recommandation change en direct.</p>
        </div>
        <div className="stack">
          <div className="row between"><span className="label">Budget maximum</span><b className="serif num" style={{ fontSize: 34 }}>{fcfa(budget)}</b></div>
          <input type="range" min={150000} max={900000} step={10000} value={budget} onChange={(e) => setBudget(+e.target.value)} aria-label="Budget maximum" />
          <div className="row" style={{ gap: 8 }}>
            {PR.map(({ id, label, Icon }) => <button key={id} className={`chip ${prio === id ? "on" : ""}`} onClick={() => setPrio(id)}><Icon size={16} />{label}</button>)}
          </div>
          <Link href={`/find?budget=${budget}&p=${prio}`} className="btn" style={{ alignSelf: "flex-start" }}>Affiner avec le conseiller <ArrowRight size={16} className="arr" /></Link>
        </div>
      </div>
      <div style={{ position: "relative", minHeight: 380, background: "var(--papier-2)" }}>
        <AnimatePresence mode="wait">
          {top && (
            <motion.div key={top.product.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }} style={{ position: "absolute", inset: 0 }}>
              <Image src={top.product.images[0]} alt={top.product.name} fill className="img-cover" sizes="(max-width:860px) 100vw, 50vw" />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 40%, rgba(27,26,23,.78))" }} />
              <div style={{ position: "absolute", left: 24, right: 24, bottom: 24, color: "var(--papier)" }} className="stack">
                <div className="row"><span className="tag">{top.match} % compatible</span></div>
                <div><div className="tiny" style={{ opacity: .7 }}>{top.product.brand}</div><div className="serif" style={{ fontSize: 34, lineHeight: 1.05 }}>{top.product.name}</div></div>
                <p className="small" style={{ opacity: .85 }}>{top.reasons[0]}</p>
                <Link href={`/produit/${top.product.slug}`} className="btn clair sm" style={{ alignSelf: "flex-start" }}>{fcfa(top.product.price)} · Voir</Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <style>{`@media (max-width: 860px){ [data-teaser]{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
