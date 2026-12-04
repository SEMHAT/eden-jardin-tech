import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { Mark, Logo } from "@/components/Logo";
import { Reveal, SplitTitle } from "@/components/Reveal";

export const metadata = { title: "Charte graphique & DA", description: "Bilan stratégique, logo, palette, typographies et direction artistique de L'Eden." };

const PALETTE = [
  { n: "Papier", h: "#F5F1EA", r: "Fond principal. Chaud, calme, il laisse respirer les produits.", fg: "#1B1A17" },
  { n: "Craie", h: "#FBF9F5", r: "Cartes et champs de formulaire.", fg: "#1B1A17" },
  { n: "Lin", h: "#ECE6DA", r: "Fonds de photos produits, zones secondaires.", fg: "#1B1A17" },
  { n: "Encre", h: "#1B1A17", r: "Texte, boutons principaux, sections sombres.", fg: "#F5F1EA" },
  { n: "Rouge pomme", h: "#C8322B", r: "Le fruit. Seul accent : action d'achat, promotion, mot clé d'un titre.", fg: "#FFFFFF" },
  { n: "Feuille", h: "#2F5D46", r: "Uniquement la feuille du logo et les confirmations.", fg: "#FFFFFF" },
];

const REFS = [
  { n: "Back Market", u: "https://www.backmarket.com", w: "Parcours de recherche par thème (voyageurs, créatifs…) et ton décalé qui rassure sur la qualité." },
  { n: "Awwwards · catégorie E-commerce", u: "https://www.awwwards.com/websites/e-commerce/", w: "Configurateurs produit 3D, pages produit narratives, typographie éditoriale." },
  { n: "Nothing", u: "https://nothing.tech", w: "Une marque tech qui ose une identité forte, monochrome avec un accent unique." },
  { n: "Farrow & Ball", u: "https://www.farrow-ball.com", w: "Vendre une expérience, laisser la couleur du produit au centre." },
  { n: "DesignRush · Tech online stores", u: "https://www.designrush.com/best-designs/websites/tech-online-store", w: "Panorama des meilleures boutiques tech : où se joue la décision d'achat." },
];

