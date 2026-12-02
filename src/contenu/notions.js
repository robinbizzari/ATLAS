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
  {
    slug: "l-onu", titre: "L'ONU : à quoi servent les Nations unies ?", categorie: "Institutions internationales",
    intro: "Fondée en 1945 par 51 États, l'Organisation des Nations unies en compte aujourd'hui 193. Elle est d'abord un forum où tous les pays du monde peuvent se parler, et un ensemble d'agences bien plus large que le seul Conseil de sécurité.",
    html: `
<h2>Une organisation née de la guerre</h2>
<p>La Charte des Nations unies a été élaborée progressivement de 1941 à 1945, pendant que se poursuivait la guerre contre les puissances de l'Axe. Au printemps 1945, les représentants de 50 pays se réunissent à San Francisco pour l'adopter ; elle est signée le 25 juin 1945. Elle succède à la Société des Nations (SDN), qui n'avait pas empêché la Seconde Guerre mondiale. Son premier objectif est le maintien de la paix et de la sécurité internationales.</p>
<h2>Six organes principaux</h2>
<p>Les organes principaux, établis dès 1945, sont l'Assemblée générale, le Conseil de sécurité, le Conseil économique et social (ECOSOC), le Conseil de tutelle, la Cour internationale de Justice et le Secrétariat. Le siège est à New York.</p>
<p><b>L'Assemblée générale</b> réunit les 193 États membres (51 à l'origine), et chacun y dispose d'une voix, quelle que soit sa taille. C'est là que s'élaborent les politiques des Nations unies ; elle siège en session ordinaire de septembre à décembre et vote le budget. Ses résolutions sont des recommandations : elles n'obligent pas les États. <b>Le Conseil de sécurité</b>, lui, compte cinq membres permanents dotés d'un droit de veto et dix membres élus pour deux ans ; c'est le seul organe dont les décisions s'imposent.</p>
<h2>Le Secrétaire général</h2>
<p>Chef de l'administration, le Secrétaire général est nommé par l'Assemblée générale, sur recommandation du Conseil de sécurité, pour un mandat renouvelable de cinq ans. Neuf personnes ont occupé le poste. Le Portugais António Guterres l'exerce depuis le 1er janvier 2017 et a été reconduit en 2021. La recommandation du Conseil signifie qu'aucun candidat ne peut passer contre l'avis d'un membre permanent.</p>
<h2>Bien plus qu'un Conseil bloqué</h2>
<p>Le « système des Nations unies » regroupe aussi de nombreux programmes, fonds et institutions spécialisées (alimentation, santé, réfugiés, développement…), chacun avec sa direction, son budget et ses États membres. La Banque mondiale et le FMI en font partie, avec un fonctionnement propre.</p>
<div class="encadre"><b>Pour l'oral</b><p>Face à « L'ONU sert-elle encore à quelque chose ? », distinguez trois ONU : le forum universel (l'Assemblée générale, où tous les États parlent d'égal à égal), le Conseil de sécurité (efficace seulement quand les cinq permanents s'entendent) et les agences, qui agissent au quotidien sur le terrain.</p></div>`,
    sources: [lien("À propos de l'ONU", "https://www.un.org/fr/about-un/", "Nations unies"), lien("Quelle est la fonction de l'ONU ?", "https://www.vie-publique.fr/fiches/38163-quelle-est-la-fonction-de-lonu", VP), lien("Quels sont les organes principaux de l'ONU ?", "https://www.vie-publique.fr/fiches/38164-quels-sont-les-organes-principaux-de-lonu", VP), lien("Fonctionnement de l'Assemblée générale", "https://www.un.org/fr/ga/index.shtml", "Nations unies")],
    liees: ["le-conseil-de-securite", "le-fmi-et-la-banque-mondiale"], dossiers: [],
  },
  {
    slug: "le-g7-et-le-g20", titre: "G7 et G20 : les clubs des grandes économies", categorie: "Institutions internationales",
    intro: "Ni traité, ni siège, ni secrétariat permanent : le G7 et le G20 sont des forums informels où les dirigeants des grandes économies se parlent chaque année. Leurs déclarations n'obligent personne, mais elles orientent l'agenda mondial.",
    html: `
<h2>Le G7, né des crises des années 1970</h2>
<p>Après la fin du système monétaire de Bretton Woods (1971) et le premier choc pétrolier (1973), un premier sommet se tient à Rambouillet en 1975. Il réunit six États : les États-Unis, la France, l'Italie, le Japon, la République fédérale d'Allemagne et le Royaume-Uni. Le Canada les rejoint l'année suivante : le « Groupe des 7 » est né. L'Union européenne est associée à ses travaux depuis 1977.</p>
<h2>Du G8 au retour du G7</h2>
<p>En 1998, la Russie est intégrée : on parle alors de G8. Elle en est exclue en 2014, après l'annexion de la Crimée. Le G7 est redevenu un club de démocraties occidentales riches, qui traite de plus en plus de questions politiques et de sécurité.</p>
<h2>Le G20, pour représenter les émergents</h2>
<p>Le G20 apparaît en 1999, sur fond de crise financière en Asie, d'abord comme une réunion des ministres des Finances et des gouverneurs de banques centrales, créée en marge d'une réunion du G7. Il réunit le G7, l'Union européenne et des économies émergentes comme la Chine, l'Inde, le Brésil, l'Arabie saoudite ou l'Afrique du Sud. L'Union africaine en est devenue membre à part entière en 2023. En 2025, l'Afrique du Sud a été le premier pays africain à le présider ; en 2026, ce sont les États-Unis, pour la troisième fois.</p>
<h2>Que valent leurs décisions ?</h2>
<p>À l'issue des sommets, les participants publient des déclarations communes sans obligation juridique. Leur force tient au format restreint, qui permet aux dirigeants de se parler directement, et au poids économique des pays réunis, qui peuvent ensuite traduire leurs engagements dans d'autres enceintes (FMI, OCDE…).</p>
<div class="encadre"><b>À retenir</b><p>Le G7 est un club homogène d'économies occidentales ; le G20 reflète un monde devenu multipolaire. Les BRICS sont un autre club, sans les Occidentaux. Comparer ces trois formats est une bonne entrée pour parler de la « gouvernance mondiale ».</p></div>`,
    sources: [lien("G7, G8, G20… à quoi servent les sommets et les forums économiques mondiaux ?", "https://www.vie-publique.fr/fiches/38318-g7-g8-g20-les-forums-economiques-mondiaux", VP), lien("Vidéo : G7, G20, les sommets économiques mondiaux", "https://www.vie-publique.fr/video/280362-video-g7-g20-les-sommets-economiques-mondiaux", VP), lien("Les grands forums de discussion internationaux : le G7 et le G20", "https://www.banque-france.fr/page-sommaire/relations-internationales", "Banque de France"), lien("L'action de la France au sein du G20", "https://www.diplomatie.gouv.fr/fr/le-ministere-en-action/contribuer-a-une-mondialisation-durable-et-equilibree/sommets-et-enjeux-globaux/l-action-de-la-france-au-sein-du-g20", "Ministère de l'Europe et des Affaires étrangères")],
    liees: ["les-brics", "la-mondialisation"], dossiers: [],
  },
  {
    slug: "le-fmi-et-la-banque-mondiale", titre: "Le FMI et la Banque mondiale", categorie: "Institutions internationales",
    intro: "Créés ensemble à Bretton Woods en 1944, le Fonds monétaire international et la Banque mondiale ont des missions complémentaires : la stabilité financière pour l'un, le développement pour l'autre. Leurs conditions d'aide restent très contestées.",
    html: `
<h2>Deux jumeaux de Bretton Woods</h2>
<p>Les deux institutions naissent lors de la conférence de Bretton Woods, en 1944. La Banque mondiale doit financer la reconstruction des pays dévastés par la Seconde Guerre mondiale. Le FMI doit garantir la stabilité des taux de change entre les monnaies. Toutes deux sont des institutions spécialisées des Nations unies.</p>
<h2>Le FMI, pompier des crises</h2>
<p>En 1971, les États-Unis mettent fin à la convertibilité du dollar en or : c'est la fin des changes fixes, et la mission initiale du FMI devient caduque. Il se reconvertit dans la surveillance des équilibres économiques et dans l'aide aux pays en crise. Pendant la crise de la dette des années 1980, il élabore avec la Banque mondiale des « programmes d'ajustement structurel » pour les pays en difficulté.</p>
<p>Ses aides sont conditionnées à des réformes (réduction des dépenses publiques, privatisations…). Des économistes comme Joseph Stiglitz l'accusent d'imposer des politiques qui aggravent les crises sociales.</p>
<h2>La Banque mondiale, du béton au développement</h2>
<p>Avec le redressement de l'Europe et la décolonisation, la Banque mondiale se tourne vers les pays pauvres. En 1960 est créée l'Association internationale de développement (AID), chargée d'aider les pays les plus pauvres, en particulier ceux récemment décolonisés. La Banque emprunte sur les marchés financiers pour prêter aux États ; on la qualifie aussi de « banque de savoir », pour ses études et ses données.</p>
<h2>Qui décide ?</h2>
<p>Chaque institution a un conseil des gouverneurs où siègent tous les États membres (190 pour le FMI) et qui se réunit une fois par an. Les voix y dépendent de la contribution financière de chaque pays : les États-Unis sont le premier actionnaire. Par un accord tacite, la Banque mondiale est présidée par un Américain et le FMI dirigé par un Européen depuis l'origine, ce que les pays émergents contestent.</p>
<div class="encadre"><b>Pour l'oral</b><p>Ces institutions illustrent une gouvernance mondiale pensée en 1944 par les vainqueurs de la guerre. La revendication des pays émergents d'y peser davantage explique en partie la création d'institutions concurrentes par les BRICS.</p></div>`,
    sources: [lien("Quelles sont les missions du FMI ?", "https://www.vie-publique.fr/fiches/38289-quelles-sont-les-missions-du-fonds-monetaire-international-fmi", VP), lien("Comment le FMI est-il organisé ?", "https://www.vie-publique.fr/fiches/38296-comment-le-fmi-est-il-organise", VP), lien("Comment la Banque mondiale a-t-elle évolué depuis sa création ?", "https://www.vie-publique.fr/fiches/38309-comment-la-banque-mondiale-t-elle-evolue-depuis-sa-creation", VP), lien("Comment la Banque mondiale fonctionne-t-elle ?", "https://www.vie-publique.fr/node/38310", VP), lien("Le Groupe de la Banque mondiale et le FMI", "https://www.banquemondiale.org/fr/about/history/the-world-bank-group-and-the-imf", "Banque mondiale")],
    liees: ["l-onu", "les-brics"], dossiers: [],
  },
  {
    slug: "l-indo-pacifique", titre: "L'Indo-Pacifique", categorie: "Notions de géopolitique",
    intro: "Des côtes de l'Afrique de l'Est jusqu'au Pacifique : en une quinzaine d'années, l'« Indo-Pacifique » s'est imposé dans le vocabulaire des diplomaties. Derrière ce mot, une même préoccupation : la montée en puissance de la Chine.",
    html: `
<h2>Un espace maritime aux contours flous</h2>
<p>L'Indo-Pacifique désigne un vaste espace à dominante maritime couvrant les océans Indien et Pacifique. Ses limites restent floues, entre l'Afrique de l'Est et le continent américain, et varient selon les pays qui l'emploient. C'est moins une région objective qu'une manière de regarder le monde : relier deux océans que l'on pensait séparément.</p>
<h2>Une notion japonaise, puis mondiale</h2>
<p>Le mot existait au XIXe siècle chez des savants européens. Sa reprise politique date de 2007, à l'initiative du Premier ministre japonais Shinzō Abe, pour souligner la convergence des intérêts indiens et japonais en matière de sécurité maritime. Après le Japon, l'Australie et l'Inde, les États-Unis adoptent une stratégie indo-pacifique en 2017, suivis par la France, plusieurs pays européens, l'Union européenne, la Corée du Sud puis le Canada.</p>
<h2>Des flux à protéger</h2>
<p>L'Indo-Pacifique est d'abord un espace de flux, au cœur de la mondialisation : routes maritimes, câbles, détroits comme celui de Malacca, qui relie les deux océans. Le centre de gravité de l'économie mondiale s'est déplacé de l'Atlantique vers cette zone.</p>
<h2>Contenir ou intégrer la Chine ?</h2>
<p>La plupart des stratégies indo-pacifiques répondent à l'affirmation de la Chine en mer. Mais toutes ne visent pas la même chose : certaines cherchent surtout à contrer son influence, d'autres défendent un espace « libre et ouvert » qui l'inclut. La France se présente comme une puissance indo-pacifique grâce à ses territoires d'outre-mer (La Réunion, Mayotte, Nouvelle-Calédonie, Polynésie française).</p>
<div class="encadre"><b>Pour l'oral</b><p>Un bon réflexe : montrer qu'un nom de région est une construction politique. Parler d'« Asie-Pacifique » ou d'« Indo-Pacifique », ce n'est pas décrire la même carte, ni défendre les mêmes intérêts.</p></div>`,
    sources: [lien("L'Indo-Pacifique, des visions plurielles entre convergences et dissonances", "https://www.iris-france.org/ris/lindo-pacifique-des-visions-plurielles-entre-convergences-et-dissonances/", "IRIS"), lien("Indo-Pacifique : un même concept, des approches différenciées", "https://www.iris-france.org/ris/indo-pacifique-un-meme-concept-des-approches-differenciees/", "IRIS"), lien("The Indopacific Space, a Geopolitical Concept with Varying Geometry", "https://geoconfluences.ens-lyon.fr/programmes/dnl/dnl-hg-anglais/indopacific-space-geopolitics", GC)],
    liees: ["la-puissance", "la-mondialisation"], dossiers: [],
  },
];
