// Fiches détaillées des zones contestées. Rédigées à la main, chaque affirmation renvoie à une source de la liste blanche.
// "groupes" = valeurs du champ « groupe » de public/data/zones.geojson rattachées à la fiche ; "pays" = codes ISO concernés.
// Règle éditoriale : positions de chaque partie + statut (France, ONU). Jamais de ligne de front ni de carte de contrôle.

const src = (liste) => `<h3>Sources</h3><ul class="liens">${liste.map(([t, u, o]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a> — ${o}</li>`).join("")}</ul>`;
const statut = (france, onu) => `<div class="chiffres" style="grid-template-columns:1fr 1fr"><div class="chiffre"><div class="lib">Position de la France</div><p style="margin:6px 0 0;font-size:.9rem">${france}</p></div><div class="chiffre"><div class="lib">Nations unies</div><p style="margin:6px 0 0;font-size:.9rem">${onu}</p></div></div>`;

export const FICHES_ZONES = {
  cachemire: {
    id: "cachemire", titre: "Le Cachemire", pays: ["IND", "PAK", "CHN"],
    groupes: ["Jammu and Kashmir", "Azad Kashmir", "Gilgit-Baltistan", "Siachen Glacier", "Aksai Chin", "Shaksam Valley", "Junagadh and Manavadar"],
    html: `<p>Ancien État princier des Indes britanniques, le Cachemire est disputé depuis la partition de 1947. Son souverain choisit alors de rejoindre l'Inde, ce que le Pakistan conteste : c'est l'origine du conflit indo-pakistanais. Le territoire est aujourd'hui partagé de fait entre l'Inde, le Pakistan et, pour l'Aksai Chin, la Chine.</p>
<h3>Positions des parties</h3>
<ul><li><b>Inde</b> : revendique l'ensemble de l'ancien État princier, en s'appuyant sur l'acte d'accession signé en 1947.</li>
<li><b>Pakistan</b> : conteste cette accession et revendique lui aussi le territoire, à majorité musulmane.</li>
<li><b>Chine</b> : administre l'Aksai Chin, revendiqué par l'Inde.</li></ul>
<p>Au printemps 2025, l'attentat de Pahalgam (22 avril) a relancé une crise militaire entre les deux puissances nucléaires.</p>
${statut("Nos sources ne présentent pas de position française sur le fond du différend.", "Nos sources ne présentent pas de décision récente de l'ONU sur le statut du territoire.")}
${src([["La crise indo-pakistanaise du printemps 2025, reflet d'un conflit en mutation", "https://www.ifri.org/fr/briefings/la-crise-indo-pakistanaise-du-printemps-2025-reflet-dun-conflit-en-mutation", "IFRI, S. Malinbaum, 2025"], ["Cachemire : le conflit sans fin", "https://www.ifri.org/fr/articles/publications-exterieures/cachemire-le-conflit-sans-fin", "IFRI, S. Malinbaum, 2025"]])}`,
  },
  taiwan: {
    id: "taiwan", titre: "Taïwan", pays: ["TWN", "CHN"], groupes: ["Taiwan"],
    html: `<p>Depuis 1949, Taïwan est gouvernée par les autorités qui se sont repliées sur l'île à la fin de la guerre civile chinoise. La République populaire de Chine considère l'île comme une partie de son territoire et n'exclut pas l'usage de la force pour la « réunifier ».</p>
