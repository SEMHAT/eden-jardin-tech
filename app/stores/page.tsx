import Image from "next/image";
import { SealCheck, MapPin, Storefront, ChartLineUp, Megaphone, Package } from "@phosphor-icons/react/dist/ssr";
import { getStores, getProducts } from "@/lib/data";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
export const revalidate = 60;
export const metadata = { title: "Top des Stores", description: "Les boutiques tech de L'Eden et l'inscription des vendeurs." };

export default async function Page() {
  const [stores, products] = await Promise.all([getStores(), getProducts()]);
  return (
    <div className="wrap">
      <div className="pagehead grid" style={{ gridTemplateColumns: "minmax(0,1.2fr) minmax(0,.8fr)", alignItems: "center", gap: 32 }} data-sh>
        <div className="stack">
          <span className="eyebrow">Top des Stores</span>
          <h1 className="h1">Les boutiques qui font <em>pousser</em> la tech.</h1>
          <p className="lead">L&rsquo;Eden ouvre sa plateforme aux vendeurs de Lomé. Chaque boutique est vérifiée avant d&rsquo;apparaître ici.</p>
        </div>
        <img src="/ill/join.svg" alt="" className="ill sh-ill" style={{ maxWidth: 380, justifySelf: "end" }} />
      </div>
      <div className="grid g3">
        {stores.map((s) => (
          <div key={s.id} className="card">
            <div style={{ position: "relative", aspectRatio: "16/10", background: "var(--papier-2)" }}>
              {s.image ? <Image src={s.image} alt="" fill className="img-cover" sizes="33vw" /> : <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}><Storefront size={56} color="#9a948a" /></div>}
            </div>
            <div className="stack" style={{ padding: 22 }}>
              <div className="row between"><b className="h3">{s.name}</b>{s.verified && <span className="tag vert"><SealCheck size={14} weight="fill" />Vérifiée</span>}</div>
              <p className="muted small">{s.tagline}</p>
              <div className="row tiny muted" style={{ gap: 14 }}><span className="row" style={{ gap: 4 }}><MapPin size={14} />{s.area}</span><span>{products.filter((p) => p.store === s.id).length} produits</span></div>
            </div>
          </div>
        ))}
        <a href="/acces?role=fournisseur" className="card" style={{ display: "grid", placeItems: "center", minHeight: 280, borderStyle: "dashed", borderColor: "var(--ligne-2)", background: "transparent" }}>
          <div className="stack" style={{ textAlign: "center", padding: 24 }}><Storefront size={40} color="#C8322B" style={{ margin: "0 auto" }} /><b className="h3">Fournisseurs de Lomé</b><p className="muted small">Rejoignez le réseau L&rsquo;Eden.</p></div>
        </a>
      </div>

      <section id="rejoindre" className="section">
        <div className="head"><h2 className="h2">Devenir <em>fournisseur</em> Eden</h2><p className="muted" style={{ maxWidth: 380 }}>Vous avez du stock : L&rsquo;Eden vend, livre et encaisse. Vous êtes payé de votre prix après chaque livraison.</p></div>
        <div className="grid g3" style={{ marginBottom: 28 }}>
          {[[Package, "Vous publiez vos prix", "Dans votre espace : votre prix, votre stock. Vous proposez aussi de nouveaux produits."], [ChartLineUp, "L'Eden vend pour vous", "Conseil, site, publicité, service client et paiement : on s'occupe de tout."], [Megaphone, "Un livreur passe chez vous", "Vous préparez, il récupère. Vous êtes réglé après la livraison, avec un relevé clair."]].map(([I, t, d], i) => {
            const Ic = I as typeof Package;
            return <div key={i} className="card pad stack"><Ic size={28} color="#C8322B" /><b className="h3">{t as string}</b><p className="muted small">{d as string}</p></div>;
          })}
        </div>
        <div className="row"><Link href="/acces?role=fournisseur" className="btn rouge">Demander un accès fournisseur <ArrowRight size={16} className="arr" /></Link><Link href="/connexion" className="btn ghost">Déjà partenaire ? Se connecter</Link></div>
      </section>
      <style>{`@media (max-width: 760px){ [data-sh]{ grid-template-columns: 1fr !important } .sh-ill{ display:none } }`}</style>
    </div>
  );
}
