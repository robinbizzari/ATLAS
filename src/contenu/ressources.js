// « Comprendre » : bibliothèque permanente, toutes les fiches sont sourcées.
const GC = "https://geoconfluences.ens-lyon.fr/glossaire/";
const lien = (t, u, o) => ({ t, u, o });
import { NOTIONS } from "./notions.js";
import { FICHES_ZONES } from "./zones.js";

export const RESSOURCES = [
  {
    slug: "comprendre-le-pib", titre: "Comprendre le PIB", categorie: "Données et économie", theme: "Économie",
    intro: "Le produit intérieur brut est l'indicateur économique le plus cité. Il permet de comparer le poids des économies, mais il ne mesure ni le bien-être ni les inégalités.",
    carte: { couche: "pibh", centre: [15, 25], zoom: 0.9, legende: "PIB par habitant, en dollars courants (Banque mondiale)" },
    html: `
<h2>Que mesure le PIB ?</h2>
<p>Le produit intérieur brut mesure les richesses nouvelles créées en un an par l'activité économique d'un territoire. C'est un agrégat, c'est-à-dire une construction statistique qui additionne des valeurs et suppose de nombreux choix de calcul. Comparer le PIB de deux États, c'est comparer leur poids économique.</p>
<h2>PIB et PIB par habitant</h2>
<p>Pour comparer la richesse des États, on divise le PIB par le nombre d'habitants : c'est le PIB par habitant. Mais deux pays au même PIB par habitant peuvent être très différents : il faut le compléter par un indicateur d'inégalités, comme le coefficient de Gini ou le ratio de Palma.</p>
<h2>La croissance économique</h2>
<p>La croissance économique est l'augmentation du PIB d'un territoire dans le temps. C'est un indicateur économique, pas une mesure du progrès humain : sa pertinence est contestée depuis longtemps pour rendre compte du développement.</p>
<h2>Lire les chiffres d'Atlas</h2>
<p>Sur Atlas, le PIB et le PIB par habitant viennent de la Banque mondiale, en <b>dollars courants</b> : ils ne corrigent ni l'inflation ni les écarts de prix entre pays. Une hausse peut donc venir en partie de la hausse des prix ou du taux de change. Chaque valeur est affichée avec son année.</p>
<div class="encadre"><b>Un réflexe</b><p>Quand deux articles comparent le PIB de deux pays, vérifiez que les chiffres portent sur la même année et la même unité (dollars courants ou constants) : sinon, la comparaison ne vaut rien.</p></div>`,
    sources: [lien("Produit intérieur brut (PIB)", GC + "produit-interieur-brut-pib", "Géoconfluences"), lien("Croissance économique", GC + "croissance-economique", "Géoconfluences"), lien("PIB par habitant ($ US courants)", "https://donnees.banquemondiale.org/indicateur/NY.GDP.PCAP.CD", "Banque mondiale")],
    liees: ["les-hydrocarbures"], dossiers: ["detroit-d-ormuz"],
  },
  {
    slug: "les-detroits-strategiques", titre: "Les détroits stratégiques", categorie: "Géopolitique", theme: "Mers et océans",
    intro: "Quelques passages maritimes étroits concentrent une part considérable du commerce mondial. Leur blocage peut paralyser l'économie de régions entières.",
    carte: { centre: [40, 18], zoom: 0.9, points: [
      ["Détroit de Malacca", 101.3, 2.5], ["Détroit de Taïwan", 119.5, 24.0], ["Pas de Calais", 1.5, 51.0], ["Détroit de Gibraltar", -5.6, 35.95],
      ["Bosphore", 29.05, 41.1], ["Dardanelles", 26.4, 40.2], ["Détroit de Bab-el-Mandeb", 43.3, 12.6], ["Canal de Suez", 32.35, 30.5],
      ["Détroit de Macassar", 118.0, -2.0], ["Détroit d'Ormuz", 56.4, 26.55], ["Cap de Bonne-Espérance", 18.47, -34.36], ["Canal de Panama", -79.68, 9.08]],
      legende: "Les 12 passages maritimes majeurs selon Biaggi et Carroué (2024), positions approximatives" },
    html: `
<h2>Détroits, isthmes et canaux</h2>
<p>Un détroit est un passage étroit qui met en communication deux étendues maritimes. Un isthme, au contraire, est une bande de terre étroite entre deux mers : un obstacle pour les navires, sauf s'il est percé par un canal, comme à Suez ou à Panama.</p>
<h2>Des points de passage obligés</h2>
<p>Les géographes parlent de points de passage obligés (P.P.O.), ou <i>choke points</i> en anglais : des passages étroits, parfois peu profonds, que les navires ne peuvent pas éviter. Ce sont les « talons d'Achille » de l'économie mondialisée. Sur 150 à 180 passages maritimes internationaux, on en compte 28 de rang mondial, dont 12 majeurs : les détroits de Malacca, de Taïwan, le Pas de Calais, Gibraltar, le Bosphore, les Dardanelles, Bab-el-Mandeb, le canal de Suez, le détroit de Macassar, Ormuz, le cap de Bonne-Espérance et le canal de Panama (classés par fréquentation). En 2019, on estimait à 24 718 milliards de dollars la valeur des marchandises qui transitaient par ces grands passages.</p>
<h2>Des passages vulnérables</h2>
<p>Ces passages sont exposés à des contraintes naturelles et politiques. Le manque d'eau douce dans les lacs du canal de Panama pendant les saisons sèches de 2023 et 2024 a obligé à réduire le trafic. En 2026, l'attaque de l'Iran par les États-Unis et Israël a entraîné la fermeture du détroit d'Ormuz et provoqué une crise énergétique et économique mondiale.</p>
<h2>Ce que dit le droit de la mer</h2>
<p>La convention des Nations unies sur le droit de la mer, dite de Montego Bay (1982), compte 320 articles. Elle interdit aux États riverains d'entraver le passage dans les détroits et les oblige à faciliter la navigation par une signalisation adéquate (article 44). Mais tous les États n'y sont pas parties, comme l'a montré le cas de l'Iran.</p>`,
    sources: [lien("Détroits et isthmes", GC + "detroits-et-isthmes", "Géoconfluences"), lien("Choke point, P.P.O., passage stratégique", GC + "choke-point", "Géoconfluences"), lien("Convention de Montego Bay (CNUDM) et droit de la mer", GC + "montego-bay", "Géoconfluences"), lien("Les grands détroits et canaux internationaux dans la géopolitique des mers et océans (Biaggi et Carroué, 2024)", "https://geoconfluences.ens-lyon.fr/informations-scientifiques/dossiers-thematiques/oceans-et-mondialisation/articles-scientifiques/passages-strategiques-maritimes-ppo-geopolitique", "Géoconfluences")],
    liees: ["les-routes-maritimes"], dossiers: ["detroit-d-ormuz"],
  },
  {
    slug: "les-routes-maritimes", titre: "Les routes maritimes", categorie: "Géopolitique", theme: "Mondialisation",
    intro: "La mondialisation passe d'abord par la mer. Comprendre les routes maritimes, c'est comprendre comment circulent la plupart des marchandises.",
    carte: { centre: [40, 18], zoom: 0.9, points: [["Détroit de Malacca", 101.3, 2.5], ["Canal de Suez", 32.35, 30.5], ["Détroit d'Ormuz", 56.4, 26.55], ["Canal de Panama", -79.68, 9.08], ["Détroit de Gibraltar", -5.6, 35.95], ["Pas de Calais", 1.5, 51.0]],
      legende: "Quelques points de passage obligés qui structurent les routes maritimes, positions approximatives" },
    html: `
<h2>Un monde maritimisé</h2>
<p>La maritimisation désigne la croissance des échanges internationaux par voie maritime, qui s'accélère depuis les années 1970 : le trafic maritime mondial est passé de 2,6 milliards de tonnes en 1970 à 11,07 milliards de tonnes en 2019. Il augmente plus vite que l'économie mondiale, grâce à la baisse du coût et de la durée du transport.</p>
<h2>La révolution du conteneur</h2>
<p>Le conteneur est une boîte métallique de dimensions normalisées, de 20 ou 40 pieds (6 ou 12 mètres), imaginée en 1956 par l'Américain Malcolm McLean. On compte les conteneurs en EVP (équivalent vingt pieds). Les plus grands porte-conteneurs du début du XXIᵉ siècle transportent 15 000, voire 24 000 EVP.</p>
<h2>Des routes, des ports et des passages</h2>
<p>L'organisation du transport maritime repose sur des routes (ou lignes) et sur des ports, qui sont les nœuds du réseau. Les routes sont fortement contraintes par les points de passage obligés, dont les plus fréquentés voient transiter l'essentiel du commerce mondial. Une façade maritime est un ensemble de ports qui font l'interface entre la mer et un arrière-pays terrestre.</p>
<div class="encadre"><b>Lien avec l'actualité</b><p>Le dossier sur le détroit d'Ormuz montre ce qui se passe quand un point de passage obligé est bloqué : les navires attendent, les routes se reconfigurent et les prix montent.</p></div>`,
    sources: [lien("Maritimisation, monde maritimisé", GC + "maritimisation", "Géoconfluences"), lien("Conteneur, conteneurisation", GC + "conteneur-conteneurisation", "Géoconfluences"), lien("Maritime (transport) et ports", GC + "maritime-transport-et-ports", "Géoconfluences"), lien("Des outils pour étudier les transports maritimes : l'exemple de la mer Baltique", "https://geoconfluences.ens-lyon.fr/doc/transv/Mobil/des-outils-pour-etudier-les-transports-maritimes-a-travers-lexemple-de-la-mer-baltique", "Géoconfluences")],
    liees: ["les-detroits-strategiques"], dossiers: ["detroit-d-ormuz"],
  },
  {
    slug: "les-hydrocarbures", titre: "Les hydrocarbures : pétrole et gaz", categorie: "Sciences et environnement", theme: "Énergie",
    intro: "Pétrole et gaz restent au cœur de l'économie mondiale et des rivalités entre puissances. Quelques notions suffisent pour lire l'actualité de l'énergie.",
    carte: { couche: "ener", centre: [40, 25], zoom: 0.9, paysSurlignes: ["SAU", "IRQ", "IRN", "ARE", "KWT", "QAT"], legende: "Consommation d'énergie primaire par habitant (Banque mondiale, d'après l'AIE) ; pays du Golfe soulignés" },
    html: `
<h2>Pétrole brut et prix de référence</h2>
<p>Le pétrole brut est le pétrole tel qu'il sort du gisement, avant raffinage. Son prix mondial se fixe sur des marchés de référence : le Brent, à l'origine un gisement de la mer du Nord, sert de pétrole de référence pour l'Europe et pour de nombreux autres pétroles.</p>
<h2>Le gaz naturel et le GNL</h2>
<p>Le gaz naturel est une énergie fossile non renouvelable, composée surtout de méthane. Il voyage par gazoduc ou, refroidi à environ –163 °C, sous forme liquide : le gaz naturel liquéfié (GNL), dont le volume est réduit d'environ 600 fois, est transporté par des navires appelés méthaniers.</p>
<h2>Une ressource très concentrée</h2>
<p>La région du Golfe concentre la moitié des réserves mondiales de pétrole conventionnel et 40 % de celles de gaz, sur 3 % des terres émergées. C'est ce qui donne au détroit d'Ormuz, sa seule sortie maritime, une importance mondiale.</p>
<h2>Dépendance et géopolitique de l'énergie</h2>
<p>Un État en dépendance énergétique doit importer une partie de son énergie. Réduire cette dépendance est un enjeu de puissance : les États-Unis, longtemps dépendants du pétrole du Golfe, sont devenus autosuffisants et même exportateurs. L'énergie est aussi une arme : embargos américains contre l'Iran ou le Venezuela, sanctions européennes contre la Russie après l'invasion de l'Ukraine en 2022.</p>
<h2>Les stocks d'urgence</h2>
<p>Créée en 1974 après le premier choc pétrolier, l'Agence internationale de l'énergie coordonne les stocks d'urgence de ses membres. En 2026, face au blocage d'Ormuz, ils ont libéré 400 millions de barils.</p>`,
    sources: [lien("Pétrole", GC + "petrole", "Géoconfluences"), lien("Cours mondial du pétrole (Brent, WTI…)", GC + "brent-et-autres-cours-du-petrole", "Géoconfluences"), lien("Un glossaire pour comprendre la géopolitique des hydrocarbures", "https://geoconfluences.ens-lyon.fr/doc/transv/DevDur/popup/GlossaireHydrocar.htm", "Géoconfluences"), lien("Dépendance énergétique", GC + "dependance-energetique", "Géoconfluences"), lien("Géopolitique des énergies", GC + "geopolitique-des-energies", "Géoconfluences"), lien("Le détroit d'Ormuz, un verrou géopolitique (L. Carroué, août 2026)", "https://geoconfluences.ens-lyon.fr/actualites/eclairage/le-detroit-d-ormuz-verrou-geopolitique", "Géoconfluences"), lien("The Middle East and Global Energy Markets", "https://www.iea.org/topics/the-middle-east-and-global-energy-markets", "Agence internationale de l'énergie")],
    liees: ["comprendre-le-pib", "les-detroits-strategiques"], dossiers: ["detroit-d-ormuz"],
  },
];
// Notions clés et territoires contestés rejoignent la même bibliothèque « Comprendre ».
RESSOURCES.push(...NOTIONS, ...Object.values(FICHES_ZONES).map((z) => ({
  slug: `territoire-${z.id}`, titre: z.titre, categorie: "Territoires contestés", zone: true,
  intro: z.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().split(/(?<=\.)\s/)[0].slice(0, 220),
  html: z.html, sources: [], liees: [], dossiers: [],
})));
export const RESSOURCE_PAR_SLUG = Object.fromEntries(RESSOURCES.map((r) => [r.slug, r]));
