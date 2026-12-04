import { PRODUCTS, Product, Category, fcfa } from "./catalog";

export type Priority = "photo" | "gaming" | "battery" | "work" | "value";

export interface FinderInput {
  category: Category;
  budget: number; // budget maximum en FCFA
  priorities: Priority[]; // dans l'ordre d'importance
  profile?: string; // étudiant, créateur, pro, parent, gamer
  ecosystem?: "apple" | "android" | "any";
}

export interface Recommendation {
  product: Product;
  match: number; // 0-100
  reasons: string[];
  tradeoff?: string;
}

const LABEL: Record<Priority, string> = {
  photo: "la photo et la vidéo",
  gaming: "le jeu",
  battery: "l'autonomie",
  work: "le travail et la productivité",
  value: "le rapport qualité-prix",
};

export function recommend(input: FinderInput, pool: Product[] = PRODUCTS): Recommendation[] {
  const weights = [3, 2, 1.2, 0.8, 0.5];
  const candidates = pool.filter((p) => p.category === input.category);
  const scored = candidates.map((p) => {
    let s = 0;
    let max = 0;
    input.priorities.forEach((pr, i) => {
      const w = weights[i] ?? 0.4;
      s += p.scores[pr] * w;
      max += 10 * w;
    });
    let match = max ? (s / max) * 100 : 50;

    // Ajustement budget : au-dessus du budget, pénalité forte ; très en dessous, légère.
    const ratio = p.price / Math.max(input.budget, 1);
    if (ratio > 1.15) match -= 45;
    else if (ratio > 1) match -= 12;
    else if (ratio < 0.35) match -= 8;
    else match += 4 * ratio;

    if (input.ecosystem === "apple" && p.brand !== "Apple") match -= 10;
    if (input.ecosystem === "android" && p.brand === "Apple") match -= 25;
    if (p.stock <= 0) match -= 30;

    const reasons: string[] = [];
    const top = input.priorities[0];
    if (top && p.scores[top] >= 8) reasons.push(`Excellent pour ${LABEL[top]} (${p.scores[top]}/10).`);
    const second = input.priorities[1];
    if (second && p.scores[second] >= 8) reasons.push(`Très solide aussi pour ${LABEL[second]}.`);
    if (ratio <= 1) reasons.push(`Dans votre budget : il vous reste ${fcfa(input.budget - p.price)}.`);
    else reasons.push(`Légèrement au-dessus du budget (+${fcfa(p.price - input.budget)}), mais ça peut valoir le coup.`);
    if (p.scores.value >= 9) reasons.push("Un des meilleurs rapports qualité-prix du catalogue.");

    const weakest = (Object.keys(p.scores) as Priority[])
      .filter((k) => p.scores[k] > 0)
      .sort((a, b) => p.scores[a] - p.scores[b])[0];
    const tradeoff = weakest && p.scores[weakest] <= 6 ? `Point faible : ${LABEL[weakest]} (${p.scores[weakest]}/10).` : undefined;

    return { product: p, match: Math.max(1, Math.min(99, Math.round(match))), reasons, tradeoff };
  });
  return scored.sort((a, b) => b.match - a.match).slice(0, 3);
}

export function compare(a: Product, b: Product) {
  const keys: Priority[] = ["photo", "gaming", "battery", "work", "value"];
  const wins = { a: 0, b: 0 };
  const rows = keys.map((k) => {
    if (a.scores[k] > b.scores[k]) wins.a++;
    else if (b.scores[k] > a.scores[k]) wins.b++;
    return { key: k, label: LABEL[k], a: a.scores[k], b: b.scores[k] };
  });
  const diff = b.price - a.price;
  let advice: string;
  const gapA = keys.reduce((t, k) => t + (a.scores[k] - b.scores[k]), 0);
  if (Math.abs(diff) < 30000) advice = "Prix proches : choisissez celui qui gagne sur votre priorité numéro un.";
  else if (diff > 0 && gapA >= -3)
    advice = `Le ${a.name} offre l'essentiel pour ${fcfa(diff)} de moins. Gardez la différence pour une coque, une protection d'écran ou une gravure.`;
  else if (diff < 0 && gapA <= 3)
    advice = `Le ${b.name} coûte ${fcfa(-diff)} de moins pour des performances proches : c'est l'achat malin.`;
  else
    advice = `L'écart de prix (${fcfa(Math.abs(diff))}) se justifie par de vraies différences : regardez les lignes où l'écart dépasse 2 points.`;
  return { rows, wins, advice };
}
