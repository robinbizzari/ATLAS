// Articles du jour automatiques. Une étape par passage du Cron (toutes les 10 min entre 4 h et 8 h UTC) :
// collecte → choix (3 sujets au plus) → pour chaque sujet : lecture → rédaction → filtre → vérification → (correction) → publication ou abandon.
// Chaque étape est courte (limites de temps de calcul de l'offre gratuite) et son état est gardé dans la table « generation ».
import { FILS, FIL_PAR_ID, filPour } from "./contenu/fils.js";
import { GLOSSAIRE } from "./contenu/glossaire.js";
import { donnee } from "./pays.js";
import { CONFLITS, CONFLIT_PAR_ID } from "./contenu/conflits.js";
import { ELECTIONS, ELECTION_PAR_ID } from "./contenu/elections.js";

export const FLUX = [
  { media: "France 24", url: "https://www.france24.com/fr/rss" },
  { media: "France 24", url: "https://www.france24.com/fr/moyen-orient/rss" },
  { media: "RFI", url: "https://www.rfi.fr/fr/rss" },
  { media: "franceinfo", url: "https://www.franceinfo.fr/monde.rss" },
  { media: "Le Monde", url: "https://www.lemonde.fr/international/rss_full.xml" },
  // ponytail: Les Échos refuse les robots sur son flux (403) ; ses articles restent acceptés comme sources s'ils sont lisibles.
  { media: "Le Figaro", url: "https://www.lefigaro.fr/rss/figaro_international.xml" },
  { media: "Courrier international", url: "https://www.courrierinternational.com/feed/all/rss.xml" },
  // Analyses de fond (liste B) : elles enrichissent un article mais ne comptent pas parmi les deux médias d'actualité exigés.
  { media: "Diploweb", url: "https://www.diploweb.com/spip.php?page=backend", analyse: true },
  { media: "IRIS", url: "https://www.iris-france.org/feed/", analyse: true },
];
// Liste blanche (domaines). C = actualité ; A et B servent aux ressources et aux sources de fond.
export const LISTE_BLANCHE = {
  C: ["afp.com", "france24.com", "liberation.fr", "ouest-france.fr", "bbc.co.uk", "bbc.com", "theguardian.com", "aljazeera.com", "radio-canada.ca", "letemps.ch", "euronews.com", "jeuneafrique.com", "dw.com", "spiegel.de", "politico.eu", "rts.ch", "lapresse.ca", "africanews.com", "rtbf.be", "dailymaverick.co.za", "kyivindependent.com", "meduza.io", "scmp.com", "thehindu.com", "elpais.com", "lorientlejour.com", "japantimes.co.jp", "batimes.com.ar", "rfi.fr", "francetvinfo.fr", "franceinfo.fr", "lemonde.fr", "lesechos.fr", "lefigaro.fr", "courrierinternational.com"],
  A: ["insee.fr", "ined.fr", "banque-france.fr", "ec.europa.eu", "un.org", "worldbank.org", "banquemondiale.org", "imf.org", "oecd.org", "iea.org", "ipcc.ch", "meteofrance.com", "meteofrance.fr", "brgm.fr"],
  B: ["geoconfluences.ens-lyon.fr", "vie-publique.fr", "ladocumentationfrancaise.fr", "diplomatie.gouv.fr", "ifri.org", "iris-france.org", "frstrategie.org", "sciencespo.fr", "diploweb.com", "arte.tv", "lejournal.cnrs.fr", "legrandcontinent.eu", "ecfr.eu", "crisisgroup.org", "thediplomat.com", "foreignpolicy.com", "theconversation.com"],
};
export const domaineAutorise = (u) => {
  try { const h = new URL(u).hostname.replace(/^www\./, ""); return Object.values(LISTE_BLANCHE).flat().some((d) => h === d || h.endsWith("." + d)); } catch { return false; }
};
// Médias à ligne éditoriale marquée : utilisés avec prudence (faits confirmés ailleurs, jamais leur cadrage).
export const ORIENTES = {
  "Le Figaro": "ligne centre droit", "Libération": "ligne de gauche", "The Guardian": "ligne centre gauche",
  "Al Jazeera": "financée par l'État qatari", "Jeune Afrique": "proximité reprochée avec certains pouvoirs africains",
  "Le Grand Continent": "point de vue pro-européen", "The Kyiv Independent": "média ukrainien, point de vue national", "Meduza": "média russe indépendant en exil, opposé au Kremlin",
  "South China Morning Post": "propriété du groupe chinois Alibaba", "L'Orient-Le Jour": "quotidien libanais francophone", "ECFR": "point de vue pro-européen", "Foreign Policy": "point de vue américain",
};
export const enTete = (s, i) => `=== [${i + 1}] ${s.media}${ORIENTES[s.media] ? ` (SOURCE ORIENTÉE : ${ORIENTES[s.media]})` : ""} — ${s.titre}\n${s.texte}`;
// Anciens articles d'Atlas fournis en contexte : ils servent au rappel de l'origine de l'affaire, pas de matière à recopier.
const REGLE_ARCHIVES = `ARTICLES D'ATLAS (sources « Atlas (article du …) ») : ce sont nos propres articles des jours précédents. Sers-t'en seulement pour rappeler en une ou deux phrases l'origine de l'affaire. N'en reprends jamais les anecdotes, les faits divers ni les sujets annexes qui ne concernent pas directement le sujet du jour.`;
const REGLE_ORIENTES = `SOURCES ORIENTÉES : certaines sources portent la mention « SOURCE ORIENTÉE ». N'en tire un fait que s'il est aussi rapporté par une source non orientée ; sinon, attribue-le explicitement (« selon Al Jazeera… ») ou laisse-le de côté. N'en reprends jamais le vocabulaire, les qualificatifs ni l'angle : décris les faits dans des termes neutres, et donne à chaque camp la même place.`;
// Al Jazeera (financée par l'État qatari) n'est pas utilisée sur le Golfe et le Proche-Orient, où elle n'est pas neutre.
const HORS_AJ = /isra[eë]l|gaza|palestin|cisjordanie|hamas|hezbollah|liban|iran|golfe|qatar|arabie|saoudi|[ée]mirats|y[ée]men|houthi|syrie|irak|bahre[iï]n|kowe[iï]t|oman/i;
export const sansBiais = (sujet, articles) => articles.filter((a) => !(a.media === "Al Jazeera" && (HORS_AJ.test(sujet.sujet || "") || ["proche-orient", "iran-golfe"].includes(sujet.fil))));
export const FILS_SENSIBLES = ["proche-orient", "ukraine", "iran-golfe", "sahel"];
const MODELE_VERIF = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

