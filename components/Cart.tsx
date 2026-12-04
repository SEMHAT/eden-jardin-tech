"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CheckCircle } from "@phosphor-icons/react";

export type Custom = { finish: string; color: string; engraving?: string; pattern?: string; extra: number; ref?: string };
export type Snap = { name: string; price: number; image: string; slug: string };
export type CartItem = { key: string; id: string; qty: number; color?: string; custom?: Custom; gift?: boolean; snap: Snap };
export type Fees = { giftWrap: number };

type Ctx = {
  items: CartItem[]; count: number; subtotal: number; giftWrap: number;
  add: (i: Omit<CartItem, "key" | "qty"> & { qty?: number }) => void;
  setQty: (key: string, qty: number) => void; remove: (key: string) => void; clear: () => void; toggleGift: (key: string) => void;
};
const C = createContext<Ctx | null>(null);
const KEY = "eden-cart-v2";

export function CartProvider({ children, giftWrap = 3500 }: { children: React.ReactNode; giftWrap?: number }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => { try { const r = localStorage.getItem(KEY); if (r) setItems(JSON.parse(r)); } catch {} }, []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} }, [items]);

  const add: Ctx["add"] = useCallback((i) => {
    const key = `${i.id}|${i.color ?? ""}|${i.custom ? JSON.stringify(i.custom) : ""}|${i.gift ? 1 : 0}`;
    setItems((prev) => {
      const ex = prev.find((p) => p.key === key);
      if (ex) return prev.map((p) => (p.key === key ? { ...p, qty: Math.min(5, p.qty + (i.qty ?? 1)) } : p));
      return [...prev, { ...i, key, qty: i.qty ?? 1 }];
    });
    setToast(`${i.snap.name} ajouté au panier`);
    window.setTimeout(() => setToast(null), 2400);
  }, []);

  const v = useMemo<Ctx>(() => ({
    items, add, giftWrap,
    count: items.reduce((t, i) => t + i.qty, 0),
    subtotal: items.reduce((t, i) => t + (i.snap.price + (i.custom?.extra ?? 0) + (i.gift ? giftWrap : 0)) * i.qty, 0),
    setQty: (key, qty) => setItems((p) => p.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(5, qty)) } : i))),
    remove: (key) => setItems((p) => p.filter((i) => i.key !== key)),
    toggleGift: (key) => setItems((p) => p.map((i) => (i.key === key ? { ...i, gift: !i.gift } : i))),
    clear: () => setItems([]),
  }), [items, add, giftWrap]);

  return (
    <C.Provider value={v}>
      {children}
      {toast && <div className="toast" role="status"><CheckCircle size={18} weight="fill" color="#7fbf96" />{toast}</div>}
    </C.Provider>
  );
}
export const useCart = () => { const c = useContext(C); if (!c) throw new Error("CartProvider manquant"); return c; };
