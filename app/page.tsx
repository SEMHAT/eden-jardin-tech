import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Truck, DeviceMobile, ShieldCheck, ChatCircleText, Storefront, Package, MegaphoneSimple } from "@phosphor-icons/react/dist/ssr";
import HeroCanvas from "@/components/HeroCanvas";
import Marquee from "@/components/Marquee";
import Manifesto from "@/components/Manifesto";
import FinderTeaser from "@/components/FinderTeaser";
import CategoryList from "@/components/CategoryList";
import ProductCard from "@/components/ProductCard";
import { Reveal, SplitTitle } from "@/components/Reveal";
import { getProducts, getArticles, getEvents, getSettings } from "@/lib/data";
import { fcfa } from "@/lib/catalog";

export const revalidate = 60;

const PILLARS = [
  { ill: "/ill/choose.svg", t: "Conseiller", d: "Cinq questions sur votre usage et votre budget, trois recommandations honnêtes, points faibles compris.", href: "/find", cta: "Find your Phone" },
  { ill: "/ill/choose-color.svg", t: "Personnaliser", d: "Coloris, finition, motif et gravure laser de votre prénom. Vous voyez le résultat avant de commander.", href: "/studio", cta: "Ouvrir le Studio" },
  { ill: "/ill/gifts.svg", t: "Offrir", d: "Des coffrets composés selon la personne et l'occasion, livrés dans l'écrin Eden avec votre mot.", href: "/cadeaux", cta: "Gift Ideas" },
  { ill: "/ill/order-delivered.svg", t: "Livrer", d: "Livraison en 24 h à Lomé. Vous vérifiez l'appareil, puis vous payez en mobile money ou en espèces.", href: "/shop", cta: "Voir le shop" },
];

