// Élections à suivre. Point au 30 novembre 2026, sources de la liste blanche ; les actus du jour s'y ajoutent automatiquement.
// « Qui devrait gagner » = ce que disent les sondages cités par nos sources, jamais un pronostic d'Atlas.
const F24 = "France 24";
const s = (t, u, d, o = F24) => ({ t, u, d, o });

export const ELECTIONS = [
  {
    id: "gambie-2026", pays: "GMB", titre: "Présidentielle en Gambie", date: "2026-12", dateTexte: "décembre 2026", lieu: [-16.6, 13.45], type: "Présidentielle",
    resume: "Le président Adama Barrow brigue un troisième mandat face à quatre autres candidats validés par la commission électorale.",
    candidats: [["Adama Barrow", "président sortant, Parti national du peuple (NPP)"], ["Ousainou Darboe", "opposant historique, Parti démocratique uni (UDP)"]],
    enjeux: "Barrow est arrivé au pouvoir en 2016 en battant le dictateur Yahya Jammeh [2]. Il cherche un troisième mandat ; la commission électorale a annoncé cinq candidats officiels [1].",
    sondages: "Nos sources ne citent pas de sondage. Lors de la précédente présidentielle, en 2021, Adama Barrow l'avait emporté face à Ousainou Darboe [2].",
    sources: [s("Gambia's Adama Barrow seeks third term", "https://www.france24.com/en/gambia-s-adama-barrow-seeks-third-term", "14/11/2026"), s("Présidentielle en Gambie : le sortant Adama Barrow déclaré vainqueur", "https://www.france24.com/fr/info-en-continu/20211205-pr%C3%A9sidentielle-en-gambie-le-sortant-adama-barrow-d%C3%A9clar%C3%A9-vainqueur-commission-%C3%A9lectorale", "05/12/2021")],
  },
  {
    id: "serbie-2026", pays: "SRB", titre: "Présidentielle en Serbie", date: "2026-12-27", dateTexte: "27 décembre 2026", lieu: [20.46, 44.8], type: "Présidentielle",
    resume: "Deux mois après la défaite historique d'Aleksandar Vucic aux législatives, le mouvement étudiant vise aussi la présidence.",
    candidats: [["Radomir Saicic", "universitaire, candidat du mouvement étudiant"], ["Candidat du SNS", "le parti d'Aleksandar Vucic, qui ne peut plus se présenter (limite de deux mandats)"]],
    enjeux: "Le vote du 27 décembre intervient après la lourde défaite d'Aleksandar Vucic, qui avait écourté son mandat pour briguer le poste de Premier ministre [1]. La liste étudiante a obtenu la majorité absolue au Parlement, avec 140 sièges sur 250 [2].",
    sondages: "Nos sources ne citent pas encore de sondage pour la présidentielle, et rappellent que la Serbie manque de sondages indépendants [3]. Aux législatives d'octobre, la liste étudiante a obtenu environ 53 % des voix contre 39 % pour le SNS [2].",
    sources: [s("Radomir Saicic, academic backed by Serbian students for president", "https://www.france24.com/en/live-news/20261127-radomir-saicic-academic-backed-by-serbian-students-for-president", "27/11/2026"), s("En Serbie, la nouvelle majorité issue de la fronde étudiante prête serment", "https://www.france24.com/fr/europe/20261117-serbie-la-majorit%C3%A9-issue-du-mouvement-%C3%A9tudiant-a-pr%C3%AAt%C3%A9-serment-au-parlement", "17/11/2026"), s("En Serbie, des législatives sur fond de rejet du président Aleksandar Vucic", "https://www.france24.com/fr/europe/20261025-en-serbie-des-%C3%A9lections-l%C3%A9gislatives-sous-forme-de-r%C3%A9f%C3%A9rendum-anti-vucic", "25/10/2026")],
  },
  {
    id: "france-2027", pays: "FRA", titre: "Présidentielle en France", date: "2027-04-18", dateTexte: "18 avril et 2 mai 2027", lieu: [2.35, 48.86], type: "Présidentielle",
    resume: "Emmanuel Macron ne peut pas se représenter. Marine Le Pen est en tête des intentions de vote, devant Jean-Luc Mélenchon ; à droite, David Lisnard dépasse désormais Édouard Philippe.",
    candidats: [["Marine Le Pen", "Rassemblement national"], ["Jean-Luc Mélenchon", "La France insoumise"], ["David Lisnard", "droite libérale"], ["Édouard Philippe", "Horizons"], ["Teddy Riner", "candidat déclaré en novembre 2026"]],
    enjeux: "Les dates retenues par l'exécutif sont le 18 avril pour le premier tour et le 2 mai pour le second [1]. La guerre en Ukraine pèse peu dans la campagne : seuls 6 % des Français la placent parmi leurs deux principales préoccupations, selon Ipsos [2].",
    sondages: "Dans un sondage OpinionWay pour CNEWS publié le 26 novembre, David Lisnard (12 %) devient troisième derrière Marine Le Pen et Jean-Luc Mélenchon, tandis qu'Édouard Philippe recule à 8 % [3]. Teddy Riner est crédité de 4,5 % dans un sondage pour BFMTV et La Tribune Dimanche [4]. Un sondage est une photographie à un moment donné, pas une prévision.",
    sources: [s("Présidentielle : Marylise Léon appelle à changer la date", "https://www.france24.com/fr/info-en-continu/20261121-pr%C3%A9sidentielle-marylise-l%C3%A9on-appelle-%C3%A0-changer-la-date-pour-%C3%A9viter-un-second-tour-le-2-mai", "21/11/2026"), s("Présidentielle française : la guerre en Ukraine ne fait pas recette", "https://www.france24.com/fr/france/20261127-presidentielle-fran%C3%A7aise-cinq-ans-apr%C3%A8s-la-guerre-en-ukraine-ne-fait-pas-recette-dans-la-campagne", "27/11/2026"), s("Présidentielle 2027 : Lisnard donné à 12 %, Philippe dégringole", "https://www.france24.com/fr/vid%C3%A9o/20261127-pr%C3%A9sidentielle-2027-lisnard-donn%C3%A9-%C3%A0-12-philippe-d%C3%A9gringole", "27/11/2026"), s("Présidentielle 2027 : Teddy Riner affronte son premier sondage", "https://www.france24.com/fr/france/20261115-pr%C3%A9sidentielle-2027-teddy-riner-cr%C3%A9dit%C3%A9-de-4-5-dans-un-sondage-david-lisnard-gagne-des-points", "15/11/2026")],
  },
  {
    id: "israel-2026", pays: "ISR", titre: "Israël : former un gouvernement", date: "2026-10-27", dateTexte: "législatives du 27 octobre 2026", lieu: [35.2, 31.78], type: "Après les législatives",
    resume: "Aucun camp n'a de majorité. Chargé de former un gouvernement, Gadi Eisenkot a rompu les discussions avec Benjamin Netanyahu.",
    candidats: [["Benjamin Netanyahu", "Likoud, Premier ministre sortant (53 sièges pour son camp)"], ["Gadi Eisenkot", "Yashar, centre droit (48 sièges pour son bloc)"]],
    enjeux: "Le camp de Netanyahu a obtenu 53 sièges sur 120, le bloc d'Eisenkot 48 ; deux listes arabes en ont obtenu 19, ce qui en fait de possibles faiseurs de roi [1]. Le président Isaac Herzog a chargé Gadi Eisenkot de former un gouvernement, avec un délai de six semaines au plus [2].",
    sondages: "Le 29 novembre, Eisenkot a mis fin aux discussions avec Netanyahu pour tenter de gouverner avec les partis de son propre bloc [3].",
    sources: [s("Législatives en Israël : le camp Netanyahu en tête mais sans majorité", "https://www.france24.com/fr/moyen-orient/20261030-israel-legislatives-netanyahu-tete-sans-majorite-resultats-officiels-eisenkot-partis-arabes", "30/10/2026"), s("Israeli president officially tasks Eisenkot with forming government", "https://www.france24.com/en/middle-east/20261108-middle-east-live-riyadh-financial-district-targeted-deadly-strikes-yemen-israel-eisenkot-netanyahu-coalition-government-elections", "08/11/2026"), s("Israel's Eisenkot ends Netanyahu talks without deal", "https://www.france24.com/en/middle-east/20261129-israel-leadership-rivals-netanyahu-and-eisenkot-meet-for-coalition-talks", "29/11/2026")],
  },
  {
    id: "espagne-2026", pays: "ESP", titre: "Législatives en Espagne", date: "2026-11-29", dateTexte: "29 novembre 2026", lieu: [-3.7, 40.42], type: "Législatives (résultats)",
    resume: "La droite du Parti populaire et l'extrême droite de Vox obtiennent ensemble la majorité absolue. Pedro Sánchez a reconnu sa défaite.",
    candidats: [["Alberto Núñez Feijóo", "Parti populaire (PP), 132 sièges"], ["Pedro Sánchez", "PSOE, Premier ministre sortant"], ["Santiago Abascal", "Vox, 52 sièges"]],
    enjeux: "Le PP obtient 132 sièges (32,5 %) et Vox 52 (16,1 %), soit 184 sièges, au-dessus des 176 nécessaires pour la majorité absolue [1]. La participation a atteint 79 %, un record depuis 40 ans [2].",
    sondages: "Une coalition PP-Vox est attendue ; ce serait la première participation de l'extrême droite au gouvernement depuis la mort de Franco en 1975 [1].",
    sources: [s("Élections en Espagne : la droite obtient la majorité absolue avec Vox", "https://www.france24.com/fr/europe/20261130-elections-legislatives-espagne-pp-alberto-nunez-feijoo-obtient-majorite-absolue-vox-sanchez-pedro-psoe-abascal", "30/11/2026"), s("Sanchez concedes as Spain's right-wing parties win majority of seats", "https://www.france24.com/en/europe/20261129-live-results-spain-snap-election-mass-turnout-far-right-sight-power-sanchez", "29/11/2026")],
  },
  {
    id: "palestine-2027", pays: "PSE", titre: "Élections palestiniennes", date: "2027-09-11", dateTexte: "reportées au 11 septembre 2027", lieu: [35.2, 31.9], type: "Législatives et présidentielle (reportées)",
    resume: "Prévues le 28 novembre 2026, les législatives ont été reportées par Mahmoud Abbas. Huit pays, dont la France, demandent un vote au premier trimestre 2027.",
    candidats: [],
    enjeux: "Mahmoud Abbas a reporté le vote au 11 septembre 2027 ; la France, l'Australie, la Belgique, le Canada, le Luxembourg, la Norvège, la Pologne et le Royaume-Uni demandent des élections « au premier trimestre 2027 » [1].",
    sondages: "Pas de sondage cité par nos sources.",
    sources: [s("La France et sept autres pays appellent à des élections en Palestine début 2027", "https://www.france24.com/fr/moyen-orient/20261128-france-huit-pays-appellent-%C3%A9lections-l%C3%A9gislatives-pr%C3%A9sidentielle-palestine-d%C3%A9but-2027-mahmoud-abbas", "28/11/2026")],
  },
  {
    id: "haiti-2026", pays: "HTI", titre: "Élections en Haïti", date: "reporte", dateTexte: "reportées sine die", lieu: [-72.34, 18.54], type: "Présidentielle et législatives (reportées)",
    resume: "Le premier tour devait avoir lieu le 13 décembre 2026. Face à la violence des gangs, les autorités électorales ont reporté les élections sans nouvelle date.",
    candidats: [],
    enjeux: "Le calendrier initial prévoyait un premier tour le 13 décembre 2026 et un second le 21 février 2027 [1]. Voir aussi la fiche « Haïti face aux gangs » dans la couche Guerres.",
    sondages: "Pas de scrutin prévu à ce jour.",
    sources: [s("Haïti : les élections présidentielle et législative reportées sine die", "https://www.france24.com/fr/am%C3%A9riques/20261007-haiti-report-sine-die-ses-elections-presidentielle-legislatives", "07/10/2026")],
  },
  {
    id: "guinee-bissau-2028", pays: "GNB", titre: "Élections en Guinée-Bissau", date: "2028-11-26", dateTexte: "reportées au 26 novembre 2028", lieu: [-15.6, 11.86], type: "Présidentielle et législatives (reportées)",
    resume: "La junte au pouvoir depuis le coup d'État de novembre 2025 a repoussé les élections de deux ans. La Cédéao s'en inquiète.",
    candidats: [],
    enjeux: "Le général Horta N'Tam justifie ce report par l'insuffisance des moyens [1]. La Cédéao appelle à un retour plus rapide à l'ordre constitutionnel [2].",
    sondages: "Pas de scrutin avant 2028.",
    sources: [s("Guinée-Bissau : la transition militaire prolongée de deux ans", "https://www.france24.com/fr/vid%C3%A9o/20261127-guin%C3%A9e-bissau-la-transition-militaire-prolong%C3%A9e-de-deux-ans", "27/11/2026"), s("La Cédéao « préoccupée » par le report des élections en Guinée-Bissau", "https://www.france24.com/fr/%C3%A9missions/journal-de-l-afrique/20261129-la-c%C3%A9d%C3%A9ao-pr%C3%A9occup%C3%A9e-par-le-report-des-%C3%A9lections-en-guin%C3%A9e-bissau", "29/11/2026")],
  },
];
export const ELECTION_PAR_ID = Object.fromEntries(ELECTIONS.map((e) => [e.id, e]));
// Statut calculé chaque jour à partir de la date : la fiche ne « vieillit » pas.
export function statutElection(e, jour) {
  if (e.date === "reporte") return { cle: "reporte", lib: "Reportée" };
  if (/reportées/.test(e.dateTexte)) return { cle: "reporte", lib: "Reportée" };
  const d = e.date.length === 7 ? e.date + "-31" : e.date;
  if (d > jour) { const j = Math.ceil((Date.parse(d) - Date.parse(jour)) / 864e5); return { cle: "avenir", lib: e.date.length === 7 ? "À venir" : j <= 1 ? "Demain" : `Dans ${j} jours` }; }
  return { cle: "passe", lib: (Date.parse(jour) - Date.parse(d)) / 864e5 < 45 ? "Résultats et suites" : "Passée" };
}
