// Types et catalogue de départ de L'Eden.
// Tout ce qui est ici est chargé une seule fois dans la base, puis modifiable dans /admin.

export type Category = "phones" | "laptops" | "audio" | "wearables" | "tablets" | "gaming";
export type Scores = { photo: number; gaming: number; battery: number; work: number; value: number };

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  oldPrice?: number | null;
  images: string[];
  tagline: string;
  description: string;
  specs: Record<string, string>;
  scores: Scores;
  colors: { name: string; hex: string }[];
  stock: number;
  store: string;
  badge?: string | null;
  customizable: boolean;
  published: boolean;
  featured: boolean;
  margin?: number | null; // marge en %, sinon marge par défaut des réglages
  pricing?: "auto" | "manuel"; // auto : prix = meilleur prix fournisseur + marge
  proposedBy?: string | null; // fournisseur à l'origine de la fiche
}

export const CATEGORIES: { id: Category; label: string; image: string; blurb: string }[] = [
  { id: "phones", label: "Smartphones", image: "/p/galaxy-range.jpg", blurb: "iPhone, Galaxy, Pixel, Xiaomi" },
  { id: "laptops", label: "Ordinateurs", image: "/p/mba-1.jpg", blurb: "Pour étudier, créer, entreprendre" },
  { id: "audio", label: "Audio", image: "/p/xm5-1.jpg", blurb: "Casques, écouteurs, enceintes" },
  { id: "wearables", label: "Montres", image: "/p/watchultra-1.jpg", blurb: "Santé, sport, notifications" },
  { id: "tablets", label: "Tablettes", image: "/p/ipadpro-1.jpg", blurb: "Lire, dessiner, présenter" },
  { id: "gaming", label: "Gaming", image: "/p/ps5-1.jpg", blurb: "Consoles et manettes" },
];
export const catLabel = (c: string) => CATEGORIES.find((x) => x.id === c)?.label ?? c;

const P = (p: Partial<Product> & Pick<Product, "id" | "slug" | "name" | "brand" | "category" | "price" | "images" | "tagline" | "description" | "specs" | "scores" | "colors" | "stock">): Product => ({
  store: "eden", badge: null, oldPrice: null, published: true, featured: false,
  customizable: p.category === "phones" || p.category === "laptops" || p.category === "tablets",
  ...p,
});