<h3>Positions des parties</h3>
<ul><li><b>République populaire de Chine</b> : Taïwan est une province chinoise ; elle refuse toute relation officielle d'un État tiers avec Taipei.</li>
<li><b>Autorités de Taïwan</b> : l'île dispose de ses propres institutions démocratiques, de son armée et de sa monnaie, et rejette le principe « un pays, deux systèmes ».</li></ul>
${statut("La France applique la politique d'une seule Chine depuis 1964 : elle reconnaît le gouvernement de Pékin comme seul gouvernement légal de la Chine, n'a pas de relations diplomatiques avec Taïwan, mais entretient des relations « d'une autre nature » et fait transiter ses navires dans le détroit de Taïwan.", "Depuis la résolution 2758 de l'Assemblée générale, la Chine est représentée à l'ONU par la République populaire de Chine. Taïwan n'est pas membre.")}
${src([["Déclaration de Catherine Colonna sur la politique de la France concernant Taïwan (23 mai 2023)", "https://www.vie-publique.fr/discours/289536-catherine-colonna-23052023-france-taiwan", "Vie-publique"], ["Chine – Q&R – point de presse : « La position de la France est constante »", "https://www.diplomatie.gouv.fr/fr/presse-et-ressources/decouvrir-et-informer/actualites/chine-qr-extrait-du-point-de-presse-1", "Ministère de l'Europe et des Affaires étrangères"]])}`,
  },
  "sahara-occidental": {
    id: "sahara-occidental", titre: "Le Sahara occidental", pays: ["MAR", "ESH"], groupes: ["W. Sahara"],
    html: `<p>Ancienne colonie espagnole, le Sahara occidental est disputé depuis 1975 entre le Maroc, qui en contrôle la plus grande partie, et le Front Polisario, qui a proclamé la République arabe sahraouie démocratique (RASD), soutenue par l'Algérie. Sur la carte d'Atlas, conforme à la position française, le territoire apparaît dans le Maroc, mais hachuré : son statut international reste contesté.</p>
<h3>Positions des parties</h3>
<ul><li><b>Maroc</b> : le territoire fait partie de son intégrité territoriale ; il propose depuis 2007 un plan d'autonomie sous sa souveraineté.</li>
<li><b>Front Polisario (RASD)</b>, soutenu par l'Algérie : réclame un référendum d'autodétermination incluant l'option de l'indépendance.</li></ul>
<h3>Évolutions récentes</h3>
<p>En octobre 2025, la résolution 2797 du Conseil de sécurité a fait du plan d'autonomie marocain la base des négociations. Le 30 octobre 2026, deux projets de résolution sur la prorogation de la mission de l'ONU (MINURSO) ont été rejetés par un double veto, russe puis américain : la MINURSO, déployée depuis 1991, a pris fin le 31 octobre 2026.</p>
${statut("Depuis juillet 2024, la France considère que « le présent et l'avenir » du Sahara occidental s'inscrivent dans le cadre de la souveraineté marocaine ; elle soutient le plan d'autonomie de 2007, position réaffirmée devant le Parlement marocain le 29 octobre 2024.", "Le territoire figure sur la liste des territoires non autonomes de l'ONU ; le Conseil de sécurité appelle à une solution politique négociée.")}
${src([["Au Conseil de sécurité, un double veto empêche la reconduction de la MINURSO (30 octobre 2026)", "https://press.un.org/fr/2026/cs16498.doc.htm", "ONU, couverture des réunions"], ["Sahara occidental : quels enjeux et quel avenir pour la résolution de l'ONU ?", "https://www.iris-france.org/sahara-occidental-quels-enjeux-et-quel-avenir-pour-la-resolution-de-lonu/", "IRIS, B. Oumansour"], ["Déclaration d'Emmanuel Macron sur les relations entre la France et le Maroc, Rabat, 29 octobre 2024", "https://www.vie-publique.fr/discours/296061-emmanuel-macron-29102024-france-maroc", "Vie-publique"]])}`,
  },
  ukraine: {
    id: "ukraine", titre: "Les territoires ukrainiens annexés par la Russie", pays: ["UKR", "RUS"], groupes: ["ukraine-annexions"],
    html: `<p>La Russie a proclamé l'annexion de la Crimée et de Sébastopol en 2014, puis, en septembre 2022, celle des oblasts (régions) de Donetsk, Louhansk, Zaporijjia et Kherson, à la suite de référendums organisés pendant la guerre. Sur Atlas, ces régions sont hachurées dans leurs limites administratives entières : la hachure signale un <b>statut contesté</b>, pas l'étendue du contrôle militaire, qu'Atlas ne représente jamais.</p>
