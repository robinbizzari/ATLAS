// Glossaire d'Atlas. Chaque définition est reformulée simplement et renvoie à sa source (liste blanche).
// "formes" : expressions repérées automatiquement dans les textes (insensible à la casse, mot entier).
const GC = "https://geoconfluences.ens-lyon.fr/glossaire/";
const WB = "https://donnees.banquemondiale.org/indicateur/";
const GEO = "Géoconfluences (ENS de Lyon)";

export const GLOSSAIRE = [
  { id: "detroit", mot: "Détroit", formes: ["détroits?"], def: "Passage maritime étroit qui met en communication deux étendues de mer. Les plus fréquentés, comme Ormuz ou Malacca, sont des passages stratégiques pour le commerce mondial.", source: [GEO, GC + "detroits-et-isthmes"] },
  { id: "isthme", mot: "Isthme", formes: ["isthmes?"], def: "Bande de terre étroite qui relie deux terres et sépare deux mers. Certains ont été percés par un canal (Suez, Panama) pour permettre le passage des navires.", source: [GEO, GC + "detroits-et-isthmes"] },
  { id: "ppo", mot: "Point de passage obligé (P.P.O.)", formes: ["points? de passage obligés?", "P\\.P\\.O\\.", "choke points?"], def: "Passage maritime par lequel les navires doivent forcément transiter faute d'alternative raisonnable : détroits, canaux, parfois caps. Ce sont des « goulets d'étranglement » de la mondialisation.", source: [GEO, GC + "choke-point"] },
  { id: "cnudm", mot: "Convention de Montego Bay (CNUDM)", formes: ["Convention de Montego Bay", "Montego Bay", "CNUDM", "droit de la mer"], def: "Convention des Nations unies sur le droit de la mer, signée en 1982. Elle définit les espaces maritimes (mer territoriale, zone économique exclusive, haute mer) et interdit aux États riverains d'entraver le passage dans les détroits internationaux.", source: [GEO, GC + "montego-bay"] },
  { id: "mer-territoriale", mot: "Mer territoriale (eaux territoriales)", formes: ["mers? territoriales?", "eaux territoriales"], def: "Bande de mer de 12 milles marins (environ 22 km) à partir de la côte, sur laquelle l'État riverain est pleinement souverain. Les navires étrangers peuvent la traverser sans s'arrêter.", source: [GEO, GC + "montego-bay"] },
  { id: "zee", mot: "Zone économique exclusive (ZEE)", formes: ["zones? économiques? exclusives?", "ZEE"], def: "Espace maritime situé au-delà de la mer territoriale, jusqu'à 200 milles marins, où l'État riverain a seul le droit d'exploiter les ressources (pêche, hydrocarbures). La navigation y reste libre.", source: [GEO, GC + "zone-economique-exclusive-zee"] },
  { id: "passage-transit", mot: "Passage en transit", formes: ["passage en transit", "droit de transit"], def: "Droit reconnu par la Convention de Montego Bay à tout navire de traverser un détroit international sans autorisation préalable de l'État côtier, à condition que le passage soit continu, rapide et sans danger pour cet État.", source: ["Géoconfluences, L. Carroué, mai 2026", "https://geoconfluences.ens-lyon.fr/actualites/veille/breves/le-detroit-d-ormuz-et-la-troisieme-guerre-du-golfe"] },
  { id: "geopolitique-energies", mot: "Géopolitique des énergies", formes: ["géopolitique des énergies", "sécurité énergétique"], def: "Étude des rivalités entre États et acteurs pour le contrôle de l'énergie : gisements, routes d'approvisionnement (routes maritimes, oléoducs, gazoducs), prix et débouchés.", source: [GEO, GC + "geopolitique-des-energies"] },
  { id: "dependance-energetique", mot: "Dépendance énergétique", formes: ["dépendance énergétique", "dépendances énergétiques"], def: "Situation d'un État obligé d'importer une partie de son énergie (pétrole, gaz, uranium, électricité). Le taux de dépendance est la part de sa consommation qu'il importe.", source: [GEO, GC + "dependance-energetique"] },
  { id: "petrole", mot: "Pétrole brut", formes: ["pétrole brut"], def: "Pétrole tel qu'il sort du gisement, avant d'être raffiné en produits utilisables (essence, gazole, kérosène…).", source: [GEO, GC + "petrole"] },
  { id: "brent", mot: "Brent", formes: ["Brent"], def: "Pétrole de référence de la mer du Nord, dont le prix sert de base pour fixer celui de nombreux autres pétroles dans le monde. Quand on parle du « prix du baril », il s'agit souvent du Brent.", source: [GEO, GC + "brent-et-autres-cours-du-petrole"] },
  { id: "gnl", mot: "Gaz naturel liquéfié (GNL)", formes: ["gaz naturel liquéfié", "GNL"], def: "Gaz naturel refroidi à environ –163 °C pour devenir liquide : son volume est divisé par environ 600, ce qui permet de le transporter par bateau (méthanier) sur de longues distances.", source: [GEO, "https://geoconfluences.ens-lyon.fr/doc/transv/DevDur/popup/GlossaireHydrocar.htm"] },
  { id: "methanier", mot: "Méthanier", formes: ["méthaniers?"], def: "Navire spécialisé dans le transport du gaz naturel liquéfié.", source: [GEO, "https://geoconfluences.ens-lyon.fr/doc/transv/DevDur/popup/GlossaireHydrocar.htm"] },
  { id: "oleoduc", mot: "Oléoduc", formes: ["oléoducs?", "pipelines?"], def: "Canalisation qui transporte du pétrole par voie terrestre. Dans le Golfe, l'Arabie saoudite et les Émirats arabes unis disposent d'oléoducs qui permettent d'exporter une partie de leur pétrole sans passer par le détroit d'Ormuz.", source: ["Agence internationale de l'énergie", "https://www.iea.org/about/strait-of-hormuz"] },
  { id: "mbj", mot: "Million de barils par jour (Mb/j)", formes: ["millions? de barils par jour", "Mb/j"], def: "Unité courante pour mesurer les flux de pétrole. Un baril est une unité de volume utilisée dans l'industrie pétrolière.", source: ["Agence internationale de l'énergie", "https://www.iea.org/about/oil-security-and-emergency-response/strait-of-hormuz"] },
  { id: "aie", mot: "Agence internationale de l'énergie (AIE)", formes: ["Agence internationale de l'énergie", "AIE"], def: "Organisation fondée en 1974, après le choc pétrolier de 1973, pour garantir la sécurité énergétique de ses pays membres. Elle coordonne notamment la libération de leurs stocks d'urgence de pétrole.", source: ["Agence internationale de l'énergie", "https://www.iea.org/topics/the-middle-east-and-global-energy-markets"] },
  { id: "stocks-urgence", mot: "Stocks stratégiques", formes: ["stocks stratégiques", "stocks d'urgence"], def: "Réserves de pétrole que les États membres de l'AIE doivent conserver et qu'ils peuvent libérer en cas de crise d'approvisionnement.", source: ["Agence internationale de l'énergie", "https://www.iea.org/topics/the-middle-east-and-global-energy-markets"] },
  { id: "pib", mot: "Produit intérieur brut (PIB)", formes: ["produit intérieur brut", "PIB"], def: "Mesure des richesses nouvelles créées en un an par l'activité économique d'un territoire. Il sert à comparer le poids économique des États, mais pas leur niveau de vie ni les inégalités.", source: [GEO, GC + "produit-interieur-brut-pib"] },
  { id: "pib-hab", mot: "PIB par habitant", formes: ["PIB par habitant"], def: "PIB divisé par le nombre d'habitants. Il donne une idée de la richesse moyenne, mais ne dit rien de sa répartition : il faut le compléter par un indicateur d'inégalités.", source: [GEO, GC + "produit-interieur-brut-pib"] },
  { id: "dollars-courants", mot: "Dollars courants", formes: ["dollars courants", "\\$ US courants"], def: "Valeurs exprimées en dollars de l'année considérée, sans correction de l'inflation ni des écarts de prix entre pays. Une hausse en dollars courants peut donc venir en partie de la hausse des prix ou du taux de change.", source: ["Banque mondiale", WB + "NY.GDP.PCAP.CD"] },
  { id: "croissance", mot: "Croissance économique", formes: ["croissance économique", "croissance du PIB"], def: "Augmentation du PIB d'un territoire d'une année sur l'autre. C'est un indicateur économique, pas une mesure du progrès humain.", source: [GEO, GC + "croissance-economique"] },
  { id: "densite", mot: "Densité de population", formes: ["densités? de population", "densité"], def: "Nombre d'habitants par kilomètre carré de terres. Une moyenne nationale peut cacher de très fortes différences entre régions.", source: ["Banque mondiale", WB + "EN.POP.DNST"] },
  { id: "esperance", mot: "Espérance de vie à la naissance", formes: ["espérance de vie"], def: "Nombre moyen d'années que vivrait un nouveau-né si les conditions de mortalité de l'année de sa naissance restaient les mêmes toute sa vie.", source: ["Banque mondiale", WB + "SP.DYN.LE00.IN"] },
  { id: "urbanisation", mot: "Population urbaine", formes: ["population urbaine", "taux d'urbanisation"], def: "Part de la population qui vit dans les villes, selon la définition de chaque pays (ce qui limite les comparaisons).", source: ["Banque mondiale", WB + "SP.URB.TOTL.IN.ZS"] },
  { id: "energie-primaire", mot: "Énergie primaire", formes: ["énergie primaire"], def: "Énergie disponible dans la nature avant transformation (pétrole brut, gaz, charbon, uranium, vent, soleil…). La consommation d'énergie primaire d'un pays correspond à sa production plus ses importations, moins ses exportations.", source: ["Banque mondiale, d'après l'AIE", WB + "EG.USE.PCAP.KG.OE"] },
  { id: "kgep", mot: "Kilogramme d'équivalent pétrole (kgep)", formes: ["kgep", "équivalent pétrole"], def: "Unité qui permet d'additionner des énergies différentes en les convertissant en quantité de pétrole qui fournirait la même énergie.", source: ["Banque mondiale, d'après l'AIE", WB + "EG.USE.PCAP.KG.OE"] },
  { id: "puissance", mot: "Puissance", formes: ["puissances?"], def: "Capacité d'un acteur, en général un État, à imposer ses choix aux autres, grâce à son poids territorial, démographique, économique, militaire, diplomatique ou culturel.", source: [GEO, GC + "puissance"] },
  { id: "souverainete", mot: "Souveraineté", formes: ["souveraineté"], def: "Plus haut degré d'autorité : un État souverain n'a aucune autorité au-dessus de lui sur son territoire. En géopolitique, le mot désigne aussi le fait de ne pas dépendre de fournisseurs étrangers (souveraineté énergétique, alimentaire).", source: [GEO, GC + "souverainete"] },
  { id: "frontiere", mot: "Frontière", formes: ["frontières?"], def: "Au sens strict, limite fixée par traité entre deux États, qui sépare deux souverainetés. Les frontières peuvent être des lieux de tension mais aussi d'échanges.", source: [GEO, GC + "frontieres"] },
  { id: "differend", mot: "Différend frontalier", formes: ["différends? frontaliers?", "disputes? frontalières?"], def: "Désaccord entre deux États sur le tracé de leur frontière commune, d'intensité moindre qu'un conflit ouvert.", source: [GEO, GC + "differend-frontalier-dispute-frontaliere"] },
  { id: "territoire-non-autonome", mot: "Territoire non autonome", formes: ["territoires? non autonomes?"], def: "Territoire dont la population, selon l'ONU, ne s'administre pas encore complètement elle-même. L'ONU suit ces territoires dans le cadre de la décolonisation.", source: ["ONU, Comité spécial de la décolonisation", "https://digitallibrary.un.org/record/768163/files/A_AC.109_2014_15-FR.pdf"] },
  { id: "maritimisation", mot: "Maritimisation", formes: ["maritimisation"], def: "Croissance des échanges internationaux par la mer depuis les années 1970, plus rapide que celle de l'économie mondiale, grâce au gigantisme des navires et au conteneur.", source: [GEO, GC + "maritimisation"] },
  { id: "conteneur", mot: "Conteneur", formes: ["conteneurs?", "conteneurisation"], def: "Boîte métallique de dimensions normalisées (20 ou 40 pieds, soit 6 ou 12 mètres) qui permet de transporter tous types de marchandises et de les transférer facilement du bateau au camion ou au train. On compte les conteneurs en EVP (équivalent vingt pieds).", source: [GEO, GC + "conteneur-conteneurisation"] },
  { id: "transport-maritime", mot: "Route maritime", formes: ["routes? maritimes?", "lignes? maritimes?"], def: "Itinéraire régulier emprunté par les navires entre les ports. Les routes maritimes sont contraintes par les points de passage obligés.", source: [GEO, GC + "maritime-transport-et-ports"] },
  { id: "facade", mot: "Façade maritime", formes: ["façades? maritimes?"], def: "Ensemble de ports qui font l'interface entre la mer (l'avant-pays) et un arrière-pays terrestre qu'ils desservent.", source: [GEO, "https://geoconfluences.ens-lyon.fr/doc/transv/Mobil/des-outils-pour-etudier-les-transports-maritimes-a-travers-lexemple-de-la-mer-baltique"] },
  { id: "embargo", mot: "Embargo", formes: ["embargos?"], def: "Interdiction de commercer, totalement ou pour certains produits, décidée contre un pays. Les États-Unis ont par exemple imposé des embargos pétroliers à l'Iran et au Venezuela.", source: [GEO, GC + "geopolitique-des-energies"] },
  { id: "dessalement", mot: "Dessalement", formes: ["dessalement"], def: "Transformation de l'eau de mer en eau douce dans des usines spécialisées. Les pays du Golfe en dépendent fortement pour leur eau potable, ce qui les rend vulnérables à une crise dans le détroit d'Ormuz.", source: ["Géoconfluences, L. Carroué, août 2026", "https://geoconfluences.ens-lyon.fr/actualites/eclairage/le-detroit-d-ormuz-verrou-geopolitique"] },
  { id: "protocole", mot: "Protocole d'accord", formes: ["protocoles? d'accord"], def: "Texte par lequel des parties s'engagent sur des principes et un calendrier, en vue d'un accord plus complet à négocier ensuite.", source: ["France 24 (AFP), 18 juin 2026", "https://www.france24.com/fr/moyen-orient/20260618-les-pr%C3%A9sidents-am%C3%A9ricain-et-iranien-signent-le-protocole-d-accord-%C3%A0-distance"] },
];

