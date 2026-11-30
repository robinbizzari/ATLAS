// Dossier de démonstration : le détroit d'Ormuz. Rédigé à la main, vérifié source par source le 30 novembre 2026.
// Quatre niveaux de lecture réellement réécrits (3, 7, 15, 30 min). Les citations [n] renvoient à SOURCES (id).

export const SOURCES = [
  { id: "aie-fiche", nom: "Strait of Hormuz (fiche, mise à jour février 2026)", organisme: "Agence internationale de l'énergie (AIE)", date: "2026-02", url: "https://www.iea.org/about/oil-security-and-emergency-response/strait-of-hormuz", nature: "Flux de pétrole et de GNL en 2025, destinations, oléoducs de contournement" },
  { id: "aie-routes", nom: "Strait of Hormuz – routes alternatives", organisme: "AIE", date: "2026-02", url: "https://www.iea.org/about/strait-of-hormuz", nature: "Capacité disponible des oléoducs saoudiens et émiriens (3,5 à 5,5 Mb/j)" },
  { id: "aie-crise", nom: "How global oil supplies have readjusted to help fill the huge gap left by the Strait of Hormuz shock", organisme: "AIE", date: "2026", url: "https://www.iea.org/commentaries/how-global-oil-supplies-have-readjusted-to-help-fill-the-huge-gap-left-by-the-strait-of-hormuz-shock", nature: "Chute des flux à 2,7 Mb/j en mars-mai 2026, pertes cumulées" },
  { id: "aie-marches", nom: "The Middle East and Global Energy Markets", organisme: "AIE", date: "2026-10", url: "https://www.iea.org/topics/the-middle-east-and-global-energy-markets", nature: "Libération de 400 millions de barils de stocks, exportations du Golfe en septembre 2026" },
  { id: "aie-gaz", nom: "Middle East crisis disrupts international natural gas markets (Gas Market Report T2 2026)", organisme: "AIE", date: "2026", url: "https://www.iea.org/news/middle-east-crisis-disrupts-international-natural-gas-markets-and-delays-global-lng-supply-wave", nature: "Près de 20 % de l'offre mondiale de GNL retirée du marché" },
  { id: "geo-aout", nom: "Le détroit d'Ormuz, un verrou géopolitique, du libre passage au blocage et à la guerre", organisme: "Géoconfluences (ENS de Lyon), Laurent Carroué", date: "2026-08-31", url: "https://geoconfluences.ens-lyon.fr/actualites/eclairage/le-detroit-d-ormuz-verrou-geopolitique", nature: "Analyse géographique ; parts du pétrole et du GNL ; dépendance de l'Asie ; chronologie" },
  { id: "geo-mai", nom: "Le détroit d'Ormuz et la troisième guerre du Golfe", organisme: "Géoconfluences (ENS de Lyon), Laurent Carroué", date: "2026-05-28", url: "https://geoconfluences.ens-lyon.fr/actualites/veille/breves/le-detroit-d-ormuz-et-la-troisieme-guerre-du-golfe", nature: "Statut juridique des eaux du détroit, droit de passage en transit" },
  { id: "geo-detroits", nom: "Détroits et isthmes (glossaire)", organisme: "Géoconfluences (ENS de Lyon)", date: "2026", url: "https://geoconfluences.ens-lyon.fr/glossaire/detroits-et-isthmes", nature: "Définition ; l'Iran n'est pas partie à la convention de Montego Bay" },
  { id: "geo-ppo", nom: "Choke point, P.P.O., passage stratégique (glossaire)", organisme: "Géoconfluences (ENS de Lyon)", date: "2026", url: "https://geoconfluences.ens-lyon.fr/glossaire/choke-point", nature: "Les 12 passages maritimes majeurs" },
  { id: "vp-ormuz", nom: "Le détroit d'Ormuz, verrou stratégique du golfe Persique", organisme: "Vie-publique.fr (DILA)", date: "2026", url: "https://www.vie-publique.fr/parole-dexpert/277081-le-detroit-dormuz-verrou-strategique-du-golfe-persique", nature: "Géographie du détroit, couloirs de navigation" },
  { id: "ifri", nom: "Détroit d'Ormuz : la guerre des nerfs", organisme: "IFRI, Politique étrangère", date: "2020", url: "https://www.ifri.org/fr/articles/politique-etrangere/detroit-dormuz-la-guerre-des-nerfs", nature: "Tensions de 2019-2020 et « pression maximale » américaine" },
  { id: "f24-blocus", nom: "Les États-Unis vont imposer dès lundi un blocus des ports iraniens après l'échec des pourparlers", organisme: "France 24", date: "2026-04-12", url: "https://www.france24.com/fr/moyen-orient/20260412-etats-unis-imposer-blocus-ports-iraniens-echec-pourparlers-moyen-orient-armee-donald-trump-guerre", nature: "Échec des pourparlers d'Islamabad, blocus à partir du 13 avril" },
  { id: "f24-treve", nom: "Le cessez-le-feu fragilisé en Iran après un échange de frappes dans le détroit d'Ormuz", organisme: "France 24", date: "2026-05-07", url: "https://www.france24.com/fr/am%C3%A9riques/20260507-le-cessez-le-feu-fragilis%C3%A9-en-iran-apr%C3%A8s-un-%C3%A9change-de-frappes-dans-le-d%C3%A9troit-d-ormuz", nature: "Trêve en place depuis le 8 avril" },
  { id: "f24-peage", nom: "Détroit d'Ormuz : l'Iran impose sa loi", organisme: "France 24", date: "2026-04-10", url: "https://www.france24.com/fr/%C3%A9missions/les-cl%C3%A9s-de-l-info/20260410-d%C3%A9troit-d-ormuz-l-iran-impose-sa-loi", nature: "Mines annoncées, projet de péage, position de l'UE et de la France" },
  { id: "f24-protocole", nom: "Les présidents américain et iranien signent le protocole d'accord à distance", organisme: "France 24", date: "2026-06-18", url: "https://www.france24.com/fr/moyen-orient/20260618-les-pr%C3%A9sidents-am%C3%A9ricain-et-iranien-signent-le-protocole-d-accord-%C3%A0-distance", nature: "Protocole du 17 juin 2026" },
  { id: "f24-guerre", nom: "Le détroit d'Ormuz, là où la guerre se joue", organisme: "France 24 (AFP)", date: "2026-07-13", url: "https://www.france24.com/fr/info-en-continu/20260713-le-d%C3%A9troit-d-ormuz-l%C3%A0-o%C3%B9-la-guerre-se-joue", nature: "Contenu du protocole : passage gratuit 60 jours, puis redevances, itinéraire unique" },
  { id: "f24-termine", nom: "Trump maintient que le cessez-le-feu est « terminé » mais accepte de parler avec l'Iran", organisme: "France 24 (AFP)", date: "2026-07-10", url: "https://www.france24.com/fr/info-en-continu/20260710-trump-maintient-que-le-cessez-le-feu-est-termin%C3%A9-mais-accepte-de-parler-avec-l-iran", nature: "Reprise des hostilités en juillet 2026" },
  { id: "f24-blocus2", nom: "Les États-Unis intensifient leurs frappes sur l'Iran et reprennent leur blocus de ses ports", organisme: "France 24", date: "2026-07-14", url: "https://www.france24.com/fr/moyen-orient/20260714-guerre-au-moyen-orient-les-%C3%A9tats-unis-frappent-l-iran-et-reprennent-le-blocus-naval-contre-t%C3%A9h%C3%A9ran", nature: "Rétablissement du blocus le 14 juillet" },
  { id: "f24-aout", nom: "Dialogue rompu entre les États-Unis et l'Iran, les Émirats suspendent le commerce avec Téhéran", organisme: "France 24", date: "2026-08-18", url: "https://www.france24.com/fr/moyen-orient/20260818-dialogue-rompu-entre-etats-unis-iran-emirats-arabes-unis-suspendent-commerce-avec-teheran-donald-trump-negociations-detroit-ormuz-missiles-qatar-oman", nature: "Impasse diplomatique en août 2026" },
  { id: "f24-sept", nom: "Détroit d'Ormuz : l'Iran dit attendre une réponse des États-Unis sur son plan", organisme: "France 24", date: "2026-09-29", url: "https://www.france24.com/fr/moyen-orient/20260929-detroit-ormuz-iran-dit-attendre-reponse-des-etats-unis-sur-son-plan-sanctions", nature: "Conditions iraniennes, médiation du Qatar" },
  { id: "f24-oman", nom: "Détroit d'Ormuz : l'Iran somme la France de ne pas compliquer la situation", organisme: "France 24", date: "2026-06-29", url: "https://www.france24.com/fr/moyen-orient/20260629-en-direct-parlement-libanais-enterre-accord-cadre-hezbollah-d%C3%A9fendre-patrie-moyen-orient-detroit-ormuz-israel-iran", nature: "Déclaration franco-omanaise pour une navigation libre" },
  { id: "f24-nov4", nom: "L'Iran annonce la destruction de quatre pétroliers qui tentaient de franchir le détroit d'Ormuz", organisme: "France 24", date: "2026-11-04", url: "https://www.france24.com/fr/moyen-orient/20261104-quatre-p%C3%A9troliers-tentant-franchir-d%C3%A9troit-ormuz-d%C3%A9truits", nature: "Mines, frappes américaines sur Qeshm" },
  { id: "f24-nov22", nom: "Bahreïn : deux blessés dans une frappe iranienne", organisme: "France 24 (AFP)", date: "2026-11-22", url: "https://www.france24.com/fr/info-en-continu/20261122-bahre%C3%AFn-deux-bless%C3%A9s-dans-une-frappe-iranienne-riyad-d%C3%A9nonce-des-attaques-criminelles-de-t%C3%A9h%C3%A9ran", nature: "La mer Rouge, voie d'exportation de l'Arabie saoudite ; intensité du conflit" },
  { id: "f24-nov30", nom: "Moyen-Orient en direct (30 novembre 2026)", organisme: "France 24", date: "2026-11-30", url: "https://www.france24.com/fr/moyen-orient/20261130-moyen-orient-en-direct-forces-saoudiennes-houthis-echangent-frappes-yemen-israel-liban-iran", nature: "Incidents du 30 novembre signalés par l'UKMTO" },
  { id: "f24-irak", nom: "Moyen-Orient en direct (8 novembre 2026)", organisme: "France 24", date: "2026-11-08", url: "https://www.france24.com/fr/moyen-orient/20261108-moyen-orient-en-direct-le-quartier-financier-de-riyad-cibl%C3%A9-apr%C3%A8s-des-frappes-au-y%C3%A9men", nature: "Accord irako-américain pour exporter par une voie proche des côtes d'Oman" },
  { id: "f24-guide", nom: "Guerre au Moyen-Orient : échange de menaces entre Donald Trump et Mojtaba Khamenei", organisme: "France 24", date: "2026-07-11", url: "https://www.france24.com/fr/moyen-orient/20260711-en-direct-trump-menace-de-decimer-et-detruire-completement-iran-si-tente-assassinat", nature: "Mojtaba Khamenei, nouveau guide suprême, fils de son prédécesseur tué" },
  { id: "afp-brent", nom: "Les États-Unis et l'Iran affichent leurs divergences sur Ormuz et le nucléaire", organisme: "AFP (dépêche reprise par Connaissance des énergies)", date: "2026-06-24", url: "https://www.connaissancedesenergies.org/afp/les-etats-unis-et-liran-affichent-leurs-divergences-sur-ormuz-et-le-nucleaire-260624", nature: "Pic du Brent au-dessus de 126 $ pendant la crise" },
];

