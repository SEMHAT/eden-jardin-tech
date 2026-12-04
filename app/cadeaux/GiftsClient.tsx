"use client";
import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { GraduationCap, VideoCamera, PersonSimpleRun, GameController, Heart, Briefcase, Gift, ArrowRight } from "@phosphor-icons/react";
import { GIFT_PERSONAS, OCCASIONS } from "@/lib/content";
import { Product, fcfa } from "@/lib/catalog";
import { useCart } from "@/components/Cart";

const ICONS = { etudiant: GraduationCap, createur: VideoCamera, sportif: PersonSimpleRun, gamer: GameController, parent: Heart, pro: Briefcase } as const;
type Bundle = { title: string; items: Product[]; total: number; note: string; engrave?: boolean };

function compose(products: Product[], personaId: string, budget: number, wrap: number, engr: number): Bundle[] {
  const persona = GIFT_PERSONAS.find((p) => p.id === personaId)!;
  const pool = products.filter((p) => (persona.cats as readonly string[]).includes(p.category) && p.stock > 0);
  const score = (p: Product) => persona.prio.reduce((t, k, i) => t + p.scores[k as keyof Product["scores"]] * (3 - i), 0);
  const within = pool.filter((p) => p.price + wrap <= budget).sort((a, b) => score(b) - score(a) || b.price - a.price);
  const out: Bundle[] = [];
  if (within[0]) out.push({ title: "La valeur sûre", items: [within[0]], total: within[0].price + wrap, note: "Le meilleur choix pour son usage, sans dépasser votre budget." });
  for (const main of within) {
    if (main.id === out[0]?.items[0].id) continue;
    const acc = products.filter((p) => p.stock > 0 && p.category !== main.category && ["audio", "wearables", "gaming"].includes(p.category) && main.price + p.price + 2 * wrap <= budget).sort((a, b) => b.price - a.price)[0];
    if (acc) { out.push({ title: "Le duo complice", items: [main, acc], total: main.price + acc.price + 2 * wrap, note: "Un appareil et l'accessoire qui va avec : un cadeau qu'on déballe deux fois." }); break; }
  }
  const small = [...products].filter((p) => p.stock > 0 && p.price + wrap + engr <= budget && p.customizable && !out.some((b) => b.items.includes(p))).sort((a, b) => a.price - b.price)[0];
  if (small) out.push({ title: "L'attention gravée", items: [small], total: small.price + wrap + engr, note: "Un objet utile, rendu unique par la gravure de son prénom.", engrave: true });
  return out;
}

