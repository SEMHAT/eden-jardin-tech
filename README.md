# L'Eden · le jardin de la technologie

Plateforme e-commerce tech interactive pour le Togo : **eden.eledji.com**

## Fonctionnalités
- **Shop** : catalogue filtrable (catégorie, prix, recherche, tri), stock en direct depuis la base.
- **Find your Phone** : conseiller en 5 questions (appareil, profil, priorités, budget, écosystème), avec un score de compatibilité calculé côté serveur (`/api/recommend`).
- **Studio** : personnalisation avec aperçu 3D (coloris, finition, motif, gravure). Chaque création est enregistrée (`/api/designs`).
- **Gift Ideas** : 3 coffrets composés selon la personne, l'occasion et le budget, avec l'écrin Eden.
- **Match your device** : comparaison de deux appareils avec un conseil d'achat.
- **Top des Stores** : vitrines vendeurs, fil d'actualités avec likes, candidature et abonnements.
- **Eden Média** : articles. **Eden Events** : programme et inscriptions (RSVP).
- **Panier et commande** : livraison à Lomé, Grand Lomé ou retrait, paiement Mixx by Yas, Flooz, à la livraison ou via WhatsApp. Les prix sont recalculés côté serveur.
- **/admin** : tableau de bord des commandes, inscriptions et vendeurs (protégé par `ADMIN_KEY`).
- **/marque** : bilan stratégique, charte graphique et direction artistique.

## Stack
Next.js 15 (App Router) · React 19 · Three.js / React Three Fiber (pomme 3D) · Framer Motion · Lenis · Postgres Neon (`@neondatabase/serverless`).

Sans `DATABASE_URL`, le site fonctionne avec un stockage en mémoire. Les tables sont créées et le catalogue est chargé automatiquement au premier appel.

## Variables d'environnement
Voir `.env.example` : `DATABASE_URL` (fourni par Vercel / Neon), `ADMIN_KEY`, `NEXT_PUBLIC_WHATSAPP`.

## Développement
```bash
npm install
npm run dev
```

Photos : Unsplash (licence Unsplash). Polices : Fraunces, Space Grotesk, JetBrains Mono (OFL).
