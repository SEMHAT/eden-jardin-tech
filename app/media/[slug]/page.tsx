import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ARTICLES } from "@/lib/content";
export function generateStaticParams() { return ARTICLES.map((a) => ({ slug: a.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const a = ARTICLES.find((x) => x.slug === slug); return a ? { title: a.title, description: a.excerpt } : {}; }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const a = ARTICLES.find((x) => x.slug === slug); if (!a) notFound();
  return (
    <article>
      <div className="wrap" style={{ maxWidth: 900, paddingTop: 150 }}>
        <Link href="/media" className="mono small muted">← Eden Média</Link>
        <div className="row" style={{ margin: "24px 0" }}><span className="tag seve">{a.kind}</span><span className="mono small muted">{a.read} de lecture</span></div>
        <h1 className="h1" style={{ fontSize: "clamp(36px,5vw,68px)" }}>{a.title}</h1>
        <p className="lead" style={{ marginTop: 20 }}>{a.excerpt}</p>
      </div>
      <div className="wrap" style={{ margin: "48px auto" }}><div className="ratio" style={{ aspectRatio: "21/9" }}><Image src={a.image} alt="" fill className="img-cover" priority sizes="100vw" /></div></div>
      <div className="wrap stack" style={{ maxWidth: 720, fontSize: 19, lineHeight: 1.7 }}>{a.body.map((p, i) => <p key={i}>{p}</p>)}</div>
      <div className="wrap" style={{ maxWidth: 720, margin: "60px auto 100px" }}><Link href="/find" className="btn">Trouver mon appareil avec le conseiller <span className="arr">→</span></Link></div>
    </article>
  );
}
