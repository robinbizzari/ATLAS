// Fils de suivi : les sujets qui durent. Le paragraphe « Où en est-on ? » vient toujours du dernier dossier publié sur le fil
// (jamais d'un texte écrit à l'avance), pour qu'il reste daté et sourcé.
export const FILS = [
  { id: "proche-orient", titre: "Proche-Orient", sousTitre: "Israël, Territoires palestiniens, Liban, Syrie", pays: ["ISR", "PSE", "LBN", "SYR", "JOR"], zones: ["palestine", "golan"], ressources: [], mots: /isra[eë]l|gaza|cisjordanie|palestin|liban|hezbollah|syrie|golan|j[ée]rusalem/i },
  { id: "ukraine", titre: "Guerre en Ukraine", sousTitre: "Ukraine, Russie et sécurité européenne", pays: ["UKR", "RUS", "BLR", "MDA"], zones: ["ukraine"], ressources: [], mots: /ukrain|russie|kiev|kyiv|moscou|poutine|zelensky|crim[ée]e|donbass|donetsk/i },
  { id: "iran-golfe", titre: "Iran et Golfe", sousTitre: "Iran, monarchies du Golfe, détroit d'Ormuz", pays: ["IRN", "SAU", "ARE", "OMN", "QAT", "KWT", "IRQ", "BHR", "YEM"], zones: [], ressources: ["les-detroits-strategiques", "les-hydrocarbures"], mots: /iran|t[ée]h[ée]ran|ormuz|golfe persique|arabie saoudite|[ée]mirats|qatar|oman|kowe[iï]t|irak|bahre[iï]n|y[ée]men|houthi/i },
  { id: "taiwan", titre: "Taïwan et mer de Chine", sousTitre: "Chine, Taïwan, Indo-Pacifique", pays: ["TWN", "CHN", "PHL", "VNM", "JPN"], zones: ["taiwan"], ressources: ["les-routes-maritimes"], mots: /ta[iï]wan|mer de chine|p[ée]kin|xi jinping|philippines|spratley|paracel|indo-pacifique/i },
  { id: "sahel", titre: "Sahel", sousTitre: "Mali, Burkina Faso, Niger, Tchad et voisins", pays: ["MLI", "BFA", "NER", "TCD", "MRT", "SEN"], zones: [], ressources: [], mots: /sahel|mali|bamako|burkina|niger(?!ia)|niamey|tchad|n'djamena|aes\b/i },
];
export const FIL_PAR_ID = Object.fromEntries(FILS.map((f) => [f.id, f]));
export const filPour = (texte) => (FILS.find((f) => f.mots.test(texte || "")) || {}).id || null;