const N = Object.fromEntries(SOURCES.map((s, i) => [s.id, i + 1]));
const c = (...ids) => `<sup class="cite">${ids.map((id) => `<a href="#source-${id}" title="${SOURCES[N[id] - 1].organisme}">[${N[id]}]</a>`).join("")}</sup>`;
const encadre = (titre, html) => `<aside class="encadre"><b>${titre}</b>${html}</aside>`;

export const ORMUZ = {
  slug: "detroit-d-ormuz",
  titre: "Le détroit d'Ormuz : pourquoi quelques kilomètres peuvent-ils avoir une importance mondiale ?",
  titreCourt: "Le détroit d'Ormuz",
  question: "Pourquoi le détroit d'Ormuz est-il devenu un point stratégique majeur du commerce mondial ?",
  categorie: "Énergie et routes maritimes",
  fil: "iran-golfe",
  publie: "2026-11-30",
  verifie: "2026-11-30",
  manuel: true,
  resume: "Entre l'Iran et la péninsule omanaise de Musandam, un bras de mer d'une cinquantaine de kilomètres voit passer environ un quart du commerce maritime mondial de pétrole. Depuis le début de la guerre déclenchée le 28 février 2026, son blocage a provoqué la plus grave crise d'approvisionnement énergétique de ces dernières décennies. Comprendre Ormuz, c'est comprendre comment la géographie peut peser sur l'économie mondiale.",
  ou: "Où en est-on ? (30 novembre 2026) — La guerre entre les États-Unis et l'Iran, déclenchée fin février 2026, se poursuit à plus faible intensité. L'Iran contrôle le passage, les États-Unis maintiennent un blocus des ports iraniens, et des navires sont encore touchés dans le détroit. Les médiations, notamment du Qatar, n'ont pas abouti.",
  carte: {
    centre: [55.2, 26.2], zoom: 5.2,
    paysSurlignes: ["IRN", "OMN", "ARE", "SAU", "QAT", "KWT", "IRQ", "BHR"],
    points: [
      { nom: "Bandar Abbas", type: "port", lon: 56.27, lat: 27.2, info: "Principal port iranien sur le détroit, à l'entrée du golfe." },
      { nom: "Île de Kharg", type: "terminal", lon: 50.31, lat: 29.24, info: "Principal terminal d'exportation du pétrole iranien dans le Golfe." },
      { nom: "Ras Tanura", type: "terminal", lon: 50.16, lat: 26.64, info: "Grand terminal pétrolier saoudien sur le Golfe." },
      { nom: "Ras Laffan", type: "terminal", lon: 51.55, lat: 25.91, info: "Complexe gazier du Qatar, d'où partent les méthaniers de GNL." },
      { nom: "Fujaïrah", type: "port", lon: 56.34, lat: 25.12, info: "Port émirien sur le golfe d'Oman, en aval du détroit : débouché de l'oléoduc venu de Habshan." },
      { nom: "Yanbu", type: "port", lon: 38.06, lat: 24.09, info: "Port saoudien sur la mer Rouge, débouché de l'oléoduc Est-Ouest qui contourne Ormuz." },
      { nom: "Île de Qeshm", type: "ile", lon: 55.9, lat: 26.8, info: "Plus grande île du détroit, iranienne." },
      { nom: "Abou Moussa", type: "ile", lon: 55.03, lat: 25.87, info: "Île administrée par l'Iran, revendiquée par les Émirats arabes unis (zone hachurée)." },
      { nom: "Péninsule de Musandam", type: "repere", lon: 56.25, lat: 26.2, info: "Exclave d'Oman qui forme la rive sud du détroit." },
    ],
    lignes: [
      { nom: "Route maritime principale (tracé schématique)", type: "route", coords: [[50.4, 28.6], [52.5, 26.9], [55.0, 26.3], [56.3, 26.55], [56.8, 26.25], [57.6, 25.3], [60.0, 23.8], [62.5, 22.3]] },
      { nom: "Oléoduc Habshan – Fujaïrah (Émirats, tracé schématique)", type: "oleoduc", coords: [[53.62, 23.83], [55.2, 24.4], [56.34, 25.12]] },
      { nom: "Oléoduc Est-Ouest (Arabie saoudite, tracé schématique)", type: "oleoduc", coords: [[49.68, 25.94], [46.7, 24.7], [42.5, 24.4], [38.06, 24.09]] },
    ],
    note: "Positions approximatives. Les oléoducs et la route maritime sont des tracés schématiques, pas des relevés précis. Frontières : Natural Earth, vue « France ». Atlas ne représente aucune position militaire.",
  },
};

