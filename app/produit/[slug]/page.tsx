import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { PRODUCTS, getProduct, fcfa, STORES } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import AddToCart from "./AddToCart";
import { Reveal } from "@/components/Reveal";

export function generateStaticParams() { return PRODUCTS.map((p) => ({ slug: p.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug);
  return p ? { title: p.name, description: p.tagline + " " + p.description, openGraph: { images: [p.image] } } : {};
}

const SC: Record<string, string> = { photo: "Photo", gaming: "Jeux", battery: "Autonomie", work: "Travail", value: "Rapport qualité-prix" };

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const store = STORES.find((s) => s.id === p.store);
  const related = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  return (
    <div className="wrap" style={{ paddingTop: 120 }}>
      <nav className="mono small muted" style={{ marginBottom: 24 }}><Link href="/shop">Shop</Link> / <Link href={`/shop?cat=${p.category}`}>{p.category}</Link> / {p.name}</nav>
      <div className="grid g2" style={{ gap: "clamp(24px,5vw,72px)", alignItems: "start" }}>
        <div className="stack">
          {p.gallery.map((src, i) => (
            <Reveal key={src} delay={i * 0.1}>
              <div className="ratio" style={{ aspectRatio: i === 0 ? "4/5" : "16/10", background: "var(--nuit-2)" }}>
                <Image src={src} alt={`${p.name} — vue ${i + 1}`} fill className="img-cover" priority={i === 0} sizes="(max-width:640px) 100vw, 50vw" />
              </div>
            </Reveal>
          ))}
        </div>
        <div className="sticky stack">
          <div className="row">{p.badge && <span className="tag seve">{p.badge}</span>}<span className="tag">{p.stock > 0 ? `${p.stock} en stock` : "Rupture"}</span></div>
          <div className="mono muted small" style={{ letterSpacing: ".14em" }}>{p.brand.toUpperCase()}</div>
          <h1 className="h1" style={{ fontSize: "clamp(40px,5vw,72px)" }}>{p.name}</h1>
          <p className="serif" style={{ fontSize: 24, fontStyle: "italic", color: "var(--seve)" }}>{p.tagline}</p>
          <div className="row" style={{ alignItems: "baseline" }}><b style={{ fontSize: 32, letterSpacing: "-.03em" }}>{fcfa(p.price)}</b>{p.oldPrice && <s className="muted">{fcfa(p.oldPrice)}</s>}</div>
          <p className="muted">{p.description}</p>
          <AddToCart p={p} />
          <div className="row small muted" style={{ gap: 18 }}><span>🚚 Livraison 24 h à Lomé</span><span>🛡️ Garantie 12 mois</span><span>📱 Mixx · Flooz · cash</span></div>
          <div className="line" />
          <div className="card pad stack">
            <div className="mono small muted">NOTE EDEN · USAGE RÉEL</div>
            {Object.entries(p.scores).filter(([, v]) => v > 0).map(([k, v]) => (
              <div key={k}><div className="row between small"><span>{SC[k]}</span><b>{v}/10</b></div><div className="bar" style={{ marginTop: 6 }}><i style={{ width: `${v * 10}%` }} /></div></div>
            ))}
          </div>
          <div className="card pad">
            <div className="mono small muted" style={{ marginBottom: 12 }}>FICHE TECHNIQUE</div>
            {Object.entries(p.specs).map(([k, v]) => <div key={k} className="row between small" style={{ padding: "10px 0", borderBottom: "1px solid var(--ligne)" }}><span className="muted">{k}</span><span style={{ textAlign: "right" }}>{v}</span></div>)}
          </div>
          <div className="row">
            {p.customizable && <Link href={`/studio?p=${p.slug}`} className="btn ghost sm">✦ Personnaliser</Link>}
            <Link href={`/match?a=${p.slug}`} className="btn ghost sm">⇄ Comparer</Link>
          </div>
          {store && <p className="small muted">Vendu par <Link href="/stores" style={{ color: "var(--ivoire)", textDecoration: "underline" }}>{store.name}</Link> · {store.area}</p>}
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
