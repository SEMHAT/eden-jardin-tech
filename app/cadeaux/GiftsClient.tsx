"use client";
import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { GIFT_PERSONAS, OCCASIONS } from "@/lib/content";
import { PRODUCTS, Product, fcfa } from "@/lib/catalog";
import { useCart } from "@/components/Cart";

type Bundle = { title: string; items: Product[]; total: number; note: string };

function compose(personaId: string, budget: number): Bundle[] {
  const persona = GIFT_PERSONAS.find((p) => p.id === personaId)!;
  const pool = PRODUCTS.filter((p) => (persona.cats as readonly string[]).includes(p.category) && p.stock > 0);
  const score = (p: Product) => persona.prio.reduce((t, k, i) => t + p.scores[k as keyof Product["scores"]] * (3 - i), 0);
  const within = pool.filter((p) => p.price + 3500 <= budget).sort((a, b) => score(b) - score(a));
  const out: Bundle[] = [];
  // 1. La valeur sûre : le meilleur produit dans le budget
  if (within[0]) out.push({ title: "La valeur sûre", items: [within[0]], total: within[0].price, note: "Le meilleur choix pour son usage, sans dépasser votre budget." });
  // 2. Le duo : un principal + un accessoire complémentaire
  for (const main of within) {
    const acc = PRODUCTS.filter((p) => p.category !== main.category && (p.category === "audio" || p.category === "wearables" || p.category === "gaming") && main.price + p.price + 7000 <= budget).sort((a, b) => b.price - a.price)[0];
    if (acc && main.id !== out[0]?.items[0].id) { out.push({ title: "Le duo complice", items: [main, acc], total: main.price + acc.price, note: "Un appareil et l'accessoire qui va avec : le cadeau qu'on déballe deux fois." }); break; }
  }
  // 3. La petite attention : malin, avec gravure
  const small = [...pool].filter((p) => p.price + 11000 <= budget).sort((a, b) => a.price - b.price).find((p) => !out.some((b) => b.items.includes(p)));
  if (small) out.push({ title: "La petite attention gravée", items: [small], total: small.price + 7500, note: "Un objet utile, rendu unique par une gravure de son prénom." });
  return out;
}

export default function GiftsClient() {
  const [persona, setPersona] = useState<string>("etudiant");
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [budget, setBudget] = useState(150000);
  const [message, setMessage] = useState("");
  const bundles = useMemo(() => compose(persona, budget), [persona, budget]);
  const { add } = useCart();
  const offer = (b: Bundle) => b.items.forEach((p, i) => add({ id: p.id, color: p.colors[0]?.name, gift: true, custom: b.title.includes("gravée") && i === 0 ? { finish: "Standard", color: p.colors[0]?.name ?? "", engraving: message.slice(0, 18) || "Pour toi", extra: 7500 } : undefined }));

  return (
    <div style={{ background: "radial-gradient(ellipse at 50% -10%, rgba(233,196,106,.16), transparent 55%)" }}>
      <div className="wrap">
        <div className="pagehead">
          <span className="eyebrow" style={{ color: "var(--or)" }}>Gift Ideas</span>
          <h1 className="h1">Offrir, c&rsquo;est <em style={{ color: "var(--or)" }}>connaître</em>.</h1>
          <p className="lead" style={{ marginTop: 18 }}>Trois questions, trois idées prêtes à offrir. Chaque cadeau part dans l&rsquo;écrin Eden avec votre mot, écrit à la main.</p>
        </div>
        <div className="card pad stack">
          <div className="field"><label>Pour qui ?</label><div className="row" style={{ gap: 8 }}>{GIFT_PERSONAS.map((p) => <button key={p.id} className={`chip ${persona === p.id ? "on" : ""}`} onClick={() => setPersona(p.id)}>{p.emoji} {p.label}</button>)}</div></div>
          <div className="grid g2">
            <div className="field"><label htmlFor="occ">Occasion</label><select id="occ" className="select" value={occasion} onChange={(e) => setOccasion(e.target.value)}>{OCCASIONS.map((o) => <option key={o}>{o}</option>)}</select></div>
            <div className="field"><label>Budget · {fcfa(budget)}</label><input type="range" min={40000} max={1000000} step={5000} value={budget} onChange={(e) => setBudget(+e.target.value)} aria-label="Budget cadeau" /></div>
          </div>
          <div className="field"><label htmlFor="msg">Votre mot sur la carte</label><input id="msg" className="input" maxLength={140} placeholder={`Joyeux ${occasion.toLowerCase()} !`} value={message} onChange={(e) => setMessage(e.target.value)} /></div>
        </div>
        <div className="grid g3" style={{ marginTop: 32 }}>
          <AnimatePresence mode="popLayout">
            {bundles.map((b, i) => (
              <motion.div key={b.title + b.items.map((x) => x.id).join()} layout initial={{ opacity: 0, rotateX: -12, y: 40 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * .1, duration: .7 }}
                className="card" style={{ borderColor: "rgba(233,196,106,.28)", background: "linear-gradient(180deg, #17140b, var(--nuit-2))" }}>
                <div style={{ display: "grid", gridTemplateColumns: b.items.length > 1 ? "1fr 1fr" : "1fr", aspectRatio: "4/3" }}>
                  {b.items.map((p) => <div key={p.id} style={{ position: "relative" }}><Image src={p.image} alt={p.name} fill className="img-cover" sizes="33vw" /></div>)}
                </div>
                <div className="stack" style={{ padding: 24 }}>
                  <span className="mono small" style={{ color: "var(--or)" }}>0{i + 1} · {b.title.toUpperCase()}</span>
                  <div className="h3">{b.items.map((x) => x.name).join(" + ")}</div>
                  <p className="muted small">{b.note}</p>
                  <div className="row between"><span className="small muted">Écrin + carte incluse</span><b className="serif" style={{ fontSize: 26 }}>{fcfa(b.total + 3500 * b.items.length)}</b></div>
                  <button className="btn" style={{ ["--bg" as string]: "var(--or)" }} onClick={() => offer(b)}>Offrir ce cadeau <span className="arr">→</span></button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        {!bundles.length && <p className="muted" style={{ padding: 40, textAlign: "center" }}>Augmentez un peu le budget pour voir des idées.</p>}
        <section className="section grid g2" style={{ alignItems: "center" }}>
          <div className="ratio" style={{ aspectRatio: "4/3" }}><Image src="/img/gift-open.jpg" alt="Ouverture d'un écrin cadeau" fill className="img-cover" sizes="50vw" /></div>
          <div className="stack">
            <h2 className="h2">L&rsquo;écrin <em style={{ color: "var(--or)" }}>Eden</em></h2>
            <p className="lead">Boîte rigide noire, papier de soie, carte manuscrite et ruban or. Livré en main propre à Lomé avec un message vidéo optionnel du livreur au moment de la remise.</p>
            <p className="muted small">Échange possible sous 14 jours avec le reçu cadeau, même si l&rsquo;objet a été ouvert.</p>
            <Link href="/studio" className="btn ghost" style={{ alignSelf: "flex-start" }}>Ajouter une gravure dans le Studio</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