// ---------- Les quatre niveaux de lecture ----------
// Chaque niveau est un texte écrit pour être lu seul. Les sections "carte", "donnees", "chrono", "oral" sont des blocs générés à partir des données ci-dessus.

ORMUZ.niveaux = {
  3: [
    { id: "essentiel", titre: "L'essentiel", html: `
<p>Le détroit d'Ormuz est le seul passage maritime entre le golfe Persique et l'océan Indien. Large d'une cinquantaine de kilomètres, il sépare l'Iran, au nord, de la péninsule omanaise de Musandam, au sud${c("vp-ormuz")}.</p>
<p>En 2025, environ 20 millions de barils de pétrole par jour l'ont traversé, soit à peu près un quart du commerce maritime mondial de pétrole, dont 80 % à destination de l'Asie${c("aie-fiche")}. Le gaz naturel liquéfié du Qatar et des Émirats y passe aussi presque entièrement${c("aie-fiche")}.</p>
<p>Le 28 février 2026, des frappes américano-israéliennes contre l'Iran ont déclenché une guerre. En réponse, l'Iran a verrouillé le détroit${c("geo-detroits")}. Les flux de pétrole y sont tombés à 2,7 millions de barils par jour en moyenne entre mars et mai${c("aie-crise")}. Un cessez-le-feu (avril), puis un protocole d'accord (juin) ont permis une réouverture partielle, avant une reprise des combats en juillet${c("geo-aout")}.</p>` },
    { id: "carte", bloc: "carte", titre: "La carte" },
    { id: "retenir", titre: "Trois idées à retenir", html: `
<ol class="retenir">
<li><b>Un goulet sans équivalent.</b> Ormuz fait partie des douze grands points de passage obligés du commerce maritime mondial${c("geo-ppo")} ; les routes de contournement par oléoduc ne peuvent absorber qu'une petite partie des flux${c("aie-routes")}.</li>
<li><b>Une arme géographique.</b> Riverain du détroit, l'Iran peut en perturber le trafic : c'est le levier qu'il a utilisé face aux États-Unis en 2026${c("geo-aout")}.</li>
<li><b>Une crise mondiale.</b> Comme l'essentiel du pétrole et du gaz qui y passent va vers l'Asie, ce sont surtout les économies asiatiques qui en dépendent, mais les prix de l'énergie ont augmenté partout${c("geo-aout", "afp-brent")}.</li>
</ol>` },
  ],

  7: [
    { id: "presentation", titre: "Un passage étroit au cœur des flux d'énergie", html: `
<p>Le détroit d'Ormuz relie le golfe Persique au golfe d'Oman, puis à la mer d'Arabie et à l'océan Indien. Il tient son nom de la petite île d'Ormuz, sur sa rive iranienne. Entre la pointe montagneuse de Musandam (Oman) et la côte iranienne, parsemée d'îles, il mesure une trentaine de milles marins (environ 55 km), dont une dizaine seulement sont considérés comme sûrs pour les grands navires${c("vp-ormuz")}. Les navires y suivent deux couloirs, un pour entrer, un pour sortir, séparés par une zone tampon de deux milles${c("vp-ormuz")}.</p>
<p>C'est l'un des douze points de passage obligés majeurs du commerce maritime mondial${c("geo-ppo")}. Sa particularité : il est la seule sortie maritime des grands producteurs du Golfe. En 2025, près de 20 millions de barils de pétrole par jour l'ont franchi (pétrole brut et produits raffinés), soit environ 25 % du commerce maritime mondial de pétrole ; 80 % de ces volumes partaient vers l'Asie${c("aie-fiche")}.</p>` },
    { id: "evenement", titre: "Ce qui se passe depuis février 2026", html: `
<p><b>Le déclenchement.</b> Le 28 février 2026, les États-Unis et Israël lancent des frappes massives contre l'Iran ; le guide suprême Ali Khamenei est tué${c("f24-guide")}. L'Iran réplique notamment en verrouillant le détroit${c("geo-detroits", "f24-nov22")}. Entre mars et mai, les flux de pétrole par Ormuz s'effondrent à 2,7 millions de barils par jour en moyenne, contre environ 20 avant le conflit${c("aie-crise")}.</p>
<p><b>Une guerre d'usure.</b> Un cessez-le-feu est conclu le 8 avril${c("f24-treve")}. Après l'échec de pourparlers au Pakistan, les États-Unis imposent le 13 avril un blocus des ports iraniens${c("f24-blocus")}. Le 17 juin, les présidents américain et iranien signent un protocole d'accord : l'Iran s'engage à rouvrir le détroit${c("f24-protocole")}. Mais les hostilités reprennent début juillet ; Washington déclare le cessez-le-feu « terminé » et rétablit son blocus${c("f24-termine", "f24-blocus2")}.</p>
<p><b>Aujourd'hui.</b> Fin novembre 2026, l'Iran contrôle toujours le passage, le blocus américain est maintenu, et des navires continuent d'être touchés dans le détroit${c("f24-nov4", "f24-nov30")}.</p>` },
    { id: "contexte", titre: "Le contexte : un verrou ancien", html: `
<p>Les eaux du détroit sont trop étroites pour laisser une bande d'eaux internationales : depuis un accord de 1974, elles sont partagées entre l'Iran et Oman${c("geo-mai")}. Le droit de la mer garantit pourtant à tous les navires un « passage en transit » sans autorisation préalable dans les détroits internationaux${c("geo-mai")}. L'Iran, qui n'est pas partie à la convention de Montego Bay, a choisi en 2026 de verrouiller le passage${c("geo-detroits")}.</p>
<p>Ce n'est pas la première fois qu'Ormuz est au centre des tensions : en 2019 et 2020, la politique de « pression maximale » des États-Unis contre l'Iran avait déjà fait monter la tension dans le Golfe${c("ifri")}.</p>` },
    { id: "acteurs", titre: "Les principaux acteurs", html: `
<ul class="acteurs">
<li><b>L'Iran</b> : riverain du détroit, il en fait un moyen de pression. Il exige notamment la levée des sanctions sur son pétrole et le dégel de ses avoirs à l'étranger avant une réouverture complète${c("f24-sept")}.</li>
<li><b>Les États-Unis</b> : engagés militairement contre l'Iran, ils imposent un blocus de ses ports pour l'empêcher d'exporter${c("f24-blocus")}.</li>
<li><b>Les monarchies du Golfe</b> (Arabie saoudite, Émirats, Koweït, Qatar, Irak, Bahreïn) : elles dépendent du détroit pour exporter leur pétrole et leur gaz ; seules l'Arabie saoudite et les Émirats disposent d'oléoducs de contournement${c("aie-fiche")}.</li>
<li><b>Les grands importateurs asiatiques</b> : la Chine et l'Inde reçoivent à elles deux 44 % du pétrole brut qui sort par Ormuz${c("aie-fiche")}.</li>
<li><b>Les médiateurs</b> : le Pakistan a accueilli des pourparlers en avril ; le Qatar transmet les messages entre Téhéran et Washington${c("f24-blocus", "f24-sept")}.</li>
<li><b>La France</b> : avec Oman, elle a appelé à une « navigation libre, sans conditions ni restrictions »${c("f24-oman")} et juge inacceptable l'idée d'un péage${c("f24-peage")}.</li>
</ul>` },
    { id: "donnees", bloc: "donnees", titre: "Les données essentielles" },
    { id: "consequences", titre: "Les conséquences", html: `
<p><b>Observées.</b> L'Agence internationale de l'énergie a coordonné la libération de 400 millions de barils de stocks d'urgence${c("aie-marches")}. Près de 20 % de l'offre mondiale de gaz naturel liquéfié a été retirée du marché à partir de mars${c("aie-gaz")}. Le prix du Brent a dépassé 126 dollars au plus fort de la crise${c("afp-brent")}. L'Arabie saoudite exporte davantage par la mer Rouge${c("f24-nov22")}.</p>
<p><b>Potentielles.</b> Si le blocage dure, la question du contournement par de nouveaux oléoducs se posera davantage, mais l'AIE rappelle que les capacités de contournement actuelles sont limitées${c("aie-routes")}.</p>` },
    { id: "retenir", titre: "À retenir", html: `
<ol class="retenir">
<li>Ormuz est la seule sortie maritime du Golfe : environ un quart du commerce maritime mondial de pétrole y passait en 2025${c("aie-fiche")}.</li>
<li>Ses eaux sont partagées entre l'Iran et Oman ; le droit de la mer y garantit le passage, mais l'Iran n'est pas partie à la convention${c("geo-mai", "geo-detroits")}.</li>
<li>Depuis février 2026, le détroit est devenu l'enjeu central d'une guerre entre l'Iran et les États-Unis${c("geo-aout")}.</li>
<li>Les économies asiatiques sont les plus exposées, mais la crise touche tous les marchés de l'énergie${c("geo-aout", "aie-gaz")}.</li>
</ol>` },
  ],
};

