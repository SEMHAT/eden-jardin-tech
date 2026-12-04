"use client";
import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { EVENTS } from "@/lib/content";
import { SplitTitle } from "@/components/Reveal";

const fmt = (d: string) => new Date(d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lome" });

export default function EventsClient() {
  const [open, setOpen] = useState<string | null>(null);
  const [f, setF] = useState({ name: "", phone: "", guests: 1 });
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const sorted = [...EVENTS].sort((a, b) => +new Date(a.date) - +new Date(b.date));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch("/api/rsvp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, event: open }) });
    const j = await r.json(); setMsg(r.ok ? { ok: true, t: "C'est noté ! Vous recevrez la confirmation et le lieu exact sur WhatsApp." } : { ok: false, t: j.error });
  };
  return (
    <div className="wrap">
      <div className="pagehead">
        <span className="eyebrow">Eden Events · programme 2027 (dates indicatives)</span>
        <SplitTitle as="h1" className="h1" text="Là où la tech se _rencontre_." />
      </div>
      <div className="stack" style={{ marginBottom: 100 }}>
        {sorted.map((ev, i) => (
          <motion.div key={ev.id} className="card" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .8 }}
            style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
            <div style={{ position: "relative", minHeight: 300 }}><Image src={ev.image} alt="" fill className="img-cover" sizes="50vw" /><span className="tag seve" style={{ position: "absolute", top: 16, left: 16 }}>{ev.kind}</span></div>
            <div className="stack" style={{ padding: "clamp(24px,4vw,48px)" }}>
              <span className="mono small" style={{ color: "var(--seve)" }}>0{i + 1} · {fmt(ev.date).toUpperCase()}</span>
              <h2 className="h2" style={{ fontSize: "clamp(28px,3vw,44px)" }}>{ev.title}</h2>
              <p className="muted">{ev.blurb}</p>
              <p className="small">📍 {ev.place} · {ev.capacity} places</p>
              <button className="btn" style={{ alignSelf: "flex-start" }} onClick={() => { setOpen(ev.id); setMsg(null); }}>Je réserve ma place <span className="arr">→</span></button>
              <AnimatePresence>
                {open === ev.id && (
                  <motion.form onSubmit={submit} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: "hidden" }} className="stack">
                    <div className="grid g3" style={{ paddingTop: 8 }}>
                      <input className="input" placeholder="Nom complet" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-label="Nom" />
                      <input className="input" placeholder="WhatsApp" required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} aria-label="Téléphone" />
                      <select className="select" value={f.guests} onChange={(e) => setF({ ...f, guests: +e.target.value })} aria-label="Nombre de places">{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} place{n > 1 ? "s" : ""}</option>)}</select>
                    </div>
                    <button className="btn sm" style={{ alignSelf: "flex-start" }}>Confirmer</button>
                    {msg && <p className={msg.ok ? "okmsg" : "err"}>{msg.t}</p>}
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
