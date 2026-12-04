"use client";
import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarBlank, MapPin, Users, ArrowRight, BellRinging } from "@phosphor-icons/react";
import { EdenEvent } from "@/lib/content";

const fmt = (d: string) => new Date(d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lome" });

export default function EventsClient({ events }: { events: EdenEvent[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [f, setF] = useState({ name: "", phone: "", guests: 1 });
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const sorted = [...events].sort((a, b) => (a.date ? +new Date(a.date) : 9e15) - (b.date ? +new Date(b.date) : 9e15));
  const submit = async (e: React.FormEvent, ev: EdenEvent) => {
    e.preventDefault();
    const r = await fetch("/api/rsvp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, event: ev.id }) });
    const j = await r.json();
    setMsg(r.ok ? { ok: true, t: ev.date ? "C'est noté. Le lieu exact et la confirmation arrivent sur WhatsApp." : "C'est noté. Vous serez parmi les premiers prévenus de la date." } : { ok: false, t: j.error });
  };
  return (
    <div className="wrap">
      <div className="pagehead grid" style={{ gridTemplateColumns: "minmax(0,1.2fr) minmax(0,.8fr)", alignItems: "center", gap: 32 }} data-eh>
        <div className="stack">
          <span className="eyebrow">Eden Events</span>
          <h1 className="h1">Là où la tech se <em>rencontre</em>.</h1>
          <p className="lead">Nuits du shopping, ateliers, dîners et rencontres pour les passionnés et les entrepreneurs tech de Lomé.</p>
        </div>
        <img src="/ill/conference-speaker.svg" alt="" className="ill eh-ill" style={{ maxWidth: 380, justifySelf: "end" }} />
      </div>
      <div className="stack" style={{ marginBottom: 100 }}>
        {sorted.map((ev) => (
          <motion.div key={ev.id} className="card" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
            style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
            <div style={{ position: "relative", minHeight: 280 }}>{ev.image && <Image src={ev.image} alt="" fill className="img-cover" sizes="50vw" />}<span className="tag" style={{ position: "absolute", top: 16, left: 16 }}>{ev.kind}</span></div>
            <div className="stack" style={{ padding: "clamp(24px,4vw,48px)" }}>
              <span className={`tag ${ev.date ? "rouge" : ""}`} style={{ alignSelf: "flex-start" }}><CalendarBlank size={14} />{ev.date ? fmt(ev.date) : "Date annoncée bientôt"}</span>
              <h2 className="h2" style={{ fontSize: "clamp(28px,3vw,44px)" }}>{ev.title}</h2>
              <p className="muted">{ev.blurb}</p>
              <div className="row small muted" style={{ gap: 18 }}><span className="row" style={{ gap: 6 }}><MapPin size={16} />{ev.place}</span>{ev.capacity > 0 && <span className="row" style={{ gap: 6 }}><Users size={16} />{ev.capacity} places</span>}</div>
              <button className="btn" style={{ alignSelf: "flex-start" }} onClick={() => { setOpen(open === ev.id ? null : ev.id); setMsg(null); }}>
                {ev.date ? <>Réserver ma place <ArrowRight size={16} className="arr" /></> : <><BellRinging size={16} />Être prévenu de la date</>}
              </button>
              <AnimatePresence>
                {open === ev.id && (
                  <motion.form onSubmit={(e) => submit(e, ev)} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: "hidden" }} className="stack">
                    <div className="grid g3" style={{ paddingTop: 8 }}>
                      <input className="input" placeholder="Nom complet" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-label="Nom" />
                      <input className="input" placeholder="WhatsApp" inputMode="tel" required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} aria-label="Téléphone" />
                      <select className="select" value={f.guests} onChange={(e) => setF({ ...f, guests: +e.target.value })} aria-label="Nombre de places">{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} place{n > 1 ? "s" : ""}</option>)}</select>
                    </div>
                    <button className="btn rouge sm" style={{ alignSelf: "flex-start" }}>Confirmer</button>
                    {msg && <p className={msg.ok ? "okmsg" : "err"}>{msg.t}</p>}
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        ))}
        {!sorted.length && <p className="muted">Le prochain programme arrive bientôt.</p>}
      </div>
      <style>{`@media (max-width: 760px){ [data-eh]{ grid-template-columns: 1fr !important } .eh-ill{ display:none } }`}</style>
    </div>
  );
}