<h3>Positions des parties</h3>
<ul><li><b>Russie</b> : considère ces territoires comme russes depuis les annexions qu'elle a proclamées.</li>
<li><b>Ukraine</b> : ces territoires font partie de l'Ukraine dans ses frontières internationalement reconnues ; elle rejette les annexions.</li></ul>
${statut("La France ne reconnaît aucune de ces annexions et défend l'intégrité territoriale de l'Ukraine.", "Résolution 68/262 de l'Assemblée générale (27 mars 2014, 100 voix pour) : le référendum en Crimée n'a pas de validité. Résolution du 12 octobre 2022 (143 voix pour, 5 contre, 35 abstentions) : condamnation de la « tentative d'annexion illégale » des quatre régions.")}
${src([["Résolution 68/262 – Intégrité territoriale de l'Ukraine (2014)", "https://digitallibrary.un.org/record/767883/files/A_RES_68_262-FR.pdf", "Assemblée générale des Nations unies"], ["Ukraine : l'Assemblée générale exige que la Russie revienne sur sa « tentative d'annexion illégale » (2022)", "https://news.un.org/story/2022/10/1129492", "ONU Info"], ["The United Nations General Assembly condemns Russia's illegal annexation of Ukrainian regions", "https://www.diplomatie.gouv.fr/en/french-foreign-policy/france-and-the-united-nations/news-and-events/news/news-2022/article/united-nations-the-united-nations-general-assembly-condemns-russia-s-illegal", "Ministère de l'Europe et des Affaires étrangères"]])}`,
  },
  palestine: {
    id: "palestine", titre: "Les Territoires palestiniens (Cisjordanie, Jérusalem-Est, Gaza)", pays: ["PSE", "ISR"],
    groupes: ["Gaza", "West Bank", "East Jerusalem", "No Man's Land (Fort Latrun)", "No Man's Land (Jerusalem)", "Mount Scopus"],
    html: `<p>La Cisjordanie, Jérusalem-Est et la bande de Gaza forment les territoires sur lesquels doit s'établir l'État de Palestine selon la solution à deux États, que la France défend.</p>
<h3>Positions des parties</h3>
<ul><li><b>Autorités palestiniennes</b> : revendiquent un État sur ces territoires, avec Jérusalem-Est pour capitale.</li>
<li><b>Israël</b> : conteste cette revendication sur tout ou partie de ces territoires, notamment Jérusalem.</li></ul>
${statut("La France a reconnu l'État de Palestine le 22 septembre 2025, à la tribune des Nations unies, dans le cadre d'une conférence coprésidée avec l'Arabie saoudite sur la solution à deux États.", "La Palestine est État observateur non membre. En septembre 2025, l'Assemblée générale a adopté la Déclaration de New York sur la solution à deux États.")}
${src([["Comprendre la reconnaissance par la France de l'État de Palestine", "https://www.diplomatie.gouv.fr/fr/le-ministere-en-action/agir-pour-la-paix-et-le-respect-des-droits-de-l-homme/agir-pour-la-securite-le-desarmement-et-la-non-proliferation/crises-et-conflits/comprendre-la-reconnaissance-par-la-france-de-l-etat-de-palestine", "Ministère de l'Europe et des Affaires étrangères"], ["La France a reconnu l'État de Palestine", "https://www.vie-publique.fr/en-bref/299680-une-reconnaissance-prochaine-par-la-france-de-letat-de-palestine", "Vie-publique"]])}`,
  },
  golan: {
    id: "golan", titre: "Le plateau du Golan", pays: ["SYR", "ISR", "LBN"], groupes: ["Golan Heights", "UNDOF Zone", "Shebaa Farms"],
    html: `<p>Plateau syrien conquis par Israël en 1967, le Golan a été annexé par Israël en 1981. Une zone tampon y est surveillée par une force de l'ONU (FNUOD). Les fermes de Chebaa, à la jonction avec le Liban, sont revendiquées par le Liban.</p>
