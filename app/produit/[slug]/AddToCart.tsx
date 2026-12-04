"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Gift, Handbag } from "@phosphor-icons/react";
import { Product, fcfa } from "@/lib/catalog";
import { useCart } from "@/components/Cart";

export default function AddToCart({ p, giftWrap }: { p: Product; giftWrap: number }) {
  const [color, setColor] = useState(p.colors[0]?.name);
  const [gift, setGift] = useState(false);
  const { add } = useCart();
  const r = useRouter();
  const snap = { name: p.name, price: p.price, image: p.images[0] ?? "", slug: p.slug };
  return (
    <div className="stack">
      {p.colors.length > 0 && (
        <div className="row" style={{ gap: 12 }}>
          {p.colors.map((c) => <button key={c.name} aria-label={c.name} title={c.name} className={`swatch ${color === c.name ? "on" : ""}`} style={{ background: c.hex }} onClick={() => setColor(c.name)} />)}
          <span className="small muted">{color}</span>
        </div>
      )}
      <label className="row small" style={{ gap: 10, cursor: "pointer", flexWrap: "nowrap" }}>
        <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} />
        <Gift size={18} color="#C8322B" /> Écrin cadeau Eden et carte manuscrite (+{fcfa(giftWrap)})
      </label>
      <div className="row">
        <button className="btn rouge" disabled={p.stock <= 0} onClick={() => add({ id: p.id, color, gift, snap })}><Handbag size={18} />Ajouter au panier</button>
        <button className="btn ghost" disabled={p.stock <= 0} onClick={() => { add({ id: p.id, color, gift, snap }); r.push("/panier"); }}>Acheter maintenant</button>
      </div>
    </div>
  );
}
