"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Product } from "@/lib/catalog";
import { useCart } from "@/components/Cart";

export default function AddToCart({ p }: { p: Product }) {
  const [color, setColor] = useState(p.colors[0]?.name);
  const [gift, setGift] = useState(false);
  const { add } = useCart();
  const r = useRouter();
  return (
    <div className="stack">
      <div className="row" style={{ gap: 12 }}>
        {p.colors.map((c) => <button key={c.name} aria-label={c.name} title={c.name} className={`swatch ${color === c.name ? "on" : ""}`} style={{ background: c.hex }} onClick={() => setColor(c.name)} />)}
        <span className="small muted">{color}</span>
      </div>
      <label className="row small" style={{ gap: 10, cursor: "pointer" }}>
        <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} style={{ accentColor: "var(--or)", width: 18, height: 18 }} />
        Emballage cadeau « Écrin Eden » + carte manuscrite (+3 500 FCFA)
      </label>
      <div className="row">
        <button className="btn" disabled={p.stock <= 0} onClick={() => add({ id: p.id, color, gift })}>Ajouter au panier <span className="arr">→</span></button>
        <button className="btn ghost" disabled={p.stock <= 0} onClick={() => { add({ id: p.id, color, gift }); r.push("/panier"); }}>Acheter maintenant</button>
      </div>
    </div>
  );
}
