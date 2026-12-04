import { notFound } from "next/navigation";
import Link from "next/link";
import { Truck, ShieldCheck, DeviceMobile, CaretRight, PaintBrush, ArrowsLeftRight } from "@phosphor-icons/react/dist/ssr";
import { fcfa, catLabel } from "@/lib/catalog";
import { getProduct, getProducts, getStores, getSettings } from "@/lib/data";
import ProductCard from "@/components/ProductCard";
import AddToCart from "./AddToCart";
import Gallery from "./Gallery";

export const revalidate = 60;
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const p = await getProduct(slug);
  return p ? { title: p.name, description: `${p.tagline} ${p.description}`.slice(0, 160), openGraph: { images: p.images.slice(0, 1) } } : {};
}
const SC: Record<string, string> = { photo: "Photo et vidéo", gaming: "Jeux", battery: "Autonomie", work: "Travail", value: "Rapport qualité-prix" };

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p, all, stores, s] = await Promise.all([getProduct(slug), getProducts(), getStores(), getSettings()]);
  if (!p) notFound();
  const store = stores.find((x) => x.id === p.store);
  const related = all.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  return (
    <div className="wrap" style={{ paddingTop: 28 }}>
      <nav className="row small muted" style={{ gap: 6, marginBottom: 24 }}><Link href="/shop">Shop</Link><CaretRight size={12} /><Link href={`/shop?cat=${p.category}`}>{catLabel(p.category)}</Link><CaretRight size={12} /><span style={{ color: "var(--encre)" }}>{p.name}</span></nav>
      <div className="grid g2" style={{ gap: "clamp(24px,5vw,72px)", alignItems: "start" }}>
        <Gallery images={p.images} name={p.name} />
        <div className="sticky stack">
          <div className="row">{p.badge && <span className="tag">{p.badge}</span>}<span className={`tag ${p.stock > 0 ? "vert" : "noir"}`}>{p.stock > 0 ? (p.stock <= 3 ? `Plus que ${p.stock} en stock` : "En stock") : "Épuisé"}</span></div>
          <div className="label">{p.brand}</div>
          <h1 className="h1" style={{ fontSize: "clamp(40px,4.6vw,68px)", marginTop: 4 }}>{p.name}</h1>
          <p className="serif" style={{ fontSize: 24, fontStyle: "italic", color: "var(--pomme)" }}>{p.tagline}</p>
          <div className="row" style={{ alignItems: "baseline" }}><b className="num" style={{ fontSize: 30, letterSpacing: "-.03em" }}>{fcfa(p.price)}</b>{p.oldPrice ? <s className="muted num">{fcfa(p.oldPrice)}</s> : null}</div>
          <p className="muted">{p.description}</p>
          <AddToCart p={p} giftWrap={s.giftWrap} />
          <div className="card flat" style={{ padding: 18 }}>
            {[[Truck, `Livraison 24 h à Lomé (${fcfa(s.feeLome)}), offerte dès ${fcfa(s.freeFrom)}`], [DeviceMobile, "Paiement Mixx by Yas, Flooz ou espèces à la livraison"], [ShieldCheck, "Garantie 12 mois, appareil neuf et scellé"]].map(([I, t], i) => {
              const Ic = I as typeof Truck; return <div key={i} className="row small" style={{ gap: 12, flexWrap: "nowrap", padding: "6px 0" }}><Ic size={20} color="#C8322B" />{t as string}</div>;
            })}
          </div>
          <div className="row">
            {p.customizable && <Link href={`/studio?p=${p.slug}`} className="btn ghost sm"><PaintBrush size={16} />Personnaliser</Link>}
            <Link href={`/match?a=${p.slug}`} className="btn ghost sm"><ArrowsLeftRight size={16} />Comparer</Link>
          </div>
          {Object.values(p.scores).some((v) => v > 0) && (
            <div className="card pad stack">
              <div className="label">Note Eden, sur l&rsquo;usage réel</div>
              {Object.entries(p.scores).filter(([, v]) => v > 0).map(([k, v]) => (
                <div key={k}><div className="row between small"><span>{SC[k]}</span><b className="num">{v}/10</b></div><div className="bar" style={{ marginTop: 6 }}><i style={{ width: `${v * 10}%`, background: v >= 9 ? "var(--pomme)" : "var(--encre)" }} /></div></div>
              ))}
            </div>
          )}
          <div className="card pad">
            <div className="label" style={{ marginBottom: 8 }}>Fiche technique</div>
            {Object.entries(p.specs).map(([k, v]) => <div key={k} className="row between small" style={{ padding: "11px 0", borderBottom: "1px solid var(--ligne)", flexWrap: "nowrap" }}><span className="muted">{k}</span><span style={{ textAlign: "right" }}>{v}</span></div>)}
          </div>
          {store && <p className="small muted">Vendu et expédié par <b style={{ color: "var(--encre)" }}>{store.name}</b>{store.verified ? " · boutique vérifiée" : ""}</p>}
        </div>
      </div>
      {related.length > 0 && (
        <section className="section">
          <h2 className="h2" style={{ marginBottom: 32 }}>Dans la même <em>allée</em></h2>
          <div className="grid g4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </div>
  );
}