export const jourParis = (d = new Date()) => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(d);
export const norm = (s) => String(s || "").toLowerCase().normalize("NFC").replace(/[’‘`´]/g, "'").replace(/[«»“”"]/g, '"').replace(/[  ]/g, " ").replace(/\s+/g, " ").trim();

// ---------- Outils texte ----------
function entites(s) {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
}
const sansBalises = (s) => entites(s).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const balise = (bloc, nom) => { const m = bloc.match(new RegExp(`<${nom}[^>]*>([\\s\\S]*?)</${nom}>`, "i")); return m ? sansBalises(m[1]) : ""; };

// Tribunes, éditoriaux et pages d'opinion : jamais utilisés comme sources (ponytail: repérés par l'adresse, un titre « Tribune » sans rubrique passe).
const OPINION = /\/(idees|opinions?|vox|tribunes?|editoriaux?|editorial|edito|chroniques?|debats?|commentisfree|comment|blogs?|point-de-vue)\//i;
export async function lireFlux(f) {
  try {
    const r = await fetch(f.url, { signal: AbortSignal.timeout(15000), headers: { "user-agent": "AtlasBot/1.0 (site pedagogique)", accept: "application/rss+xml,application/xml" }, cf: { cacheTtl: 600 } });
    if (!r.ok) return [];
    const xml = (await r.text()).slice(0, 120000); // ponytail: limite de calcul de l'offre gratuite (10 ms) : on ne lit que le début du flux
    // RSS (<item>) ou Atom (<entry>, lien dans href)
    return (xml.match(/<(item|entry)[\s>][\s\S]*?<\/(item|entry)>/gi) || []).slice(0, 25).map((it) => ({
      media: f.media, analyse: !!f.analyse, titre: balise(it, "title").slice(0, 250),
      url: (balise(it, "link") || (it.match(/<link[^>]*href="([^"]+)"/i) || [])[1] || "").slice(0, 400),
      resume: (balise(it, "description") || balise(it, "summary")).slice(0, 400), date: Date.parse(balise(it, "pubDate") || balise(it, "updated") || balise(it, "published")) || 0,
    })).filter((a) => a.titre && domaineAutorise(a.url) && !OPINION.test(a.url));
  } catch { return []; }
}

// Texte d'un article : paragraphes de l'article, sans menus ni encarts.
export function extraireTexte(page) {
  const zone = (page.match(/<article[\s\S]*?<\/article>/i) || [page])[0].slice(0, 200000);
  const paras = (zone.match(/<p[\s>][\s\S]*?<\/p>/gi) || []).map(sansBalises)
    .filter((p) => p.length > 50 && !/abonn|newsletter|inscrivez|cookies|publicité|lire aussi|offre spéciale/i.test(p));
  return [...new Set(paras)].join("\n").slice(0, 7000);
}

// ---------- IA ----------
export function jsonSouple(t) {
  if (t && typeof t === "object") return t;
  const s = String(t || "").replace(/^```(?:json)?\s*|```\s*$/g, "").trim();
  try { return JSON.parse(s); } catch {}
  const a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a >= 0 && b > a) {
    const brut = s.slice(a, b + 1);
    try { return JSON.parse(brut); } catch {}
    // Défauts fréquents des longs JSON de Gemini : virgule avant ] ou }, caractères de contrôle dans les chaînes.
    return JSON.parse(brut.replace(/,(\s*[\]}])/g, "$1").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " "));
  }
  throw new Error("réponse IA illisible");
}
// Rédaction : le modèle le plus fort disponible gratuitement, avec repli sur le modèle rapide si le quota est atteint.
export async function redacteur(env, prompt, temperature) {
  const fort = env.GEMINI_MODEL_REDACTION || "gemini-3.5-flash";
  if (fort !== env.GEMINI_MODEL) { try { return await gemini(env, prompt, temperature, fort); } catch (e) { console.error("modèle de rédaction indisponible, repli", e.message); } }
  return gemini(env, prompt, temperature);
}
// ponytail: chaîne de repli fixe ; à revoir quand Google retire ces modèles (une erreur 404 passe au suivant).
const REPLIS = ["gemini-3.5-flash", "gemini-3-flash-preview", "gemini-3.1-flash-lite"];
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
// Patience : 1 tour sur Cloudflare (temps limité) ; le serveur en fait plusieurs (GEMINI_TOURS), avec des pauses croissantes.
export async function gemini(env, prompt, temperature = 0.3, modele = env.GEMINI_MODEL) {
  if (!env.GEMINI_API_KEY) throw new Error("clé Gemini absente");
  const modeles = [...new Set([modele, ...REPLIS].filter(Boolean))], tours = Number(env.GEMINI_TOURS) || 2;
  let erreur; const morts = new Set();
  for (let tour = 0; tour < tours; tour++) {
    if (tour) await pause(Math.min(30000 * tour, 120000));
    for (const m of modeles.filter((x) => !morts.has(x))) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
        method: "POST", signal: AbortSignal.timeout(300000), headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature, responseMimeType: "application/json", maxOutputTokens: 16000 } }),
      }).catch((e) => ({ ok: false, status: 504, text: async () => e.message }));
      if (r.ok) {
        const d = await r.json();
        // JSON mal formé (arrive parfois sur les longs articles) : on redemande au modèle suivant au lieu de perdre le sujet.
        try { return jsonSouple(d?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || ""); }
        catch (e) { erreur = new Error(`réponse de ${m} illisible : ${e.message}`); continue; }
      }
      const txt = await r.text();
      erreur = new Error(/PerDay/.test(txt) ? `Gemini : quota gratuit du jour épuisé pour ${m} (20 demandes par jour, remis à zéro vers 9 h, heure de Paris)` : `Gemini ${r.status} (${m}) : ${txt.slice(0, 200)}`);
      if (/PerDay/.test(txt) || ![429, 500, 503, 504].includes(r.status)) morts.add(m); // modèle absent ou refusé : on ne le retente pas
    }
    if (morts.size === modeles.length) break;
  }
  throw erreur;
}
export async function verificatrice(env, prompt) {
  if (!env.AI) throw new Error("IA de vérification (Workers AI) non configurée");
  const out = await env.AI.run(env.MODELE_VERIF || MODELE_VERIF, {
    messages: [{ role: "system", content: "Tu es vérificateur de faits pour un site pédagogique. Tu réponds uniquement par un objet JSON valide, en français." }, { role: "user", content: prompt }],
    max_tokens: 3000, temperature: 0,
  });
  return jsonSouple(out?.response ?? out);
}

// ---------- Prompts ----------
export const promptChoix = (articles, recents) => `Tu es rédacteur en chef d'Atlas, un journal de géopolitique pour lycéens et candidats à Sciences Po.
Voici des articles des dernières 48 heures (id, média, titre, résumé) :
${articles.map((a, i) => `${i + 1}. [${a.media}${a.analyse ? ", analyse de fond" : ""}] ${a.titre} — ${a.resume}`).join("\n")}

Propose jusqu'à HUIT sujets candidats pour les articles approfondis du jour, du plus important au moins important (les trois meilleurs qui passeront les contrôles seront publiés).
Règles :
- Chaque sujet est traité par au moins QUATRE médias d'actualité différents : donne 5 à 10 identifiants d'articles d'au moins quatre médias. Un sujet couvert par moins de quatre médias n'est pas assez documenté : ne le propose pas. Ajoute aussi les analyses de fond (Diploweb, IRIS) qui éclairent vraiment le sujet, s'il y en a.
- Importance internationale et intérêt pédagogique (programmes d'histoire-géographie et de HGGSP, culture géopolitique).
- Interdit : sport, faits divers, people, culture, insolite, météo, politique intérieure française.
- Des sujets bien distincts (régions ou thèmes différents).
- Pour chaque sujet, inclus si possible un article d'un média du pays ou de la région concernés (par exemple Jeune Afrique ou Africanews pour l'Afrique, The Kyiv Independent pour l'Ukraine), pour faire entendre leur point de vue.
- Pas de sujet fourre-tout : refuse les intitulés du type « Géopolitique de X : entre A, B et C » ou qui assemblent plusieurs affaires. Choisis l'événement le plus important et fais-en le sujet.
- UN sujet = UN événement ou UNE question. Ne fusionne jamais deux affaires différentes dans un même sujet, même si elles concernent les mêmes pays.
- Donne en priorité les articles les plus riches et les plus variés (médias différents, pays différents, au moins une analyse de fond si elle existe).
- ROTATION : un même sujet (même guerre, même crise, même pays principal) ne peut pas être traité plus de deux fois en sept jours. Articles publiés ces sept derniers jours :
${recents.filter((r) => r.date >= new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10)).map((r) => `  - ${r.date} : « ${r.titre} »${r.lien ? ` (lien ${r.lien})` : ""}`).join("\n") || "  aucun"}
  Varie les régions du monde : Afrique, Asie, Amériques, Europe, Moyen-Orient.
- Fils possibles : ${FILS.map((f) => f.id).join(", ")} (ou null).
- Guerres suivies (lien) : ${CONFLITS.map((c) => c.id).join(", ")}. Élections suivies (lien) : ${ELECTIONS.map((e) => e.id).join(", ")}. Sinon lien = null.
Réponds en JSON : {"sujets":[{"sujet":"...","fil":"... ou null","lien":"... ou null","pays":["codes ISO alpha-3 des 1 à 8 pays principaux"],"recherche":"3 à 6 mots-clés en anglais pour retrouver les articles plus anciens qui expliquent l'origine de l'affaire","articles":[ids]}]}`;

// Longueur visée selon la matière : environ 250 mots par source lue en entier, entre 1 000 et 2 400 mots (≈ 15 min au maximum).
export const cibleMots = (sources) => Math.max(1000, Math.min(2400, 600 + 250 * sources.filter((x) => !x.court).length));
export const motsArticle = (d) => [d.resume, ...(d.sections || []).flatMap((x) => x.paragraphes || [])].join(" ").split(/\s+/).filter(Boolean).length;
export const promptDeveloppement = (d, sources, cible) => `Voici un article d'Atlas (JSON). Il fait ${motsArticle(d)} mots : c'est trop court pour la matière disponible. Réécris-le en entier pour atteindre au moins ${cible} mots.
Développe à partir des sources UNIQUEMENT : le contexte historique et géographique, les positions et intérêts de chaque acteur, les chiffres, les déclarations, les conséquences régionales et mondiales, les désaccords entre sources. Ajoute des sections si nécessaire (3 à 7 au total, la dernière reste « Ce que les sources ne disent pas »). Aucune répétition, aucune phrase creuse, aucun fait absent des sources.
Mêmes règles qu'avant : références [n] après chaque fait, chaque chiffre et chaque citation dans "affirmations" avec un extrait copié mot pour mot, ton neutre, pas de ligne de front. Même format JSON, tous les champs conservés.

SOURCES :
${sources.map(enTete).join("\n\n")}

ARTICLE À DÉVELOPPER (JSON) :
${JSON.stringify(d)}`;
export const promptRedaction = (sources, choix, croisement = null) => `Tu es rédacteur au service International d'Atlas, un journal de géopolitique exigeant sur le fond mais limpide dans la forme, lu par des personnes éveillées et cultivées qui ne sont pas spécialistes : lycéens, étudiants, candidats à Sciences Po, adultes curieux. Écris comme un bon journaliste du Monde qui s'adresse à ce public, pas à des politologues : riche sur le fond, mais le lecteur doit tout comprendre à la première lecture, sans dictionnaire.
Rédige un article approfondi sur : « ${choix.sujet} ».

CE QUI FAIT UN BON ARTICLE ATLAS
- Une attaque concrète qui fait voir l'enjeu (un lieu, un chiffre, un paradoxe), puis l'annonce claire de ce que l'article explique.
- Les faits du moment, puis leur mise en perspective : l'histoire, la géographie (échelles locale, régionale, mondiale), les ressources, les rapports de force.
- Les acteurs avec leurs intérêts, leurs objectifs déclarés et leurs contraintes ; les points de vue divergents, attribués à ceux qui les portent.
- Des intertitres courts et simples qui disent une idée (« Milei veut négocier seul », pas « La passe d'armes de Montevideo et la tentation du bilatéralisme »).
- LA CLARTÉ AVANT TOUT :
  · une idée par phrase, 25 mots en moyenne, jamais plus de 40 ;
  · des verbes concrets plutôt que des noms abstraits (« le Brésil veut protéger ses usines », pas « la préservation de la production marchande nationale ») ;
  · aucun mot rare quand un mot courant existe (« envies » plutôt que « velléités », « règles » plutôt que « cadre normatif », « affrontement » plutôt que « passe d'armes ») ;
  · chaque terme technique (union douanière, tarif extérieur commun, transbordement, règles d'origine, présidence pro tempore…) est expliqué en mots simples à sa première apparition, avec un exemple si possible ;
  · pas d'images ampoulées (« théâtre maritime », « bocal protectionniste ») sauf citation attribuée.
- Écris en français correct : aucun mot anglais (les sources anglaises sont traduites entièrement), accords et conjugaisons vérifiés.
- Les analyses de fond (Diploweb, IRIS, Le Grand Continent, The Conversation, fiches Atlas) servent à la mise en perspective ; les médias d'actualité, aux faits récents. S'il y a une analyse de fond, une section entière doit en tirer le recul historique ou géographique.
- Un fil conducteur unique : tout l'article répond à la question centrale. Pas de juxtaposition de deux affaires sans lien démontré.
- L'équilibre : chaque camp (États, gouvernements, organisations) a sa position exposée avec la même précision, et figure dans "acteurs". Si les sources ne donnent la position que d'un camp, écris-le dans « Ce que les sources ne disent pas ».
- LE POURQUOI : une section entière (intitulée par exemple « Pourquoi le Rwanda soutient le M23 ») explique les motivations profondes de chaque acteur principal — intérêts économiques, sécurité, ressources, histoire, politique intérieure — d'après les sources et les analyses de fond, en attribuant les interprétations (« selon l'IRIS… »). Si les sources ne le disent pas, écris-le dans « Ce que les sources ne disent pas ».
- Pas de liste de noms : une personne n'est nommée que si elle joue un rôle dans l'histoire racontée. Une série de nominations ou de responsables secondaires se résume en une phrase (« Félix Tshisekedi a remplacé plusieurs chefs militaires »).
- Les points de vue des pays concernés : quand une source vient d'un média du pays ou de la région, fais entendre comment l'événement y est vu, en l'attribuant (« pour le quotidien sud-africain Daily Maverick… »).
- La géopolitique, pas le people : la vie privée des personnes n'apparaît que si elle a une portée politique démontrée, et alors en termes sobres.
- UN TEXTE HUMAIN : écris comme un journaliste, pas comme une machine. Ouvre sur du concret (un lieu, une personne, une scène, une déclaration tirée des sources). Fais entendre les acteurs par leurs déclarations attribuées. Alterne phrases courtes et longues. Relie les paragraphes par la logique (cause, conséquence, contraste) plutôt que par des connecteurs plaqués. Interdits : « dans un contexte de », « il convient de noter », « il est important de souligner », « crucial », « enjeu majeur », « en somme », « en définitive », « force est de constater », « véritable », « sans précédent » (sauf si la source le dit), les énumérations systématiques en trois, les questions rhétoriques en série, les intertitres du type « X : entre Y et Z ».
- Rien ne sort de nulle part : chaque personne est présentée à sa première mention (fonction, pays), chaque entreprise ou organisation (ce qu'elle fait, pourquoi elle est dans l'affaire), chaque sigle développé, chaque événement cité expliqué en une phrase. Si les sources ne permettent pas d'expliquer une entité, n'en parle pas, ou écris clairement que les sources ne précisent pas son rôle.
- Avant d'entrer dans l'actualité du jour, le lecteur doit comprendre l'affaire depuis le début : consacre la première section à « ce qu'il faut savoir » (origine de l'affaire, enjeux de base), à partir des sources.
- Chaque référence à un événement suppose que le lecteur ne le connaît pas : explique en une phrase ce qu'il est (« le basculement du Congrès en janvier » doit être expliqué ou supprimé).
Exemple du ton attendu (article Atlas sur Ormuz) : « Sur une carte du monde, le détroit d'Ormuz est presque invisible. Il commande pourtant l'accès à l'un des espaces les plus riches en hydrocarbures de la planète [...]. Pour les pays riverains du golfe Persique, Ormuz est la seule sortie vers l'océan. »

SOURCES — tu ne peux utiliser QUE les textes ci-dessous. Toute information absente de ces textes est interdite.
${sources.map(enTete).join("\n\n")}\n${REGLE_ORIENTES}\n${sources.some((x) => /^Atlas \(article/.test(x.media)) ? REGLE_ARCHIVES : ""}
${croisement ? `\nCROISEMENT DES SOURCES (préparé avant toi : appuie-toi d'abord sur les faits confirmés par plusieurs sources, et signale les désaccords)\n${JSON.stringify(croisement)}\n` : ""}
LONGUEUR : vise ${cibleMots(sources)} mots environ (au moins ${Math.round(cibleMots(sources) * 0.85)}), soit 7 à 15 minutes de lecture. Cette longueur est calculée d'après la matière disponible : exploite vraiment les sources (contexte, histoire, géographie, acteurs, chiffres, déclarations, conséquences) au lieu de résumer. Ne délaie jamais par des répétitions ou des formules creuses.

RÈGLES IMPÉRATIVES
1. Aucun fait, chiffre, date, nom, citation ou relation géographique qui ne figure pas dans les sources. Pas de connaissances personnelles, même si tu es sûr.
2. Après chaque phrase qui contient un fait, mets la référence de la source : [1], [2]… Plusieurs références possibles : [1][3]. Quand un fait est rapporté par plusieurs sources, cite-les toutes : c'est ce qui montre qu'il est confirmé.
3. Chaque chiffre et chaque citation entre guillemets doit figurer dans "affirmations", avec "extrait" = un passage COPIÉ MOT POUR MOT de la source (20 à 300 caractères) qui le prouve. Certaines sources sont en anglais : l'extrait reste dans la langue de la source, mais ne mets jamais entre guillemets une traduction ; reformule-la sans guillemets.
4. Distingue les faits, les déclarations (« selon… », « a déclaré… »), les analyses et les hypothèses.
5. Guerres : contexte, acteurs et enjeux uniquement. INTERDIT : ligne de front, avancées militaires, pourcentage de territoire contrôlé, « qui contrôle quoi ».
6. Élections : rapporte les sondages cités par les sources, sans jamais faire de pronostic.
7. Ton neutre, pas de vocabulaire militant. Définis brièvement chaque mot difficile. Mots du glossaire à privilégier quand ils conviennent : ${GLOSSAIRE.map((g) => g.mot).join(", ")}.
8. Pas de liens, pas d'URL, pas de HTML, pas de markdown.

FORMAT JSON
{"titre":"titre clair (max 110 caractères)","question":"la question centrale à laquelle répond l'article","categorie":"une catégorie courte (ex. Énergie, Conflits, Élections, Environnement, Commerce, Démographie)","resume":"chapeau de 2 à 3 phrases, sourcé",
"sections":[{"id":"court-identifiant","titre":"intertitre parlant","paragraphes":["...","..."]}] — dans cet ordre : 1) « Ce qu'il faut savoir… » (origine de l'affaire), 2) le récit de l'actualité (une ou deux sections), 3) une section dont l'intertitre COMMENCE par « Pourquoi » (motivations profondes des acteurs), 4) en dernier « Ce que les sources ne disent pas »,
"reperes":[{"lib":"Où","val":"lieu précis et pays [n]"},{"lib":"Qui","val":"les principaux acteurs [n]"},{"lib":"Depuis quand","val":"début de l'affaire [n]"},{"lib":"Chiffre clé","val":"un chiffre tiré des sources [n]"}],
"retenir":["3 à 5 idées à retenir, chacune sourcée [n]"],
"acteurs":[{"nom":"...","role":"rôle et intérêts, en phrase complète avec un sujet [n]","declare":"objectifs déclarés, en phrase complète avec un sujet (« Il affirme… ») [n] ou \\"\\"","contraintes":"en phrase complète avec un sujet (« Le groupe fait face à… ») [n] ou \\"\\""}],
"chrono":[{"date":"date complète et absolue avec l'année, uniquement des événements passés (les échéances futures vont dans « Perspectives »), du plus ancien au plus récent ; si la source ne donne que le mois, écris seulement le mois et l'année, n'invente jamais un jour (« 23 novembre 2026 », jamais « onze jours après » ni « mardi précédent »)","fait":"...","source":n,"explication":"1 à 2 phrases pour le lecteur qui ne connaît rien au sujet : ce qu'est cet événement, qui sont les acteurs, pourquoi il compte [n]"}],
"perspectives":["2 ou 3 scénarios formulés comme des hypothèses, appuyés sur les sources [n]"],
"oral":{"problematique":"une problématique d'oral, sous forme de question qui oppose deux idées","plan":["I. Une phrase complète qui affirme une idée (sujet + verbe : « La Russie utilise un faux pour diviser ses adversaires »), jamais un groupe nominal — avec l'exemple tiré de l'article","II. L'idée qui nuance ou s'oppose — avec son exemple","III. (facultatif) le dépassement"],"notions":["3 à 5 notions de géopolitique directement utiles pour CE sujet (jamais une notion sans rapport, comme « façade maritime » pour une affaire de puces)"],"question_piege":"une question qu'un jury pourrait poser","reponse":"réponse courte appuyée sur les sources"},
"chiffre":{"valeur":"le chiffre le plus frappant, tel qu'écrit dans la source (ex. 79 ou 1,5)","unite":"unité courte","phrase":"une phrase qui explique ce chiffre","source":n,"extrait":"passage copié mot pour mot qui contient ce chiffre"},
"affirmations":[{"texte":"le fait vérifiable","source":n,"extrait":"passage copié mot pour mot"}]}
Entre 3 et 7 sections. La dernière s'intitule « Ce que les sources ne disent pas » : désaccords réels entre sources (n'en invente pas : s'il n'y en a pas, dis que les sources concordent), informations manquantes ou non vérifiables, camps dont la position n'est pas rapportée.`;

// Relecture du rédacteur en chef : note sur 10 selon la grille d'Atlas (un article publié doit valoir au moins 8).
export const promptNote = (d) => `Tu es rédacteur en chef exigeant d'Atlas, journal de géopolitique pour lecteurs cultivés non spécialistes (lycéens, étudiants, candidats à Sciences Po). Note cet article sur 10 avec cette grille, 2 points par critère :
1. CLARTÉ : compréhensible à la première lecture, phrases courtes, termes techniques expliqués, aucune information qui sort de nulle part.
2. UN SEUL SUJET : un fil conducteur, pas une juxtaposition de dépêches.
3. LE POURQUOI : les motivations profondes et les causes (histoire, intérêts, ressources, sécurité) sont réellement expliquées, pas seulement les faits du jour.
4. ÉQUILIBRE : chaque camp exposé avec la même précision, aucun jugement de l'auteur.
5. INTÉRÊT POUR L'ORAL : le lecteur sort avec une idée claire, une problématique et un plan argumenté utilisables devant un jury.
Ne compte PAS comme défauts les conventions d'Atlas : les références [1], [2] après les faits, la section finale « Ce que les sources ne disent pas » et les rubriques acteurs, chronologie et oral. Signale en revanche comme défauts à corriger toute faute d'orthographe ou de grammaire et toute digression hors du sujet.
Ne juge PAS l'exactitude des faits avec tes propres connaissances : l'article porte sur l'actualité de fin 2026, postérieure à ce que tu sais, et chaque fait a déjà été vérifié contre les sources (un nom ou une fonction qui te surprend n'est pas une erreur). Ne signale que les incohérences internes à l'article.
Sois sévère : 8 signifie « digne d'un bon journal ». Réponds en JSON : {"note": nombre, "defauts": ["défauts précis et corrigeables, avec le passage concerné"], "orthographe": [{"avant": "mot ou groupe fautif exactement tel qu'écrit", "apres": "correction"}]}

ARTICLE (JSON) :
${JSON.stringify({ titre: d.titre, question: d.question, resume: d.resume, sections: d.sections, oral: d.oral })}`;
export const promptCorrection = (dossier, problemes, sources) => `Tu as rédigé ce dossier pour Atlas, mais la vérification a relevé des problèmes. Corrige-les en supprimant, en reformulant ou, si un problème le demande (section manquante, contexte absent), en AJOUTANT le passage ou la section nécessaire à partir des sources, en respectant les mêmes règles (uniquement les sources, références [n], affirmations avec extraits copiés mot pour mot, pas de ligne de front, ton neutre). Si un fait ne peut pas être sourcé, supprime-le.
IMPÉRATIF : ne raccourcis jamais l'article. Recopie tels quels, mot pour mot, tous les paragraphes que les problèmes ne concernent pas ; ne touche qu'aux passages visés. L'article corrigé doit être au moins aussi long que l'original.

PROBLÈMES :
${problemes.map((p, i) => `${i + 1}. ${p}`).join("\n")}

SOURCES :
${sources.map(enTete).join("\n\n")}\n${REGLE_ORIENTES}\n${sources.some((x) => /^Atlas \(article/.test(x.media)) ? REGLE_ARCHIVES : ""}

DOSSIER À CORRIGER (JSON) :
${JSON.stringify(dossier)}

Réponds avec le dossier corrigé complet, au même format JSON.`;

export const promptVerif = (texteDossier, affs, sources) => `Vérifie un dossier rédigé par une autre IA à partir de sources de presse.
Pour CHAQUE affirmation numérotée, compare-la au passage de la source et dis si elle est entièrement soutenue (pas d'exagération, pas de chiffre ou de date différents, attribution correcte des déclarations).
Puis relis le texte complet et signale : toute information qui ne figure pas dans les affirmations ou les sources, tout fait tiré d'une seule source orientée (${Object.keys(ORIENTES).join(", ")}) sans être attribué, tout vocabulaire ou angle repris d'une source orientée, toute opinion présentée comme un fait, toute formulation militante, toute description de ligne de front ou de contrôle territorial militaire.

AFFIRMATIONS :
${affs.map((a, i) => `${i + 1}. « ${a.texte} » — source [${a.source}] : passage : « ${a.contexte} »`).join("\n")}

TEXTE COMPLET DU DOSSIER :
${texteDossier}

SOURCES (texte, tronqué si long) :
${sources.map((s, i) => `[${i + 1}] ${s.media} : ${s.texte.slice(0, Math.floor(36000 / Math.max(1, sources.length)))}`).join("\n")}

Un arrondi n'est pas une erreur (« une quarantaine » pour 41, « environ 6 500 » pour 6 495). Un fait absent des sources ci-dessous n'est « bloquant » que s'il est précis (nom, chiffre, date, déclaration) ET introuvable dans les affirmations et les sources ; une source pouvant être tronquée, ne signale pas les généralités de contexte.

Réponds en JSON : {"verdicts":[{"n":1,"soutenue":true,"raison":"..."}],"problemes":[{"gravite":"bloquant ou mineur","description":"..."}]}
« bloquant » = information fausse, non sourcée, déformée, opinion présentée comme un fait, jugement de valeur de l'auteur (« à juste titre », « heureusement »…), détail de vie privée sans portée politique, ligne de front. « mineur » = imprécision de style sans erreur factuelle.`;

// ---------- Filtre programmé ----------
export const tousTextes = (d) => [d.titre, d.question, d.resume, ...(d.sections || []).flatMap((s) => [s.titre, ...(s.paragraphes || [])]), ...(d.retenir || []), ...(d.reperes || []).flatMap((r) => [r?.lib, r?.val]),
  ...(d.acteurs || []).flatMap((a) => [a.nom, a.role, a.declare, a.contraintes]), ...(d.chrono || []).flatMap((c) => [c.date, c.fait, c.explication]), ...(d.perspectives || []),
  d.oral?.problematique, ...(d.oral?.plan || []), ...(d.oral?.notions || []), d.oral?.question_piege, d.oral?.reponse].filter((x) => typeof x === "string");

// Mise en forme automatique avant contrôle : références groupées « [2,9] » éclatées en « [2][9] »,
// et extraits presque exacts remplacés par la phrase réelle de la source (Gemini recopie parfois approximativement).
export function reparer(d, sources) {
  if (!d || typeof d !== "object") return d;
  const eclater = (x) => typeof x === "string" ? x.replace(/\[(\d{1,2}(?:\s*[,;]\s*\d{1,2})+)\]/g, (m, l) => l.split(/\s*[,;]\s*/).map((n) => `[${n}]`).join("")) : Array.isArray(x) ? x.map(eclater) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, eclater(v)])) : x;
  d = eclater(d);
  // Structure réparée sans appel à Gemini (chaque correction raccourcissait l'article) :
  // « Pourquoi » déplacé après l'actualité, première section renommée « Ce qu'il faut savoir : … ».
  if (Array.isArray(d.sections) && d.sections.length >= 3) {
    const finale = (s) => /ne (disent|précisent) pas/i.test(String(s?.titre || ""));
    const i = d.sections.findIndex((s) => /^pourquoi\b/i.test(String(s?.titre || "").trim()));
    if (i >= 0 && i < 2) {
      const [pq] = d.sections.splice(i, 1);
      const fin = d.sections.findIndex(finale);
      d.sections.splice(fin >= 0 ? fin : d.sections.length, 0, pq);
    }
    const t0 = String(d.sections[0]?.titre || "").trim();
    if (d.sections[0] && !/^ce qu.il faut savoir/i.test(t0) && !/^pourquoi\b/i.test(t0)) d.sections[0].titre = `Ce qu'il faut savoir : ${t0.charAt(0).toLowerCase()}${t0.slice(1)}`;
  }
  if (Array.isArray(d.oral?.notions)) d.oral.notions = d.oral.notions.filter((n) => !/^g[ée]opolitique$/i.test(String(n).trim()));
  const mots = (t) => norm(t).split(/[^a-z0-9]+/).filter((w) => w.length > 3);
  for (const a of d.affirmations || []) {
    const src = sources[(a.source || 0) - 1];
    if (!src || !a.extrait || norm(src.texte).includes(norm(a.extrait))) continue;
    const cible = new Set(mots(a.extrait));
    if (cible.size < 3) continue;
    let meilleure = null, score = 0;
    for (const ph of src.texte.split(/(?<=[.!?»])\s+/)) {
      const m = new Set(mots(ph)); let commun = 0;
      for (const w of cible) if (m.has(w)) commun++;
      const sc = commun / cible.size;
      if (sc > score && ph.length < 600) { score = sc; meilleure = ph.trim(); }
    }
    // Les chiffres de l'extrait doivent aussi être dans la phrase retenue
    const chiffres = (a.extrait.match(/\d+/g) || []).every((n) => meilleure?.includes(n));
    if (meilleure && score >= 0.75 && chiffres) a.extrait = meilleure;
  }
  return d;
}

