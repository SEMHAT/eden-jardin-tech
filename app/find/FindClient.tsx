"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Priority, Recommendation } from "@/lib/finder";
import { fcfa, Category } from "@/lib/catalog";
import { useCart } from "@/components/Cart";

const PROFILES = [
  { id: "etudiant", label: "Étudiant·e", e: "🎓", prio: ["value", "battery", "work"] },
  { id: "createur", label: "Créateur·rice de contenu", e: "🎬", prio: ["photo", "work", "battery"] },
  { id: "pro", label: "Pro / entrepreneur", e: "💼", prio: ["work", "battery", "photo"] },
  { id: "gamer", label: "Gamer", e: "🎮", prio: ["gaming", "battery", "value"] },
  { id: "essentiel", label: "L'essentiel, sans prise de tête", e: "🌿", prio: ["value", "battery", "photo"] },
];
const PRIOS: { id: Priority; label: string; e: string }[] = [
  { id: "photo", label: "Photo & vidéo", e: "📸" }, { id: "battery", label: "Autonomie", e: "🔋" }, { id: "gaming", label: "Jeux", e: "🎮" },
  { id: "work", label: "Travail & multitâche", e: "💼" }, { id: "value", label: "Prix malin", e: "💰" },
];
const CATS: { id: Category; label: string; e: string; max: number }[] = [
  { id: "phones", label: "Un smartphone", e: "📱", max: 950000 }, { id: "laptops", label: "Un ordinateur", e: "💻", max: 1200000 }, { id: "tablets", label: "Une tablette", e: "📲", max: 600000 },
];

function Ring({ v }: { v: number }) {
  const r = 34, c = 2 * Math.PI * r;
  return (
    <svg width="84" height="84" viewBox="0 0 84 84" aria-label={`${v}% compatible`}>
      <circle cx="42" cy="42" r={r} stroke="rgba(244,239,230,.12)" strokeWidth="6" fill="none" />
      <motion.circle cx="42" cy="42" r={r} stroke="var(--seve)" strokeWidth="6" fill="none" strokeLinecap="round" transform="rotate(-90 42 42)"
        strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - v / 100) }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
      <text x="42" y="47" textAnchor="middle" fill="var(--ivoire)" fontSize="17" fontWeight="600">{v}%</text>
    </svg>
  );
}