<h3>Positions des parties</h3>
<ul><li><b>Syrie</b> : revendique la restitution du plateau.</li>
<li><b>Israël</b> : y applique sa loi depuis 1981 et invoque des raisons de sécurité.</li></ul>
${statut("Non précisée dans nos sources.", "Résolution 497 du Conseil de sécurité (17 décembre 1981, adoptée à l'unanimité) : la décision israélienne d'imposer ses lois au Golan est « nulle et non avenue et sans effet juridique sur le plan international ».")}
${src([["Résolution 497 (1981) du Conseil de sécurité", "https://www.un.org/unispal/document/auto-insert-180751", "ONU"], ["Rapport du Secrétaire général sur le Golan syrien occupé (2025)", "https://documents.un.org/doc/undoc/gen/n25/269/80/pdf/n2526980.pdf", "ONU"]])}`,
  },
  "chypre-nord": {
    id: "chypre-nord", titre: "Le nord de Chypre", pays: ["CYP", "TUR"], groupes: ["N. Cyprus", "Cyprus U.N. Buffer Zone"],
    html: `<p>Depuis l'intervention militaire turque de 1974, l'île est divisée. En 1983, les autorités chypriotes turques ont proclamé une « République turque de Chypre-Nord », reconnue par la seule Turquie. Une zone tampon de l'ONU sépare les deux parties.</p>