ORMUZ.niveaux[15] = [
  { id: "presentation", titre: "Introduction : un détroit qui commande un bassin", html: `
<p>Sur une carte du monde, le détroit d'Ormuz est presque invisible. Il commande pourtant l'accès à l'un des espaces les plus riches en hydrocarbures de la planète : la région du Golfe concentre la moitié des réserves mondiales de pétrole conventionnel et 40 % de celles de gaz, sur 3 % des terres émergées${c("geo-aout")}. Pour les pays riverains du golfe Persique, Ormuz est la seule sortie vers l'océan.</p>
<p>Ce dossier explique pourquoi ce passage étroit est devenu un enjeu mondial, comment il est utilisé comme levier dans la guerre qui oppose l'Iran aux États-Unis depuis février 2026, et quelles réponses sont envisagées pour réduire cette dépendance.</p>` },
  { id: "geographie", titre: "1. La géographie d'un goulet d'étranglement", html: `
<p>Le détroit relie le golfe Persique au golfe d'Oman. Côté nord, la côte iranienne, avec le port de Bandar Abbas et des îles comme Qeshm, Ormuz et Larak ; côté sud, la péninsule de Musandam, exclave d'Oman${c("vp-ormuz")}. Il mesure une trentaine de milles marins de large (environ 55 km), mais seule une dizaine de milles est jugée sûre pour la navigation des grands navires${c("vp-ormuz")}.</p>
<p>Le trafic est organisé en deux couloirs, l'un entrant, l'autre sortant, séparés par un couloir tampon de deux milles : des « rails » considérés comme étroits pour les superpétroliers, les grands porte-conteneurs et les méthaniers géants${c("vp-ormuz")}. Des îles situées à l'entrée occidentale du détroit, dont Abou Moussa, administrée par l'Iran et revendiquée par les Émirats, divisent les chenaux de navigation${c("vp-ormuz")}.</p>
${encadre("Le saviez-vous ?", `<p>Les pétroliers et méthaniers représentent environ 60 % des navires qui franchissent Ormuz, loin devant les porte-conteneurs${c("geo-aout")}.</p>`)}` },
  { id: "carte", bloc: "carte", titre: "Explorer la carte" },
  { id: "flux", titre: "2. Pétrole et gaz : des flux sans alternative", html: `
<p>En 2025, près de 20 millions de barils de pétrole par jour ont été exportés par le détroit, dont près de 15 de pétrole brut et environ 5 de produits raffinés${c("aie-fiche")}. Le pétrole brut qui y passe représente près de 34 % du commerce mondial de brut${c("aie-fiche")}. Tous les grands producteurs du Golfe en dépendent : Arabie saoudite, Irak, Émirats, Iran, Koweït, Qatar, Bahreïn${c("aie-fiche")}.</p>
<p>Le gaz naturel liquéfié (GNL) est encore plus captif : environ 93 % des exportations de GNL du Qatar et 96 % de celles des Émirats transitent par Ormuz, soit 19 % du commerce mondial de GNL${c("aie-fiche")}. Contrairement au pétrole, ce gaz n'a pas de route de contournement.</p>
<p>Les alternatives terrestres sont limitées : seules l'Arabie saoudite et les Émirats disposent d'oléoducs permettant d'éviter le détroit, avec une capacité disponible estimée entre 3,5 et 5,5 millions de barils par jour${c("aie-routes")}, à comparer aux 20 millions qui passaient par Ormuz.</p>` },
  { id: "donnees", bloc: "donnees", titre: "Les données essentielles" },
  { id: "evenement", titre: "3. 2026 : le détroit au cœur d'une guerre", html: `
<p>Le 28 février 2026, des frappes américano-israéliennes contre l'Iran déclenchent une guerre ; le guide suprême Ali Khamenei est tué${c("f24-nov22", "f24-guide")}. L'Iran verrouille le détroit${c("geo-detroits")}. Le géographe Laurent Carroué parle d'une « troisième guerre du Golfe »${c("geo-mai")}.</p>
<p>Le conflit prend la forme d'une guerre d'usure. Un cessez-le-feu, conclu le 8 avril, débouche sur un protocole d'accord signé le 17 juin, avant une reprise des combats le 8 juillet${c("geo-aout")}. Pendant la trêve, l'Iran ne laisse passer que quelques navires, annonce la présence de mines et évoque un péage permanent, une idée que l'Union européenne et la France jugent inacceptable${c("f24-peage")}. Les États-Unis répondent par un blocus des ports iraniens à partir du 13 avril${c("f24-blocus")}.</p>
<p>Le protocole de juin prévoyait que l'Iran assure gratuitement le passage pendant 60 jours, avant d'imposer des « droits de redevance » ; Téhéran n'autorise qu'un seul itinéraire, le long de ses côtes${c("f24-guerre")}. Après la reprise des hostilités, Washington rétablit son blocus le 14 juillet${c("f24-blocus2")}. En août, le dialogue est rompu${c("f24-aout")}.</p>` },
  { id: "chrono", bloc: "chrono", titre: "Chronologie" },
  { id: "acteurs", titre: "4. Les acteurs et leurs intérêts", html: `
<h3>L'Iran</h3>
<p><b>Rôle</b> : riverain nord du détroit. <b>Objectifs déclarés</b> : obtenir la levée des sanctions pétrolières, le dégel de ses avoirs et un cessez-le-feu régional avant de rouvrir pleinement le passage${c("f24-sept")} ; imposer à terme des redevances de passage${c("f24-guerre")}. <b>Contraintes</b> : le blocus américain de ses ports entrave ses propres exportations${c("f24-blocus")}.</p>
<h3>Les États-Unis</h3>
<p><b>Rôle</b> : belligérant. <b>Moyens</b> : frappes, blocus naval des ports iraniens${c("f24-blocus", "f24-blocus2")}. <b>Position</b> : rejet du plan iranien de réouverture présenté en septembre${c("f24-sept")}.</p>
<h3>Oman et les Émirats arabes unis</h3>
<p>Oman partage les eaux du détroit avec l'Iran${c("geo-mai")} ; il a appelé avec la France à une navigation libre${c("f24-oman")}. Les Émirats peuvent exporter une partie de leur pétrole par l'oléoduc Habshan–Fujaïrah, d'une capacité nominale de 1,5 million de barils par jour${c("aie-fiche")} ; en août, ils ont suspendu leur commerce avec l'Iran${c("f24-aout")}.</p>
<h3>L'Arabie saoudite, l'Irak, le Koweït, le Qatar</h3>
<p>L'Arabie saoudite, premier exportateur du détroit en 2025${c("aie-fiche")}, utilise son oléoduc Est-Ouest vers la mer Rouge${c("f24-nov22")}. L'Irak a négocié avec Washington une voie d'exportation proche des côtes omanaises${c("f24-irak")}. Le Koweït et le Qatar n'ont pas d'alternative terrestre${c("aie-fiche")} ; le Qatar joue aussi un rôle de médiateur${c("f24-sept")}.</p>
<h3>Les importateurs</h3>
<p>Selon Géoconfluences, 84 % du pétrole et 83 % du GNL qui passent par Ormuz sont destinés à l'Asie${c("geo-aout")}. L'Europe ne reçoit qu'environ 4 % du brut de la région${c("aie-fiche")} : elle est moins touchée par le manque de volumes que par la hausse des prix.</p>
${encadre("Faits, déclarations, analyses", `<p>Atlas distingue les faits établis (les volumes mesurés par l'AIE), les déclarations des acteurs (les conditions posées par Téhéran ou Washington) et les analyses (comme l'expression « troisième guerre du Golfe »). Les intentions supposées des acteurs ne sont jamais présentées comme des faits.</p>`)}` },
  { id: "consequences", titre: "5. Des conséquences mondiales", html: `
<h3>Déjà observées</h3>
<ul>
<li><b>Énergie</b> : les flux de pétrole par Ormuz sont tombés à 2,7 millions de barils par jour en moyenne entre mars et mai 2026 ; les pertes cumulées d'approvisionnement du Moyen-Orient dépassent 1,3 milliard de barils${c("aie-crise")}. Près de 20 % de l'offre mondiale de GNL a été retirée du marché${c("aie-gaz")}.</li>
<li><b>Réponse internationale</b> : les membres de l'AIE ont libéré 400 millions de barils de leurs stocks d'urgence${c("aie-marches")}.</li>
<li><b>Adaptation</b> : en septembre 2026, grâce aux transferts de navire à navire et aux routes alternatives, les exportations de brut des producteurs du Golfe sont remontées à 13,9 millions de barils par jour, plus de 75 % du niveau d'avant-guerre${c("aie-marches")}.</li>
<li><b>Prix</b> : le Brent a dépassé 126 dollars au pic de la crise${c("afp-brent")}.</li>
</ul>
<h3>Potentielles</h3>
<p>Une crise longue pourrait accélérer la recherche de routes de contournement et la diversification des approvisionnements des importateurs. Ce sont des hypothèses, pas des certitudes.</p>` },
  { id: "perspectives", titre: "6. Perspectives : trois scénarios (hypothèses)", html: `
<p>Les scénarios suivants sont des <b>hypothèses de travail</b> pour réfléchir, pas des prédictions.</p>
<ol>
<li><b>Accord et réouverture négociée</b> : un accord durable rouvre le passage. Reste la question des redevances voulues par l'Iran, contraires au principe de libre passage${c("f24-guerre", "geo-mai")}.</li>
<li><b>Guerre d'usure prolongée</b> : contrôle iranien du passage et blocus américain se prolongent, avec des incidents réguliers, comme fin 2026${c("f24-nov30")}.</li>
<li><b>Contournement</b> : les producteurs et les importateurs investissent pour moins dépendre du détroit, mais les capacités actuelles restent très inférieures aux flux d'avant-guerre${c("aie-routes")}.</li>
</ol>` },
  { id: "oral", bloc: "oral", titre: "Pour l'oral de Sciences Po" },
  { id: "retenir", titre: "À retenir", html: `
<ol class="retenir">
<li>Ormuz est un point de passage obligé : la seule sortie maritime d'une région qui concentre la moitié des réserves mondiales de pétrole conventionnel${c("geo-aout")}.</li>
<li>Environ 20 millions de barils de pétrole par jour et près d'un cinquième du GNL mondial y passaient en 2025${c("aie-fiche")}.</li>
<li>Le droit de la mer y garantit le passage en transit, mais l'Iran n'est pas partie à la convention et a verrouillé le détroit en 2026${c("geo-mai", "geo-detroits")}.</li>
<li>La crise de 2026 montre la vulnérabilité de la mondialisation aux goulets d'étranglement et l'importance des stocks stratégiques${c("geo-ppo", "aie-marches")}.</li>
</ol>` },
];