export default async function Home() {
  const [products, articles, events, s] = await Promise.all([getProducts(), getArticles(), getEvents(), getSettings()]);
  const featured = (products.filter((p) => p.featured).length >= 4 ? products.filter((p) => p.featured) : products).slice(0, 8);
  const counts = products.reduce<Record<string, number>>((a, p) => ((a[p.category] = (a[p.category] ?? 0) + 1), a), {});
  const fromPrice = products.length ? Math.min(...products.map((p) => p.price)) : 0;
  const nextEvent = events[0];

  return (
    <>
      {/* HERO */}
      <section style={{ position: "relative", minHeight: "min(92svh, 900px)", display: "flex", alignItems: "center", overflow: "hidden" }}>
        <HeroCanvas />
        <div className="wrap" style={{ position: "relative", zIndex: 2, pointerEvents: "none", paddingTop: 40, paddingBottom: 40 }}>
          <div style={{ maxWidth: 720, pointerEvents: "auto" }} className="hero-copy">
            <Reveal><span className="eyebrow">Lomé · smartphones, ordinateurs, accessoires</span></Reveal>
            <SplitTitle as="h1" className="h-display" text="Le jardin de la _tech._" delay={0.1} />
            <Reveal delay={0.45}>
              <p className="lead" style={{ marginTop: 26 }}>
                Choisissez avec un vrai conseil, personnalisez votre appareil et recevez-le en 24 h à Lomé. Vous payez à la livraison ou en mobile money.
              </p>
              <div className="row" style={{ marginTop: 28 }}>
                <Link href="/find" className="btn rouge">Trouver mon téléphone <ArrowRight size={16} className="arr" /></Link>
                <Link href="/shop" className="btn ghost">Explorer le shop</Link>
              </div>
            </Reveal>
          </div>
        </div>
        <style>{`@media (max-width: 820px){ .hero-copy{ padding-top: 46vh } }`}</style>
      </section>

      {/* ENGAGEMENTS */}
      <section style={{ borderBlock: "1px solid var(--ligne)", background: "var(--craie)" }}>
        <div className="wrap grid g4" style={{ padding: "26px var(--pad)" }}>
          {[
            [Truck, "Livraison 24 h à Lomé", `Offerte dès ${fcfa(s.freeFrom)}`],
            [DeviceMobile, "Mixx by Yas et Flooz", "Ou espèces à la livraison"],
            [ShieldCheck, "Garantie 12 mois", "Appareils neufs et scellés"],
            [ChatCircleText, "Un conseiller humain", "Sur WhatsApp, avant et après"],
          ].map(([Icon, t, d], i) => {
            const I = Icon as typeof Truck;
            return (
              <div key={i} className="row" style={{ gap: 14, flexWrap: "nowrap", alignItems: "flex-start" }}>
                <span style={{ width: 40, height: 40, borderRadius: 12, background: "var(--papier-2)", display: "grid", placeItems: "center", flexShrink: 0 }}><I size={22} color="#C8322B" /></span>
                <span><b className="small" style={{ display: "block" }}>{t as string}</b><span className="tiny muted">{d as string}</span></span>
              </div>
            );
          })}
        </div>
      </section>

      {/* MANIFESTE */}
      <section className="section">
        <div className="wrap">
          <span className="eyebrow">Pourquoi L&rsquo;Eden</span>
          <div style={{ marginTop: 28, maxWidth: 1100 }}>
            <Manifesto text="Au Togo, on achète sa tech sur WhatsApp, au marché ou sur la parole d'un ami. L'Eden garde la *chaleur* de ce conseil et y ajoute la *confiance* : des appareils vérifiés, des prix affichés, un paiement qui ne se fait qu'à la livraison. Et parce qu'un téléphone est aussi un objet qu'on aime, on vous laisse le rendre *unique*." />
          </div>
        </div>
      </section>

      {/* PILIERS */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="head">
            <SplitTitle className="h2" text="Quatre façons de faire pousser votre _tech._" />
            <p className="muted" style={{ maxWidth: 380 }}>L&rsquo;Eden n&rsquo;est pas une vitrine de plus : chaque étape de l&rsquo;achat est accompagnée.</p>
          </div>
          <div className="grid g4">
            {PILLARS.map((p, i) => (
              <Reveal key={p.t} delay={i * 0.07}>
                <Link href={p.href} className="card" style={{ display: "flex", flexDirection: "column", height: "100%" }}>
                  <div style={{ background: "var(--papier-2)", padding: "28px 24px 0", aspectRatio: "5/4", display: "grid", placeItems: "end center" }}>
                    <img src={p.ill} alt="" className="ill" style={{ maxHeight: "100%", objectFit: "contain" }} />
                  </div>
                  <div className="stack" style={{ padding: 24, flex: 1, display: "flex", flexDirection: "column" }}>
                    <div className="row between"><span className="tiny muted num">0{i + 1}</span></div>
                    <h3 className="serif" style={{ fontSize: "clamp(24px,2.6vw,34px)", lineHeight: 1 }}>{p.t}</h3>
                    <p className="muted small" style={{ flex: 1 }}>{p.d}</p>
                    <span className="row small" style={{ gap: 6, fontWeight: 600, color: "var(--pomme)" }}>{p.cta} <ArrowRight size={14} /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FIND */}
      {products.some((p) => p.category === "phones") && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="wrap"><Reveal><FinderTeaser products={products} /></Reveal></div>
        </section>
      )}

      {/* SÉLECTION */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="head">
            <SplitTitle className="h2" text="La sélection du _moment._" />
            <Link href="/shop" className="btn ghost">Tout le catalogue <ArrowRight size={16} className="arr" /></Link>
          </div>
          <div className="grid g4">
            {featured.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 0.06}><ProductCard p={p} /></Reveal>)}
          </div>
        </div>
      </section>

      <Marquee items={["iPhone", "Galaxy", "Pixel", "Xiaomi", "MacBook", "ThinkPad", "Sony", "JBL", "Apple Watch", "PlayStation"]} />

      {/* CATÉGORIES */}
      <section className="section">
        <div className="wrap">
          <div className="head">
            <SplitTitle className="h2" text="Six allées, un seul _jardin._" />
            <p className="muted" style={{ maxWidth: 340 }}>À partir de {fcfa(fromPrice)}. Chaque produit est noté sur l&rsquo;usage réel, pas sur la fiche technique.</p>
          </div>
          <CategoryList counts={counts} />
        </div>
      </section>

      {/* STUDIO */}
      <section className="section dark">
        <div className="wrap grid g2" style={{ alignItems: "center", gap: "clamp(32px,6vw,96px)" }}>
          <Reveal>
            <div className="ratio" style={{ aspectRatio: "4/5" }}>
              <Image src="/p/wax.jpg" alt="Tissus wax empilés, source des motifs du Studio" fill className="img-cover" sizes="(max-width:640px) 100vw, 50vw" />
              <div style={{ position: "absolute", left: 18, right: 18, bottom: 18, background: "rgba(27,26,23,.82)", backdropFilter: "blur(10px)", borderRadius: 18, padding: 18, color: "var(--papier)" }} className="row between">
                <span className="small">Motif « Bandes tissées » · gravure AKOFA</span><span className="tag rouge">Studio</span>
              </div>
            </div>
          </Reveal>
          <div className="stack">
            <span className="eyebrow" style={{ color: "#e9796f" }}>Eden Studio</span>
            <SplitTitle className="h2" text="Votre objet, vos _règles._" />
            <p className="lead">Coloris, finition, motifs inspirés du pagne, gravure laser de votre prénom ou de votre logo. Vous composez en direct, on réalise à Lomé sous 48 h.</p>
            <div className="row" style={{ gap: 10, margin: "8px 0" }}>
              {["#c8322b", "#1b1a17", "#e2dccf", "#2f5d46", "#b88a3e", "#2f6f8f"].map((c) => <span key={c} className="swatch" style={{ background: c, borderColor: "#1b1a17" }} />)}
            </div>
            <Link href="/studio" className="btn rouge" style={{ alignSelf: "flex-start" }}>Composer mon appareil <ArrowRight size={16} className="arr" /></Link>
          </div>
        </div>
      </section>

      {/* CADEAUX */}
      <section className="section">
        <div className="wrap grid g2" style={{ alignItems: "center", gap: "clamp(32px,6vw,96px)" }}>
          <div className="stack">
            <span className="eyebrow">Gift Ideas</span>
            <SplitTitle className="h2" text="Le cadeau qui tombe _juste._" />
            <p className="lead">Dites-nous pour qui, l&rsquo;occasion et le budget. On compose trois idées prêtes à offrir, emballées dans l&rsquo;écrin Eden avec un mot écrit à la main.</p>
            <Link href="/cadeaux" className="btn" style={{ alignSelf: "flex-start" }}>Composer un cadeau <ArrowRight size={16} className="arr" /></Link>
          </div>
          <Reveal><div className="card flat" style={{ padding: "clamp(24px,4vw,48px)" }}><img src="/ill/dream-gift.svg" alt="" className="ill" /></div></Reveal>
        </div>
      </section>

      {/* VENDEURS */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
            <div className="stack" style={{ padding: "clamp(28px,5vw,64px)" }}>
              <span className="eyebrow">Pour les vendeurs</span>
              <h2 className="h2">Vous vendez de la tech ? <em>Plantez</em> votre boutique.</h2>
              <div className="stack" style={{ marginTop: 8 }}>
                {[[Storefront, "Une vitrine en ligne", "Vos produits, vos prix, votre badge vérifié."], [Package, "Le sourcing Eden", "Bientôt : commandes groupées à l'import pour mieux acheter."], [MegaphoneSimple, "La force d'Eden Média", "Vos produits mis en avant sur nos réseaux."]].map(([I, t, d], i) => {
                  const Ic = I as typeof Storefront;
                  return <div key={i} className="row" style={{ gap: 14, flexWrap: "nowrap", alignItems: "flex-start" }}><Ic size={24} color="#C8322B" /><span><b>{t as string}</b><br /><span className="muted small">{d as string}</span></span></div>;
                })}
              </div>
              <Link href="/stores#rejoindre" className="btn" style={{ alignSelf: "flex-start" }}>Rejoindre la plateforme <ArrowRight size={16} className="arr" /></Link>
            </div>
            <div style={{ background: "var(--papier-2)", display: "grid", placeItems: "center", padding: 32 }}><img src="/ill/join.svg" alt="" className="ill" style={{ maxWidth: 440 }} /></div>
          </div>
        </div>
      </section>

      {/* MÉDIA + EVENTS */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="head"><SplitTitle className="h2" text="Le jardin _raconte_ aussi." /><Link href="/media" className="btn ghost">Eden Média <ArrowRight size={16} className="arr" /></Link></div>
          <div className="grid g3">
            {articles.slice(0, 3).map((a, i) => (
              <Reveal key={a.slug} delay={i * 0.07}>
                <Link href={`/media/${a.slug}`} className="pcard">
                  <div className="ph" style={{ aspectRatio: "4/3" }}><Image src={a.image} alt="" fill sizes="33vw" /><span className="tags"><span className="tag">{a.kind}</span></span></div>
                  <div><div className="name" style={{ fontSize: 19 }}>{a.title}</div><div className="tiny muted" style={{ marginTop: 6 }}>{a.read} de lecture</div></div>
                </Link>
              </Reveal>
            ))}
          </div>
          {nextEvent && (
            <Reveal>
              <Link href="/events" className="card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", marginTop: 28 }}>
                <div style={{ position: "relative", minHeight: 280 }}><Image src={nextEvent.image} alt="" fill className="img-cover" sizes="50vw" /></div>
                <div className="stack" style={{ padding: "clamp(24px,4vw,48px)" }}>
                  <span className="eyebrow">Eden Events</span>
                  <h3 className="h2" style={{ fontSize: "clamp(30px,3.2vw,46px)" }}>{nextEvent.title}</h3>
                  <p className="muted">{nextEvent.blurb}</p>
                  <span className="btn sm" style={{ alignSelf: "flex-start" }}>{nextEvent.date ? "Réserver ma place" : "Être prévenu de la date"} <ArrowRight size={14} className="arr" /></span>
                </div>
              </Link>
            </Reveal>
          )}
        </div>
      </section>
    </>
  );
}
