"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Priority, Recommendation } from "@/lib/finder";
import { fcfa, Category } from "@/lib/catalog";
import { useCart } from "@/components/Cart";
import { DeviceMobile, Laptop, DeviceTablet, GraduationCap, VideoCamera, Briefcase, GameController, Leaf, Camera, BatteryHigh, Coins, Globe, AndroidLogo, AppleLogo, ArrowRight, ArrowCounterClockwise, Check, Warning } from "@phosphor-icons/react";
type Ic = typeof Camera;

const PROFILES: { id: string; label: string; e: Ic; prio: Priority[] }[] = [
  { id: "etudiant", label: "Étudiant", e: GraduationCap, prio: ["value", "battery", "work"] },
  { id: "createur", label: "Créateur de contenu", e: VideoCamera, prio: ["photo", "work", "battery"] },
  { id: "pro", label: "Professionnel", e: Briefcase, prio: ["work", "battery", "photo"] },
  { id: "gamer", label: "Gamer", e: GameController, prio: ["gaming", "battery", "value"] },
  { id: "essentiel", label: "L'essentiel, simplement", e: Leaf, prio: ["value", "battery", "photo"] },
];
const PRIOS: { id: Priority; label: string; e: Ic }[] = [
  { id: "photo", label: "Photo et vidéo", e: Camera }, { id: "battery", label: "Autonomie", e: BatteryHigh }, { id: "gaming", label: "Jeux", e: GameController },
  { id: "work", label: "Travail et multitâche", e: Briefcase }, { id: "value", label: "Prix malin", e: Coins },
];
const CATS: { id: Category; label: string; e: Ic; max: number }[] = [
  { id: "phones", label: "Un smartphone", e: DeviceMobile, max: 950000 }, { id: "laptops", label: "Un ordinateur", e: Laptop, max: 1300000 }, { id: "tablets", label: "Une tablette", e: DeviceTablet, max: 600000 },
];

