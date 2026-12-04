import { adminConfigured, isAdmin } from "@/lib/auth";
import Login from "./Login";
import AdminApp from "./AdminApp";
import { Mark } from "@/components/Logo";
export const dynamic = "force-dynamic";

export default async function Page() {
  if (!adminConfigured()) {
    return (
      <div className="wrap" style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
        <div className="card pad stack" style={{ maxWidth: 560 }}>
          <Mark size={48} />
          <h1 className="h2">Activer l&rsquo;espace équipe</h1>
          <p className="muted">Pour protéger le tableau de bord, choisissez une clé d&rsquo;accès secrète dans Vercel (au moins 6 caractères) :</p>
          <ol className="small" style={{ paddingLeft: 20, display: "grid", gap: 8 }}>
            <li>Vercel → projet <b>eden-jardin-tech</b> → Settings → Environment Variables</li>
            <li>Ajoutez <b>ADMIN_KEY</b> avec la valeur de votre choix, pour Production</li>
            <li>Deployments → les trois points du dernier déploiement → Redeploy</li>
          </ol>
          <p className="muted small">Revenez ensuite sur cette page et entrez cette clé.</p>
        </div>
      </div>
    );
  }
  if (!(await isAdmin())) return <Login />;
  return <AdminApp />;
}