export function filtrer(d, sources) {
  if (!d || typeof d !== "object") return ["Réponse de la rédactrice illisible."];
  Object.assign(d, reparer(d, sources));
  const p = [];
  if (!d.titre || !d.question || !d.resume) p.push("Titre, question centrale ou résumé manquant.");
  if ((d.sections || []).length < 3) p.push("Au moins 3 sections.");
  // Idées à retenir oubliées (Gemini les perd parfois en corrigeant) : première phrase sourcée de chaque section, déjà vérifiée avec l'article.
  if ((d.retenir || []).length < 3) {
    const premieres = (d.sections || []).filter((s) => !/ne (disent|précisent) pas/i.test(s.titre || "")).map((s) => (String(s.paragraphes?.[0] || "").match(/^.*?(?:(?:\s*\[\d+\])+\s*[.!?]|[.!?](?:\s*\[\d+\])+)/) || [])[0]).filter(Boolean);
    d.retenir = [...(d.retenir || []), ...premieres].slice(0, 5);
  }
  if ((d.retenir || []).length < 3) p.push("Au moins 3 idées à retenir.");
  if ((d.affirmations || []).length < 4) p.push("Trop peu d'affirmations vérifiables (au moins 4).");
  // Structure exigée par la ligne éditoriale
  if (!(d.sections || []).some((s) => /^pourquoi\b/i.test(String(s.titre || "").trim())))
    p.push("Il manque la section dont l'intertitre commence par « Pourquoi » : elle explique les motivations profondes des acteurs, d'après les sources.");
  const iPourquoi = (d.sections || []).findIndex((s) => /^pourquoi\b/i.test(String(s.titre || "").trim()));
  if (iPourquoi >= 0 && iPourquoi < 2) p.push("La section « Pourquoi… » vient après le récit de l'actualité (ordre : Ce qu'il faut savoir, l'actualité, Pourquoi, Ce que les sources ne disent pas).");
  if (/fiches? (de fond |d'information )?d'atlas|selon atlas|d'après atlas|article d'atlas/i.test(tousTextes(d).join(" ")))
    p.push("Ne cite jamais Atlas ni ses fiches comme source dans le texte : attribue le fait au média d'origine (« selon France 24 ») ou garde la version des autres sources.");
  if (!/^ce qu.il faut savoir/i.test(String(d.sections?.[0]?.titre || "").trim()))
    p.push("La première section doit s'intituler « Ce qu'il faut savoir… » et raconter l'origine de l'affaire avant l'actualité du jour.");
  const motsSections = (d.sections || []).flatMap((s) => s.paragraphes || []).join(" ").split(/\s+/).filter(Boolean).length;
  if (motsSections < 850) p.push(`Article trop maigre (${motsSections} mots dans les sections, 850 au moins) : développe chaque section à partir des sources au lieu de les résumer.`);
  const sansAnnee = (d.chrono || []).filter((c) => !/\b\d{3,4}\b/.test(String(c.date || ""))).map((c) => `« ${c.date} »`);
  if (sansAnnee.length) p.push(`Dates de la chronologie sans année : ${sansAnnee.join(", ")}. Écris la date complète avec l'année.`);
  if ((d.oral?.notions || []).some((n) => /^g[ée]opolitique$/i.test(String(n).trim()))) p.push("« Géopolitique » n'est pas une notion à maîtriser : choisis des notions précises liées au sujet.");
  if (/sources? orient[ée]es?/i.test(tousTextes(d).join(" "))) p.push("Ne mentionne jamais l'étiquette interne « source orientée » dans l'article : attribue simplement (« selon Libération »).");
  return [...new Set([...p, ...controler(tousTextes(d), d.affirmations, sources)])].slice(0, 25);
}

// Règles communes à tout texte écrit par l'IA : sources citées, extraits mot pour mot, nombres et citations rattachés, ligne éditoriale.
export function controler(textes, affirmations, sources) {
  const p = [];
  affirmations = affirmations || [];
  const tout = textes.join("\n");
  if (/https?:\/\/|www\.|<[a-z/][^>]*>/i.test(tout)) p.push("Le texte contient un lien ou du HTML : interdit.");
  for (const m of tout.matchAll(/\[(\d+)\]/g)) if (+m[1] < 1 || +m[1] > sources.length) { p.push(`Référence [${m[1]}] inexistante.`); break; }
  if (/ligne(s)? de front|front (nord|sud|est|ouest)\b|(contr[ôo]le|tient|occupe)n?t? (d[ée]sormais )?(environ |pr[èe]s de )?\d+ ?(%|pour ?cent) du territoire|avanc[ée]e?s? de \d+ ?km|gains? territoriaux/i.test(tout))
    p.push("Description de ligne de front ou de contrôle territorial : interdit par la ligne éditoriale.");
  const sourcesN = sources.map((s) => norm(s.texte));
  affirmations.forEach((a, i) => {
    const t = sourcesN[(+a.source || 0) - 1];
    if (!t) p.push(`Affirmation ${i + 1} : source [${a.source}] inexistante.`);
    else if (!a.extrait || norm(a.extrait).length < 15 || !t.includes(norm(a.extrait))) p.push(`Affirmation ${i + 1} (« ${String(a.texte).slice(0, 80)} ») : l'extrait ne figure pas mot pour mot dans la source [${a.source}].`);
  });
  const preuves = norm(affirmations.map((a) => a.texte + " " + a.extrait).join(" ")).replace(/\s/g, "");
  const nombres = new Set();
  // Les jours d'une date (« 23 novembre ») peuvent être calculés par la rédaction : ils ne sont pas contrôlés.
  const MOIS = "janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[ûu]t|septembre|octobre|novembre|d[ée]cembre";
  // « en 2026, 351 personnes » : une virgule suivie d'une espace sépare deux nombres (en français, la virgule décimale n'a pas d'espace).
  for (const t of textes) for (const m of t.replace(/\[\d+\]/g, "").replace(/,\s+/g, " ; ").replace(new RegExp(`\\b(1er|[12]?\\d|3[01])\\s+(${MOIS})`, "gi"), "$2").matchAll(/\d[\d\s.,]*\d|\d/g)) {
    const n = m[0].replace(/[\s  ]/g, "");
    // L'année en cours et la précédente servent à dater (la chronologie l'exige) : elles ne sont pas contrôlées.
    if (n === jourParis().slice(0, 4) || n === String(+jourParis().slice(0, 4) - 1)) continue;
    if (n.length && !(n.length === 1 && /^[1-5]$/.test(n))) nombres.add(n);
  }
  const brut = sources.map((x) => norm(x.texte).replace(/\s/g, "")).join(" ");
  // Arrondis admis : « environ 6 500 » pour 6 495 ou « 830 000 » pour 829 600 (écart de 2 % au plus, nombres d'au moins 100).
  const val = (x) => Number(String(x).replace(/\s/g, "").replace(/(\d)\.(?=\d{3}\b)/g, "$1").replace(",", "."));
  const chiffresSources = [...new Set((sources.map((x) => x.texte).join(" ").replace(/,\s+/g, " ; ").match(/\d[\d\s  .,]*\d|\d/g) || []).map((x) => val(x.replace(/[\s  ]/g, ""))).filter((x) => x >= 100))];
  // Ordres de grandeur écrits en lettres dans les sources (« un millier », « une soixantaine »…)
  const LETTRES = { dizaine: 10, douzaine: 12, quinzaine: 15, vingtaine: 20, trentaine: 30, quarantaine: 40, cinquantaine: 50, soixantaine: 60, centaine: 100, millier: 1000, milliers: 1000, million: 1e6, millions: 1e6 };
  const enLettres = norm(sources.map((x) => x.texte).join(" ")).match(/\b(dizaine|douzaine|quinzaine|vingtaine|trentaine|quarantaine|cinquantaine|soixantaine|centaine|milliers?|millions?)\b/g) || [];
  for (const w of new Set(enLettres)) chiffresSources.push(LETTRES[w]);
  const LETTRES_VALEURS = new Set(Object.values(LETTRES));
  const arrondi = (n) => { const x = val(n); return (x >= 100 || LETTRES_VALEURS.has(x)) && chiffresSources.some((y) => Math.abs(x - y) / y <= 0.02); };
  for (const n of nombres) if (!preuves.includes(n) && !brut.includes(n) && !brut.includes(n.replace(",", ".")) && !arrondi(n)) p.push(`Le nombre « ${n} » ne figure dans aucune source.`);
  // Tics d'écriture automatique : refusés, la correction les reformule.
  const tics = tout.match(/dans un contexte de|il convient de (noter|souligner)|il est (important|essentiel) de (noter|souligner)|force est de constater|en d[ée]finitive|\ben somme\b|joue un r[ôo]le (crucial|cl[ée])|\benjeu majeur\b|\bcrucial(e|es|aux)?\b|les sources (d'information )?disponibles pr[ée]sentent une concordance/gi);
  // Texte abîmé par le modèle (« d me stabilisation », « il s me s'agissait »)
  const abimes = tout.match(/(?<!\p{L})(d|s|l|n|j|c|qu|à) me (?=\p{L})/giu);
  if (abimes) p.push(`Texte abîmé à réécrire (mots manquants autour de « me ») : ${abimes.length} endroit(s).`);
  // Mots anglais restés dans la traduction (« a declared », « historically »…)
  const anglais = tout.replace(/«[^»]*»|"[^"]*"/g, "").match(/(?<!\p{L})(declared|said|stated|historically|however|insisted|coverage|strictly|currently|already|really|warned|claimed|added|political|policy|government|between|against|during|would|should|could|without|whether|which|whose|and|has been|have been|according to|meanwhile|although|announced|reportedly)(?!\p{L})/giu);
  if (anglais) p.push(`Mots anglais à traduire : ${[...new Set(anglais.map((x) => x.toLowerCase()))].join(", ")}.`);
  // Lisibilité : phrases trop longues
  const phrases = textes.join(" ").replace(/\[\d+\]/g, "").split(/(?<=[.!?])\s+/).map((x) => x.split(/\s+/).filter(Boolean).length).filter((n) => n > 3);
  const longues = phrases.filter((n) => n > 45).length, moyenne = phrases.reduce((a, b) => a + b, 0) / Math.max(1, phrases.length);
  if (longues > 2 || moyenne > 26) p.push(`Phrases trop longues pour un lecteur non spécialiste (${Math.round(moyenne)} mots en moyenne, ${longues} de plus de 45 mots) : coupe-les, une idée par phrase.`);
  const jugements = tout.replace(/«[^»]*»|"[^"]*"/g, "").match(/(?<!\p{L})(à juste titre|heureusement|malheureusement|h[ée]las|scandaleu(x|se|sement)|honteu(x|se|sement)|inadmissible)(?!\p{L})/giu);
  if (jugements) p.push(`Jugement de valeur de l'auteur à supprimer (Atlas expose, il ne juge pas) : ${[...new Set(jugements.map((x) => x.toLowerCase()))].join(", ")}.`);
  if (tics) p.push(`Formules creuses à reformuler en langage simple : ${[...new Set(tics.map((x) => x.toLowerCase()))].join(", ")}.`);
  for (const m of tout.matchAll(/«\s*([^»]{12,})\s*»/g)) if (!sourcesN.some((t) => t.includes(norm(m[1].replace(/^[\s\u00a0\u202f]+|[\s\u00a0\u202f]+$/g, "")).trim()))) p.push(`Citation non retrouvée dans les sources : « ${m[1].slice(0, 80)} ».`);
  return p;
}

// ---------- Étapes ----------
async function etat(env, date) {
  const r = await env.DB.prepare("SELECT * FROM generation WHERE date = ?").bind(date).first();
  return r ? { date, etape: r.etape, e: JSON.parse(r.etat), journal: r.journal } : null;
}
async function sauver(env, g, etape, ligne) {
  const journal = (g.journal || "") + `${new Date().toISOString().slice(11, 16)} UTC — ${ligne}\n`;
  await env.DB.prepare("INSERT INTO generation (date, etape, etat, journal, maj_le) VALUES (?, ?, ?, ?, datetime('now')) ON CONFLICT(date) DO UPDATE SET etape = excluded.etape, etat = excluded.etat, journal = excluded.journal, maj_le = excluded.maj_le")
    .bind(g.date, etape, JSON.stringify(g.e), journal).run();
  g.etape = etape; g.journal = journal;
}

export async function demarrer(env, date = jourParis(), force = false) {
  const g = await etat(env, date);
  if (g && !force) return g;
  const n = { date, etape: "collecte", e: { essais: 0 }, journal: "" };
  await sauver(env, n, "collecte", force ? "Génération relancée depuis l'administration." : "Démarrage de la génération du jour.");
  return n;
}

// Fait avancer la génération d'une étape. Renvoie l'état.
export async function avancer(env, url, date = jourParis()) {
  let g = await etat(env, date);
  if (!g) g = await demarrer(env, date);
  if (g.etape === "termine") return g;
  if ((g.e.essais || 0) >= 3) { // trois tentatives sans réponse (calcul coupé, délai dépassé) : on passe à la suite
    const coupe = `Étape « ${g.etape} » en échec trois fois (erreurs ci-dessus, ou calcul coupé par Cloudflare) : on passe à la suite.`;
    g.e.essais = 0;
    if (["abandon", "publication"].includes(g.etape)) { await suivant(env, url, g, coupe); return g; }
    g.e.raisons = [coupe];
    await sauver(env, g, "abandon", coupe);
    return g;
  }
  g.e.essais = (g.e.essais || 0) + 1;
  await env.DB.prepare("UPDATE generation SET etat = ? WHERE date = ?").bind(JSON.stringify(g.e), date).run();
  try {
    await ETAPES[g.etape](env, url, g);
    if (g.etape !== "termine") { g.e.essais = 0; await env.DB.prepare("UPDATE generation SET etat = ? WHERE date = ?").bind(JSON.stringify(g.e), date).run(); }
  } catch (err) {
    await sauver(env, g, g.etape, `Erreur à l'étape ${g.etape} (essai ${g.e.essais}/3) : ${err.message}`);
  }
  return g;
}

const ETAPES = {
  async collecte(env, url, g) {
    const listes = await Promise.all(FLUX.map(lireFlux));
    const limite = Date.now() - 48 * 3600 * 1000;
    const vus = new Set();
    const articles = listes.flat().filter((a) => (a.analyse || !a.date || a.date > limite) && !vus.has(a.url) && vus.add(a.url)).slice(0, 130);
    const medias = new Set(articles.map((a) => a.media));
    if (articles.length < 10 || medias.size < 2) throw new Error(`trop peu d'articles récupérés (${articles.length}, ${medias.size} médias)`);
    const recents = (await env.DB.prepare("SELECT titre, fil, contenu FROM dossiers WHERE statut = 'publie' ORDER BY date DESC LIMIT 3").all()).results
      .map((r) => ({ titre: r.titre, fil: r.fil, pays: (JSON.parse(r.contenu).pays || []).join(",") }));
    g.e.articles = articles; g.e.recents = recents;
    await sauver(env, g, "choix", `${articles.length} articles collectés auprès de ${medias.size} médias de la liste blanche.`);
  },
  async choix(env, url, g) {
    const c = await gemini(env, promptChoix(g.e.articles, g.e.recents), 0.4);
    const index = await donnee(env, url, "/data/index-pays.json");
    const sujets = (c.sujets || []).map((x) => {
      const ids = [...new Set((x.articles || []).map(Number))].filter((i) => g.e.articles[i - 1]).slice(0, 7);
      return { sujet: String(x.sujet || "").slice(0, 200), fil: FIL_PAR_ID[x.fil] ? x.fil : filPour(x.sujet), lien: CONFLIT_PAR_ID[x.lien] || ELECTION_PAR_ID[x.lien] ? x.lien : null,
        pays: (x.pays || []).filter((p) => index[p]).slice(0, 8), articles: ids.map((i) => g.e.articles[i - 1]) };
    }).map((x) => ({ ...x, articles: sansBiais(x, x.articles) })).filter((x) => x.sujet && new Set(x.articles.filter((a) => !a.analyse).map((a) => a.media)).size >= 2).slice(0, 3);
    if (!sujets.length) throw new Error("aucun sujet couvert par deux médias différents");
    g.e = { sujets, i: 0, publies: 0, recents: g.e.recents };
    await sauver(env, g, "lecture", `${sujets.length} sujet(s) retenu(s) : ${sujets.map((x) => `« ${x.sujet} »`).join(", ")}.`);
  },
  async lecture(env, url, g) {
    const sujet = g.e.sujets[g.e.i];
    g.e.choix = sujet; delete g.e.dossier; delete g.e.corrige; delete g.e.verification; delete g.e.raisons; delete g.e.problemes;
    const lus = await lireSources(sujet.articles, 6);
    const medias = new Set(lus.filter((x) => !x.analyse).map((x) => x.media));
    const fond = ficheDeFond(sujet.lien);
    if (fond && medias.size >= 2) lus.push(fond);
    if (lus.length < 2 || medias.size < 2 || !lus.some((x) => !x.court) || !lus.some((x) => !x.analyse && !ORIENTES[x.media])) {
      g.e.raisons = [`Sujet « ${sujet.sujet} » : ${lus.length} article(s) lisible(s) sur ${sujet.articles.length} (articles payants ou bloqués aux robots). Il en faut deux, de deux médias, dont un non orienté.`];
      await sauver(env, g, "abandon", g.e.raisons[0]);
      return;
    }
    g.e.sources = lus;
    await sauver(env, g, "redaction", `« ${sujet.sujet} » : ${lus.length} articles lus intégralement (${[...medias].join(", ")}).`);
  },
  async redaction(env, url, g) {
    const d = await redacteur(env, promptRedaction(g.e.sources, g.e.choix), 0.4);
    g.e.dossier = d;
    const p = filtrer(d, g.e.sources);
    if (p.length) { g.e.problemes = p; await sauver(env, g, "correction", `Filtre programmé : ${p.length} problème(s) — ${p.slice(0, 2).join(" ; ")}`); return; }
    await sauver(env, g, "verification", "Rédaction terminée ; filtre programmé passé.");
  },
  async correction(env, url, g) {
    const d = await redacteur(env, promptCorrection(g.e.dossier, g.e.problemes, g.e.sources), 0.2);
    g.e.dossier = d; g.e.corrige = true;
    const p = filtrer(d, g.e.sources);
    if (p.length) { g.e.raisons = p; await sauver(env, g, "abandon", `Après correction, le filtre relève encore ${p.length} problème(s) — ${p.slice(0, 2).join(" ; ")}`); return; }
    await sauver(env, g, "verification", "Correction terminée ; filtre programmé passé.");
  },
  async verification(env, url, g) {
    const d = g.e.dossier, S = g.e.sources;
    const affs = (d.affirmations || []).map((a) => {
      const t = S[a.source - 1].texte, k = norm(t).indexOf(norm(a.extrait));
      return { texte: a.texte, source: a.source, contexte: k >= 0 ? t.slice(Math.max(0, k - 300), k + norm(a.extrait).length + 300) : a.extrait };
    });
    const v = await verificatrice(env, promptVerif(tousTextes(d).join("\n"), affs, S));
    if (!Array.isArray(v.verdicts) || v.verdicts.length < Math.min(affs.length, 3)) throw new Error("réponse incomplète de la vérificatrice");
    const refusees = v.verdicts.filter((x) => x.soutenue === false).map((x) => `Affirmation ${x.n} non soutenue : ${x.raison || ""}`);
    const bloquants = (v.problemes || []).filter((x) => /bloq/i.test(x.gravite || "")).map((x) => x.description);
    const mineurs = (v.problemes || []).filter((x) => !/bloq/i.test(x.gravite || "")).map((x) => x.description);
    const sensible = FILS_SENSIBLES.includes(g.e.choix.fil) || !!g.e.choix.lien || /guerre|élection|scrutin|présidentielle|législatives|référendum/i.test(d.titre + " " + d.resume);
    const problemes = [...refusees, ...bloquants, ...(sensible ? mineurs : [])];
    g.e.verification = { verdicts: v.verdicts, problemes: v.problemes || [], sensible };
    if (problemes.length) {
      if (!g.e.corrige) { g.e.problemes = problemes; await sauver(env, g, "correction", `Vérification : ${problemes.length} problème(s)${sensible ? " (sujet sensible : aucune réserve tolérée)" : ""}.`); }
      else if (refusees.length + bloquants.length === 0) { g.e.verification.reserves = mineurs; await sauver(env, g, "publication", `Vérification après correction : seules des réserves mineures restent (${mineurs.length}), publication.`); }
      else { g.e.raisons = [...refusees, ...bloquants]; await sauver(env, g, "abandon", `Vérification après correction : ${problemes.length} problème(s) restant(s).`); }
      return;
    }
    await sauver(env, g, "publication", `Vérification réussie (${v.verdicts.length} affirmations soutenues${mineurs.length ? `, ${mineurs.length} remarque(s) mineure(s)` : ""}).`);
  },
  async publication(env, url, g) {
    const d = g.e.dossier, ch = g.e.choix;
    const contenu = { ...d, resume: String(d.resume).replace(/\s*\[\d+\]/g, ""), fil: ch.fil, lien: ch.lien, pays: ch.pays, sources: g.e.sources.map((x, i) => ({ id: "s" + (i + 1), nom: x.titre, organisme: x.media, url: x.url, date: g.date, nature: x.analyse ? "Analyse de fond" : "Article d'actualité" })),
      publie: g.date, chiffre: chiffreVerifie(d.chiffre, g.e.sources) };
    const slug = `${g.date}-${String(d.titre).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60)}`;
    await env.DB.prepare("INSERT INTO dossiers (slug, date, statut, titre, fil, sensible, contenu, verification, publie_le) VALUES (?, ?, 'publie', ?, ?, ?, ?, ?, datetime('now')) ON CONFLICT(slug) DO UPDATE SET statut = 'publie', contenu = excluded.contenu, verification = excluded.verification")
      .bind(slug, g.date, String(d.titre).slice(0, 200), ch.fil, g.e.verification.sensible ? 1 : 0, JSON.stringify(contenu), JSON.stringify(g.e.verification)).run();
    g.e.publies = (g.e.publies || 0) + 1; g.e.slug = slug; g.e.titre = d.titre;
    await suivant(env, url, g, `Publié : /dossiers/${slug}`);
  },
  async abandon(env, url, g) {
    const titre = g.e.dossier?.titre || g.e.choix?.sujet || "Génération du " + g.date;
    await env.DB.prepare("INSERT INTO dossiers (slug, date, statut, titre, fil, contenu, verification, raisons) VALUES (?, ?, 'rejete', ?, ?, ?, ?, ?)")
      .bind(`rejet-${g.date}-${Date.now().toString(36)}`, g.date, String(titre).slice(0, 200), g.e.choix?.fil || null, JSON.stringify(g.e.dossier || {}), JSON.stringify(g.e.verification || null), JSON.stringify(g.e.raisons || g.e.problemes || ["Raison inconnue"])).run();
    await suivant(env, url, g, `Article non publié : « ${titre} ».`);
  },
};

// Passe au sujet suivant, ou termine la journée.
async function suivant(env, url, g, ligne) {
  g.e.i = (g.e.i || 0) + 1;
  for (const k of ["sources", "dossier", "corrige", "verification", "raisons", "problemes"]) delete g.e[k];
  if (g.e.sujets && g.e.i < g.e.sujets.length) { await sauver(env, g, "lecture", ligne); return; }
  await sauver(env, g, "termine", `${ligne} Fin de la journée : ${g.e.publies || 0} article(s) publié(s).`);
  await notifier(env, url);
}

// Chiffre du jour : gardé seulement si l'extrait est dans la source et contient la valeur.
export function chiffreVerifie(c, sources) {
  if (!c || !c.valeur || !c.extrait) return null;
  const t = sources[(+c.source || 0) - 1];
  const v = String(c.valeur).replace(/[\s  ]/g, "");
  if (!t || !norm(t.texte).includes(norm(c.extrait)) || !norm(c.extrait).replace(/\s/g, "").includes(v) || !/\d/.test(v)) return null;
  return { valeur: String(c.valeur).slice(0, 20), unite: String(c.unite || "").slice(0, 40), phrase: String(c.phrase || "").replace(/\s*\[\d+\]/g, "").slice(0, 200), source: { nom: t.titre, organisme: t.media, url: t.url } };
}

// La fiche Atlas d'une guerre ou d'une élection suivie (vérifiée source par source) sert de contexte de fond.
export function ficheDeFond(lien) {
  const c = CONFLIT_PAR_ID[lien], e = ELECTION_PAR_ID[lien];
  if (!c && !e) return null;
  const nettoie = (t) => t.replace(/\s*\[\d+\]/g, "");
  const texte = c ? [c.resume, ...c.sections.map(([t, p]) => `${t}. ${nettoie(p)}`)].join("\n")
    : [e.resume, `Candidats : ${e.candidats.map(([n, r]) => `${n} (${r})`).join(" ; ")}`, nettoie(e.enjeux), nettoie(e.sondages)].join("\n");
  const src = (c || e).sources;
  return { media: `Atlas, fiche de fond d'après ${[...new Set(src.map((x) => x.o))].join(", ")}`, analyse: true, titre: (c || e).titre, url: `/${c ? "conflits" : "elections"}/${lien}`, texte };
}

const NAVIGATEUR = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 AtlasBot/1.0", accept: "text/html,application/xhtml+xml", "accept-language": "fr-FR,fr;q=0.9" };
export async function lireSources(liste, max) {
  const lus = [];
  for (const a of liste) {
    if (lus.length >= max) break;
    let texte = "";
    try {
      const r = await fetch(a.url, { signal: AbortSignal.timeout(15000), headers: NAVIGATEUR, redirect: "follow" });
      if (r.ok && domaineAutorise(r.url || a.url)) texte = extraireTexte(await r.text());
    } catch {}
    const base = { media: a.media, analyse: !!a.analyse, titre: a.titre, url: a.url };
    if (texte.length >= 1200) lus.push({ ...base, texte: texte.slice(0, 9000) });
    // ponytail: page bloquée (403 anti-robots) → on garde le résumé du flux RSS du média, marqué court
    else if ((a.resume || "").length >= 120) lus.push({ ...base, court: true, texte: `${a.titre}. ${a.resume}` });
  }
  return lus;
}

// ---------- Notifications (Web Push sans contenu : le téléphone affiche un message et ouvre l'admin) ----------
const enc = new TextEncoder();
const b64url = (buf) => { let s = ""; for (const b of new Uint8Array(buf)) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
async function vapid(env, aud) {
  const h = b64url(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const p = b64url(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: env.SITE_URL || "mailto:atlas@example.org" })));
  const k = await crypto.subtle.importKey("jwk", JSON.parse(env.VAPID_PRIVATE_JWK), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  return `${h}.${p}.${b64url(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, enc.encode(`${h}.${p}`)))}`;
}
export async function notifier(env) {
  if (!env.VAPID_PRIVATE_JWK || !env.VAPID_PUBLIC) return { envoye: 0, raison: "notifications non configurées" };
  const { results } = await env.DB.prepare("SELECT endpoint FROM push_abos LIMIT 10").all();
  let envoye = 0;
  for (const { endpoint } of results) {
    try {
      const r = await fetch(endpoint, { method: "POST", headers: { authorization: `vapid t=${await vapid(env, new URL(endpoint).origin)}, k=${env.VAPID_PUBLIC}`, ttl: "43200", urgency: "normal", "content-length": "0" } });
      if (r.status === 404 || r.status === 410) await env.DB.prepare("DELETE FROM push_abos WHERE endpoint = ?").bind(endpoint).run();
      else if (r.ok) envoye++;
    } catch (e) { console.error("push", e); }
  }
  return { envoye };
}