export const SEED_PRODUCTS: Product[] = [
  P({ id: "p01", slug: "iphone-16-pro", name: "iPhone 16 Pro", brand: "Apple", category: "phones", price: 850000, oldPrice: 890000,
    images: ["/p/iphone16pro-1.jpg", "/p/iphone16pro-2.jpg", "/p/iphone16pro-3.jpg"], featured: true, badge: "Premium",
    tagline: "Le pro de la photo, en titane.",
    description: "Puce A18 Pro, triple caméra 48 Mpx avec zoom optique 5x et écran ProMotion 120 Hz. Pour filmer en qualité cinéma depuis sa poche, et le garder cinq ans.",
    specs: { "Écran": "6,3 pouces OLED 120 Hz", "Puce": "A18 Pro", "Stockage": "128 Go", "Caméras": "48 + 48 + 12 Mpx", "Autonomie": "Jusqu'à 27 h de vidéo", "Réseau": "5G" },
    scores: { photo: 10, gaming: 9, battery: 8, work: 9, value: 6 },
    colors: [{ name: "Titane naturel", hex: "#B9B2A6" }, { name: "Titane noir", hex: "#2E2E30" }, { name: "Titane désert", hex: "#C7B299" }], stock: 6 }),
  P({ id: "p02", slug: "iphone-16", name: "iPhone 16", brand: "Apple", category: "phones", price: 620000,
    images: ["/p/iphone16-1.jpg", "/p/iphone16-2.jpg"],
    tagline: "L'essentiel Apple, en couleurs.",
    description: "Puce A18, bouton Action et commande de l'appareil photo. Un iPhone simple, rapide et suivi par les mises à jour pendant des années.",
    specs: { "Écran": "6,1 pouces OLED", "Puce": "A18", "Stockage": "128 Go", "Caméras": "48 + 12 Mpx", "Autonomie": "Jusqu'à 22 h de vidéo", "Réseau": "5G" },
    scores: { photo: 8, gaming: 8, battery: 7, work: 8, value: 7 },
    colors: [{ name: "Rose", hex: "#F0C9C9" }, { name: "Sarcelle", hex: "#8FB7B3" }, { name: "Noir", hex: "#2B2B2D" }], stock: 9 }),
  P({ id: "p03", slug: "iphone-15", name: "iPhone 15", brand: "Apple", category: "phones", price: 520000, oldPrice: 560000,
    images: ["/p/iphone15-1.jpg", "/p/iphone15-2.jpg"], badge: "Bon plan",
    tagline: "Dynamic Island et USB-C, à meilleur prix.",
    description: "Caméra 48 Mpx, Dynamic Island et port USB-C. La porte d'entrée idéale dans l'univers iPhone.",
    specs: { "Écran": "6,1 pouces OLED", "Puce": "A16 Bionic", "Stockage": "128 Go", "Caméras": "48 + 12 Mpx", "Autonomie": "Jusqu'à 20 h de vidéo", "Réseau": "5G" },
    scores: { photo: 8, gaming: 7, battery: 7, work: 7, value: 8 },
    colors: [{ name: "Noir", hex: "#2B2B2D" }, { name: "Bleu", hex: "#C9D6E0" }], stock: 7 }),
  P({ id: "p04", slug: "galaxy-s24-ultra", name: "Galaxy S24 Ultra", brand: "Samsung", category: "phones", price: 750000, oldPrice: 820000,
    images: ["/p/s24ultra-1.jpg", "/p/s24ultra-2.jpg", "/p/s24ultra-3.jpg"], featured: true, badge: "Top ventes",
    tagline: "Zoom 100x, S Pen et Galaxy AI.",
    description: "Capteur 200 Mpx, stylet intégré et Galaxy AI pour traduire vos appels et résumer vos notes. Le plus complet des Android.",
    specs: { "Écran": "6,8 pouces AMOLED 120 Hz", "Puce": "Snapdragon 8 Gen 3", "Stockage": "256 Go", "Caméras": "200 + 50 + 12 + 10 Mpx", "Batterie": "5 000 mAh", "Réseau": "5G" },
    scores: { photo: 10, gaming: 10, battery: 9, work: 10, value: 7 },
    colors: [{ name: "Titane gris", hex: "#8E8E8C" }, { name: "Titane jaune", hex: "#D9C98F" }, { name: "Titane noir", hex: "#2A2B2D" }], stock: 4 }),
  P({ id: "p05", slug: "pixel-9-pro", name: "Pixel 9 Pro", brand: "Google", category: "phones", price: 640000,
    images: ["/p/pixel9pro-1.jpg", "/p/pixel9pro-2.jpg"],
    tagline: "La photo intelligente de Google.",
    description: "Traitement photo Google, zoom 5x et Gemini intégré. Android pur avec sept ans de mises à jour.",
    specs: { "Écran": "6,3 pouces OLED 120 Hz", "Puce": "Tensor G4", "Stockage": "128 Go", "Caméras": "50 + 48 + 48 Mpx", "Batterie": "4 700 mAh", "Réseau": "5G" },
    scores: { photo: 10, gaming: 7, battery: 8, work: 8, value: 7 },
    colors: [{ name: "Porcelaine", hex: "#E9E3D8" }, { name: "Vert sauge", hex: "#B8C4B0" }], stock: 3 }),
  P({ id: "p06", slug: "pixel-9", name: "Pixel 9", brand: "Google", category: "phones", price: 480000,
    images: ["/p/pixel9-1.jpg"],
    tagline: "Le meilleur de Google, sans excès.",
    description: "Même puce que le Pro, double caméra 50 Mpx et un écran lumineux. Le bon équilibre pour la photo du quotidien.",
    specs: { "Écran": "6,3 pouces OLED 120 Hz", "Puce": "Tensor G4", "Stockage": "128 Go", "Caméras": "50 + 48 Mpx", "Batterie": "4 700 mAh", "Réseau": "5G" },
    scores: { photo: 9, gaming: 7, battery: 8, work: 7, value: 8 },
    colors: [{ name: "Vert", hex: "#AFC2A6" }, { name: "Obsidienne", hex: "#2A2A2C" }], stock: 5 }),
  P({ id: "p07", slug: "xiaomi-14", name: "Xiaomi 14", brand: "Xiaomi", category: "phones", price: 450000, oldPrice: 495000,
    images: ["/p/xiaomi-1.jpg", "/p/xiaomi-2.jpg"], badge: "Meilleur rapport",
    tagline: "Optique Leica, format compact.",
    description: "Optique Leica, Snapdragon 8 Gen 3 et charge rapide 90 W dans un format qui tient dans une main.",
    specs: { "Écran": "6,36 pouces AMOLED 120 Hz", "Puce": "Snapdragon 8 Gen 3", "Stockage": "256 Go", "Caméras": "50 + 50 + 50 Mpx", "Batterie": "4 610 mAh, 90 W", "Réseau": "5G" },
    scores: { photo: 9, gaming: 9, battery: 8, work: 8, value: 9 },
    colors: [{ name: "Noir", hex: "#1F2022" }, { name: "Vert jade", hex: "#9DB5A3" }], stock: 8 }),
  P({ id: "l01", slug: "macbook-air-m3", name: "MacBook Air 13 M3", brand: "Apple", category: "laptops", price: 790000,
    images: ["/p/mba-1.jpg", "/p/mba-2.jpg", "/p/mba-3.jpg"], featured: true, badge: "Coup de cœur",
    tagline: "Fin, silencieux, endurant.",
    description: "Sans ventilateur et jusqu'à 18 h d'autonomie : idéal pour étudier, coder ou monter de la vidéo légère, même quand le courant coupe.",
    specs: { "Écran": "13,6 pouces Liquid Retina", "Puce": "Apple M3", "Mémoire": "16 Go", "Stockage": "256 Go SSD", "Autonomie": "Jusqu'à 18 h", "Poids": "1,24 kg" },
    scores: { photo: 6, gaming: 6, battery: 10, work: 9, value: 7 },
    colors: [{ name: "Minuit", hex: "#2E3442" }, { name: "Gris sidéral", hex: "#7D7E80" }], stock: 5 }),
  P({ id: "l02", slug: "macbook-pro-14", name: "MacBook Pro 14", brand: "Apple", category: "laptops", price: 1250000,
    images: ["/p/mbp-1.jpg"],
    tagline: "La puissance pour créer sans attendre.",
    description: "Écran XDR, puce M3 et ventilation active pour le montage vidéo, la 3D et le développement intensif.",
    specs: { "Écran": "14,2 pouces Liquid Retina XDR", "Puce": "Apple M3", "Mémoire": "16 Go", "Stockage": "512 Go SSD", "Autonomie": "Jusqu'à 22 h", "Poids": "1,55 kg" },
    scores: { photo: 7, gaming: 7, battery: 10, work: 10, value: 6 },
    colors: [{ name: "Argent", hex: "#D5D6D8" }], stock: 2 }),
  P({ id: "l03", slug: "thinkpad-x1-carbon", name: "ThinkPad X1 Carbon", brand: "Lenovo", category: "laptops", price: 1050000,
    images: ["/p/thinkpad-1.jpg"],
    tagline: "Le Windows des pros, solide et léger.",
    description: "Châssis en fibre de carbone, clavier de référence et sécurité professionnelle. Pour ceux qui travaillent partout.",
    specs: { "Écran": "14 pouces 2,8K OLED", "Processeur": "Core Ultra 7", "Mémoire": "32 Go", "Stockage": "1 To SSD", "Autonomie": "Jusqu'à 15 h", "Poids": "1,09 kg" },
    scores: { photo: 5, gaming: 6, battery: 8, work: 10, value: 6 },
    colors: [{ name: "Noir", hex: "#1F1F20" }], stock: 2 }),
  P({ id: "a01", slug: "sony-wh-1000xm5", name: "WH-1000XM5", brand: "Sony", category: "audio", price: 235000,
    images: ["/p/xm5-1.jpg"], featured: true,
    tagline: "Le silence, en un geste.",
    description: "Réduction de bruit de référence, 30 h d'autonomie et des appels nets, même en plein marché.",
    specs: { "Type": "Casque circum-auriculaire", "Réduction de bruit": "Active, 8 micros", "Autonomie": "30 h", "Charge": "USB-C, 3 min pour 3 h", "Connexion": "Bluetooth 5.2, multipoint" },
    scores: { photo: 0, gaming: 6, battery: 9, work: 9, value: 7 },
    colors: [{ name: "Noir", hex: "#1C1C1C" }, { name: "Argent", hex: "#D9D6D0" }], stock: 7 }),
  P({ id: "a02", slug: "sony-wh-1000xm4", name: "WH-1000XM4", brand: "Sony", category: "audio", price: 175000, oldPrice: 195000,
    images: ["/p/xm4-1.jpg", "/p/xm4-2.jpg"], badge: "Bon plan",
    tagline: "La légende, à prix doux.",
    description: "L'ancien champion de la réduction de bruit reste une excellente affaire : 30 h d'autonomie et un son chaleureux.",
    specs: { "Type": "Casque circum-auriculaire", "Réduction de bruit": "Active", "Autonomie": "30 h", "Connexion": "Bluetooth 5.0, multipoint" },
    scores: { photo: 0, gaming: 5, battery: 9, work: 8, value: 9 },
    colors: [{ name: "Noir", hex: "#1C1C1C" }], stock: 6 }),
  P({ id: "a03", slug: "airpods-pro-2", name: "AirPods Pro 2", brand: "Apple", category: "audio", price: 160000,
    images: ["/p/airpods-1.jpg", "/p/airpods-2.jpg"],
    tagline: "Le calme dans la poche.",
    description: "Réduction de bruit active, mode Transparence adaptatif et boîtier USB-C. Le compagnon naturel de l'iPhone.",
    specs: { "Type": "Écouteurs intra-auriculaires", "Réduction de bruit": "Active", "Autonomie": "6 h, 30 h avec le boîtier", "Charge": "USB-C, MagSafe" },
    scores: { photo: 0, gaming: 5, battery: 7, work: 8, value: 7 },
    colors: [{ name: "Blanc", hex: "#F2F2F2" }], stock: 10 }),
  P({ id: "a04", slug: "jbl-charge-5", name: "Charge 5", brand: "JBL", category: "audio", price: 110000,
    images: ["/p/jblcharge-1.jpg"],
    tagline: "La fête tient dans un sac.",
    description: "Enceinte étanche IP67, son puissant et 20 h de musique. Elle recharge aussi votre téléphone.",
    specs: { "Type": "Enceinte portable", "Étanchéité": "IP67", "Autonomie": "20 h", "Connexion": "Bluetooth 5.1" },
    scores: { photo: 0, gaming: 4, battery: 9, work: 3, value: 8 },
    colors: [{ name: "Rouge", hex: "#B3262A" }, { name: "Noir", hex: "#1A1A1A" }], stock: 9 }),
  P({ id: "a05", slug: "jbl-clip-4", name: "Clip 4", brand: "JBL", category: "audio", price: 45000,
    images: ["/p/jblclip-1.jpg"], badge: "Idée cadeau",
    tagline: "Petit format, grand son.",
    description: "Une enceinte à accrocher au sac, étanche, avec 10 h d'autonomie.",
    specs: { "Type": "Enceinte compacte", "Étanchéité": "IP67", "Autonomie": "10 h" },
    scores: { photo: 0, gaming: 2, battery: 7, work: 3, value: 9 },
    colors: [{ name: "Noir", hex: "#1A1A1A" }], stock: 18 }),
  P({ id: "w01", slug: "apple-watch-ultra-2", name: "Apple Watch Ultra 2", brand: "Apple", category: "wearables", price: 520000,
    images: ["/p/watchultra-1.jpg"], featured: true,
    tagline: "L'aventure au poignet.",
    description: "Boîtier titane, GPS double fréquence et jusqu'à 36 h d'autonomie. Faite pour le sport et les longues journées.",
    specs: { "Écran": "49 mm, 3 000 nits", "Boîtier": "Titane", "Autonomie": "Jusqu'à 36 h", "Étanchéité": "100 m" },
    scores: { photo: 0, gaming: 0, battery: 8, work: 8, value: 6 },
    colors: [{ name: "Titane naturel", hex: "#B9B2A6" }], stock: 3 }),
  P({ id: "w02", slug: "apple-watch-series-9", name: "Apple Watch Series 9", brand: "Apple", category: "wearables", price: 280000,
    images: ["/p/applewatch-1.jpg"],
    tagline: "Santé, sport, notifications.",
    description: "Suivi cardiaque, sommeil et activité, avec le geste double toucher pour répondre sans toucher l'écran.",
    specs: { "Écran": "45 mm Retina", "Autonomie": "Jusqu'à 18 h", "Étanchéité": "50 m" },
    scores: { photo: 0, gaming: 0, battery: 6, work: 7, value: 7 },
    colors: [{ name: "Minuit", hex: "#2E3442" }], stock: 5 }),
  P({ id: "w03", slug: "galaxy-watch-6", name: "Galaxy Watch6", brand: "Samsung", category: "wearables", price: 160000,
    images: ["/p/galaxywatch-1.jpg", "/p/galaxywatch-2.jpg"],
    tagline: "Votre santé, côté Android.",
    description: "Suivi du sommeil, composition corporelle et plus de 100 sports. La montre idéale avec un Galaxy.",
    specs: { "Écran": "44 mm AMOLED", "Autonomie": "Jusqu'à 40 h", "Étanchéité": "5 ATM" },
    scores: { photo: 0, gaming: 0, battery: 7, work: 7, value: 8 },
    colors: [{ name: "Graphite", hex: "#3A3A3C" }], stock: 6 }),
  P({ id: "t01", slug: "ipad-air-m2", name: "iPad Air 11 M2", brand: "Apple", category: "tablets", price: 450000,
    images: ["/p/ipadpro-1.jpg"],
    tagline: "Le carnet de croquis qui calcule.",
    description: "Puce M2 et compatibilité Apple Pencil Pro : dessiner, annoter, présenter sans ordinateur.",
    specs: { "Écran": "11 pouces Liquid Retina", "Puce": "Apple M2", "Stockage": "128 Go", "Autonomie": "Jusqu'à 10 h" },
    scores: { photo: 6, gaming: 8, battery: 8, work: 8, value: 7 },
    colors: [{ name: "Bleu", hex: "#AFC4D6" }, { name: "Gris sidéral", hex: "#5B5D61" }], stock: 4 }),
  P({ id: "t02", slug: "ipad-mini", name: "iPad mini", brand: "Apple", category: "tablets", price: 360000,
    images: ["/p/ipadmini-1.jpg"],
    tagline: "Tout l'iPad, dans une main.",
    description: "Écran 8,3 pouces, Apple Pencil et un format qui se glisse partout : lecture, notes, plans.",
    specs: { "Écran": "8,3 pouces Liquid Retina", "Puce": "A17 Pro", "Stockage": "128 Go", "Autonomie": "Jusqu'à 10 h" },
    scores: { photo: 6, gaming: 7, battery: 8, work: 7, value: 7 },
    colors: [{ name: "Gris sidéral", hex: "#5B5D61" }], stock: 4 }),
  P({ id: "g01", slug: "playstation-5-slim", name: "PlayStation 5 Slim", brand: "Sony", category: "gaming", price: 380000,
    images: ["/p/ps5-1.jpg", "/p/ps5-2.jpg"], featured: true,
    tagline: "La next-gen, en plus fin.",
    description: "Lecteur de disque, SSD 1 To et manette DualSense incluse. Les grands jeux de l'année, en 4K.",
    specs: { "Stockage": "1 To SSD", "Résolution": "Jusqu'à 4K 120 Hz", "Inclus": "Manette DualSense" },
    scores: { photo: 0, gaming: 10, battery: 0, work: 0, value: 8 },
    colors: [{ name: "Blanc", hex: "#F2F2F2" }], stock: 3, customizable: false }),
  P({ id: "g02", slug: "dualsense", name: "Manette DualSense", brand: "Sony", category: "gaming", price: 55000,
    images: ["/p/dualsense-1.jpg"], badge: "Idée cadeau",
    tagline: "Sentez chaque impact.",
    description: "Retour haptique et gâchettes adaptatives. Compatible PS5 et PC.",
    specs: { "Compatibilité": "PS5, PC", "Connexion": "Bluetooth, USB-C" },
    scores: { photo: 0, gaming: 9, battery: 6, work: 0, value: 8 },
    colors: [{ name: "Blanc", hex: "#F2F2F2" }], stock: 12, customizable: true }),
];

export const fcfa = (n: number) =>
  new Intl.NumberFormat("fr-FR").format(Math.round(n)).replace(/ | /g, " ") + " FCFA";

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
