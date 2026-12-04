"use client";
import Link from "next/link";
import Image from "next/image";
import { Plus } from "@phosphor-icons/react";
import { Product, fcfa } from "@/lib/catalog";
import { useCart } from "./Cart";

export default function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  const { add } = useCart();
  const img = p.images[0] || "/brand/mark-512-fond.png";
  return (
    <div className="pcard">
      <div className="ph">
        <Link href={`/produit/${p.slug}`} aria-label={p.name} style={{ position: "absolute", inset: 0 }}>
          <Image src={img} alt={p.name} fill sizes="(max-width:640px) 50vw, (max-width:960px) 50vw, 25vw" priority={priority} />
        </Link>
        <span className="tags">
          {p.badge && <span className="tag">{p.badge}</span>}
          {p.oldPrice ? <span className="tag rouge">-{Math.round((1 - p.price / p.oldPrice) * 100)} %</span> : null}
          {p.stock === 0 && <span className="tag noir">Épuisé</span>}
        </span>
        {p.stock > 0 && (
          <button className="quick" aria-label={`Ajouter ${p.name} au panier`} onClick={() => add({ id: p.id, color: p.colors[0]?.name, snap: { name: p.name, price: p.price, image: img, slug: p.slug } })}>
            <Plus size={20} weight="bold" />
          </button>
        )}
      </div>
      <Link href={`/produit/${p.slug}`}>
        <div className="brand">{p.brand}</div>
        <div className="name">{p.name}</div>
        <div className="price num" style={{ marginTop: 4 }}>{fcfa(p.price)}{p.oldPrice ? <span className="old">{fcfa(p.oldPrice)}</span> : null}</div>
      </Link>
    </div>
  );
}
