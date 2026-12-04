"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { PRODUCTS } from "@/lib/catalog";

export type Custom = { finish: string; color: string; engraving?: string; pattern?: string; extra: number; ref?: string };
export type CartItem = { key: string; id: string; qty: number; color?: string; custom?: Custom; gift?: boolean };

type Ctx = {
  items: CartItem[]; count: number; subtotal: number; toast: string | null;
  add: (i: Omit<CartItem, "key" | "qty"> & { qty?: number }) => void;
  setQty: (key: string, qty: number) => void; remove: (key: string) => void; clear: () => void; toggleGift: (key: string) => void;
};
const C = createContext<Ctx | null>(null);
const KEY = "eden-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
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
    const p = PRODUCTS.find((x) => x.id === i.id);
    setToast(`${p?.name ?? "Article"} ajouté au panier`);
    setTimeout(() => setToast(null), 2400);
  }, []);

  const v = useMemo<Ctx>(() => {
    const subtotal = items.reduce((t, i) => {
      const p = PRODUCTS.find((x) => x.id === i.id);
      return t + ((p?.price ?? 0) + (i.custom?.extra ?? 0) + (i.gift ? 3500 : 0)) * i.qty;
    }, 0);
    return {
      items, toast, subtotal, add,
      count: items.reduce((t, i) => t + i.qty, 0),
      setQty: (key, qty) => setItems((p) => p.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(5, qty)) } : i))),
      remove: (key) => setItems((p) => p.filter((i) => i.key !== key)),
      toggleGift: (key) => setItems((p) => p.map((i) => (i.key === key ? { ...i, gift: !i.gift } : i))),
      clear: () => setItems([]),
    };
  }, [items, toast, add]);

  return (
    <C.Provider value={v}>
      {children}
      {toast && <div className="toast" role="status"><span className="dot" style={{ background: "var(--pomme)" }} />{toast}</div>}
    </C.Provider>
  );
}
export const useCart = () => { const c = useContext(C); if (!c) throw new Error("CartProvider manquant"); return c; };