export default function FindClient() {
  const sp = useSearchParams();
  const [step, setStep] = useState(0);
  const [cat, setCat] = useState<Category>("phones");
  const [profile, setProfile] = useState<string | null>(null);
  const [prios, setPrios] = useState<Priority[]>([]);
  const [budget, setBudget] = useState(250000);
  const [eco, setEco] = useState<"any" | "apple" | "android">("any");
  const [res, setRes] = useState<Recommendation[] | null>(null);
  const [loading, setLoading] = useState(false);
  const { add } = useCart();

  useEffect(() => {
    const b = Number(sp.get("budget")); const p = sp.get("p") as Priority | null;
    if (b) setBudget(b);
    if (p) { setPrios([p]); setStep(2); }
  }, [sp]);

  const togglePrio = (p: Priority) => setPrios((cur) => cur.includes(p) ? cur.filter((x) => x !== p) : cur.length < 3 ? [...cur, p] : cur);
  const run = async () => {
    setLoading(true); setStep(5);
    const finalP = prios.length ? prios : (PROFILES.find((x) => x.id === profile)?.prio as Priority[]) ?? ["value"];
    const r = await fetch("/api/recommend", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ category: cat, budget, priorities: finalP, profile, ecosystem: eco }) });
    const j = await r.json(); setRes(j.results ?? []);
    setTimeout(() => setLoading(false), 900);
  };
  const maxB = CATS.find((c) => c.id === cat)!.max;
  const steps = ["Appareil", "Profil", "Priorités", "Budget", "Écosystème"];

  const Q = ({ k, children }: { k: number; children: React.ReactNode }) => (
    <motion.div key={k} initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }} transition={{ duration: .5, ease: [0.22, 1, 0.36, 1] }} className="stack">{children}</motion.div>
  );
  const Opt = ({ on, onClick, e, label }: { on: boolean; onClick: () => void; e: string; label: string }) => (
    <button onClick={onClick} className="card" style={{ padding: "22px 22px", textAlign: "left", display: "flex", gap: 16, alignItems: "center", borderColor: on ? "var(--seve)" : undefined, background: on ? "rgba(200,255,77,.07)" : undefined, transition: "all .3s" }}>
      <span style={{ fontSize: 30 }}>{e}</span><span className="h3" style={{ fontSize: 19 }}>{label}</span>
    </button>
  );

  return (
    <div className="wrap" style={{ minHeight: "100vh" }}>
      <div className="pagehead" style={{ paddingBottom: 30 }}>
        <span className="eyebrow">Find your Phone · conseiller Eden</span>
        <h1 className="h1">Cinq questions. <em>Trois</em> recommandations honnêtes.</h1>
      </div>
      {step < 5 && (
        <div className="row" style={{ gap: 6, marginBottom: 36 }}>
          {steps.map((s, i) => <button key={s} onClick={() => i < step && setStep(i)} style={{ flex: 1, minWidth: 50 }}>
            <div style={{ height: 3, borderRadius: 3, background: i <= step ? "var(--seve)" : "var(--ligne-2)", transition: "background .4s" }} />
            <div className="mono small" style={{ marginTop: 8, color: i === step ? "var(--ivoire)" : "var(--brume)", textAlign: "left", fontSize: 11 }}>{i + 1}. {s}</div>
          </button>)}
        </div>
      )}
      <AnimatePresence mode="wait">
        {step === 0 && <Q k={0}><h2 className="h2">Que cherchez-vous ?</h2><div className="grid g3">{CATS.map((c) => <Opt key={c.id} on={cat === c.id} e={c.e} label={c.label} onClick={() => { setCat(c.id); setBudget(Math.min(budget, c.max)); setStep(1); }} />)}</div></Q>}
        {step === 1 && <Q k={1}><h2 className="h2">Vous êtes plutôt…</h2><div className="grid g3">{PROFILES.map((p) => <Opt key={p.id} on={profile === p.id} e={p.e} label={p.label} onClick={() => { setProfile(p.id); if (!prios.length) setPrios(p.prio as Priority[]); setStep(2); }} />)}</div></Q>}
        {step === 2 && <Q k={2}><h2 className="h2">Ce qui compte le plus <span className="muted" style={{ fontSize: ".5em" }}>(jusqu&rsquo;à 3, dans l&rsquo;ordre)</span></h2>
          <div className="grid g3">{PRIOS.map((p) => { const idx = prios.indexOf(p.id); return <Opt key={p.id} on={idx >= 0} e={idx >= 0 ? ["①", "②", "③"][idx] : p.e} label={p.label} onClick={() => togglePrio(p.id)} />; })}</div>
          <button className="btn" style={{ alignSelf: "flex-start" }} disabled={!prios.length} onClick={() => setStep(3)}>Continuer <span className="arr">→</span></button></Q>}
        {step === 3 && <Q k={3}><h2 className="h2">Votre budget maximum</h2>
          <div className="card pad stack"><b className="serif" style={{ fontSize: "clamp(44px,7vw,96px)", letterSpacing: "-.04em", lineHeight: 1 }}>{fcfa(budget)}</b>
            <input type="range" min={60000} max={maxB} step={5000} value={budget} onChange={(e) => setBudget(+e.target.value)} aria-label="Budget" />
            <div className="row">{[100000, 200000, 350000, 600000].filter((v) => v <= maxB).map((v) => <button key={v} className="chip" onClick={() => setBudget(v)}>{fcfa(v)}</button>)}</div></div>
          <button className="btn" style={{ alignSelf: "flex-start" }} onClick={() => setStep(4)}>Continuer <span className="arr">→</span></button></Q>}
        {step === 4 && <Q k={4}><h2 className="h2">Une préférence d&rsquo;univers ?</h2>
          <div className="grid g3">{[{ id: "any", e: "🌍", l: "Peu importe" }, { id: "android", e: "🤖", l: "Plutôt Android" }, { id: "apple", e: "🍏", l: "Plutôt iPhone / Mac" }].map((o) => <Opt key={o.id} on={eco === o.id} e={o.e} label={o.l} onClick={() => setEco(o.id as typeof eco)} />)}</div>
          <button className="btn rouge" style={{ alignSelf: "flex-start" }} onClick={run}>Voir mes recommandations <span className="arr">→</span></button></Q>}
        {step === 5 && (
          <Q k={5}>
            {loading ? (
              <div style={{ padding: "80px 0", textAlign: "center" }} className="stack">
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.6, ease: "linear" }} style={{ width: 64, height: 64, borderRadius: "50%", border: "2px solid var(--ligne-2)", borderTopColor: "var(--seve)", margin: "0 auto" }} />
                <p className="serif" style={{ fontSize: 28 }}>On parcourt le jardin pour vous…</p>
              </div>
            ) : (
              <>
                <div className="row between"><h2 className="h2">Votre <em>sélection</em></h2><button className="btn ghost sm" onClick={() => { setStep(0); setRes(null); }}>↺ Recommencer</button></div>
                <div className="grid g3">
                  {res?.map((r, i) => (
                    <motion.div key={r.product.id} className="card" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15, duration: .8 }} style={{ borderColor: i === 0 ? "var(--seve)" : undefined }}>
                      <div style={{ position: "relative", aspectRatio: "4/3" }}><Image src={r.product.image} alt={r.product.name} fill className="img-cover" sizes="33vw" />
                        {i === 0 && <span className="tag seve" style={{ position: "absolute", top: 14, left: 14 }}>Notre choix n°1</span>}</div>
                      <div className="pad stack" style={{ padding: 24 }}>
                        <div className="row between" style={{ flexWrap: "nowrap" }}><div><div className="mono small muted">{r.product.brand}</div><div className="h3">{r.product.name}</div><b style={{ color: "var(--seve)" }}>{fcfa(r.product.price)}</b></div><Ring v={r.match} /></div>
                        <ul style={{ listStyle: "none", display: "grid", gap: 8 }} className="small">{r.reasons.map((x) => <li key={x}>✓ {x}</li>)}{r.tradeoff && <li className="muted">△ {r.tradeoff}</li>}</ul>
                        <div className="row"><button className="btn sm" onClick={() => add({ id: r.product.id, color: r.product.colors[0]?.name })}>Ajouter</button><Link href={`/produit/${r.product.slug}`} className="btn ghost sm">Détails</Link></div>
                      </div>
                    </motion.div>
                  ))}
                </div>
                <p className="muted small">Besoin d&rsquo;un avis humain ? Comparez deux modèles dans <Link href="/match" style={{ textDecoration: "underline" }}>Match your device</Link> ou écrivez-nous sur WhatsApp depuis le panier.</p>
              </>
            )}
          </Q>
        )}
      </AnimatePresence>
      <div style={{ height: 100 }} />
    </div>
  );
}