ORMUZ.niveaux[30] = [
  { id: "presentation", titre: "Introduction : penser Ormuz à plusieurs échelles", html: `
<p>Le détroit d'Ormuz se prête parfaitement à un raisonnement à plusieurs échelles, au cœur de la démarche géographique. À l'échelle <b>locale</b>, c'est un bras de mer d'une cinquantaine de kilomètres, encombré d'îles, où les navires suivent des couloirs étroits${c("vp-ormuz")}. À l'échelle <b>régionale</b>, c'est la seule sortie maritime d'un bassin qui concentre la moitié des réserves mondiales de pétrole conventionnel et 40 % de celles de gaz${c("geo-aout")}. À l'échelle <b>mondiale</b>, c'est l'un des douze points de passage obligés majeurs du commerce maritime${c("geo-ppo")}, par lequel passait en 2025 environ un quart du commerce maritime de pétrole${c("aie-fiche")}.</p>
<p>La guerre déclenchée le 28 février 2026 a transformé ce verrou potentiel en verrou réel. Ce dossier complet en étudie la géographie, le droit, les flux, les acteurs, la chronologie, les conséquences et les limites des données disponibles.</p>` },
  { id: "geographie", titre: "1. Un site et une situation", html: `
<h3>Le site : un passage resserré</h3>
<p>Entre la pointe de Musandam et la côte iranienne, le détroit mesure une trentaine de milles marins (environ 55 km), mais seule une dizaine de milles est considérée comme sûre pour les grands navires${c("vp-ormuz")}. Les navires empruntent deux couloirs de circulation, entrant et sortant, séparés par un couloir tampon de deux milles${c("vp-ormuz")}. Des îles iraniennes (Qeshm, Ormuz, Larak) bordent la rive nord ; à l'entrée occidentale, Abou Moussa, administrée par l'Iran et revendiquée par les Émirats, divise les chenaux${c("vp-ormuz")}.</p>
<h3>La situation : la porte d'un bassin fermé</h3>
<p>Le golfe Persique est une mer presque fermée. Tous ses ports pétroliers et gaziers — Kharg (Iran), Ras Tanura (Arabie saoudite), Ras Laffan (Qatar), ceux du Koweït, de l'Irak et de Bahreïn — n'ont qu'une sortie : Ormuz. Seuls quelques ports situés en aval du détroit, comme Fujaïrah sur le golfe d'Oman, ou sur la mer Rouge, comme Yanbu, permettent de l'éviter, à condition d'y acheminer le pétrole par oléoduc${c("aie-fiche")}.</p>
<p>Le détroit ne transporte pas que de l'énergie : Laurent Carroué rappelle qu'il est aussi un passage essentiel pour l'approvisionnement en eau et pour les données numériques${c("geo-mai")}, et que les pays du Golfe dépendent fortement d'usines de dessalement d'eau de mer${c("geo-aout")}.</p>` },
  { id: "carte", bloc: "carte", titre: "Explorer la carte : couches, ports et oléoducs" },
  { id: "droit", titre: "2. Le droit : un passage partagé, un principe contesté", html: `
<p>Iran (dès 1959) et Oman (en 1972) ont porté la largeur de leur mer territoriale à 12 milles marins, soit environ 22 km. En juillet 1974, les eaux du détroit ont été partagées à parts égales entre les deux États : en raison de l'étroitesse du passage, il n'y reste pas d'eaux internationales${c("geo-mai")}.</p>
<p>La convention des Nations unies sur le droit de la mer (Montego Bay, 1982) reconnaît pourtant à tout navire un droit de <b>passage en transit</b> dans les détroits servant à la navigation internationale, sans demande préalable à l'État côtier, à condition que le passage soit inoffensif, continu et rapide${c("geo-mai")}. Ce principe n'a pas empêché l'Iran, qui n'est pas partie à la convention, de verrouiller le détroit au printemps 2026${c("geo-detroits")}.</p>
${encadre("Notion clé : le péage", `<p>Le protocole de juin 2026 prévoyait un passage gratuit pendant 60 jours, après quoi Téhéran entend imposer des « droits de redevance »${c("f24-guerre")}. L'Union européenne, et d'abord la France, juge un péage inacceptable${c("f24-peage")}, car il remettrait en cause le libre passage dans les détroits internationaux.</p>`)}` },
  { id: "flux", titre: "3. Les flux : mesurer la dépendance", html: `
<h3>Le pétrole</h3>
<p>En 2025, près de 20 millions de barils par jour de pétrole ont été exportés par le détroit : près de 15 millions de pétrole brut et environ 5 millions de produits raffinés${c("aie-fiche")}. Cela représente environ 25 % du commerce maritime mondial de pétrole ; pour le seul pétrole brut, près de 34 % du commerce mondial${c("aie-fiche")}. L'Arabie saoudite est de loin le premier exportateur, devant l'Irak, les Émirats, l'Iran et le Koweït (voir le graphique).</p>
<h3>Le gaz</h3>
<p>Environ 93 % des exportations de GNL du Qatar et 96 % de celles des Émirats passent par Ormuz, soit 19 % du commerce mondial de GNL selon l'AIE${c("aie-fiche")}. Le Bangladesh, l'Inde et le Pakistan ont importé près des deux tiers de leur GNL par ce détroit en 2025${c("aie-fiche")}.</p>
<h3>Les destinations</h3>
<p>80 % des volumes de pétrole vont vers l'Asie ; la Chine et l'Inde reçoivent à elles deux 44 % du brut exporté par le détroit${c("aie-fiche")}. Les pays membres de l'AIE importent environ 29 % de ce brut, le Japon et la Corée du Sud étant particulièrement dépendants ; l'Europe n'en reçoit qu'environ 600 000 barils par jour, soit 4 %${c("aie-fiche")}.</p>
<h3>Les contournements</h3>
<p>Seules l'Arabie saoudite et les Émirats disposent d'oléoducs opérationnels pour éviter le détroit, avec une capacité disponible estimée entre 3,5 et 5,5 millions de barils par jour${c("aie-routes")}. L'oléoduc émirien Habshan–Fujaïrah mesure 400 km pour une capacité nominale de 1,5 million de barils par jour (environ 1,8 selon des données récentes) ; Aramco a annoncé en 2025 avoir porté la capacité de son oléoduc Est-Ouest à 7 millions de barils par jour, sans que ce niveau ait été testé durablement${c("aie-fiche")}.</p>` },
  { id: "donnees", bloc: "donnees", titre: "Les données détaillées" },
  { id: "histoire", titre: "4. Un enjeu ancien", html: `
<p>L'importance stratégique d'Ormuz n'est pas nouvelle. En 2019 et 2020, après le retrait des États-Unis de l'accord de Vienne sur le nucléaire iranien et la mise en place de leur politique de « pression maximale », le Golfe a connu de très vives tensions : l'IFRI parlait alors d'une « guerre des nerfs » autour du détroit${c("ifri")}. La crise de 2026 marque un changement de nature : on passe d'une menace de blocage à un blocage effectif, dans le cadre d'une guerre ouverte${c("geo-aout")}.</p>` },
  { id: "evenement", titre: "5. 2026 : du libre passage au blocage", html: `
<h3>Février-avril : le choc</h3>
<p>Le 28 février 2026, les États-Unis et Israël frappent l'Iran ; le guide suprême Ali Khamenei est tué, et son fils Mojtaba Khamenei lui succède${c("f24-nov22", "f24-guide")}. L'Iran verrouille le détroit${c("geo-detroits")} et, selon Géoconfluences, attaque plus de trente navires en trois mois${c("geo-aout")}. Les flux de pétrole s'effondrent à 2,7 millions de barils par jour en moyenne entre mars et mai${c("aie-crise")}.</p>
<h3>Avril-juin : trêve, blocus et protocole</h3>
<p>Un cessez-le-feu est conclu le 8 avril${c("f24-treve")}. Pendant la trêve, seuls quelques navires passent ; Téhéran annonce des mines au centre du détroit et défend l'idée d'un péage permanent${c("f24-peage")}. Les pourparlers d'Islamabad échouent : le 13 avril, les États-Unis imposent un blocus aux navires de toutes nationalités entrant ou sortant des ports iraniens${c("f24-blocus")}. Le 17 juin, les présidents américain et iranien signent un protocole d'accord : Téhéran s'engage à rouvrir immédiatement le détroit et, dans de futures négociations, à diluer son uranium enrichi en échange d'une levée des sanctions${c("f24-protocole")}.</p>
<h3>Juillet-novembre : la guerre d'usure</h3>
<p>Le passage est rouvert sur un itinéraire unique imposé par l'Iran${c("f24-guerre")}. Début juillet, des attaques contre des navires et des frappes relancent la guerre ; le président américain déclare le cessez-le-feu « terminé »${c("f24-termine")}, et le blocus est rétabli le 14 juillet${c("f24-blocus2")}. En août, le dialogue est rompu et les Émirats suspendent leur commerce avec Téhéran${c("f24-aout")}. Fin septembre, l'Iran propose un plan de réouverture, transmis par le Qatar, que Washington rejette${c("f24-sept")}. En novembre, de nouveaux pétroliers sont touchés par des mines ou des projectiles${c("f24-nov4", "f24-nov30")}.</p>` },
  { id: "chrono", bloc: "chrono", titre: "Chronologie détaillée" },
  { id: "acteurs", titre: "6. Les acteurs et leurs intérêts", html: `
<table class="donnees"><thead><tr><th>Acteur</th><th style="text-align:left">Rôle et intérêts</th><th style="text-align:left">Objectifs déclarés</th><th style="text-align:left">Contraintes</th></tr></thead><tbody>
<tr><td><b>Iran</b></td><td style="text-align:left">Riverain nord ; utilise le détroit comme levier</td><td style="text-align:left">Levée des sanctions, dégel des avoirs, cessez-le-feu régional${c("f24-sept")} ; redevances de passage${c("f24-guerre")}</td><td style="text-align:left">Exportations entravées par le blocus${c("f24-blocus")}</td></tr>
<tr><td><b>États-Unis</b></td><td style="text-align:left">Belligérant ; blocus des ports iraniens</td><td style="text-align:left">Rejet du plan iranien de septembre${c("f24-sept")}</td><td style="text-align:left">Non détaillées dans nos sources</td></tr>
<tr><td><b>Oman</b></td><td style="text-align:left">Riverain sud ; partage les eaux du détroit${c("geo-mai")}</td><td style="text-align:left">Navigation libre, avec la France${c("f24-oman")}</td><td style="text-align:left">Non détaillées dans nos sources</td></tr>
<tr><td><b>Émirats arabes unis</b></td><td style="text-align:left">Exportateur ; riverain du golfe</td><td style="text-align:left">Suspension du commerce avec l'Iran (août)${c("f24-aout")}</td><td style="text-align:left">Oléoduc vers Fujaïrah limité à 1,5–1,8 Mb/j${c("aie-fiche")}</td></tr>
<tr><td><b>Arabie saoudite</b></td><td style="text-align:left">Premier exportateur par Ormuz en 2025${c("aie-fiche")}</td><td style="text-align:left">Exporter par la mer Rouge${c("f24-nov22")}</td><td style="text-align:left">Capacité réelle de l'oléoduc Est-Ouest non testée durablement${c("aie-fiche")}</td></tr>
<tr><td><b>Irak, Koweït, Qatar, Bahreïn</b></td><td style="text-align:left">Exportateurs dépendants</td><td style="text-align:left">Irak : voie négociée avec Washington${c("f24-irak")} ; Qatar : médiateur${c("f24-sept")}</td><td style="text-align:left">Pas d'alternative terrestre${c("aie-fiche")}</td></tr>
<tr><td><b>Chine, Inde, Japon, Corée du Sud</b></td><td style="text-align:left">Principaux importateurs${c("aie-fiche")}</td><td style="text-align:left">Non détaillés dans nos sources</td><td style="text-align:left">Forte dépendance au pétrole et au gaz du Golfe${c("geo-aout")}</td></tr>
<tr><td><b>France et Union européenne</b></td><td style="text-align:left">Importateurs indirects ; défense du libre passage</td><td style="text-align:left">Refus d'un péage${c("f24-peage")}</td><td style="text-align:left">Exposition aux prix plus qu'aux volumes${c("aie-fiche")}</td></tr>
</tbody></table>` },
  { id: "consequences", titre: "7. Analyses économiques et géopolitiques", html: `
<h3>Un choc énergétique majeur</h3>
<p>Les flux par Ormuz sont passés d'environ 20 millions de barils par jour avant le conflit à 2,7 millions en moyenne entre mars et mai 2026 ; les pertes cumulées d'approvisionnement du Moyen-Orient dépassent 1,3 milliard de barils, et l'AIE estime que la demande mondiale de pétrole a reculé de près de 5 millions de barils par jour au deuxième trimestre 2026 par rapport à l'année précédente${c("aie-crise")}. Près de 20 % de l'offre mondiale de GNL a disparu du marché à partir de mars${c("aie-gaz")}.</p>
<h3>Des amortisseurs</h3>
<p>Les stocks d'urgence ont été mobilisés : 400 millions de barils libérés par les membres de l'AIE${c("aie-marches")}. Les producteurs se sont adaptés : transferts de navire à navire, routes alternatives, si bien qu'en septembre les exportations de brut du Golfe ont retrouvé plus de 75 % de leur niveau d'avant-guerre${c("aie-marches")}.</p>
<h3>Une lecture géopolitique</h3>
<p>Pour Laurent Carroué, la fermeture d'Ormuz relève d'une stratégie « du faible au fort » : face à un adversaire beaucoup plus puissant militairement, l'Iran internationalise la crise en frappant là où l'économie mondiale est la plus vulnérable${c("geo-aout")}. C'est une illustration de la notion de point de passage obligé, « talon d'Achille de l'économie mondialisée »${c("geo-ppo")}.</p>
<h3>Les conséquences sociales et environnementales</h3>
<p>Nos sources documentent surtout les effets énergétiques et économiques. Les conséquences sociales (prix de l'énergie pour les ménages) et environnementales (risques de marée noire liés aux navires touchés) ne sont pas chiffrées de manière fiable à ce jour : Atlas ne les estime pas.</p>` },
  { id: "perspectives", titre: "8. Perspectives : quatre scénarios (hypothèses)", html: `
<p>Les scénarios suivants sont des <b>hypothèses d'analyse</b>. Aucun n'est une prédiction.</p>
<ol>
<li><b>Accord global</b> : réouverture complète, levée du blocus et des sanctions. Point dur : les redevances voulues par l'Iran${c("f24-guerre")}.</li>
<li><b>Statu quo armé</b> : contrôle iranien du passage, blocus américain, incidents réguliers${c("f24-nov30")}.</li>
<li><b>Escalade régionale</b> : extension des frappes aux infrastructures des pays du Golfe, comme celles déjà signalées à Bahreïn en novembre${c("f24-nov22")}.</li>
<li><b>Contournement durable</b> : nouveaux oléoducs et diversification des importateurs, avec des capacités qui restent loin des 20 Mb/j d'avant-guerre${c("aie-routes")}.</li>
</ol>` },
  { id: "limites", titre: "9. Les limites des données", html: `
<p>Les chiffres sur Ormuz varient selon les sources, et il faut savoir pourquoi :</p>
<ul>
<li><b>Le GNL</b> : l'AIE estime que 19 % du commerce mondial de GNL passe par le détroit${c("aie-fiche")}, quand Géoconfluences avance 25 %${c("geo-aout")}. L'écart peut venir de la période, de l'unité (volume ou énergie) ou du périmètre retenu. Atlas affiche les deux, avec leur source.</li>
<li><b>Le pétrole</b> : « 20 millions de barils par jour » additionne pétrole brut et produits raffinés ; « 34 % » concerne le seul brut${c("aie-fiche")}. Il ne faut pas les comparer directement.</li>
<li><b>Les données de guerre</b> : les annonces des belligérants (navires « détruits », mines) ne sont pas toujours vérifiables ; Atlas les présente comme des déclarations${c("f24-nov4")}.</li>
<li><b>Les tracés</b> : sur la carte, oléoducs et route maritime sont schématiques.</li>
</ul>` },
  { id: "oral", bloc: "oral", titre: "Pour l'oral de Sciences Po" },
  { id: "retenir", titre: "À retenir", html: `
<ol class="retenir">
<li>Ormuz est un point de passage obligé : seule sortie maritime d'une région qui concentre la moitié des réserves mondiales de pétrole conventionnel${c("geo-aout")}.</li>
<li>En 2025, près de 20 Mb/j de pétrole et près d'un cinquième du GNL mondial y passaient ; 80 % du pétrole allait vers l'Asie${c("aie-fiche")}.</li>
<li>Ses eaux sont partagées entre l'Iran et Oman depuis 1974 ; le droit de la mer y garantit le passage en transit, mais l'Iran n'est pas partie à la convention${c("geo-mai", "geo-detroits")}.</li>
<li>En 2026, le blocage du détroit a provoqué un choc énergétique mondial, amorti en partie par les stocks d'urgence et les routes alternatives${c("aie-crise", "aie-marches")}.</li>
<li>Les chiffres doivent toujours être lus avec leur source, leur année et leur définition${c("aie-fiche", "geo-aout")}.</li>
</ol>` },
];

