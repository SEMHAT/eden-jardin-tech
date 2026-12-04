import Link from "next/link";
import Image from "next/image";
import HeroCanvas from "@/components/HeroCanvas";
import Marquee from "@/components/Marquee";
import Manifesto from "@/components/Manifesto";
import BudgetTeaser from "@/components/BudgetTeaser";
import ProductCard from "@/components/ProductCard";
import { Reveal, SplitTitle } from "@/components/Reveal";
import { CATEGORIES, PRODUCTS } from "@/lib/catalog";
import { ARTICLES, EVENTS } from "@/lib/content";

const featured = ["iphone-16-pro", "galaxy-a56", "macbook-air-m4", "sony-wh-1000xm5"].map((s) => PRODUCTS.find((p) => p.slug === s)!);

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="hero-glow" />
        <HeroCanvas />
        <div className="wrap">
          <Reveal><span className="eyebrow">Lomé · e-commerce tech interactif</span></Reveal>
          <SplitTitle as="h1" className="h-display" text="Le jardin de la _tech._" delay={0.15} />
          <div className="hero-meta">
            <Reveal delay={0.5}>
              <p className="lead" style={{ maxWidth: 520 }}>
                Choisir, personnaliser, offrir. Des conseils humains, des appareils vérifiés et une expérience qui donne envie de revenir.
              </p>
              <div className="row" style={{ marginTop: 26 }}>
                <Link href="/find" className="btn">Trouver mon téléphone <span className="arr">→</span></Link>
                <Link href="/shop" className="btn ghost">Explorer le shop</Link>
              </div>
            </Reveal>
            <Reveal delay={0.7}>
              <div className="scrollhint"><i />Défiler</div>
            </Reveal>
          </div>
        </div>
      </section>

      <Marquee items={["Smartphones", "Ordinateurs", "Personnalisation", "Idées cadeaux", "Mixx by Yas & Flooz", "Livraison à Lomé", "Eden Média", "Eden Events"]} />

      {/* MANIFESTE */}
      <section className="section">
        <div className="wrap">
          <span className="eyebrow" style={{ marginBottom: 32 }}>Manifeste</span>
          <div style={{ marginTop: 28 }}>
            <Manifesto text="Au Togo, on achète sa tech sur WhatsApp, au marché, sur la parole d'un ami. L'Eden garde la *chaleur* du conseil et y ajoute la *confiance* : des appareils vérifiés, des prix clairs, un paiement mobile et une livraison qui arrive. Et parce qu'un téléphone est aussi un objet qu'on aime, on vous laisse le rendre *unique*." />
          </div>
        </div>
      </section>

      {/* FIND YOUR PHONE */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap"><Reveal><BudgetTeaser /></Reveal></div>
      </section>

      {/* CATÉGORIES */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="head">
            <SplitTitle className="h2" text="Six allées, *un seul* jardin." />
            <p className="muted" style={{ maxWidth: 380 }}>Du premier smartphone au PC de montage, chaque catégorie est triée par l&rsquo;équipe et notée sur l&rsquo;usage réel.</p>
          </div>
          <div className="grid g3">
            {CATEGORIES.map((c, i) => (
              <Reveal key={c.id} delay={i * 0.06}>
                <Link href={`/shop?cat=${c.id}`} className="pcard" style={{ display: "block" }}>
                  <div className="ph" style={{ aspectRatio: "4/3" }}><Image src={c.image} alt="" fill sizes="(max-width:640px) 100vw, 33vw" /></div>
                  <div className="info">
                    <div className="mono small muted">0{i + 1}</div>
                    <div className="name" style={{ fontSize: 26 }}>{c.label}</div>
                    <div className="muted small">{c.blurb}</div>
                  </div>
                  <span className="plus">→</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SÉLECTION */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="head">
            <SplitTitle className="h2" text="La _sélection_ du moment." />
            <Link href="/shop" className="btn ghost">Tout le catalogue <span className="arr">→</span></Link>
          </div>
          <div className="grid g4">
            {featured.map((p, i) => <Reveal key={p.id} delay={i * 0.08}><ProductCard p={p} /></Reveal>)}
          </div>
        </div>
      </section>

      {/* STUDIO */}
      <section className="section" style={{ background: "linear-gradient(180deg, var(--nuit), var(--sous-bois) 50%, var(--nuit))" }}>
        <div className="wrap grid g2" style={{ alignItems: "center", gap: "clamp(32px,6vw,96px)" }}>
          <Reveal>
            <div className="ratio" style={{ aspectRatio: "4/5" }}>
              <Image src="/img/woman-red.jpg" alt="Une cliente avec son téléphone personnalisé" fill className="img-cover" sizes="(max-width:640px) 100vw, 50vw" />
              <div className="glass" style={{ position: "absolute", left: 18, right: 18, bottom: 18, borderRadius: 18, padding: 18 }}>
                <div className="row between"><span className="mono small">GRAVURE · « AKOFA »</span><span className="tag seve">+ 7 500 FCFA</span></div>
              </div>
            </div>
          </Reveal>
          <div className="stack">
            <span className="eyebrow">Eden Studio · Customisation</span>
            <SplitTitle className="h2" text="Votre objet, *vos* règles." />
            <p className="lead">Coloris, finition, motif pagne, gravure laser de votre prénom ou de votre logo : composez en direct et voyez le résultat avant de commander.</p>
            <div className="row" style={{ gap: 10, margin: "10px 0 6px" }}>
              {["#ee2b2e", "#c8ff4d", "#e9c46a", "#f4efe6", "#153a2b", "#7a5cff"].map((c) => <span key={c} className="swatch" style={{ background: c }} />)}
            </div>
            <Link href="/studio" className="btn rouge" style={{ alignSelf: "flex-start" }}>Ouvrir le Studio <span className="arr">→</span></Link>
          </div>
        </div>
      </section>

      {/* CADEAUX */}
      <section className="section">
        <div className="wrap">
          <div className="card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", background: "linear-gradient(135deg, #1b1608, #0b1813 60%)", borderColor: "rgba(233,196,106,.25)" }}>
            <div style={{ padding: "clamp(28px,5vw,64px)" }} className="stack">
              <span className="eyebrow" style={{ color: "var(--or)" }}>Gift Ideas</span>
              <h2 className="h2">Le cadeau qui <em style={{ color: "var(--or)" }}>tombe juste</em>.</h2>
              <p className="lead">Dites-nous pour qui, l&rsquo;occasion et le budget. On compose trois idées prêtes à offrir, avec l&rsquo;écrin Eden et un mot personnalisé.</p>
              <Link href="/cadeaux" className="btn" style={{ alignSelf: "flex-start", ["--bg" as string]: "var(--or)" }}>Composer un cadeau <span className="arr">→</span></Link>
            </div>
            <div style={{ position: "relative", minHeight: 360 }}>
              <Image src="/img/gift-gold.jpg" alt="Coffrets cadeaux" fill className="img-cover" sizes="50vw" />
            </div>
          </div>
        </div>
      </section>

      {/* CHIFFRES */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="head"><SplitTitle className="h2" text="Un marché *jeune* et connecté." /><p className="muted small" style={{ maxWidth: 340 }}>Source : DataReportal, Digital 2025 & 2026 Togo.</p></div>
          <div className="grid g4 keep2">
            {[
              ["3,56 M", "internautes au Togo début 2025"],
              ["8,4 M", "connexions mobiles actives fin 2025"],
              ["19 ans", "âge médian de la population"],
              ["24 h", "notre objectif de livraison à Lomé"],
            ].map(([k, t], i) => (
              <Reveal key={k} delay={i * 0.08}><div className="card pad kpi"><b>{k}</b><p className="muted small" style={{ marginTop: 12 }}>{t}</p></div></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* MÉDIA + EVENTS */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="head"><SplitTitle className="h2" text="Le jardin _raconte_ aussi." /><Link href="/media" className="btn ghost">Eden Média <span className="arr">→</span></Link></div>
          <div className="grid g3">
            {ARTICLES.slice(0, 3).map((a, i) => (
              <Reveal key={a.slug} delay={i * 0.08}>
                <Link href={`/media/${a.slug}`} className="pcard" style={{ display: "block" }}>
                  <div className="ph" style={{ aspectRatio: "16/11" }}><Image src={a.image} alt="" fill sizes="33vw" /></div>
                  <div className="tags"><span className="tag">{a.kind}</span></div>
                  <div className="info"><div className="name" style={{ fontSize: 19 }}>{a.title}</div><div className="mono small muted">{a.read} de lecture</div></div>
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <Link href="/events" className="card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", marginTop: 24 }}>
              <div style={{ position: "relative", minHeight: 260 }}><Image src={EVENTS[0].image} alt="" fill className="img-cover" sizes="50vw" /></div>
              <div style={{ padding: "clamp(24px,4vw,48px)" }} className="stack">
                <span className="eyebrow">Eden Events · prochainement</span>
                <h3 className="h2" style={{ fontSize: "clamp(30px,3.4vw,48px)" }}>{EVENTS[0].title}</h3>
                <p className="muted">{EVENTS[0].blurb}</p>
                <span className="btn sm" style={{ alignSelf: "flex-start" }}>Réserver ma place <span className="arr">→</span></span>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* VENDEURS */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap" style={{ textAlign: "center" }}>
          <span className="eyebrow">Top des Stores</span>
          <SplitTitle className="h1" text="Vous vendez de la tech ? *Plantez* votre boutique." />
          <p className="lead" style={{ margin: "24px auto 32px" }}>Un espace vitrine, un fil d&rsquo;actualités pour attirer du trafic, et bientôt l&rsquo;accès au sourcing import de L&rsquo;Eden.</p>
          <Link href="/stores#rejoindre" className="btn">Rejoindre la plateforme <span className="arr">→</span></Link>
        </div>
      </section>
    </>
  );
}
