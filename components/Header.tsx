"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Handbag, List, X, ArrowUpRight } from "@phosphor-icons/react";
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

export default function Header({ announcement }: { announcement?: string }) {
  const path = usePathname();
  const { count } = useCart();
  const [hide, setHide] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let last = 0;
    const on = () => { const y = window.scrollY; setHide(y > 240 && y > last); last = y; };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);
  if (path.startsWith("/admin") || path.startsWith("/espace")) return null;
  return (
    <>
      <a href="#main" className="skip">Aller au contenu</a>
      {announcement && <div className="annonce">{announcement}</div>}
      <header className={`hdr ${hide && !open ? "hide" : ""}`}>
        <div className="hdr-in">
          <Link href="/" aria-label="L'Eden, accueil"><Logo size={32} /></Link>
          <nav aria-label="Navigation principale">
            {NAV.map((n) => <Link key={n.href} href={n.href} className={path.startsWith(n.href) ? "on" : ""}>{n.label}</Link>)}
          </nav>
          <div className="row" style={{ gap: 8 }}>
            <Link href="/panier" className="icon-btn cartbtn" aria-label={`Panier, ${count} article(s)`}>
              <Handbag size={20} />
              {count > 0 && <i>{count}</i>}
            </Link>
            <button className="icon-btn burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
              {open ? <X size={20} /> : <List size={20} />}
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div className="mnav" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
            {[{ href: "/", label: "Accueil" }, ...NAV, { href: "/marque", label: "La marque" }].map((n, i) => (
              <motion.div key={n.href} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.03 }}>
                <Link href={n.href}>{n.label}<ArrowUpRight size={22} /></Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