export default function GiftsClient({ products, giftWrap, engraving }: { products: Product[]; giftWrap: number; engraving: number }) {
  const [persona, setPersona] = useState("etudiant");
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [budget, setBudget] = useState(300000);
  const [message, setMessage] = useState("");
  const bundles = useMemo(() => compose(products, persona, budget, giftWrap, engraving), [products, persona, budget, giftWrap, engraving]);
  const { add } = useCart();
  const offer = (b: Bundle) => b.items.forEach((p, i) => add({ id: p.id, color: p.colors[0]?.name, gift: true, snap: { name: p.name, price: p.price, image: p.images[0], slug: p.slug },
    custom: b.engrave && i === 0 ? { finish: "Mat velours", color: p.colors[0]?.name ?? "", pattern: "Uni", engraving: (message || "Pour toi").slice(0, 18), extra: engraving } : undefined }));

  return (
    <div className="wrap">
      <div className="pagehead grid" style={{ gridTemplateColumns: "minmax(0,1.2fr) minmax(0,.8fr)", alignItems: "center", gap: 32 }} data-gh>
        <div className="stack">
          <span className="eyebrow">Gift Ideas</span>
          <h1 className="h1">Offrir, c&rsquo;est <em>connaître</em>.</h1>
          <p className="lead">Trois questions, trois idées prêtes à offrir. Chaque cadeau part dans l&rsquo;écrin Eden, avec votre mot écrit à la main.</p>
        </div>
        <img src="/ill/gift-joy.svg" alt="" className="ill gh-ill" style={{ maxWidth: 380, justifySelf: "end" }} />
      </div>
      <div className="card pad stack">
        <div className="field"><span className="label" style={{ textTransform: "none", letterSpacing: 0, fontSize: 13, color: "var(--encre-2)" }}>Pour qui ?</span>
          <div className="row" style={{ gap: 8 }}>{GIFT_PERSONAS.map((p) => { const I = ICONS[p.id as keyof typeof ICONS]; return <button key={p.id} className={`chip ${persona === p.id ? "on" : ""}`} onClick={() => setPersona(p.id)}><I size={16} />{p.label}</button>; })}</div></div>
        <div className="grid g2">
          <div className="field"><label htmlFor="occ">Occasion</label><select id="occ" className="select" value={occasion} onChange={(e) => setOccasion(e.target.value)}>{OCCASIONS.map((o) => <option key={o}>{o}</option>)}</select></div>
          <div className="field"><label>Budget · <span className="num">{fcfa(budget)}</span></label><input type="range" min={50000} max={1200000} step={10000} value={budget} onChange={(e) => setBudget(+e.target.value)} aria-label="Budget cadeau" /></div>
        </div>
        <div className="field"><label htmlFor="msg">Votre mot sur la carte</label><input id="msg" className="input" maxLength={140} placeholder={`${occasion}, avec toute mon affection`} value={message} onChange={(e) => setMessage(e.target.value)} /></div>
      </div>
      <div className="grid g3" style={{ marginTop: 28 }}>
        <AnimatePresence mode="popLayout">
          {bundles.map((b, i) => (
            <motion.div key={b.title + b.items.map((x) => x.id).join()} layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.08, duration: 0.6 }} className="card">
              <div style={{ display: "grid", gridTemplateColumns: b.items.length > 1 ? "1fr 1fr" : "1fr", aspectRatio: "4/3", gap: 2, background: "var(--papier-2)" }}>
                {b.items.map((p) => <div key={p.id} style={{ position: "relative" }}><Image src={p.images[0]} alt={p.name} fill className="img-cover" sizes="33vw" /></div>)}
              </div>
              <div className="stack" style={{ padding: 24 }}>
                <span className="label">0{i + 1} · {b.title}</span>
                <div className="h3">{b.items.map((x) => x.name).join(" + ")}</div>
                <p className="muted small">{b.note}</p>
                <div className="row between"><span className="tiny muted row" style={{ gap: 6 }}><Gift size={14} />Écrin et carte inclus</span><b className="serif num" style={{ fontSize: 26 }}>{fcfa(b.total)}</b></div>
                <button className="btn block" onClick={() => offer(b)}>Offrir ce cadeau <ArrowRight size={16} className="arr" /></button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {!bundles.length && <p className="muted" style={{ padding: 40, textAlign: "center" }}>Augmentez un peu le budget pour voir des idées.</p>}
      <section className="section grid g2" style={{ alignItems: "center", gap: "clamp(28px,5vw,80px)" }}>
        <div className="ratio" style={{ aspectRatio: "4/3" }}><Image src="/img/gift-open.jpg" alt="Ouverture d'un écrin cadeau" fill className="img-cover" sizes="50vw" /></div>
        <div className="stack">
          <h2 className="h2">L&rsquo;écrin <em>Eden</em></h2>
          <p className="lead">Boîte rigide, papier de soie, carte écrite à la main et ruban. Livré en main propre à Lomé, à l&rsquo;heure que vous choisissez.</p>
          <p className="muted small">Échange possible sous 14 jours avec le reçu cadeau, même si l&rsquo;emballage a été ouvert.</p>
        </div>
      </section>
      <style>{`@media (max-width: 760px){ [data-gh]{ grid-template-columns: 1fr !important } .gh-ill{ display:none } }`}</style>
    </div>
  );
}
