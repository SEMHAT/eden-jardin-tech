export type Article = { slug: string; kind: string; title: string; excerpt: string; image: string; read: string; body: string[]; published?: boolean };
export type EdenEvent = { id: string; title: string; date: string | null; place: string; image: string; kind: string; blurb: string; capacity: number; published?: boolean };

export const SEED_ARTICLES: Article[] = [
  {
    slug: "choisir-smartphone-moins-150000",
    kind: "Guide",
    title: "Bien choisir son smartphone à moins de 150 000 FCFA",
    excerpt: "Stockage, batterie, mises à jour : les trois critères qui comptent vraiment quand le budget est serré.",
    image: "/p/galaxy-range.jpg",
    read: "4 min",
    body: [
      "À petit budget, la tentation est de regarder la taille de l'écran ou le nombre de mégapixels. Ce sont rarement les bons critères.",
      "Le premier, c'est le stockage : 128 Go minimum. Entre WhatsApp, les photos et les applis de mobile money, 64 Go se remplissent en quelques mois.",
      "Le deuxième, c'est la batterie : visez 5 000 mAh et une charge rapide d'au moins 18 W. Sur une journée entière dehors à Lomé, la différence se sent.",
      "Le troisième, souvent oublié, ce sont les mises à jour de sécurité. Un téléphone qui n'est plus mis à jour expose vos comptes Mixx ou Flooz. Demandez combien d'années sont promises.",
      "Notre conseil : un Tecno Spark ou un Infinix Note bien configuré vaut mieux qu'un ancien haut de gamme fatigué.",
    ],
  },
  {
    slug: "5g-togo-faut-il-attendre",
    kind: "Décryptage",
    title: "5G au Togo : faut-il acheter un téléphone compatible maintenant ?",
    excerpt: "Le Togo a ouvert la 5G dès 2020, mais très peu d'appareils l'utilisent aujourd'hui. Ce que ça change pour votre achat.",
    image: "/img/phones-screens.jpg",
    read: "5 min",
    body: [
      "Le Togo a été le premier pays d'Afrique de l'Ouest à lancer un réseau 5G commercial, en novembre 2020 à Lomé.",
      "Pourtant, l'usage reste marginal : la 4G continue de porter l'essentiel du trafic, et seule une petite part des téléphones en circulation sait capter la 5G.",
      "Faut-il pour autant l'ignorer ? Si vous gardez votre téléphone trois ans ou plus, un modèle 5G est un bon investissement : la couverture va s'élargir pendant sa durée de vie.",
      "Si vous changez souvent, ou si votre budget est serré, privilégiez plutôt la batterie et le stockage. La 4G+ reste très confortable au quotidien.",
    ],
  },
  {
    slug: "proteger-son-mobile-money",
    kind: "Sécurité",
    title: "Mobile money : 6 réflexes pour protéger votre argent",
    excerpt: "Code secret, verrouillage, arnaques par appel : la sécurité de Mixx et Flooz commence par votre téléphone.",
    image: "/img/woman-phone2.jpg",
    read: "3 min",
    body: [
      "Votre téléphone est devenu votre portefeuille. Le protéger, c'est protéger votre argent.",
      "1. Activez le verrouillage par empreinte ou visage, et un code à 6 chiffres.",
      "2. Ne communiquez jamais votre code secret, même à quelqu'un qui se présente comme un agent.",
      "3. Méfiez-vous des SMS « vous avez reçu un transfert par erreur ».",
      "4. Faites les mises à jour du système et des applications.",
      "5. Activez la localisation de l'appareil en cas de perte.",
      "6. Achetez vos appareils auprès de vendeurs identifiés : un téléphone reconditionné douteux peut cacher un logiciel espion.",
    ],
  },
  {
    slug: "macbook-ou-pc-etudiant",
    kind: "Comparatif",
    title: "MacBook ou PC Windows pour un étudiant à Lomé ?",
    excerpt: "Autonomie, logiciels de cours, budget et revente : notre grille pour trancher.",
    image: "/p/mba-2.jpg",
    read: "6 min",
    body: [
      "Le bon ordinateur étudiant est celui qui suit les cours sans broncher pendant 4 à 5 ans.",
      "Le MacBook Air gagne sur l'autonomie et la durée de vie, ce qui compte quand le courant est capricieux. Il se revend aussi très bien.",
      "Un PC Windows comme l'IdeaPad Slim 5 coûte deux fois moins cher et fait tourner tous les logiciels d'école d'ingénieur ou de comptabilité.",
      "Notre règle : filières techniques et budgets serrés, Windows. Filières créatives ou besoin d'autonomie maximale, Mac.",
    ],
  },
  {
    slug: "creer-du-contenu-avec-son-telephone",
    kind: "Créateurs",
    title: "Créer du contenu pro avec un seul smartphone",
    excerpt: "Lumière, son, stabilisation : le kit minimal pour vos TikTok et Reels.",
    image: "/img/creator-tripod.jpg",
    read: "4 min",
    body: [
      "Le meilleur équipement, c'est celui que vous avez déjà en poche. Trois accessoires changent tout.",
      "Un micro-cravate sans fil : le son compte plus que l'image.",
      "Un trépied avec support : la stabilité fait professionnel.",
      "Une lumière continue ou la fenêtre : filmez face à la lumière, jamais dos à elle.",
    ],
  },
  {
    slug: "offrir-de-la-tech",
    kind: "Inspiration",
    title: "Offrir de la tech sans se tromper",
    excerpt: "La méthode Eden pour un cadeau qui sert vraiment, du petit budget au cadeau marquant.",
    image: "/img/gift-gold.jpg",
    read: "3 min",
    body: [
      "Un bon cadeau tech part d'un usage, pas d'une fiche technique.",
      "Demandez-vous ce que la personne fait le plus : écouter de la musique, faire du sport, étudier, créer ?",
      "Ajoutez une touche personnelle : une gravure, une couleur, un mot glissé dans l'écrin Eden.",
      "Et pensez au reçu cadeau : chez L'Eden, l'échange est possible sous 14 jours.",
    ],
  },
];

