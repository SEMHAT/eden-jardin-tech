import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { getArticles } from "@/lib/data";
import { Reveal } from "@/components/Reveal";
export const revalidate = 60;
export const metadata = { title: "Eden Média", description: "Guides, comparatifs et décryptages tech pour le Togo." };
export default async function Page() {
  const articles = await getArticles();
  const [first, ...rest] = articles;
  return (
    <div className="wrap">
      <div className="pagehead stack">
        <span className="eyebrow">Eden Média</span>
        <h1 className="h1">La tech, racontée <em>d&rsquo;ici</em>.</h1>
        <p className="lead">Des guides honnêtes pour acheter mieux, et des formats courts sur TikTok, Instagram, YouTube et LinkedIn.</p>
      </div>
      {first && (
        <Reveal>
          <Link href={`/media/${first.slug}`} className="card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))" }}>
            <div style={{ position: "relative", minHeight: 380 }}><Image src={first.image} alt="" fill className="img-cover" sizes="60vw" priority /></div>
            <div className="stack" style={{ padding: "clamp(24px,4vw,56px)", alignSelf: "center" }}>
              <span className="tag rouge" style={{ alignSelf: "flex-start" }}>{first.kind} · À la une</span>
              <h2 className="h2">{first.title}</h2><p className="lead">{first.excerpt}</p><span className="tiny muted">{first.read} de lecture</span>
            </div>
          </Link>
        </Reveal>
      )}
      <div className="grid g3" style={{ marginTop: 32 }}>
        {rest.map((a, i) => (
          <Reveal key={a.slug} delay={(i % 3) * 0.06}>
            <Link href={`/media/${a.slug}`} className="pcard">
              <div className="ph" style={{ aspectRatio: "4/3" }}><Image src={a.image} alt="" fill sizes="33vw" /><span className="tags"><span className="tag">{a.kind}</span></span></div>
              <div><div className="name" style={{ fontSize: 19 }}>{a.title}</div><p className="muted small" style={{ marginTop: 6 }}>{a.excerpt}</p></div>
            </Link>
          </Reveal>
        ))}
      </div>
      <section className="section">
        <div className="card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))" }}>
          <div className="stack" style={{ padding: "clamp(28px,5vw,64px)" }}>
            <span className="eyebrow">Pour les marques</span>
            <h2 className="h2">Une agence de contenu <em>tech</em>, née au Togo.</h2>
            <p className="lead">Tests produits, déballages, lancements, formats courts : Eden Média crée des contenus qui parlent au public togolais et ouest-africain, pour les marques, distributeurs et opérateurs.</p>
            <Link href="/stores#rejoindre" className="btn" style={{ alignSelf: "flex-start" }}>Travailler avec nous <ArrowRight size={16} className="arr" /></Link>
          </div>
          <div style={{ background: "var(--papier-2)", display: "grid", placeItems: "center", padding: 32 }}><img src="/ill/mobile-marketing.svg" alt="" className="ill" style={{ maxWidth: 420 }} /></div>
        </div>
      </section>
    </div>
  );
}
