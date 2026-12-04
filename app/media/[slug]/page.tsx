import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { getArticles } from "@/lib/data";
export const revalidate = 60;
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const a = (await getArticles()).find((x) => x.slug === slug); return a ? { title: a.title, description: a.excerpt } : {}; }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const all = await getArticles(); const a = all.find((x) => x.slug === slug); if (!a) notFound();
  const more = all.filter((x) => x.slug !== slug).slice(0, 2);
  return (
    <article>
      <div className="wrap" style={{ maxWidth: 880, paddingTop: 48 }}>
        <Link href="/media" className="row small muted" style={{ gap: 6 }}><ArrowLeft size={14} />Eden Média</Link>
        <div className="row" style={{ margin: "24px 0" }}><span className="tag rouge">{a.kind}</span><span className="tiny muted">{a.read} de lecture</span></div>
        <h1 className="h1" style={{ fontSize: "clamp(36px,5vw,66px)" }}>{a.title}</h1>
        <p className="lead" style={{ marginTop: 20 }}>{a.excerpt}</p>
      </div>
      <div className="wrap" style={{ margin: "44px auto" }}><div className="ratio" style={{ aspectRatio: "21/9" }}><Image src={a.image} alt="" fill className="img-cover" priority sizes="100vw" /></div></div>
      <div className="wrap stack" style={{ maxWidth: 700, fontSize: 19, lineHeight: 1.7 }}>{a.body.map((p, i) => <p key={i}>{p}</p>)}</div>
      <div className="wrap" style={{ maxWidth: 700, margin: "56px auto 0" }}><Link href="/find" className="btn rouge">Trouver mon appareil avec le conseiller <ArrowRight size={16} className="arr" /></Link></div>
      {more.length > 0 && <div className="wrap section grid g2">{more.map((m) => <Link key={m.slug} href={`/media/${m.slug}`} className="card pad stack"><span className="label">{m.kind}</span><b className="h3">{m.title}</b><span className="muted small">{m.excerpt}</span></Link>)}</div>}
    </article>
  );
}