<h3>Positions des parties</h3>
<ul><li><b>République de Chypre</b> (membre de l'Union européenne) : souveraine sur toute l'île.</li>
<li><b>Autorités chypriotes turques</b>, soutenues par la Turquie : revendiquent un État distinct.</li></ul>
${statut("Non précisée dans nos sources ; la République de Chypre est, comme la France, membre de l'Union européenne.", "Résolution 541 du Conseil de sécurité (18 novembre 1983) : la tentative de créer une « République turque de Chypre-Nord » est « nulle et non avenue ».")}
${src([["Résolution 541 (1983) du Conseil de sécurité (texte français)", "https://digitallibrary.un.org/record/60745/files/S_RES_544%281983%29-FR.pdf", "ONU"], ["Notice de la résolution 541 (1983)", "https://digitallibrary.un.org/record/58970?ln=fr", "Bibliothèque numérique de l'ONU"]])}`,
  },
  kosovo: {
    id: "kosovo", titre: "Le Kosovo", pays: ["XKX", "SRB"], groupes: ["Kosovo"],
    html: `<p>Ancienne province serbe administrée par l'ONU après la guerre de 1999, le Kosovo a proclamé son indépendance le 17 février 2008. C'est un cas où la position de la France et le statut à l'ONU diffèrent : Atlas trace donc le Kosovo comme un État (position française) mais le hachure.</p>
<h3>Positions des parties</h3>
<ul><li><b>Kosovo</b> : État indépendant depuis 2008.</li>
<li><b>Serbie</b> : ne reconnaît pas cette indépendance et considère le Kosovo comme une partie de son territoire.</li></ul>
${statut("La France a reconnu le Kosovo le 18 février 2008, au lendemain de sa déclaration d'indépendance.", "Le Kosovo n'est pas membre de l'ONU. Dans son avis consultatif du 22 juillet 2010, la Cour internationale de justice a estimé que la déclaration d'indépendance n'avait pas violé le droit international.")}
${src([["Kosovo – Politique et économie", "https://www.diplomatie.gouv.fr/fr/information-par-pays/kosovo/politique-et-economie", "Ministère de l'Europe et des Affaires étrangères"], ["Conformité au droit international de la déclaration unilatérale d'indépendance relative au Kosovo", "https://icj-cij.org/fr/affaire/141", "Cour internationale de justice (ONU)"]])}`,
  },
  georgie: {
    id: "georgie", titre: "L'Abkhazie et l'Ossétie du Sud", pays: ["GEO", "RUS"], groupes: ["Abkhazia", "South Ossetia"],
    html: `<p>Ces deux régions séparatistes de Géorgie échappent au contrôle de Tbilissi. Après la guerre russo-géorgienne d'août 2008, la Russie a reconnu leur indépendance ; la France dénonce la présence militaire russe et la « militarisation » de ces régions.</p>
<h3>Positions des parties</h3>
<ul><li><b>Géorgie</b> : régions occupées faisant partie de son territoire.</li>
<li><b>Russie</b> et autorités séparatistes : États indépendants (reconnus par Moscou et quelques rares États).</li></ul>
${statut("La France réaffirme son attachement à la souveraineté et à l'intégrité territoriale de la Géorgie et juge la reconnaissance unilatérale de ces régions contraire au droit international.", "Les deux régions ne sont pas membres de l'ONU.")}
${src([["Géorgie – La France réaffirme son attachement à la souveraineté et l'intégrité territoriale du pays (7 août 2025)", "https://www.diplomatie.gouv.fr/fr/presse-et-ressources/decouvrir-et-informer/actualites/georgie-la-france-reaffirme-son-attachement-a-la-souverainete-et-l-integrite-territoriale-du-pays", "Ministère de l'Europe et des Affaires étrangères"]])}`,
  },
  mayotte: {
    id: "mayotte", titre: "Mayotte", pays: ["FRA", "COM"], groupes: ["Mayotte"],
    html: `<p>Lors de la décolonisation de l'archipel des Comores, Mayotte a choisi par deux consultations (1974 et 1976) de rester française, contrairement aux trois autres îles devenues indépendantes en 1975. Après le référendum du 29 mars 2009, elle est devenue un département français en 2011.</p>
<h3>Positions des parties</h3>
<ul><li><b>France</b> : Mayotte est un département français, conformément au choix exprimé par sa population.</li>
<li><b>Union des Comores</b> : revendique Mayotte au nom de l'unité de l'archipel.</li></ul>
${statut("Mayotte fait partie de la République française.", "L'Assemblée générale a adopté plusieurs résolutions affirmant la souveraineté des Comores sur Mayotte, dont la résolution 31/4 du 21 octobre 1976.")}
${src([["Mayotte : les spécificités de l'archipel en 8 questions", "https://www.vie-publique.fr/questions-reponses/289198-mayotte-les-specificites-de-larchipel", "Vie-publique"], ["Résolution 31/4 – Question de l'île comorienne de Mayotte (1976)", "https://digitallibrary.un.org/record/188920/files/A_RES_31_4-FR.pdf", "Assemblée générale des Nations unies"]])}`,
  },
  malouines: {
    id: "malouines", titre: "Les îles Malouines (Falkland)", pays: ["FLK", "GBR", "ARG"], groupes: ["Falkland Is.", "S. Georgia", "S. Sandwich Is."],
    html: `<p>Archipel de l'Atlantique Sud administré par le Royaume-Uni, revendiqué par l'Argentine, qui l'appelle Malvinas.</p>
<h3>Positions des parties</h3>
<ul><li><b>Royaume-Uni</b> : souveraineté britannique, en invoquant le droit des habitants à décider de leur avenir.</li>
<li><b>Argentine</b> : souveraineté argentine et demande de négociations.</li></ul>
${statut("Pas de position sur la souveraineté trouvée dans nos sources.", "Territoire non autonome. La résolution 2065 (1965) de l'Assemblée générale constate l'existence d'un différend de souveraineté et invite les deux pays à négocier.")}
${src([["Îles Falkland (Malvinas) – document de travail du Comité spécial de la décolonisation (2014)", "https://digitallibrary.un.org/record/768163/files/A_AC.109_2014_15-FR.pdf", "ONU"], ["Résolution 2065 (XX) – Question des îles Falkland (Malvinas)", "https://digitallibrary.un.org/record/661370?ln=fr", "Bibliothèque numérique de l'ONU"]])}`,
  },
};
