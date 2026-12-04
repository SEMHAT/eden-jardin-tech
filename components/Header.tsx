"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "./Logo";
import { useCart } from "./Cart";

export const NAV = [
  { href: "/shop", label: "Shop" },
  { href: "/find", label: "Find your Phone" },
  { href: "/studio", label: "Studio" },
  { href: "/cadeaux", label: "Gift Ideas" },
  { href: "/match", label: "Match" },
  { href: "/stores", label: "Stores" },
  { href: "/media", label: "Média" },
  { href: "/events", label: "Events" },
];

export default function Header() {
  const path = usePathname();
  const { count } = useCart();
  const [hide, setHide] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let last = 0;
    const on = () => { const y = window.scrollY; setHide(y > 200 && y > last); last = y; };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [path]);
  return (
    <>
      <a href="#main" className="skip">Aller au contenu</a>
      <header className={`hdr ${hide && !open ? "hide" : ""}`}>
        <div className="hdr-in glass">
          <Link href="/" aria-label="L'Eden, accueil"><Logo size={34} /></Link>
          <nav aria-label="Navigation principale">
            {NAV.map((n) => <Link key={n.href} href={n.href} className={path.startsWith(n.href) ? "on" : ""}>{n.label}</Link>)}
          </nav>
          <div className="row" style={{ gap: 8 }}>
            <Link href="/panier" className="cartbtn" aria-label={`Panier, ${count} article(s)`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 7h12l-1 13H7L6 7Z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
              {count > 0 && <i>{count}</i>}
            </Link>
            <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
              <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none">{open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}</svg>
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div className="mnav" initial={{ clipPath: "circle(0% at 95% 4%)" }} animate={{ clipPath: "circle(150% at 95% 4%)" }} exit={{ clipPath: "circle(0% at 95% 4%)" }} transition={{ duration: .7, ease: [0.22, 1, 0.36, 1] }}>
            {[{ href: "/", label: "Accueil" }, ...NAV, { href: "/marque", label: "La marque" }].map((n, i) => (
              <motion.div key={n.href} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .15 + i * .04 }}>
                <Link href={n.href} style={{ display: "block" }}>{n.label}</Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