// ---------- Blocs de données ----------
ORMUZ.donnees = {
  chiffres: [
    { lib: "Pétrole exporté par le détroit", val: "≈ 20", unite: "millions de barils par jour", periode: "2025", src: "aie-fiche" },
    { lib: "Part du commerce maritime mondial de pétrole", val: "≈ 25", unite: "%", periode: "2025", src: "aie-fiche" },
    { lib: "Part du pétrole destinée à l'Asie", val: "80", unite: "%", periode: "2025", src: "aie-fiche" },
    { lib: "Part du commerce mondial de GNL", val: "19", unite: "%", periode: "2025", src: "aie-fiche" },
    { lib: "Capacité des oléoducs de contournement", val: "3,5 à 5,5", unite: "millions de barils par jour", periode: "2026", src: "aie-routes" },
    { lib: "Flux par Ormuz pendant la crise", val: "2,7", unite: "millions de barils par jour (moyenne)", periode: "mars-mai 2026", src: "aie-crise" },
  ],
  exportateurs: { titre: "Exportations de pétrole par le détroit d'Ormuz, par pays (2025)", unite: "millions de barils par jour (brut + produits)", src: "aie-fiche",
    valeurs: [["Arabie saoudite", 6.23], ["Irak", 3.63], ["Émirats arabes unis", 3.24], ["Iran", 2.41], ["Koweït", 2.37], ["Qatar", 1.43], ["Zone neutre saoudo-koweïtienne", 0.35], ["Bahreïn", 0.21]] },
  chute: { titre: "Flux de pétrole par Ormuz : avant et pendant la crise", unite: "millions de barils par jour", src: "aie-crise",
    valeurs: [["Avant le conflit (environ)", 20], ["Moyenne mars-mai 2026", 2.7]] },
  riverains: ["IRN", "OMN", "ARE", "SAU", "QAT", "KWT", "IRQ", "BHR"],
};