export const GLOSSAIRE_PAR_ID = Object.fromEntries(GLOSSAIRE.map((g) => [g.id, g]));

// Souligne la première occurrence de chaque terme du glossaire dans un fragment HTML (hors balises, liens et titres).
const MOTIFS = GLOSSAIRE.map((g) => ({ id: g.id, re: new RegExp(`(^|[^\\p{L}\\p{N}])(${g.formes.join("|")})(?![\\p{L}\\p{N}])`, "iu") }))
  .sort((a, b) => b.re.source.length - a.re.source.length);
export function souligner(html, deja = new Set()) {
  const morceaux = html.split(/(<[^>]+>)/);
  let interdit = 0;
  for (let i = 0; i < morceaux.length; i++) {
    const m = morceaux[i];
    if (m.startsWith("<")) {
      if (/^<(a|h[1-6]|dfn|button|figcaption|summary|code)\b/i.test(m)) interdit++;
      else if (/^<\/(a|h[1-6]|dfn|button|figcaption|summary|code)>/i.test(m)) interdit = Math.max(0, interdit - 1);
      continue;
    }
    if (interdit || !m.trim()) continue;
    let segs = [{ t: m }];
    for (const { id, re } of MOTIFS) {
      if (deja.has(id)) continue;
      const k = segs.findIndex((x) => !x.id && re.test(x.t));
      if (k < 0) continue;
      const x = segs[k].t, r = x.match(re), d = r.index + r[1].length;
      segs.splice(k, 1, { t: x.slice(0, d) }, { t: r[2], id }, { t: x.slice(d + r[2].length) });
      deja.add(id);
    }
    morceaux[i] = segs.map((x) => x.id ? `<dfn class="g" tabindex="0" data-g="${x.id}">${x.t}</dfn>` : x.t).join("");
  }
  return { html: morceaux.join(""), termes: deja };
}