export default function Marque() {
  return (
    <div>
      <div className="wrap">
        <div className="pagehead">
          <span className="eyebrow">Charte graphique · DA · Bilan · v1.0 · décembre 2026</span>
          <SplitTitle as="h1" className="h-display" text="La _pomme_ et le *circuit*." />
          <p className="lead" style={{ marginTop: 24 }}>Le fruit de l&rsquo;Eden, c&rsquo;est la connaissance. Ici, il devient une technologie que l&rsquo;on choisit, que l&rsquo;on personnalise et que l&rsquo;on offre. Ce document fixe ce qui rend L&rsquo;Eden reconnaissable.</p>
        </div>
      </div>

      {/* BILAN */}
      <section className="section" style={{ paddingTop: 20 }}>
        <div className="wrap">
          <span className="eyebrow">01 · Bilan stratégique</span>
          <h2 className="h2" style={{ margin: "18px 0 40px", maxWidth: "18ch" }}>Ce que dit le <em>terrain</em>.</h2>
          <div className="grid g3">
            {[
              ["Un marché jeune et mobile", "3,56 M d'internautes début 2025 et 8,4 M de connexions mobiles fin 2025, pour un âge médian de 19 ans (DataReportal). Le smartphone est l'écran principal : le site est conçu mobile d'abord."],
              ["On achète par la conversation", "Au Togo, l'achat en ligne passe surtout par WhatsApp, Facebook et TikTok, et se règle en mobile money (U.S. Commercial Guide). L'Eden garde WhatsApp comme canal de finalisation au lieu de le combattre."],
              ["Le mobile money est la carte bancaire", "Mixx by Yas (ex-T-Money) et Flooz de Moov Africa dominent les paiements. Ils sont proposés partout, avec le paiement à la livraison pour lever la méfiance."],
              ["La méfiance est le vrai frein", "Le projet le dit lui-même : le Togolais reste sceptique face à l'achat en ligne. Réponse : prix recalculés et affichés clairement, rien à payer en ligne avant confirmation, vendeurs vérifiés, garantie, retour de 14 jours sur les cadeaux."],
              ["La 5G est une promesse, la 4G le quotidien", "Le Togo a ouvert la 5G dès 2020, mais l'usage reste marginal (Togo First, 2025). Les images sont compressées, la 3D reste légère et le site fonctionne sur un réseau modeste."],
              ["Le conseil fait la différence", "Les acheteurs ont peu de repères techniques. Find your Phone et Match traduisent les fiches en usages (photo, batterie, jeux, travail) et parlent en FCFA."],
            ].map(([t, d], i) => <Reveal key={t} delay={i * 0.05}><div className="card pad stack" style={{ height: "100%" }}><span className="label" style={{ color: "var(--pomme)" }}>0{i + 1}</span><h3 className="h3">{t}</h3><p className="muted small">{d}</p></div></Reveal>)}
          </div>
          <div className="grid g2" style={{ marginTop: 24 }}>
            <div className="card pad stack">
              <h3 className="h3">Positionnement</h3>
              <p className="serif" style={{ fontSize: 28, lineHeight: 1.25 }}>« Pas une boutique en ligne de plus : un <em style={{ color: "var(--pomme)" }}>jardin</em> où l&rsquo;on vient choisir, créer et offrir sa tech, conseillé comme par un ami. »</p>
            </div>
            <div className="card pad stack">
              <h3 className="h3">Cibles prioritaires</h3>
              <ul style={{ listStyle: "none", display: "grid", gap: 10 }} className="small">
                <li><b>Étudiants et jeunes actifs de Lomé</b> : premier smartphone sérieux, premier PC.</li>
                <li><b>Créateurs de contenu</b> : photo, vidéo, accessoires.</li>
                <li><b>Ceux qui offrent</b>, y compris la diaspora qui achète pour sa famille.</li>
                <li><b>Vendeurs et revendeurs</b> : vitrine, trafic et, demain, sourcing import.</li>
              </ul>
            </div>
          </div>
          <div className="card pad" style={{ marginTop: 24 }}>
            <h3 className="h3" style={{ marginBottom: 16 }}>Comment le produit se comporte</h3>
            <div className="grid g4 keep2 small">
              {[["Il conseille", "Chaque parcours commence par une question d'usage, pas par une fiche technique."], ["Il rassure", "Stock réel, prix calculés par le serveur, paiement après confirmation, suivi par référence."], ["Il personnalise", "Le Studio montre le résultat avant l'achat, et chaque création reçoit une référence."], ["Il rassemble", "Média, events et fil des vendeurs font revenir les visiteurs entre deux achats."]].map(([t, d]) => <div key={t}><b style={{ color: "var(--pomme)" }}>{t}</b><p className="muted" style={{ marginTop: 6 }}>{d}</p></div>)}
            </div>
          </div>
        </div>
      </section>

      {/* LOGO */}
      <section className="section" style={{ background: "var(--craie)" }}>
        <div className="wrap">
          <span className="eyebrow">02 · Logo</span>
          <h2 className="h2" style={{ margin: "18px 0 40px" }}>La <em>Pomme</em> Circuit.</h2>
          <div className="grid g2" style={{ alignItems: "center" }}>
            <div className="card" style={{ aspectRatio: "1", display: "grid", placeItems: "center", background: "var(--papier-2)" }}><Mark size={300} /></div>
            <div className="stack">
              {[
                ["La pomme", "Le fruit de l'Eden : la connaissance, le désir, le premier choix. Pleine et ronde, jamais croquée, pour rester propre à L'Eden et ne pas évoquer une autre marque."],
                ["Le « E » intérieur", "L'initiale d'Eden, gravée dans le fruit comme une personnalisation. Sa barre centrale se termine par un point : un nœud de données."],
                ["La tige-circuit", "La tige devient une piste de circuit imprimé qui se termine par une soudure : la nature et la technologie dans un seul trait."],
                ["La feuille", "Le vert Sève de la croissance, sur la plateforme comme dans le commerce togolais."],
              ].map(([t, d]) => <div key={t}><b>{t}</b><p className="muted small" style={{ marginTop: 4 }}>{d}</p></div>)}
              <div className="row"><a className="btn rouge sm" href="/brand/mark.svg" download>Logo SVG</a><a className="btn ghost sm" href="/brand/logo-horizontal.svg" download>Version horizontale</a><a className="btn ghost sm" href="/brand/mark-mono.svg" download>Monochrome</a></div>
            </div>
          </div>
          <div className="grid g4 keep2" style={{ marginTop: 24 }}>
            <div className="card" style={{ aspectRatio: "4/3", display: "grid", placeItems: "center" }}><Logo size={52} sub /></div>
            <div className="card" style={{ aspectRatio: "4/3", display: "grid", placeItems: "center", background: "var(--encre)" }}><Mark size={90} /></div>
            <div className="card" style={{ aspectRatio: "4/3", display: "grid", placeItems: "center", background: "var(--pomme)" }}><span style={{ color: "#F5F1EA", ["--mark-inner" as string]: "#C8322B" }}><Mark size={90} mono /></span></div>
            <div className="card" style={{ aspectRatio: "4/3", display: "grid", placeItems: "center", background: "var(--papier-2)" }}><span style={{ color: "#1B1A17", ["--mark-inner" as string]: "#ECE6DA" }}><Mark size={90} mono /></span></div>
          </div>
          <div className="grid g2" style={{ marginTop: 24 }}>
            <div className="card pad small"><b>Zone de protection</b><p className="muted" style={{ marginTop: 6 }}>Un espace vide égal à la hauteur de la feuille autour du symbole. Taille minimale : 20 px à l&rsquo;écran, 8 mm à l&rsquo;impression.</p></div>
            <div className="card pad small"><b>À ne pas faire</b><p className="muted" style={{ marginTop: 6 }}>Croquer la pomme, la déformer, changer les couleurs du dégradé, ajouter une ombre portée, poser le logo couleur sur une photo chargée.</p></div>
          </div>
        </div>
      </section>

      {/* PALETTE */}
      <section className="section">
        <div className="wrap">
          <span className="eyebrow">03 · Couleurs</span>
          <h2 className="h2" style={{ margin: "18px 0 40px" }}>Un verger en <em>plein jour</em>.</h2>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }}>
            {PALETTE.map((c) => (
              <div key={c.h} className="card" style={{ background: c.h, color: c.fg, minHeight: 240, padding: 20, display: "flex", flexDirection: "column", justifyContent: "space-between", borderColor: "rgba(27,26,23,.1)" }}>
                <b style={{ fontSize: 18 }}>{c.n}</b>
                <div><div className="small num" style={{ fontWeight: 600 }}>{c.h}</div><p className="small" style={{ opacity: .8, marginTop: 6 }}>{c.r}</p></div>
              </div>
            ))}
          </div>
          <p className="muted small" style={{ marginTop: 16 }}>Règle des proportions : 80 % Papier et Lin, 15 % Encre, 5 % Rouge pomme. Un seul accent, jamais deux : le rouge signale toujours ce qui compte.</p>
        </div>
      </section>

      {/* TYPO */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <span className="eyebrow">04 · Typographies</span>
          <h2 className="h2" style={{ margin: "18px 0 40px" }}>L&rsquo;organique et le <em>précis</em>.</h2>
          <div className="grid g2">
            <div className="card pad stack"><span className="label">Titres · Fraunces Light et Italic</span><div className="serif" style={{ fontSize: 76, lineHeight: 1 }}>Aa <em style={{ color: "var(--pomme)" }}>Gg</em></div><p className="muted small">Un sérif doux aux courbes végétales. L&rsquo;italique rouge souligne un seul mot par titre.</p></div>
            <div className="card pad stack"><span className="label">Texte et interface · Inter Tight</span><div style={{ fontSize: 76, lineHeight: 1, fontWeight: 600, letterSpacing: "-.04em" }}>Aa Gg</div><p className="muted small">Une linéale nette et très lisible sur mobile, pour les prix, les boutons et les paragraphes.</p></div>
          </div>
          <div className="card pad" style={{ marginTop: 20 }}><span className="label">Icônes et illustrations</span><p className="muted small" style={{ marginTop: 8 }}>Icônes Phosphor (trait régulier, coins arrondis) et illustrations unDraw recolorées dans la palette, avec des personnages à la peau foncée. Aucun emoji dans l&rsquo;interface.</p></div>
        </div>
      </section>

      {/* DA */}
      <section className="section" style={{ background: "var(--papier-2)" }}>
        <div className="wrap">
          <span className="eyebrow">05 · Direction artistique</span>
          <h2 className="h2" style={{ margin: "18px 0 40px" }}>« Verger <em>éditorial</em> »</h2>
          <div className="grid g2" style={{ alignItems: "center" }}>
            <div className="grid g2">
              {["/p/iphone16pro-1.jpg", "/p/wax.jpg", "/img/woman-phone.jpg", "/p/apple-white.jpg"].map((s) => <div key={s} className="ratio" style={{ aspectRatio: "3/4" }}><Image src={s} alt="" fill className="img-cover" sizes="25vw" /></div>)}
            </div>
            <div className="stack">
              {[
                ["Lumière", "La lumière du jour sur un papier chaud. Les produits sont photographiés tels qu'ils sont, sans mise en scène artificielle."],
                ["Photographie", "Les vrais modèles vendus, jamais une photo générique à la place d'un produit. Les illustrations racontent les services : conseil, cadeau, livraison."],
                ["Matière", "Des cartes couleur craie aux coins arrondis comme des galets, des filets fins, beaucoup d'espace. Le tissu wax pour la personnalisation."],
                ["Motion", "Tout pousse : révélations du bas vers le haut, ressorts doux (ease 0.22, 1, 0.36, 1), mots qui s'allument au défilement, pomme 3D qui suit le regard."],
                ["3D", "Une seule star par page. La pomme sur l'accueil, l'appareil personnalisé dans le Studio. Jamais de 3D décorative qui ralentit le téléphone."],
                ["Ton de voix", "Chaleureux, direct, en « vous ». Des phrases courtes, des prix en FCFA, des conseils honnêtes : on cite aussi les points faibles."],
              ].map(([t, d]) => <div key={t}><b style={{ color: "var(--pomme)" }}>{t}</b><p className="muted small" style={{ marginTop: 4 }}>{d}</p></div>)}
            </div>
          </div>
        </div>
      </section>

      {/* RÉFÉRENCES */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <span className="eyebrow">06 · Références étudiées</span>
          <h2 className="h2" style={{ margin: "18px 0 40px" }}>Ce qu&rsquo;on a <em>cueilli</em> ailleurs.</h2>
          <div className="stack">
            {REFS.map((r) => <a key={r.n} href={r.u} target="_blank" rel="noopener noreferrer" className="card pad row between" style={{ padding: 22 }}><div><b>{r.n}</b><p className="muted small" style={{ marginTop: 4 }}>{r.w}</p></div><ArrowUpRight size={20} /></a>)}
          </div>
          <p className="muted small" style={{ marginTop: 16 }}>Photos libres de droits : Unsplash (licence Unsplash). Polices : Google Fonts (licence OFL).</p>
          <div className="row" style={{ marginTop: 40 }}><Link href="/" className="btn">Voir la marque en action <ArrowRight size={16} className="arr" /></Link></div>
        </div>
      </section>
    </div>
  );
}
