// Fiches « Comprendre » : institutions et notions clés de la géopolitique. Sources : Vie-publique, Géoconfluences.
const VP = "Vie-publique", GC = "Géoconfluences";
const lien = (t, u, o) => ({ t, u, o });

export const NOTIONS = [
  {
    slug: "le-conseil-de-securite", titre: "Le Conseil de sécurité de l'ONU", categorie: "Institutions internationales",
    intro: "Quinze États, dont cinq membres permanents disposant d'un droit de veto : le Conseil de sécurité est l'organe chargé de la paix et de la sécurité dans le monde, et le lieu où se bloquent les grandes crises.",
    html: `
<h2>À quoi sert le Conseil de sécurité ?</h2>
<p>Le maintien de la paix et de la sécurité internationales est l'un des buts fondamentaux de l'Organisation des Nations unies, et c'est au Conseil de sécurité qu'il revient principalement d'y veiller. Il peut autoriser des actions coercitives contre un État agresseur, y compris le recours à la force armée, comme ce fut le cas après l'annexion du Koweït par l'Irak.</p>
<h2>Comment décide-t-il ?</h2>
<p>Le Conseil compte quinze États membres. Ses décisions sont prises à la majorité de neuf voix, qui doivent obligatoirement comprendre celles des cinq membres permanents, sauf pour les questions de procédure. Ces cinq membres permanents sont la Chine, les États-Unis, la Russie, la France et le Royaume-Uni : chacun dispose donc d'un <b>droit de veto</b> qui peut faire échouer une résolution. En revanche, l'abstention d'un membre permanent n'empêche pas l'adoption d'un texte.</p>
<h2>Le veto, source de blocages</h2>
<p>Le veto donne aux cinq membres permanents une forme d'immunité : aucune résolution contraignante ne peut être votée contre eux ou contre leurs alliés. En 2014, après l'annexion de la Crimée par la Russie, le mécanisme onusien s'est ainsi bloqué. La France a proposé dès 2013 que les membres permanents renoncent volontairement au veto en cas d'atrocités de masse.</p>
<h2>Une réforme introuvable</h2>
<p>La composition du Conseil reflète le monde de 1945. L'Inde, le Brésil, l'Allemagne et le Japon ont proposé en 2005 de l'élargir à vingt-cinq membres, dont six nouveaux permanents. En 2026 encore, la France plaide pour que le Japon, l'Inde, l'Allemagne, le Brésil et deux pays africains deviennent membres permanents. Un rapport parlementaire de 2025 parle d'une « crise de légitimité et d'efficacité » du Conseil.</p>
<div class="encadre"><b>Pour l'oral</b><p>Une question classique : « L'ONU est-elle impuissante ? » Distinguez l'organisation elle-même (agences, aide humanitaire, maintien de la paix) et le Conseil de sécurité, paralysé quand les intérêts des membres permanents s'opposent.</p></div>`,
    sources: [lien("Comment le Conseil de sécurité fonctionne-t-il ?", "https://www.vie-publique.fr/fiches/38167-comment-le-conseil-de-securite-fonctionne-t-il", VP), lien("À quoi sert l'OTAN ? par Serge Sur", "https://www.vie-publique.fr/parole-dexpert/284209-quoi-sert-lotan-par-serge-sur", VP), lien("Entretien de Laurent Fabius sur le fonctionnement des Nations unies (2014)", "https://www.vie-publique.fr/discours/192353-entretien-de-m-laurent-fabius-ministre-des-affaires-etrangeres-et-du-d", VP), lien("Revue stratégique de défense et de sécurité nationale 2017", "https://www.vie-publique.fr/files/rapport/pdf/174000744.pdf", VP), lien("Questions internationales n° 51", "https://www.vie-publique.fr/files/fiche_produit/pdf/3303331600510_EX.pdf", VP), lien("Conférence de presse de Jean-Noël Barrot sur la présidence française du G7 (2026)", "https://www.vie-publique.fr/discours/302113-jean-noel-barrot-14022026-presidence-francaise-du-groupe-des-sept", VP), lien("Rapport sur la 80e Assemblée générale de l'ONU (2025)", "https://www.vie-publique.fr/rapport/302266-deplacement-dune-delegation-80e-assemblee-generale-de-lonu", VP)],
    liees: ["l-otan", "la-puissance"], dossiers: [],
  },
  {
    slug: "l-otan", titre: "L'OTAN", categorie: "Institutions internationales",
    intro: "Née en 1949 face à l'URSS, l'Alliance atlantique repose sur une promesse : une attaque contre l'un est une attaque contre tous. La guerre en Ukraine lui a redonné un rôle central.",
    html: `
<h2>Une alliance née de la guerre froide</h2>
<p>L'Organisation du traité de l'Atlantique Nord a été créée le 4 avril 1949 à Washington, entre dix pays européens et deux pays d'Amérique du Nord. Le contexte est celui de la confrontation idéologique entre les États-Unis et l'Union soviétique, dont l'emprise sur l'Europe de l'Est inquiète l'Occident.</p>
<h2>L'article 5 : la défense collective</h2>
<p>Le cœur du traité est l'article 5 : une attaque portée contre l'un des pays membres est considérée comme une attaque contre tous. Chaque membre doit alors réagir, mais il décide lui-même des moyens qu'il emploie, militaires ou non : la solidarité n'est donc pas automatique. Cette défense collective s'inscrit dans le cadre de l'article 51 de la Charte des Nations unies, qui reconnaît la légitime défense. L'article 5 n'a été activé qu'une seule fois, après les attentats du 11 septembre 2001 contre les États-Unis.</p>
<h2>Un club qui s'élargit</h2>
<p>L'article 10 du traité organise l'entrée de nouveaux membres, par accord unanime : chaque membre a donc un droit de veto sur les adhésions. Au tournant des XXe et XXIe siècles, un élargissement massif a presque doublé le nombre de membres, qui atteignait trente en 2021. Après l'invasion de l'Ukraine, la Finlande et la Suède ont demandé à rejoindre l'Alliance en 2022.</p>
<h2>La France dans l'OTAN</h2>
<p>La France, membre fondateur, est revenue dans le commandement intégré de l'OTAN en 2009. Elle cherche à concilier l'Alliance et une défense européenne plus robuste, dans l'idée d'« autonomie stratégique ».</p>
<div class="encadre"><b>À retenir</b><p>L'OTAN est une alliance militaire régionale ; l'ONU est une organisation universelle. Les deux se croisent : la sécurité collective de l'ONU dépend de l'entente des membres permanents du Conseil de sécurité, ce qui la rend « aléatoire » selon le juriste Serge Sur.</p></div>`,
    sources: [lien("Vidéo : OTAN, la défense collective en question", "https://www.vie-publique.fr/video/283511-video-otan-la-defense-collective-en-question", VP), lien("À quoi sert l'OTAN ? par Serge Sur", "https://www.vie-publique.fr/parole-dexpert/284209-quoi-sert-lotan-par-serge-sur", VP), lien("Podcast : la naissance du multilatéralisme", "https://www.vie-publique.fr/podcast/298989-naissance-du-multilateralisme-podcast", VP), lien("Déclaration de Catherine Colonna sur l'adhésion de la Finlande et de la Suède (2022)", "https://www.vie-publique.fr/discours/285993-catherine-colonna-03082022-otan", VP), lien("Déclaration de Nicolas Sarkozy sur le retour dans le commandement intégré (2009)", "https://www.vie-publique.fr/discours/174410-declaration-de-m-nicolas-sarkozy-president-de-la-republique-sur-le-re", VP), lien("Revue stratégique de défense et de sécurité nationale 2017", "https://www.vie-publique.fr/files/rapport/pdf/174000744.pdf", VP)],
    liees: ["le-conseil-de-securite", "l-union-europeenne"], dossiers: [],
  },
  {
    slug: "l-union-europeenne", titre: "Comment fonctionne l'Union européenne", categorie: "Institutions internationales",
    intro: "Commission, Conseil, Parlement : l'Union européenne repose sur un « triangle institutionnel » où chacun a un rôle précis dans la fabrication des lois européennes.",
    html: `
<h2>Le triangle institutionnel</h2>
<p>Trois institutions jouent un rôle majeur : le Parlement européen, la Commission européenne et le Conseil de l'Union européenne. S'y ajoutent la Cour de justice de l'Union, la Banque centrale européenne et la Cour des comptes européenne. Il ne faut pas confondre le Conseil de l'UE avec le <b>Conseil européen</b>, qui est la réunion des chefs d'État ou de gouvernement des États membres.</p>
<h2>La Commission propose</h2>
<p>La Commission, gardienne des traités, a le monopole de l'initiative législative : elle rédige la proposition initiale de la plupart des lois européennes. Elle contrôle aussi l'application du droit européen et exécute le budget. Elle compte 27 commissaires, un par État membre ; son président est élu par le Parlement européen sur proposition du Conseil européen, en tenant compte du résultat des élections européennes.</p>
<h2>Le Parlement et le Conseil votent</h2>
<p>Le Parlement européen représente les citoyens ; le Conseil de l'UE représente les États membres. Dans la procédure législative ordinaire, le Parlement amende les propositions de la Commission et le Conseil les vote. Pour 80 % des actes, le Conseil décide à la <b>majorité qualifiée</b> : au moins 55 % des États membres, représentant 65 % de la population européenne. On parle de double majorité. Le Conseil conclut aussi les accords internationaux de l'Union et définit sa politique étrangère et de sécurité commune.</p>
<h2>Un débat permanent : le « déficit démocratique »</h2>
<p>Savoir qui décide quoi, et comment, est au cœur des critiques adressées à l'Union, souvent accusée de « déficit démocratique ». Le traité de Lisbonne a renforcé les moyens de contrôle du Parlement européen sur l'exécutif.</p>`,
    sources: [lien("Quel est le rôle de la Commission européenne ?", "https://vie-publique.fr/decouverte-institutions/union-europeenne/fonctionnement/institutions/quel-est-role-commission-europeenne.html", VP), lien("Comment sont nommés les membres de la Commission européenne ?", "https://vie-publique.fr/fiches/20331-designation-du-president-de-la-commission-et-des-commissaires-europeens", VP), lien("Quelle est la fonction du Conseil de l'Union européenne ?", "https://vie-publique.fr/decouverte-institutions/union-europeenne/fonctionnement/institutions/quelle-est-fonction-du-conseil-ou-conseil-ministres.html", VP), lien("Institutions européennes", "https://www.vie-publique.fr/institutions-europeennes?page=2", VP), lien("Vidéo : quel rôle pour le Conseil de l'UE ?", "https://www.vie-publique.fr/video/280578-video-la-presidence-du-conseil-de-lunion-europeenne", VP), lien("Le système décisionnel de l'Union européenne", "https://www.vie-publique.fr/catalogue/268889-le-systeme-decisionnel-de-lunion-europeenne", VP)],
    liees: ["l-otan", "la-mondialisation"], dossiers: [],
  },
  {
    slug: "les-brics", titre: "Les BRICS", categorie: "Institutions internationales",
    intro: "D'un acronyme inventé par un banquier en 2001 à un groupe élargi qui se veut un contre-modèle à l'Occident : les BRICS rassemblent des puissances émergentes aux intérêts parfois divergents.",
    html: `
<h2>Un acronyme devenu un groupe</h2>
<p>En 2001, Jim O'Neill, économiste de la banque Goldman Sachs, parle du groupe « BRIC » pour désigner le Brésil, la Russie, l'Inde et la Chine, de grandes économies émergentes. Ces pays en ont fait un groupe politique, rejoint par l'Afrique du Sud : on parle alors des BRICS.</p>
<h2>Les « BRICS+ »</h2>
<p>Le groupe a été élargi le 1er janvier 2024 à l'Égypte, aux Émirats arabes unis, à l'Éthiopie et à l'Iran : on parle des « BRICS+ ». Autour de ce groupe, des pays du Sud entendent dessiner à terme un contre-modèle politique et géoéconomique à l'ordre dominé par l'Occident. En 2026, l'Inde préside les BRICS.</p>
<h2>Une revendication : être reconnus</h2>
<p>Les BRICS traduisent la volonté de reconnaissance des pays émergents dans un système international devenu plus complexe. L'Inde, le Brésil et l'Afrique du Sud demandent par exemple une réforme du Conseil de sécurité de l'ONU pour y obtenir un siège de membre permanent, et une meilleure place au FMI et à la Banque mondiale, où les États-Unis et l'Union européenne conservent une large part des droits de vote.</p>
<h2>Un groupe hétérogène</h2>
<p>Les BRICS adoptent des stratégies divergentes pour peser sur la scène internationale : la Chine, par exemple, ne soutient pas les ambitions de l'Inde au Conseil de sécurité. Leurs régimes politiques, leurs économies et leurs alliances sont très différents, ce qui limite leur capacité à agir ensemble.</p>
<div class="encadre"><b>Pour l'oral</b><p>Sujet type : « Les BRICS forment-ils un bloc ? » Opposez leurs revendications communes (réforme des institutions internationales) et leurs rivalités internes (Chine et Inde notamment).</p></div>`,
    sources: [lien("Questions internationales n° 51 : les BRICS", "https://www.vie-publique.fr/files/fiche_produit/pdf/3303331600510_EX.pdf", VP), lien("Découverte de la vie publique : Relations internationales (2025)", "https://www.vie-publique.fr/files/2025-06/9782111741416-Extrait.pdf", VP), lien("Cahiers français n° 446 : Quelle défense face aux nouvelles menaces ?", "https://www.vie-publique.fr/files/2025-06/9782111740877-Extrait.pdf", VP), lien("Conférence de presse de Jean-Noël Barrot sur la présidence française du G7 (2026)", "https://www.vie-publique.fr/discours/302113-jean-noel-barrot-14022026-presidence-francaise-du-groupe-des-sept", VP)],
    liees: ["le-conseil-de-securite", "la-puissance"], dossiers: [],
  },
  {
    slug: "la-mondialisation", titre: "La mondialisation", categorie: "Notions de géopolitique",
    intro: "Un processus vieux de plusieurs siècles qui met en relation les sociétés du monde entier. Il n'y a pas une mais des mondialisations, et elles nourrissent aussi des contestations.",
    html: `
<h2>Une définition</h2>
<p>La mondialisation est un processus historique, pluriséculaire, de mise en relation des sociétés du monde entier : le Monde, avec une majuscule, devient un lieu commun à toute l'humanité. L'accélération actuelle des flux, de la production et des échanges n'en est que la phase la plus récente.</p>
<h2>Mondialisation ou globalisation ?</h2>
<p>Le mot « mondialisation » s'est imposé à partir des années 1980, même s'il a été employé en France dès 1904. En français, l'anglicisme « globalisation » désigne plutôt la mondialisation financière. En anglais, un seul mot, <i>globalization</i>, recouvre les deux notions.</p>
<h2>Des mondialisations</h2>
<p>Il n'y a pas une mais des mondialisations : culturelle, agricole, logistique, financière, politique, technologique… Elles se superposent et reposent sur des vecteurs en partie communs : internet, la financiarisation de l'économie, les institutions internationales, les États, les entreprises transnationales. Les transports maritimes ont été les premiers à jouer un rôle essentiel dans ce processus.</p>
<h2>Un processus contesté</h2>
<p>Parce qu'elle met en concurrence les territoires et les sociétés, la mondialisation alimente aussi des contestations : localismes, altermondialisme, appels à la « démondialisation », c'est-à-dire au recul d'une partie de ses éléments.</p>
<div class="encadre"><b>Lien avec l'actualité</b><p>Le blocage du détroit d'Ormuz en 2026 montre la fragilité des chaînes d'approvisionnement mondialisées : voir le dossier et la fiche sur les détroits stratégiques.</p></div>`,
    sources: [lien("Mondialisation", "https://geoconfluences.ens-lyon.fr/glossaire/mondialisation", GC), lien("Globalisation", "https://geoconfluences.ens-lyon.fr/glossaire/globalisation", GC), lien("Glossaire : mondialisation et démondialisation", "https://geoconfluences.ens-lyon.fr/geoconfluences/glossaire?subject=D%C3%A9veloppement%2C+in%C3%A9galit%C3%A9s%2C+richesse+et+pauvret%C3%A9&searchTerm=mondialisation", GC), lien("Maritime (transport)", "https://geoconfluences.ens-lyon.fr/geoconfluences/glossaire?subject=Mobilit%C3%A9s%2C+flux+et+transports&searchTerm=mondialisation", GC)],
    liees: ["les-routes-maritimes", "les-detroits-strategiques"], dossiers: ["detroit-d-ormuz"],
  },
  {
    slug: "la-puissance", titre: "La puissance : hard power et soft power", categorie: "Notions de géopolitique",
    intro: "Qu'est-ce qu'une puissance ? La capacité d'imposer ses choix aux autres, par la force ou par la séduction. Une notion clé des programmes de HGGSP.",
    html: `
<h2>Une définition</h2>
<p>La puissance est la capacité d'un acteur à imposer ses choix aux autres acteurs. Selon le géographe Gérard Dorel, une puissance est un État qui se distingue par son poids territorial, démographique et économique, mais aussi par les moyens dont il dispose pour exercer une influence durable sur toute la planète, en termes économiques, culturels et diplomatiques. Les grandes puissances sont actuellement, en particulier, les États-Unis et la Chine.</p>
<h2>La puissance dure</h2>
<p>On distingue traditionnellement la puissance dure (<i>hard power</i>) de la puissance douce (<i>soft power</i>). La première s'appuie sur la coercition, militaire ou économique : c'est le rapport de rivalité et de négociation entre États.</p>
<h2>La puissance douce</h2>
<p>Le <i>soft power</i> désigne les critères non coercitifs de la puissance, en particulier l'influence culturelle. Le géopolitologue américain Joseph Nye l'a défini en 1990 comme « l'habileté à séduire et à attirer ». Il repose sur l'adhésion volontaire des autres : rendre son modèle légitime pour donner envie de le suivre. Les États-Unis ont ainsi très tôt compris que le cinéma pouvait servir une stratégie d'influence.</p>
<h2>De nouvelles formes</h2>
<p>Le <i>sport power</i> croise diplomatie du sport et puissance douce : un État améliore son image par ses résultats sportifs, l'achat de clubs ou l'organisation de grandes compétitions. Les ressources, comme le blé, peuvent aussi devenir des outils de puissance.</p>
<div class="encadre"><b>Pour l'oral</b><p>Ne confondez pas puissance et pouvoir : la puissance est une capacité, mobilisée ou non, qui peut se projeter hors du territoire d'un acteur ; le pouvoir est effectif mais limité à un champ d'action.</p></div>`,
    sources: [lien("Puissance", "https://geoconfluences.ens-lyon.fr/glossaire/puissance", GC), lien("Soft power (puissance douce)", "https://geoconfluences.ens-lyon.fr/glossaire/soft-power", GC), lien("Sport power", "https://geoconfluences.ens-lyon.fr/glossaire/sport-power", GC), lien("Cinéma et production audiovisuelle : la France dans la mondialisation culturelle", "https://geoconfluences.ens-lyon.fr/informations-scientifiques/dossiers-thematiques/geographie-du-politique/articles/cinema-france-mondialisation", GC), lien("Géopolitique du blé : une céréale dans la mondialisation", "https://geoconfluences.ens-lyon.fr/informations-scientifiques/dossiers-thematiques/geographie-critique-des-ressources/articles/geopolitique-du-ble", GC)],
    liees: ["les-brics", "le-conseil-de-securite"], dossiers: [],
  },
];
