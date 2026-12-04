"use client";
import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import { Product, fcfa } from "@/lib/catalog";

export default function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current; if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
  };
  const reset = () => { if (ref.current) ref.current.style.transform = ""; };
  return (
    <Link ref={ref} href={`/produit/${p.slug}`} className="pcard" onPointerMove={onMove} onPointerLeave={reset}
      style={{ transition: "transform .6s cubic-bezier(.22,1,.36,1), border-color .4s" }}>
      <div className="ph">
        <Image src={p.image} alt={p.name} fill sizes="(max-width:640px) 100vw, (max-width:960px) 50vw, 25vw" priority={priority} />
      </div>
      <div className="tags">
        {p.badge && <span className="tag seve">{p.badge}</span>}
        {p.oldPrice && <span className="tag rouge">-{Math.round((1 - p.price / p.oldPrice) * 100)}%</span>}
        {p.stock <= 3 && <span className="tag">Plus que {p.stock}</span>}
      </div>
      <div className="info">
        <div className="brand">{p.brand}</div>
        <div className="name">{p.name}</div>
        <div className="price"><b>{fcfa(p.price)}</b>{p.oldPrice && <s>{fcfa(p.oldPrice)}</s>}</div>
      </div>
      <span className="plus" aria-hidden="true">→</span>
    </Link>
  );
}