ORMUZ.chrono = [
  { date: "1959 et 1972", fait: "L'Iran puis Oman portent leur mer territoriale à 12 milles marins.", src: "geo-mai" },
  { date: "Juillet 1974", fait: "Les eaux du détroit sont partagées à parts égales entre l'Iran et Oman, sans eaux internationales.", src: "geo-mai" },
  { date: "1982", fait: "Signature de la convention de Montego Bay, qui garantit le passage en transit dans les détroits internationaux.", src: "geo-detroits", min: 30 },
  { date: "2019-2020", fait: "Vives tensions dans le Golfe sur fond de « pression maximale » américaine contre l'Iran.", src: "ifri", min: 30 },
  { date: "28 février 2026", fait: "Frappes américano-israéliennes contre l'Iran, qui déclenchent la guerre ; l'Iran verrouille le détroit.", src: "f24-nov22" },
  { date: "Mars-mai 2026", fait: "Les flux de pétrole par Ormuz tombent à 2,7 Mb/j en moyenne.", src: "aie-crise" },
  { date: "8 avril 2026", fait: "Cessez-le-feu entre les États-Unis et l'Iran.", src: "f24-treve" },
  { date: "13 avril 2026", fait: "Après l'échec des pourparlers d'Islamabad, blocus américain des ports iraniens.", src: "f24-blocus" },
  { date: "17 juin 2026", fait: "Signature d'un protocole d'accord ; l'Iran s'engage à rouvrir le détroit.", src: "f24-protocole" },
  { date: "8 juillet 2026", fait: "Après de nouveaux affrontements, Washington déclare le cessez-le-feu « terminé ».", src: "f24-termine" },
  { date: "14 juillet 2026", fait: "Rétablissement du blocus américain des ports iraniens.", src: "f24-blocus2" },
  { date: "18 août 2026", fait: "Dialogue rompu ; les Émirats suspendent leur commerce avec l'Iran.", src: "f24-aout", min: 30 },
  { date: "29 septembre 2026", fait: "L'Iran attend la réponse américaine à son plan de réouverture, transmis par le Qatar.", src: "f24-sept", min: 30 },
  { date: "4 novembre 2026", fait: "Selon Téhéran, quatre pétroliers heurtent des mines après des frappes américaines sur l'île de Qeshm.", src: "f24-nov4" },
  { date: "30 novembre 2026", fait: "Un pétrolier et un remorqueur touchés par des projectiles non identifiés (UKMTO).", src: "f24-nov30" },
];

