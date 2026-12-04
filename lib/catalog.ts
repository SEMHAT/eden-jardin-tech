// Catalogue pilote de L'Eden. Prix indicatifs en FCFA (XOF).
// Les photos sont des illustrations libres de droits (Unsplash).

export type Category =
  | "phones"
  | "laptops"
  | "audio"
  | "wearables"
  | "tablets"
  | "gaming";

export type Usage = "photo" | "gaming" | "work" | "social" | "study" | "battery";

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  oldPrice?: number;
  image: string;
  gallery: string[];
  tagline: string;
  description: string;
  specs: Record<string, string>;
  scores: { photo: number; gaming: number; battery: number; work: number; value: number };
  colors: { name: string; hex: string }[];
  stock: number;
  store: string;
  badge?: string;
  customizable: boolean;
}

export const CATEGORIES: { id: Category; label: string; image: string; blurb: string }[] = [
  { id: "phones", label: "Smartphones", image: "/img/phones-screens.jpg", blurb: "Du premier prix au flagship" },
  { id: "laptops", label: "Ordinateurs", image: "/img/laptop-vibrant.jpg", blurb: "Étudier, créer, entreprendre" },
  { id: "audio", label: "Audio", image: "/img/headphones-float.jpg", blurb: "Casques, écouteurs, enceintes" },
  { id: "wearables", label: "Montres", image: "/img/watch-black.jpg", blurb: "Santé, sport, notifications" },
  { id: "tablets", label: "Tablettes", image: "/img/tablet-black.jpg", blurb: "Lire, dessiner, présenter" },
  { id: "gaming", label: "Gaming", image: "/img/controller-neon.jpg", blurb: "Consoles et manettes" },
];

export const STORES = [
  { id: "eden", name: "Eden Officiel", area: "Lomé · Bè", since: 2026, rating: 4.9, image: "/img/phones-group.jpg", verified: true, tagline: "Sélection garantie et livrée par L'Eden" },
  { id: "kodjo", name: "Kodjo Mobile", area: "Lomé · Grand Marché", since: 2019, rating: 4.7, image: "/img/phone-two.jpg", verified: true, tagline: "Spécialiste Android et pièces d'origine" },
  { id: "lagune", name: "Lagune Digital", area: "Lomé · Tokoin", since: 2021, rating: 4.6, image: "/img/laptop-desk.jpg", verified: true, tagline: "PC portables pour étudiants et pros" },
  { id: "sonora", name: "Sonora Audio", area: "Lomé · Agoè", since: 2022, rating: 4.8, image: "/img/speaker-black.jpg", verified: false, tagline: "Le son, sans compromis" },
];

const P = (p: Omit<Product, "gallery" | "customizable"> & { gallery?: string[]; customizable?: boolean }): Product => ({
  gallery: p.gallery ?? [p.image],
  customizable: p.customizable ?? (p.category === "phones" || p.category === "laptops"),
  ...p,
});