export const SEED_EVENTS: EdenEvent[] = [
  {
    id: "nuit-shopping",
    title: "La Nuit du Shopping Tech",
    date: null,
    place: "Lomé",
    image: "/img/event-mingle.jpg",
    kind: "Shopping",
    blurb: "Une nuit de démonstrations, d'offres flash et de DJ set. Les boutiques de la plateforme sont présentes, et les prix ne valent que pour la soirée.",
    capacity: 300,
  },
  {
    id: "atelier-createurs",
    title: "Atelier : filmer pro avec son smartphone",
    date: null,
    place: "Studio L'Eden · Lomé",
    image: "/img/creator-laptop.jpg",
    kind: "Formation",
    blurb: "Trois heures pour maîtriser la lumière, le son et le montage mobile. Places limitées, matériel fourni.",
    capacity: 25,
  },
  {
    id: "gala-eden",
    title: "Dîner Gala des Entrepreneurs Tech",
    date: null,
    place: "Lomé, sur invitation",
    image: "/img/event-conf.jpg",
    kind: "Gala",
    blurb: "Vendeurs, start-up, distributeurs et opérateurs réunis autour d'un dîner pour bâtir le commerce tech togolais de demain.",
    capacity: 120,
  },
  {
    id: "meetup-vendeurs",
    title: "Meetup Vendeurs : vendre en ligne au Togo",
    date: null,
    place: "Lomé · Tokoin",
    image: "/img/event-group.jpg",
    kind: "Réseautage",
    blurb: "Photos produits, mobile money, livraison, service client : les retours terrain des vendeurs qui réussissent en ligne.",
    capacity: 60,
  },
];

export const GIFT_PERSONAS = [
  { id: "etudiant", label: "Étudiant", cats: ["laptops", "tablets", "audio"], prio: ["work", "battery", "value"] },
  { id: "createur", label: "Créateur de contenu", cats: ["phones", "audio"], prio: ["photo", "work"] },
  { id: "sportif", label: "Sportif", cats: ["wearables", "audio"], prio: ["battery", "value"] },
  { id: "gamer", label: "Gamer", cats: ["gaming", "audio", "laptops"], prio: ["gaming"] },
  { id: "parent", label: "Papa ou maman", cats: ["phones", "wearables", "audio"], prio: ["battery", "value"] },
  { id: "pro", label: "Professionnel", cats: ["laptops", "audio", "wearables"], prio: ["work", "battery"] },
] as const;

export const OCCASIONS = ["Anniversaire", "Fête des mères / pères", "Diplôme", "Saint-Valentin", "Fêtes de fin d'année", "Juste pour dire merci"];