ORMUZ.oral = {
  problematique: "En quoi le détroit d'Ormuz révèle-t-il la vulnérabilité de la mondialisation aux points de passage obligés ?",
  plan: [
    "I. Un verrou géographique au cœur des flux mondiaux d'énergie (site, situation, flux, dépendance de l'Asie).",
    "II. Un levier de puissance dans une guerre régionale aux effets mondiaux (stratégie iranienne, blocus américain, choc énergétique).",
    "III. Sécuriser, contourner, négocier : des réponses encore limitées (droit de la mer, stocks d'urgence, oléoducs, médiations).",
  ],
  notions: ["ppo", "detroit", "cnudm", "passage-transit", "dependance-energetique", "geopolitique-energies", "stocks-urgence"],
  references: [
    ["Laurent Carroué, « Le détroit d'Ormuz, un verrou géopolitique, du libre passage au blocage et à la guerre », Géoconfluences, août 2026", "https://geoconfluences.ens-lyon.fr/actualites/eclairage/le-detroit-d-ormuz-verrou-geopolitique"],
    ["Catherine Biaggi et Laurent Carroué, « Les grands détroits et canaux internationaux dans la géopolitique des mers et océans », Géoconfluences, 2024", "https://geoconfluences.ens-lyon.fr/informations-scientifiques/dossiers-thematiques/oceans-et-mondialisation/articles-scientifiques/passages-strategiques-maritimes-ppo-geopolitique"],
  ],
  piege: { q: "Le détroit d'Ormuz est-il situé dans les eaux internationales ?", r: "Non. Ses eaux sont partagées entre l'Iran et Oman depuis 1974, sans bande d'eaux internationales. Mais le droit de la mer y garantit un droit de passage en transit, que l'Iran conteste car il n'est pas partie à la convention de Montego Bay." },
  piegeSrc: ["geo-mai", "geo-detroits"],
};
