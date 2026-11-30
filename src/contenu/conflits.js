// Les guerres en cours. Règle d'Atlas : contexte, acteurs, enjeux. Jamais de ligne de front ni de « qui contrôle quoi ».
// Point de situation au 30 novembre 2026 ; chaque fait renvoie à sa source (liste blanche). Les actus du jour s'y ajoutent automatiquement.
const F24 = "France 24";
const s = (t, u, d, o = F24) => ({ t, u, d, o });

export const MAJ_CONFLITS = "2026-11-30";

export const CONFLITS = [
  {
    id: "ukraine", titre: "Guerre en Ukraine", pays: ["UKR", "RUS"], lieu: [31.2, 49.0], depuis: "février 2022", statut: "Guerre ouverte, négociations en cours", fil: "ukraine",
    resume: "La Russie et l'Ukraine sont en guerre depuis plus de quatre ans. Des pourparlers sous médiation américaine ont repris en novembre 2026, avec les Européens désormais associés.",
    sections: [
      ["Ce qui se passe", "La guerre oppose depuis plus de quatre ans la Russie à l'Ukraine [1]. Le 10 novembre 2026, des négociateurs ukrainiens, russes et américains se sont retrouvés à Abu Dhabi pour leurs premiers pourparlers à trois depuis plus de neuf mois [2]. Les frappes continuent pendant les discussions : Kiev a accusé Moscou, début novembre, de « torpiller tout progrès vers la paix » après une frappe qui a tué au moins 29 personnes [3]."],
      ["Les acteurs", "Washington mène la médiation, avec les émissaires Steve Witkoff et Jared Kushner [4]. Le 16 novembre, des négociateurs choisis par les Européens (Allemagne, France, Italie, Pologne, Royaume-Uni, Union européenne) ont rejoint pour la première fois les discussions avec les Ukrainiens et les Américains [5]."],
      ["Les enjeux", "Les discussions portent sur la sécurité d'après-guerre, la désescalade et les prochaines étapes vers la paix, selon l'émissaire américain [3]. Kiev subit des pressions sur des concessions territoriales [2]. Pour l'Europe, l'enjeu est de ne pas voir sa propre sécurité négociée sans elle : Washington évoque un « nouveau » cadre de sécurité incluant l'Europe [1]."],
      ["À suivre", "La prochaine réunion des négociations, où les Européens doivent être présents selon Volodymyr Zelensky [4]. Le conflit déborde aussi : fin novembre, Kiev a dû assurer n'avoir « aucune intention d'étendre la guerre » à la Libye après une attaque contre des navires russes près de Benghazi [6]."],
    ],
    sources: [
      s("Pourparlers Ukraine-Russie : une première journée « constructive »", "https://www.france24.com/fr/europe/20261110-en-direct-ukraine-russie-negociations-directes-abu-dhabi-%C3%A9mirats-witkoff-kushner", "10/11/2026"),
      s("First day of Ukraine-Russia talks 'constructive and quite substantive'", "https://www.france24.com/en/europe/20261110-live-ukraine-russia-and-us-to-resume-peace-talks-in-abu-dhabi", "10/11/2026"),
      s("Torpiller tout « progrès vers la paix » : Kiev accuse Moscou", "https://www.france24.com/fr/europe/20261103-torpiller-tout-progr%C3%A8s-vers-la-paix-kiev-accuse-moscou-apr%C3%A8s-de-nouvelles-frappes-meurtri%C3%A8res", "03/11/2026"),
      s("Zelensky affirme que l'Europe sera à la table des « prochaines » négociations", "https://www.france24.com/fr/europe/20261112-en-direct-ukraine-russie-emissaires-americains-rencontre-vladimir-poutine-volodymyr-zelensky", "12/11/2026"),
      s("Des négociateurs européens ont rejoint les pourparlers", "https://www.france24.com/fr/europe/20261116-des-n%C3%A9gociateurs-europ%C3%A9ens-ont-rejoint-les-pourparlers-avec-les-%C3%A9tats-unis-et-l-ukraine", "16/11/2026"),
      s("L'Ukraine assure n'avoir « aucune intention d'étendre la guerre » à la Libye", "https://france24.com/fr/europe/20261126-en-direct-ukraine-russie-ue-sommet-aide-zelensky-poutine", "26/11/2026"),
    ],
  },
  {
    id: "iran", titre: "Guerre entre les États-Unis, Israël et l'Iran", pays: ["IRN", "USA", "ISR"], zone: ["IRN", "ISR"], lieu: [53.7, 32.4], depuis: "février 2026", statut: "Trêve fragile, frappes ponctuelles, négociations", fil: "iran-golfe",
    resume: "Déclenchée fin février 2026 par une attaque israélo-américaine contre l'Iran, la guerre a bloqué le détroit d'Ormuz. Des négociations indirectes, sous médiation du Qatar, se poursuivent malgré des frappes.",
    sections: [
      ["Ce qui se passe", "La guerre a été déclenchée il y a plus de huit mois par une attaque israélo-américaine contre l'Iran [1]. Début novembre 2026, Donald Trump a confirmé des frappes américaines en Iran, sur l'île de Qeshm, dans le détroit d'Ormuz ; le président iranien a averti qu'une reprise des hostilités ne profiterait « à personne » [1]."],
      ["Les acteurs", "Le Qatar est le principal médiateur : il assure que les deux parties restent engagées dans la négociation [1]. Le 10 novembre, son Premier ministre a rejoint à Paris des discussions sur l'Iran avec des ministres européens et saoudien, en marge du G7 [2]."],
      ["Les enjeux", "Le détroit d'Ormuz, par où transite une grande partie du pétrole mondial : Téhéran propose de le rouvrir à des conditions strictes [3]. Donald Trump a déclaré qu'un accord « pourrait arriver » [3]."],
      ["À suivre", "Les négociations indirectes et la réouverture d'Ormuz. Le dossier complet d'Atlas explique pourquoi ce détroit compte autant."],
    ],
    dossier: "detroit-d-ormuz",
    sources: [
      s("Trump confirme des frappes sur une île iranienne", "https://www.france24.com/fr/info-en-continu/20261103-des-m%C3%A9dias-am%C3%A9ricains-font-%C3%A9tat-de-frappes-limit%C3%A9es-sur-l-iran-le-qatar-continue-d-esp%C3%A9rer-un-accord", "03/11/2026"),
      s("Qatar PM joins G7 talks on Iran after Trump meeting", "https://www.france24.com/en/live-news/20261110-qatar-pm-joins-g7-talks-on-iran-after-trump-meeting-paris", "10/11/2026"),
      s("Trump says deal with Tehran 'could happen' amid 'intensive' talks", "https://www.france24.com/en/middle-east/20261102-iran-engages-us-in-intensive-negotiations-to-avert-fresh-war-outbreak", "02/11/2026"),
    ],
  },
  {
    id: "gaza", titre: "Guerre à Gaza", pays: ["PSE", "ISR"], lieu: [34.4, 31.45], depuis: "octobre 2023", statut: "Cessez-le-feu fragile depuis octobre 2025", fil: "proche-orient",
    resume: "Un cessez-le-feu promu par Donald Trump est en vigueur depuis octobre 2025, mais il est régulièrement violé. Israël vient d'autoriser le déploiement d'une force internationale de stabilisation.",
    sections: [
      ["Ce qui se passe", "Le 29 novembre 2026, Israël a autorisé un « premier déploiement pilote » de la Force internationale de stabilisation (ISF), prévue par l'accord de cessez-le-feu d'octobre 2025 [1]. Le cessez-le-feu reste fragile : le 18 novembre, l'armée israélienne a lancé une opération terrestre dans le centre de la bande de Gaza, en visant selon elle « des infrastructures du Hamas » [2]."],
      ["Les acteurs", "Israël, le Hamas et le « Conseil de paix », l'organe qui supervise le plan américain [3]. Selon le ministre israélien des Affaires étrangères, le premier déploiement sera composé de militaires marocains et ougandais [3]."],
      ["Les enjeux", "Le plan prévoit un retrait progressif de l'armée israélienne, ce qu'Israël refuse avant le désarmement complet du Hamas [1]. Le ministre israélien de la Défense a menacé de déplacer un million de Palestiniens à l'intérieur de la bande de Gaza si le Hamas ne rendait pas ses armes [4]."],
      ["À suivre", "Le désarmement du Hamas, le déploiement de la force internationale, et la formation du prochain gouvernement israélien (voir la couche Élections)."],
    ],
    sources: [
      s("Israël autorise le déploiement à Gaza de la force de stabilisation", "https://www.france24.com/fr/moyen-orient/20261129-isra%C3%ABl-autorise-le-d%C3%A9ploiement-%C3%A0-gaza-de-la-force-de-stabilisation-pr%C3%A9vue-par-le-cessez-le-feu", "29/11/2026"),
      s("L'armée israélienne lance une incursion terrestre dans la bande de Gaza", "https://www.france24.com/fr/moyen-orient/20261118-isra%C3%ABl-lance-une-nouvelle-op%C3%A9ration-militaire-dans-la-bande-de-gaza", "18/11/2026"),
      s("Moyen-Orient en direct (30 novembre 2026)", "https://www.france24.com/fr/moyen-orient/20261130-moyen-orient-en-direct-forces-saoudiennes-houthis-echangent-frappes-yemen-israel-liban-iran", "30/11/2026"),
      s("Gaza : Israël menace de déplacer un million de Palestiniens", "https://www.france24.com/fr/moyen-orient/20261126-gaza-isra%C3%ABl-menace-de-d%C3%A9placer-un-million-de-palestiniens-si-le-hamas-ne-d%C3%A9sarme-pas", "26/11/2026"),
    ],
  },
  {
    id: "liban", titre: "Israël et le Hezbollah au Liban", pays: ["LBN", "ISR"], lieu: [35.6, 33.5], depuis: "mars 2026 (nouvelle phase)", statut: "Cessez-le-feu violé", fil: "proche-orient",
    resume: "Entré dans la guerre en solidarité avec l'Iran en mars 2026, le Hezbollah subit des frappes israéliennes qui se poursuivent malgré le cessez-le-feu.",
    sections: [
      ["Ce qui se passe", "Le 2 mars 2026, le Hezbollah a tiré des missiles et des drones vers Israël « en solidarité avec l'Iran » ; Israël a riposté par des frappes à travers le Liban [1]. Le 8 avril, Israël a mené sa « plus grande frappe coordonnée » contre le Hezbollah, qui a fait 182 morts selon le ministère libanais de la Santé [2]."],
      ["Où en est-on", "Malgré le cessez-le-feu, les frappes continuent : début septembre 2026, des frappes israéliennes ont fait 12 morts dans un village du sud du Liban, et Israël a affirmé qu'il continuerait à viser le Hezbollah [3]. Le président libanais Joseph Aoun a demandé à Washington de « faire cesser » ces attaques [3]."],
      ["Les enjeux", "Le désarmement du Hezbollah, groupe armé pro-iranien, et la souveraineté du Liban : ce front est directement lié à la guerre avec l'Iran [2]."],
    ],
    sources: [
      s("Liban : après l'Iran, Israël vise « des cibles » du Hezbollah", "https://www.france24.com/fr/moyen-orient/20260302-guerre-au-moyen-orient-isra%C3%ABl-frappe-le-liban-et-vise-des-cibles-du-hezbollah", "02/03/2026"),
      s("Israël bombarde le Liban et fragilise la trêve avec l'Iran", "https://www.france24.com/fr/moyen-orient/20260408-guerre-moyen-orient-israel-bombarde-liban-fragilise-treve-iran", "08/04/2026"),
      s("Israël mène des frappes meurtrières sur un village du sud du Liban", "https://www.france24.com/fr/moyen-orient/20260907-en-direct-israel-ordonne-evacuations-sud-liban-avant-frappes-etats-unis-iran-hezbollah", "07/09/2026"),
    ],
  },
  {
    id: "yemen", titre: "Guerre au Yémen", pays: ["YEM", "SAU"], lieu: [44.2, 15.4], depuis: "2014", statut: "Escalade entre les Houthis et l'Arabie saoudite",
    resume: "Les Houthis pro-iraniens et la coalition menée par l'Arabie saoudite échangent des frappes de plus en plus intenses ; l'armée yéménite dit les Houthis prêts à attaquer Aden.",
    sections: [
      ["Ce qui se passe", "La coalition menée par Riyad, qui soutient le gouvernement yéménite, a frappé le port de Hodeïda, l'un des principaux du pays, tenu par les Houthis [1]. Les Houthis ont revendiqué début novembre des frappes contre le quartier d'affaires de Riyad, où une tour d'Aramco a été endommagée selon des témoins [2]."],
      ["Les acteurs", "Les Houthis, mouvement armé pro-iranien ; le gouvernement reconnu par la communauté internationale, qui siège à Aden ; l'Arabie saoudite et sa coalition [3]."],
      ["Les enjeux", "Selon l'armée yéménite, les Houthis s'apprêtaient fin novembre à attaquer Aden [3]. Les Houthis menacent les ports saoudiens de la mer Rouge, dont Jeddah [1] : une route maritime majeure."],
    ],
    sources: [
      s("Au Yémen, l'Arabie saoudite attaque Hodeïda, les Houthis menacent de représailles", "https://www.france24.com/fr/moyen-orient/20261125-yemen-arabie-saoudite-attaque-hodeida-houthis-menacent-represailles", "25/11/2026"),
      s("Les Houthis revendiquent des frappes contre le quartier d'affaires de Riyad", "https://www.france24.com/fr/moyen-orient/20261108-arabie-saoudite-les-houthis-revendiquent-des-frappes-contre-le-quartier-d-affaires-de-riyad", "08/11/2026"),
      s("Yémen : les Houthis « prêts à attaquer » la ville d'Aden, selon l'armée", "https://www.france24.com/fr/moyen-orient/20261124-yemen-houthis-deplorent-25-morts-disparus-frappes-saoudiennes", "24/11/2026"),
    ],
  },
  {
    id: "soudan", titre: "Guerre au Soudan", pays: ["SDN"], lieu: [30.2, 13.5], depuis: "avril 2023", statut: "Guerre ouverte",
    resume: "L'armée du général Al-Burhan et les paramilitaires des Forces de soutien rapide (FSR) s'affrontent depuis avril 2023, dans ce que France 24 décrit comme la plus grave crise humanitaire au monde.",
    sections: [
      ["Ce qui se passe", "La guerre oppose l'armée dirigée par le général Al-Burhan aux paramilitaires des Forces de soutien rapide menés par Hemedti [1]. Elle a fait des centaines de milliers de morts et 12 millions de déplacés [1]. La guerre des drones s'intensifie : le 22 novembre 2026, des frappes ont touché des habitations et un bâtiment de l'ONU à Khartoum [2]."],
      ["Les acteurs", "L'armée et les FSR, d'anciens alliés qui ont fait dérailler la transition démocratique [3]. L'armée accuse l'Éthiopie voisine d'être responsable des frappes du 22 novembre [2]."],
      ["Les enjeux", "Les civils paient le plus lourd tribut : une frappe de drone attribuée à l'armée sur un marché d'Abyei, zone frontalière riche en pétrole, a fait au moins 153 morts en octobre [4]. La guerre risque de s'étendre à la région."],
    ],
    sources: [
      s("1000 jours de guerre au Soudan", "https://www.france24.com/fr/%C3%A9missions/journal-de-l-afrique/20260110-1000-jours-de-guerre-au-soudan-le-conflit-s-enlise-et-les-civils-paient-un-lourd-tribut", "10/01/2026"),
      s("Des frappes de drones imputées à l'Éthiopie ciblent la capitale soudanaise", "https://www.france24.com/fr/afrique/20261122-des-frappes-de-drones-imput%C3%A9es-%C3%A0-l-%C3%A9thiopie-touchent-des-habitations-%C3%A0-khartoum", "22/11/2026"),
      s("Au Caire, le groupe qui a mis en musique la révolution soudanaise à nouveau réuni", "https://www.france24.com/fr/info-en-continu/20261115-au-caire-le-groupe-qui-a-mis-en-musique-la-r%C3%A9volution-soudanaise-%C3%A0-nouveau-r%C3%A9uni", "15/11/2026"),
      s("Soudan : une nouvelle attaque sur un marché fait au moins 153 morts", "https://www.france24.com/fr/afrique/20261020-soudan-une-nouvelle-attaque-sur-un-march%C3%A9-fait-au-moins-153-morts-dans-la-zone-frontali%C3%A8re", "20/10/2026"),
    ],
  },
  {
    id: "rdc", titre: "Conflit dans l'est de la RD Congo", pays: ["COD", "RWA"], zone: ["COD"], lieu: [29.0, -1.6], depuis: "plus de trente ans (nouvelle phase en 2025)", statut: "Conflit armé",
    resume: "La rébellion AFC/M23, soutenue par le Rwanda selon Kinshasa et Washington, a rejoint un nouveau front mené par l'ancien président Joseph Kabila.",
    sections: [
      ["Ce qui se passe", "Le 12 octobre 2026, l'ancien président Joseph Kabila a pris la tête du Front pour la refondation de la nation (FRN), qui réunit l'AFC et le M23, la coalition rebelle soutenue par Kigali [1]. Le 29 octobre, les États-Unis ont sanctionné le ministère rwandais de la Défense pour son soutien présumé au M23 et exigé le retrait des troupes rwandaises [2]."],
      ["Les acteurs", "Kinshasa et le président Félix Tshisekedi ; le FRN de Joseph Kabila ; le Rwanda, que la ministre congolaise des Affaires étrangères présente comme « le véritable chef » des rebelles [1]. L'armée ougandaise, déployée en soutien de l'armée congolaise, est en froid avec Kinshasa [3]."],
      ["Les enjeux", "L'autorité de l'État congolais dans l'Est et les ressources minières de la région ; la crise humanitaire, aggravée par une épidémie d'Ebola selon l'ONU [4]."],
    ],
    sources: [
      s("RDC : « C'est Kagame le véritable chef » des rebelles, selon la cheffe de la diplomatie", "https://www.france24.com/fr/%C3%A9missions/en-t%C3%AAte-%C3%A0-t%C3%AAte/20261111-exclusif-rdc-entretien-ministre-affaires-etrangeres-paul-kagame-v%C3%A9ritable-chef-des-rebelles-kabila-frn-fdlr", "11/11/2026"),
      s("Washington sanctionne le ministère rwandais de la Défense", "https://www.france24.com/fr/vid%C3%A9o/20261029-rd-congo-washington-sanctionne-le-minist%C3%A8re-rwandais-de-la-d%C3%A9fense-pour-son-soutien-au-m23", "29/10/2026"),
      s("RD Congo : le ton monte entre Kinshasa et l'armée ougandaise", "https://www.france24.com/fr/afrique/20261127-rd-congo-ton-monte-entre-kinshasa-arm%C3%A9e-ougandaise-d%C3%A9ploy%C3%A9e-est-lubero-nord-kivu", "27/11/2026"),
      s("Les conflits et El Niño aggravent la faim, alerte l'ONU", "https://france24.com/fr/info-en-continu/20261127-les-conflits-et-el-ni%C3%B1o-aggravent-la-faim-alerte-l-onu", "27/11/2026"),
    ],
  },
  {
    id: "sahel", titre: "Jihadisme au Sahel", pays: ["MLI", "BFA", "NER"], lieu: [-1.5, 15.5], depuis: "2012", statut: "Insurrection jihadiste",
    resume: "Au Mali, au Burkina Faso et au Niger, les groupes jihadistes liés à al-Qaïda et à l'État islamique gagnent du terrain face aux juntes militaires.",
    sections: [
      ["Ce qui se passe", "Fin avril 2026, le JNIM, lié à al-Qaïda, et les rebelles touareg du FLA ont mené au Mali une offensive coordonnée sans précédent depuis 2012 ; le ministre de la Défense Sadio Camara a été tué [1]. Fin novembre, le JNIM a imposé un blocus à Tonka, dans la région de Tombouctou, en réaction à l'installation de l'armée malienne et de ses partenaires russes de l'Africa Corps [2]."],
      ["Les acteurs", "Les juntes militaires ; le JNIM ; l'État islamique au Sahel, qui affronte le JNIM à cheval sur le Mali, le Burkina Faso et le Niger, avec des combats encore plus violents depuis septembre [3]."],
      ["Les enjeux", "La survie des régimes militaires, la sécurité des civils et l'extension vers les pays côtiers : le JNIM multiplie les incursions dans le nord du Bénin [3]."],
    ],
    sources: [
      s("Alliance Jnim-FLA, junte fragilisée : que se passe-t-il au Mali ?", "https://www.france24.com/fr/afrique/20260427-mali-alliance-jnim-fla-junte-fragilisee-depart-mercenaires-russes-iafrica-corps-touareg-jihadistes", "27/04/2026"),
      s("Mali : les jihadistes du Jnim somment les habitants de Tonka de partir", "https://www.france24.com/fr/vid%C3%A9o/20261126-mali-les-jihadistes-du-jnim-somment-les-habitants-de-tonka-de-partir", "26/11/2026"),
      s("Au Sahel, la guerre entre groupes djihadistes rivaux s'intensifie", "https://www.france24.com/fr/%C3%A9missions/le-rendez-vous-afrique/20261103-sahel-la-guerre-entre-djihadistes-s-intensifie", "03/11/2026"),
    ],
  },
  {
    id: "birmanie", titre: "Guerre civile en Birmanie", pays: ["MMR"], lieu: [96.0, 21.0], depuis: "février 2021", statut: "Guerre civile",
    resume: "Depuis le coup d'État de 2021, la junte combat une large rébellion. Son chef, Min Aung Hlaing, est devenu président en avril 2026.",
    sections: [
      ["Ce qui se passe", "La guerre civile qui a suivi le renversement du gouvernement élu d'Aung San Suu Kyi a fait plus de 100 000 morts, selon l'ONG Acled [1]. Le 29 novembre 2026, des frappes de la junte ont fait une cinquantaine de morts selon les estimations hautes [1]."],
      ["Les acteurs", "La junte, dont le chef Min Aung Hlaing a été élu président par le Parlement le 3 avril 2026 [2] ; les groupes rebelles, dont les Forces de défense populaire (FDP) [1]."],
      ["Les enjeux", "La junte a lancé une nouvelle offensive pour reconquérir l'État de Rakhine, avec des bombardements contre les civils [3]."],
    ],
    sources: [
      s("En Birmanie, cinquante personnes tuées dans des frappes de la junte militaire", "https://www.france24.com/fr/asie-pacifique/20261129-cinquante-personnes-tu%C3%A9es-dans-des-frappes-de-la-junte-militaire-en-birmanie", "29/11/2026"),
      s("En Birmanie, le chef de la junte Min Aung Hlaing devient président", "https://www.france24.com/fr/asie-pacifique/20260403-birmanie-chef-junte-min-aung-hlaing-%C3%A9lu-pr%C3%A9sident", "03/04/2026"),
      s("Birmanie : les civils sous les feux de la junte militaire", "https://www.france24.com/fr/asie-pacifique/20261105-birmanie-les-civils-sous-les-feux-de-la-junte-militaire", "05/11/2026"),
    ],
  },
  {
    id: "haiti", titre: "Haïti face aux gangs", pays: ["HTI"], lieu: [-72.3, 18.6], depuis: "plusieurs années", statut: "Violences armées, offensive contre les gangs",
    resume: "Les gangs contrôlent une grande partie de la capitale. Depuis fin octobre 2026, plus de 2 000 soldats du Salvador mènent l'offensive avec la police haïtienne.",
    sections: [
      ["Ce qui se passe", "Le président du Salvador, Nayib Bukele, a déployé plus de 2 000 militaires en Haïti fin octobre 2026 [1]. Le 19 novembre, la police haïtienne a annoncé avoir tué 34 membres d'un gang lors d'une opération à Port-au-Prince [2]."],
      ["Les acteurs", "Les gangs, dont 400 Mawozo [1] ; la police nationale haïtienne, appuyée par une force de sécurité privée [2] ; les soldats salvadoriens, soutenus par des milliers de manifestants à Port-au-Prince [3]."],
      ["Les enjeux", "La violence des gangs a provoqué le déplacement de 1,5 million de personnes selon l'ONU [4]. Elle a aussi fait reporter sine die les élections prévues en décembre (voir la couche Élections)."],
    ],
    sources: [
      s("Haïti : le président du Salvador Nayib Bukele mène l'offensive contre les gangs", "https://www.france24.com/fr/am%C3%A9riques/20261111-haiti-president-salvador-nayib-bukele-offensive-contre-gangs-400-mawozo", "11/11/2026"),
      s("La police d'Haïti dit avoir tué 34 membres de gang à Port-au-Prince", "https://www.france24.com/fr/am%C3%A9riques/20261119-haiti-police-tue-34-membres-gang-port-au-prince-ti-lapli", "19/11/2026"),
      s("« Merci Bukele » : habitants et gouvernement demandent au Salvador de continuer", "https://www.france24.com/fr/am%C3%A9riques/20261118-haiti-manifestation-soutien-soldats-salvador-nayib-bukele-gangs", "18/11/2026"),
      s("Les conflits et El Niño aggravent la faim, alerte l'ONU", "https://france24.com/fr/info-en-continu/20261127-les-conflits-et-el-ni%C3%B1o-aggravent-la-faim-alerte-l-onu", "27/11/2026"),
    ],
  },
];
export const CONFLIT_PAR_ID = Object.fromEntries(CONFLITS.map((c) => [c.id, c]));
