"use client";
import { SignOut } from "@phosphor-icons/react";
import { Mark } from "@/components/Logo";
export default function Shell({ title, name, children, tabs, tab, setTab }: { title: string; name: string; children: React.ReactNode; tabs: { id: string; label: string; badge?: number }[]; tab: string; setTab: (t: string) => void }) {
  return (
    <div style={{ minHeight: "100vh" }}>
      <header style={{ background: "var(--encre)", color: "var(--papier)" }}>
        <div className="wrap row between" style={{ padding: "14px var(--pad)" }}>
          <div className="row" style={{ gap: 10 }}><Mark size={30} /><div><div className="serif" style={{ fontSize: 20, lineHeight: 1 }}>L&rsquo;Eden</div><div className="tiny" style={{ opacity: .6 }}>{title}</div></div></div>
          <div className="row" style={{ gap: 10 }}><span className="small" style={{ opacity: .75 }}>{name}</span>
            <button className="icon-btn" style={{ borderColor: "rgba(245,241,234,.25)", color: "var(--papier)" }} aria-label="Se déconnecter" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); location.href = "/connexion"; }}><SignOut size={18} /></button></div>
        </div>
        <div className="wrap scroller" style={{ padding: "0 var(--pad) 12px" }}>
          {tabs.map((t) => <button key={t.id} className={`chip ${tab === t.id ? "on" : ""}`} style={{ borderColor: "rgba(245,241,234,.25)", ...(tab === t.id ? { background: "var(--papier)", color: "var(--encre)" } : { color: "var(--papier)" }) }} onClick={() => setTab(t.id)}>{t.label}{t.badge ? <span className="tag rouge" style={{ padding: "2px 7px" }}>{t.badge}</span> : null}</button>)}
        </div>
      </header>
      <main className="wrap" style={{ padding: "28px var(--pad) 80px" }}>{children}</main>
    </div>
  );
}
