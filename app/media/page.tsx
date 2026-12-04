import Link from "next/link";
import Image from "next/image";
import { ARTICLES } from "@/lib/content";
import { Reveal, SplitTitle } from "@/components/Reveal";
export const metadata = { title: "Eden Média", description: "Guides, comparatifs et décryptages tech pour le Togo." };
export default function Page() {
  const [first, ...rest] = ARTICLES;
  return (
    <div className="wrap">
      <div className="pagehead">
        <span className="eyebrow">Eden Média · TikTok · Instagram · YouTube · LinkedIn</span>
        <SplitTitle as="h1" className="h1" text="La tech, _racontée_ d'ici." />
      </div>
      <Reveal>
        <Link href={`/media/${first.slug}`} className="card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))" }}>
          <div style={{ position: "relative", minHeight: 380 }}><Image src={first.image} alt="" fill className="img-cover" sizes="60vw" priority /></div>
          <div className="stack" style={{ padding: "clamp(24px,4vw,56px)", alignSelf: "center" }}>
            <span className="tag seve" style={{ alignSelf: "flex-start" }}>{first.kind} · À la une</span>
            <h2 className="h2">{first.title}</h2><p className="lead">{first.excerpt}</p><span className="mono small muted">{first.read} de lecture</span>
          </div>
        </Link>
      </Reveal>
      <div className="grid g3" style={{ marginTop: 24 }}>
        {rest.map((a, i) => (
          <Reveal key={a.slug} delay={i * 0.06}>
            <Link href={`/media/${a.slug}`} className="pcard" style={{ display: "block" }}>
              <div className="ph" style={{ aspectRatio: "4/3" }}><Image src={a.image} alt="" fill sizes="33vw" /></div>
              <div className="tags"><span className="tag">{a.kind}</span></div>
              <div className="info"><div className="name" style={{ fontSize: 19 }}>{a.title}</div><div className="mono small muted">{a.read}</div></div>
            </Link>
          </Reveal>
        ))}
      </div>
      <section className="section grid g2" style={{ alignItems: "center" }}>
        <div className="stack">
          <span className="eyebrow">Pour les marques</span>
          <h2 className="h2">Une agence de contenu <em>tech</em>, née au Togo.</h2>
          <p className="lead">Tests produits, unboxings, lancements, formats courts : Eden Média produit des contenus qui parlent au public togolais et ouest-africain, pour les marques, distributeurs et opérateurs.</p>
          <Link href="/stores#rejoindre" className="btn" style={{ alignSelf: "flex-start" }}>Travailler avec nous <span className="arr">→</span></Link>
        </div>
        <div className="grid g2">
          {["/img/creator-cam.jpg", "/img/creator-tripod.jpg", "/img/camera-hand.jpg", "/img/creator-laptop.jpg"].map((s) => <div key={s} className="ratio" style={{ aspectRatio: "1" }}><Image src={s} alt="" fill className="img-cover" sizes="25vw" /></div>)}
        </div>
      </section>
    </div>
  );
}