function Ring({ v }: { v: number }) {
  const r = 34, c = 2 * Math.PI * r;
  return (
    <svg width="84" height="84" viewBox="0 0 84 84" aria-label={`${v}% compatible`}>
      <circle cx="42" cy="42" r={r} stroke="#e2dccf" strokeWidth="6" fill="none" />
      <motion.circle cx="42" cy="42" r={r} stroke="#c8322b" strokeWidth="6" fill="none" strokeLinecap="round" transform="rotate(-90 42 42)"
        strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - v / 100) }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
      <text x="42" y="47" textAnchor="middle" fill="#1b1a17" fontSize="17" fontWeight="600">{v}%</text>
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
  const Opt = ({ on, onClick, e: E, label, badge }: { on: boolean; onClick: () => void; e: Ic; label: string; badge?: string }) => (
    <button onClick={onClick} className="card" style={{ padding: "20px 22px", textAlign: "left", display: "flex", gap: 16, alignItems: "center", borderColor: on ? "var(--encre)" : undefined, background: on ? "var(--encre)" : undefined, color: on ? "var(--papier)" : undefined, transition: "all .25s" }}>
      <span style={{ width: 46, height: 46, borderRadius: 14, display: "grid", placeItems: "center", background: on ? "var(--pomme)" : "var(--papier-2)", flexShrink: 0 }}><E size={24} color={on ? "#fff" : "#C8322B"} /></span>
      <span className="h3" style={{ fontSize: 18, flex: 1 }}>{label}</span>{badge && <span className="tag rouge">{badge}</span>}
    </button>
  );

  return (
    <div className="wrap" style={{ minHeight: "100vh" }}>
      <div className="pagehead" style={{ paddingBottom: 30 }}>
        <div className="grid" style={{ gridTemplateColumns: "minmax(0,1.3fr) minmax(0,.7fr)", alignItems: "center", gap: 32 }} data-fh><div><span className="eyebrow">Find your Phone</span>
        <h1 className="h1" style={{ marginTop: 14 }}>Cinq questions. <em>Trois</em> recommandations honnêtes.</h1></div><img src="/ill/choice.svg" alt="" className="ill fh-ill" style={{ maxWidth: 360 }} /></div><style>{`@media (max-width:760px){ [data-fh]{ grid-template-columns:1fr !important } .fh-ill{ display:none } }`}</style>
      </div>
      {step < 5 && (
        <div className="row" style={{ gap: 6, marginBottom: 36 }}>
          {steps.map((s, i) => <button key={s} onClick={() => i < step && setStep(i)} style={{ flex: 1, minWidth: 50 }}>
            <div style={{ height: 3, borderRadius: 3, background: i <= step ? "var(--pomme)" : "var(--ligne-2)", transition: "background .4s" }} />
            <div className="tiny" style={{ marginTop: 8, color: i === step ? "var(--encre)" : "var(--gris)", textAlign: "left", fontWeight: 600 }}>{i + 1}. {s}</div>
          </button>)}
        </div>
      )}
      <AnimatePresence mode="wait">
        {step === 0 && <Q k={0}><h2 className="h2">Que cherchez-vous ?</h2><div className="grid g3">{CATS.map((c) => <Opt key={c.id} on={cat === c.id} e={c.e} label={c.label} onClick={() => { setCat(c.id); setBudget(Math.min(budget, c.max)); setStep(1); }} />)}</div></Q>}
        {step === 1 && <Q k={1}><h2 className="h2">Vous êtes plutôt…</h2><div className="grid g3">{PROFILES.map((p) => <Opt key={p.id} on={profile === p.id} e={p.e} label={p.label} onClick={() => { setProfile(p.id); if (!prios.length) setPrios(p.prio as Priority[]); setStep(2); }} />)}</div></Q>}
        {step === 2 && <Q k={2}><h2 className="h2">Ce qui compte le plus <span className="muted" style={{ fontSize: ".5em" }}>(jusqu&rsquo;à 3, dans l&rsquo;ordre)</span></h2>
          <div className="grid g3">{PRIOS.map((p) => { const idx = prios.indexOf(p.id); return <Opt key={p.id} on={idx >= 0} e={p.e} badge={idx >= 0 ? String(idx + 1) : undefined} label={p.label} onClick={() => togglePrio(p.id)} />; })}</div>
          <button className="btn" style={{ alignSelf: "flex-start" }} disabled={!prios.length} onClick={() => setStep(3)}>Continuer <ArrowRight size={16} className="arr" /></button></Q>}
        {step === 3 && <Q k={3}><h2 className="h2">Votre budget maximum</h2>
          <div className="card pad stack"><b className="serif" style={{ fontSize: "clamp(44px,7vw,96px)", letterSpacing: "-.04em", lineHeight: 1 }}>{fcfa(budget)}</b>
            <input type="range" min={60000} max={maxB} step={5000} value={budget} onChange={(e) => setBudget(+e.target.value)} aria-label="Budget" />
            <div className="row">{[100000, 200000, 350000, 600000].filter((v) => v <= maxB).map((v) => <button key={v} className="chip" onClick={() => setBudget(v)}>{fcfa(v)}</button>)}</div></div>
          <button className="btn" style={{ alignSelf: "flex-start" }} onClick={() => setStep(4)}>Continuer <ArrowRight size={16} className="arr" /></button></Q>}
        {step === 4 && <Q k={4}><h2 className="h2">Une préférence d&rsquo;univers ?</h2>
          <div className="grid g3">{[{ id: "any", e: Globe, l: "Peu importe" }, { id: "android", e: AndroidLogo, l: "Plutôt Android" }, { id: "apple", e: AppleLogo, l: "Plutôt iPhone ou Mac" }].map((o) => <Opt key={o.id} on={eco === o.id} e={o.e} label={o.l} onClick={() => setEco(o.id as typeof eco)} />)}</div>
          <button className="btn rouge" style={{ alignSelf: "flex-start" }} onClick={run}>Voir mes recommandations <ArrowRight size={16} className="arr" /></button></Q>}
        {step === 5 && (
          <Q k={5}>
            {loading ? (
              <div style={{ padding: "80px 0", textAlign: "center" }} className="stack">
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.6, ease: "linear" }} style={{ width: 64, height: 64, borderRadius: "50%", border: "2px solid var(--ligne-2)", borderTopColor: "var(--pomme)", margin: "0 auto" }} />
                <p className="serif" style={{ fontSize: 28 }}>On parcourt le jardin pour vous</p>
              </div>
            ) : (
              <>
                <div className="row between"><h2 className="h2">Votre <em>sélection</em></h2><button className="btn ghost sm" onClick={() => { setStep(0); setRes(null); }}><ArrowCounterClockwise size={16} />Recommencer</button></div>
                <div className="grid g3">
                  {res?.map((r, i) => (
                    <motion.div key={r.product.id} className="card" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15, duration: .8 }} style={{ borderColor: i === 0 ? "var(--encre)" : undefined }}>
                      <div style={{ position: "relative", aspectRatio: "4/3" }}><Image src={r.product.images[0]} alt={r.product.name} fill className="img-cover" sizes="33vw" />
                        {i === 0 && <span className="tag rouge" style={{ position: "absolute", top: 14, left: 14 }}>Notre choix n°1</span>}</div>
                      <div className="pad stack" style={{ padding: 24 }}>
                        <div className="row between" style={{ flexWrap: "nowrap" }}><div><div className="tiny muted">{r.product.brand}</div><div className="h3">{r.product.name}</div><b className="num">{fcfa(r.product.price)}</b></div><Ring v={r.match} /></div>
                        <ul style={{ listStyle: "none", display: "grid", gap: 8 }} className="small">{r.reasons.map((x) => <li key={x} className="row" style={{ gap: 8, flexWrap: "nowrap", alignItems: "flex-start" }}><Check size={16} color="#2f5d46" style={{ marginTop: 2 }} />{x}</li>)}{r.tradeoff && <li className="row muted" style={{ gap: 8, flexWrap: "nowrap", alignItems: "flex-start" }}><Warning size={16} style={{ marginTop: 2 }} />{r.tradeoff}</li>}</ul>
                        <div className="row"><button className="btn sm" onClick={() => add({ id: r.product.id, color: r.product.colors[0]?.name, snap: { name: r.product.name, price: r.product.price, image: r.product.images[0], slug: r.product.slug } })}>Ajouter</button><Link href={`/produit/${r.product.slug}`} className="btn ghost sm">Détails</Link></div>
                      </div>
                    </motion.div>
                  ))}
                </div>
                <p className="muted small">Besoin d&rsquo;un avis humain ? Comparez deux modèles avec <Link href="/match" style={{ textDecoration: "underline" }}>Match your device</Link> ou écrivez-nous sur WhatsApp depuis le panier.</p>
              </>
            )}
          </Q>
        )}
      </AnimatePresence>
      <div style={{ height: 100 }} />
    </div>
  );
}