export const PRODUCTS: Product[] = [
  P({
    id: "p01", slug: "iphone-16-pro", name: "iPhone 16 Pro", brand: "Apple", category: "phones",
    price: 845000, oldPrice: 890000, image: "/img/phone-dark.jpg", gallery: ["/img/phone-dark.jpg", "/img/phone-silhouette.jpg"],
    tagline: "Le pro de la photo, en titane.",
    description: "Puce A18 Pro, triple caméra 48 Mpx avec zoom optique 5x et écran ProMotion 120 Hz. Le choix des créateurs qui veulent filmer en qualité cinéma depuis leur poche.",
    specs: { "Écran": "6,3\" OLED 120 Hz", "Puce": "A18 Pro", "Stockage": "256 Go", "Caméra": "48 + 48 + 12 Mpx", "Batterie": "≈ 1 journée et demie", "Réseau": "5G" },
    scores: { photo: 10, gaming: 9, battery: 8, work: 9, value: 6 },
    colors: [{ name: "Titane noir", hex: "#2b2b2d" }, { name: "Titane désert", hex: "#c8b39a" }, { name: "Titane naturel", hex: "#a9a59e" }],
    stock: 6, store: "eden", badge: "Premium",
  }),
  P({
    id: "p02", slug: "iphone-16", name: "iPhone 16", brand: "Apple", category: "phones",
    price: 615000, image: "/img/phone-x.jpg", gallery: ["/img/phone-x.jpg", "/img/phone-hand.jpg"],
    tagline: "L'essentiel Apple, sans détour.",
    description: "Écran Super Retina 6,1\", puce A18 et bouton Action. Une valeur sûre qui tient longtemps grâce aux mises à jour.",
    specs: { "Écran": "6,1\" OLED", "Puce": "A18", "Stockage": "128 Go", "Caméra": "48 + 12 Mpx", "Batterie": "≈ 1 journée", "Réseau": "5G" },
    scores: { photo: 8, gaming: 8, battery: 7, work: 8, value: 7 },
    colors: [{ name: "Noir", hex: "#1f1f21" }, { name: "Sarcelle", hex: "#7fb5b0" }, { name: "Rose", hex: "#f2c5d3" }],
    stock: 9, store: "eden",
  }),
  P({
    id: "p03", slug: "galaxy-s25-ultra", name: "Galaxy S25 Ultra", brand: "Samsung", category: "phones",
    price: 890000, image: "/img/phone-table.jpg", gallery: ["/img/phone-table.jpg", "/img/phone-two.jpg"],
    tagline: "Zoom 100x, S Pen et IA embarquée.",
    description: "Le plus complet des Android : capteur 200 Mpx, stylet intégré et Galaxy AI pour traduire vos appels et résumer vos notes.",
    specs: { "Écran": "6,9\" AMOLED 120 Hz", "Puce": "Snapdragon 8 Elite", "Stockage": "256 Go", "Caméra": "200 + 50 + 50 + 10 Mpx", "Batterie": "5000 mAh", "Réseau": "5G" },
    scores: { photo: 10, gaming: 10, battery: 9, work: 10, value: 6 },
    colors: [{ name: "Titane bleu", hex: "#6f8db5" }, { name: "Titane noir", hex: "#232427" }],
    stock: 4, store: "eden", badge: "Top ventes",
  }),
  P({
    id: "p04", slug: "galaxy-a56", name: "Galaxy A56 5G", brand: "Samsung", category: "phones",
    price: 265000, oldPrice: 289000, image: "/img/phone-ui.jpg", gallery: ["/img/phone-ui.jpg", "/img/phone-android.jpg"],
    tagline: "Le milieu de gamme qui ne déçoit pas.",
    description: "Grand écran AMOLED, 6 ans de mises à jour et une autonomie solide. Le meilleur rapport qualité-prix pour la plupart des usages.",
    specs: { "Écran": "6,7\" AMOLED 120 Hz", "Puce": "Exynos 1580", "Stockage": "256 Go", "Caméra": "50 + 12 + 5 Mpx", "Batterie": "5000 mAh", "Réseau": "5G" },
    scores: { photo: 7, gaming: 7, battery: 9, work: 7, value: 9 },
    colors: [{ name: "Graphite", hex: "#3a3b3f" }, { name: "Olive", hex: "#9aa37e" }, { name: "Rose", hex: "#e8c9cf" }],
    stock: 15, store: "kodjo", badge: "Meilleur rapport",
  }),
  P({
    id: "p05", slug: "pixel-9a", name: "Pixel 9a", brand: "Google", category: "phones",
    price: 330000, image: "/img/phone-android2.jpg",
    tagline: "La photo intelligente, à prix doux.",
    description: "Le traitement photo de Google dans un format compact. Android pur et 7 ans de mises à jour.",
    specs: { "Écran": "6,3\" OLED 120 Hz", "Puce": "Tensor G4", "Stockage": "128 Go", "Caméra": "48 + 13 Mpx", "Batterie": "5100 mAh", "Réseau": "5G" },
    scores: { photo: 9, gaming: 6, battery: 9, work: 7, value: 8 },
    colors: [{ name: "Obsidienne", hex: "#2a2a2c" }, { name: "Porcelaine", hex: "#ece6dc" }],
    stock: 7, store: "kodjo",
  }),
  P({
    id: "p06", slug: "redmi-note-14-pro", name: "Redmi Note 14 Pro", brand: "Xiaomi", category: "phones",
    price: 205000, image: "/img/phone-hand.jpg",
    tagline: "200 Mpx pour le prix d'un milieu de gamme.",
    description: "Capteur principal 200 Mpx, écran AMOLED très lumineux et charge rapide 45 W.",
    specs: { "Écran": "6,67\" AMOLED 120 Hz", "Puce": "Helio G100 Ultra", "Stockage": "256 Go", "Caméra": "200 + 8 + 2 Mpx", "Batterie": "5500 mAh", "Réseau": "4G" },
    scores: { photo: 8, gaming: 6, battery: 9, work: 6, value: 9 },
    colors: [{ name: "Noir minuit", hex: "#1d1f24" }, { name: "Violet", hex: "#a89cc8" }],
    stock: 18, store: "kodjo",
  }),
  P({
    id: "p07", slug: "tecno-camon-40", name: "Camon 40 Pro", brand: "Tecno", category: "phones",
    price: 175000, image: "/img/phone-concert.jpg",
    tagline: "Fait pour les soirées et les selfies.",
    description: "Caméra pensée pour les carnations africaines, écran incurvé et autonomie confortable.",
    specs: { "Écran": "6,78\" AMOLED 144 Hz", "Puce": "Helio G100", "Stockage": "256 Go", "Caméra": "50 + 8 Mpx · selfie 50 Mpx", "Batterie": "5100 mAh", "Réseau": "4G" },
    scores: { photo: 7, gaming: 6, battery: 8, work: 6, value: 9 },
    colors: [{ name: "Vert émeraude", hex: "#2e6b55" }, { name: "Noir", hex: "#1b1b1b" }],
    stock: 20, store: "kodjo",
  }),
  P({
    id: "p08", slug: "infinix-note-50", name: "Note 50 Pro", brand: "Infinix", category: "phones",
    price: 155000, image: "/img/phone-street.jpg",
    tagline: "Grande batterie, petit budget.",
    description: "Charge ultra-rapide, écran AMOLED et son JBL. L'allié des longues journées dehors.",
    specs: { "Écran": "6,78\" AMOLED 144 Hz", "Puce": "Helio G100 Ultimate", "Stockage": "256 Go", "Caméra": "50 + 8 Mpx", "Batterie": "5200 mAh", "Réseau": "4G" },
    scores: { photo: 6, gaming: 6, battery: 9, work: 5, value: 9 },
    colors: [{ name: "Gris titane", hex: "#7b7e84" }, { name: "Violet", hex: "#8e7cc3" }],
    stock: 22, store: "kodjo",
  }),
  P({
    id: "p09", slug: "tecno-spark-30", name: "Spark 30", brand: "Tecno", category: "phones",
    price: 89000, image: "/img/phone-silhouette.jpg",
    tagline: "Le premier smartphone, bien choisi.",
    description: "Tout le nécessaire pour WhatsApp, TikTok, Mixx et Flooz, avec une batterie qui tient.",
    specs: { "Écran": "6,78\" IPS 90 Hz", "Puce": "Helio G91", "Stockage": "128 Go", "Caméra": "64 Mpx", "Batterie": "5000 mAh", "Réseau": "4G" },
    scores: { photo: 5, gaming: 4, battery: 8, work: 4, value: 10 },
    colors: [{ name: "Noir orbite", hex: "#202124" }, { name: "Blanc", hex: "#eeeeee" }],
    stock: 30, store: "kodjo", badge: "Petit prix",
  }),
  P({
    id: "l01", slug: "macbook-air-m4", name: "MacBook Air 13\" M4", brand: "Apple", category: "laptops",
    price: 785000, image: "/img/laptop-wood.jpg", gallery: ["/img/laptop-wood.jpg", "/img/laptop-on.jpg"],
    tagline: "Fin, silencieux, endurant.",
    description: "Sans ventilateur, jusqu'à 18 h d'autonomie : idéal pour étudier, coder ou monter des vidéos légères.",
    specs: { "Écran": "13,6\" Liquid Retina", "Puce": "Apple M4", "Mémoire": "16 Go", "Stockage": "256 Go SSD", "Autonomie": "jusqu'à 18 h", "Poids": "1,24 kg" },
    scores: { photo: 6, gaming: 6, battery: 10, work: 9, value: 7 },
    colors: [{ name: "Minuit", hex: "#2c3140" }, { name: "Bleu ciel", hex: "#c9d6e3" }],
    stock: 5, store: "lagune", badge: "Coup de cœur",
  }),
  P({
    id: "l02", slug: "dell-xps-13", name: "XPS 13", brand: "Dell", category: "laptops",
    price: 720000, image: "/img/laptop-dell.jpg",
    tagline: "Le Windows premium, tout en finesse.",
    description: "Châssis aluminium usiné, écran bord à bord et clavier confortable pour les journées de travail.",
    specs: { "Écran": "13,4\" FHD+", "Processeur": "Core Ultra 7", "Mémoire": "16 Go", "Stockage": "512 Go SSD", "Autonomie": "≈ 12 h", "Poids": "1,19 kg" },
    scores: { photo: 5, gaming: 6, battery: 8, work: 9, value: 6 },
    colors: [{ name: "Platine", hex: "#cfd2d6" }, { name: "Graphite", hex: "#3a3c40" }],
    stock: 3, store: "lagune",
  }),
  P({
    id: "l03", slug: "lenovo-ideapad-slim-5", name: "IdeaPad Slim 5", brand: "Lenovo", category: "laptops",
    price: 395000, oldPrice: 425000, image: "/img/laptop-grey.jpg",
    tagline: "Le PC étudiant qui dure.",
    description: "Ryzen 7, 16 Go de RAM et SSD rapide pour la bureautique, la recherche et les cours en ligne.",
    specs: { "Écran": "14\" WUXGA", "Processeur": "Ryzen 7 8845HS", "Mémoire": "16 Go", "Stockage": "512 Go SSD", "Autonomie": "≈ 10 h", "Poids": "1,46 kg" },
    scores: { photo: 4, gaming: 6, battery: 8, work: 8, value: 9 },
    colors: [{ name: "Gris abysse", hex: "#4a4d52" }],
    stock: 10, store: "lagune", badge: "Étudiants",
  }),
  P({
    id: "l04", slug: "asus-rog-zephyrus-g14", name: "ROG Zephyrus G14", brand: "ASUS", category: "laptops",
    price: 1150000, image: "/img/laptop-vibrant.jpg",
    tagline: "La puissance gaming en 14 pouces.",
    description: "Écran OLED 120 Hz et RTX 4060 pour jouer, monter et rendre en 3D, dans un format transportable.",
    specs: { "Écran": "14\" OLED 3K 120 Hz", "Processeur": "Ryzen 9 8945HS", "Graphique": "RTX 4060", "Mémoire": "16 Go", "Stockage": "1 To SSD", "Poids": "1,5 kg" },
    scores: { photo: 5, gaming: 10, battery: 6, work: 9, value: 6 },
    colors: [{ name: "Éclipse", hex: "#2d2f33" }, { name: "Platine", hex: "#d7d8da" }],
    stock: 2, store: "lagune", badge: "Gamer",
  }),
  P({
    id: "l05", slug: "hp-pavilion-15", name: "Pavilion 15", brand: "HP", category: "laptops",
    price: 335000, image: "/img/laptop-asus.jpg",
    tagline: "Grand écran, prix raisonnable.",
    description: "Le format 15\" pour les tableurs, les cours et les films. Clavier numérique inclus.",
    specs: { "Écran": "15,6\" FHD", "Processeur": "Core i5 13e gén.", "Mémoire": "8 Go", "Stockage": "512 Go SSD", "Autonomie": "≈ 7 h", "Poids": "1,75 kg" },
    scores: { photo: 4, gaming: 5, battery: 6, work: 7, value: 8 },
    colors: [{ name: "Argent", hex: "#c8cacc" }],
    stock: 8, store: "lagune",
  }),
  P({
    id: "a01", slug: "sony-wh-1000xm5", name: "WH-1000XM5", brand: "Sony", category: "audio",
    price: 235000, image: "/img/headphones-black.jpg", gallery: ["/img/headphones-black.jpg", "/img/headphones-flat.jpg"],
    tagline: "Le silence, en un geste.",
    description: "Réduction de bruit de référence, 30 h d'autonomie et appels nets même au marché.",
    specs: { "Type": "Casque circum-auriculaire", "Réduction de bruit": "Active, 8 micros", "Autonomie": "30 h", "Charge": "USB-C, 3 min = 3 h", "Connexion": "Bluetooth 5.2, multipoint" },
    scores: { photo: 0, gaming: 6, battery: 9, work: 9, value: 7 },
    colors: [{ name: "Noir", hex: "#1c1c1c" }, { name: "Argent", hex: "#d9d6d0" }],
    stock: 7, store: "sonora", customizable: true,
  }),
  P({
    id: "a02", slug: "casque-studio-blanc", name: "Studio Pro Blanc", brand: "Eden Select", category: "audio",
    price: 98000, image: "/img/headphones-white.jpg",
    tagline: "Le confort au quotidien.",
    description: "Casque sans fil léger avec réduction de bruit, sélectionné et testé par l'équipe Eden.",
    specs: { "Type": "Casque sans fil", "Réduction de bruit": "Active", "Autonomie": "40 h", "Connexion": "Bluetooth 5.3" },
    scores: { photo: 0, gaming: 5, battery: 9, work: 7, value: 9 },
    colors: [{ name: "Blanc", hex: "#efefef" }, { name: "Sauge", hex: "#a8b8a0" }],
    stock: 14, store: "sonora", customizable: true,
  }),
  P({
    id: "a03", slug: "jbl-flip-6", name: "Flip 6", brand: "JBL", category: "audio",
    price: 85000, image: "/img/speaker-black.jpg",
    tagline: "La fête tient dans un sac.",
    description: "Enceinte étanche IP67, son puissant et 12 h de musique.",
    specs: { "Type": "Enceinte portable", "Étanchéité": "IP67", "Autonomie": "12 h", "Connexion": "Bluetooth 5.1" },
    scores: { photo: 0, gaming: 4, battery: 8, work: 3, value: 8 },
    colors: [{ name: "Noir", hex: "#1a1a1a" }, { name: "Rouge", hex: "#c62f2f" }],
    stock: 12, store: "sonora",
  }),
  P({
    id: "a04", slug: "enceinte-cube", name: "Cube Mini", brand: "Eden Select", category: "audio",
    price: 32000, image: "/img/speaker-white.jpg",
    tagline: "Petit format, grande présence.",
    description: "Enceinte compacte pour la chambre ou le bureau, dragonne incluse.",
    specs: { "Type": "Enceinte compacte", "Autonomie": "10 h", "Connexion": "Bluetooth 5.0" },
    scores: { photo: 0, gaming: 2, battery: 7, work: 3, value: 9 },
    colors: [{ name: "Blanc", hex: "#f1f1f1" }],
    stock: 25, store: "sonora", badge: "Idée cadeau",
  }),
  P({
    id: "w01", slug: "galaxy-watch-7", name: "Galaxy Watch7", brand: "Samsung", category: "wearables",
    price: 175000, image: "/img/watch-black.jpg",
    tagline: "Votre santé au poignet.",
    description: "Suivi du sommeil, de la fréquence cardiaque et de 100+ sports, avec paiement sans contact.",
    specs: { "Écran": "1,5\" AMOLED", "Autonomie": "≈ 40 h", "Étanchéité": "5 ATM", "Capteurs": "Cardio, ECG, SpO2" },
    scores: { photo: 0, gaming: 0, battery: 6, work: 7, value: 8 },
    colors: [{ name: "Graphite", hex: "#333" }, { name: "Crème", hex: "#ece3d3" }],
    stock: 9, store: "eden",
  }),
  P({
    id: "w02", slug: "montre-sport-tressee", name: "Watch Sport Tressée", brand: "Eden Select", category: "wearables",
    price: 64000, image: "/img/watch-texture.jpg",
    tagline: "Le style avant tout.",
    description: "Montre connectée à bracelet tressé, notifications WhatsApp et suivi d'activité.",
    specs: { "Écran": "1,9\" AMOLED", "Autonomie": "7 jours", "Étanchéité": "IP68" },
    scores: { photo: 0, gaming: 0, battery: 9, work: 5, value: 9 },
    colors: [{ name: "Noir tressé", hex: "#2a2a2a" }],
    stock: 16, store: "eden", badge: "Idée cadeau",
  }),
  P({
    id: "t01", slug: "ipad-air-m3", name: "iPad Air 11\" M3", brand: "Apple", category: "tablets",
    price: 520000, image: "/img/tablet-black.jpg",
    tagline: "Le carnet de croquis qui calcule.",
    description: "Puce M3, compatible Apple Pencil Pro : dessiner, annoter, présenter sans ordinateur.",
    specs: { "Écran": "11\" Liquid Retina", "Puce": "Apple M3", "Stockage": "128 Go", "Autonomie": "≈ 10 h" },
    scores: { photo: 6, gaming: 8, battery: 8, work: 8, value: 7 },
    colors: [{ name: "Gris sidéral", hex: "#55575c" }, { name: "Mauve", hex: "#c9b6d6" }],
    stock: 4, store: "eden", customizable: true,
  }),
  P({
    id: "t02", slug: "galaxy-tab-s10-fe", name: "Galaxy Tab S10 FE", brand: "Samsung", category: "tablets",
    price: 345000, image: "/img/tablet-white.jpg",
    tagline: "Grand écran, S Pen inclus.",
    description: "Tablette 10,9\" avec stylet inclus, idéale pour les cours et les prises de notes.",
    specs: { "Écran": "10,9\" 90 Hz", "Stockage": "128 Go", "Stylet": "S Pen inclus", "Autonomie": "≈ 12 h" },
    scores: { photo: 5, gaming: 6, battery: 8, work: 7, value: 8 },
    colors: [{ name: "Argent", hex: "#d4d4d4" }],
    stock: 6, store: "lagune", customizable: true,
  }),
  P({
    id: "g01", slug: "manette-neon", name: "Manette Néon Pro", brand: "Eden Select", category: "gaming",
    price: 45000, image: "/img/controller-neon.jpg",
    tagline: "Jouez partout : PC, mobile, console.",
    description: "Manette sans fil compatible PC, Android et iOS, gâchettes à effet Hall.",
    specs: { "Compatibilité": "PC · Android · iOS", "Autonomie": "20 h", "Connexion": "Bluetooth + 2,4 GHz" },
    scores: { photo: 0, gaming: 9, battery: 8, work: 0, value: 9 },
    colors: [{ name: "Noir néon", hex: "#3a2d5a" }],
    stock: 20, store: "eden", customizable: true,
  }),
  P({
    id: "g02", slug: "manette-blanche", name: "Manette Arctique", brand: "Eden Select", category: "gaming",
    price: 39000, image: "/img/controller-white.jpg",
    tagline: "La manette claire et précise.",
    description: "Prise en main ergonomique et vibrations précises, pour mobile et PC.",
    specs: { "Compatibilité": "PC · Android", "Autonomie": "18 h" },
    scores: { photo: 0, gaming: 8, battery: 8, work: 0, value: 9 },
    colors: [{ name: "Blanc", hex: "#f0f0f0" }],
    stock: 15, store: "eden", customizable: true,
  }),
];

export const fcfa = (n: number) =>
  new Intl.NumberFormat("fr-FR").format(Math.round(n)).replace(/ | /g, " ") + " FCFA";

export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
