// Dossier quotidien automatique. Une étape par passage du Cron (toutes les 15 min entre 4 h et 7 h UTC) :
// collecte → choix → lecture → rédaction → filtre → vérification → (correction → filtre → vérification) → publication ou abandon.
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
];
// Liste blanche (domaines). C = actualité ; A et B servent aux ressources et aux sources de fond.
export const LISTE_BLANCHE = {
  C: ["afp.com", "france24.com", "rfi.fr", "francetvinfo.fr", "franceinfo.fr", "lemonde.fr", "lesechos.fr", "lefigaro.fr", "courrierinternational.com"],
  A: ["insee.fr", "ined.fr", "banque-france.fr", "ec.europa.eu", "un.org", "worldbank.org", "banquemondiale.org", "imf.org", "oecd.org", "iea.org", "ipcc.ch", "meteofrance.com", "meteofrance.fr", "brgm.fr"],
  B: ["geoconfluences.ens-lyon.fr", "vie-publique.fr", "ladocumentationfrancaise.fr", "diplomatie.gouv.fr", "ifri.org", "iris-france.org", "frstrategie.org", "sciencespo.fr", "diploweb.com", "arte.tv", "lejournal.cnrs.fr"],
};
export const domaineAutorise = (u) => {
  try { const h = new URL(u).hostname.replace(/^www\./, ""); return Object.values(LISTE_BLANCHE).flat().some((d) => h === d || h.endsWith("." + d)); } catch { return false; }
};
const FILS_SENSIBLES = ["proche-orient", "ukraine", "iran-golfe", "sahel"];
const MODELE_VERIF = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

export const jourParis = (d = new Date()) => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(d);
const norm = (s) => String(s || "").toLowerCase().normalize("NFC").replace(/[’‘`´]/g, "'").replace(/[«»“”"]/g, '"').replace(/[  ]/g, " ").replace(/\s+/g, " ").trim();

// ---------- Outils texte ----------
function entites(s) {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
}
const sansBalises = (s) => entites(s).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const balise = (bloc, nom) => { const m = bloc.match(new RegExp(`<${nom}[^>]*>([\\s\\S]*?)</${nom}>`, "i")); return m ? sansBalises(m[1]) : ""; };

async function lireFlux(f) {
  try {
    const r = await fetch(f.url, { headers: { "user-agent": "AtlasBot/1.0 (site pedagogique)" }, cf: { cacheTtl: 600 } });
    if (!r.ok) return [];
    const xml = (await r.text()).slice(0, 120000); // ponytail: limite de calcul de l'offre gratuite (10 ms) : on ne lit que le début du flux
    return (xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || []).slice(0, 25).map((it) => ({
      media: f.media, titre: balise(it, "title").slice(0, 250), url: balise(it, "link").slice(0, 400),
      resume: balise(it, "description").slice(0, 400), date: Date.parse(balise(it, "pubDate")) || 0,
    })).filter((a) => a.titre && domaineAutorise(a.url));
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
function jsonSouple(t) {
  if (t && typeof t === "object") return t;
  const s = String(t || "").replace(/^```(?:json)?\s*|```\s*$/g, "").trim();
  try { return JSON.parse(s); } catch {}
  const a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a >= 0 && b > a) return JSON.parse(s.slice(a, b + 1));
  throw new Error("réponse IA illisible");
}
async function gemini(env, prompt, temperature = 0.3) {
  if (!env.GEMINI_API_KEY) throw new Error("clé Gemini absente");
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent`, {
    method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature, responseMimeType: "application/json", maxOutputTokens: 16000 } }),
  });
  if (!r.ok) throw new Error(`Gemini ${r.status} : ${(await r.text()).slice(0, 200)}`);
  const d = await r.json();
  return jsonSouple(d?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "");
}
async function verificatrice(env, prompt) {
  if (!env.AI) throw new Error("IA de vérification (Workers AI) non configurée");
  const out = await env.AI.run(env.MODELE_VERIF || MODELE_VERIF, {
    messages: [{ role: "system", content: "Tu es vérificateur de faits pour un site pédagogique. Tu réponds uniquement par un objet JSON valide, en français." }, { role: "user", content: prompt }],
    max_tokens: 3000, temperature: 0,
  });
  return jsonSouple(out?.response ?? out);
}

// ---------- Prompts ----------
const promptChoix = (articles, recents) => `Tu es rédacteur en chef d'Atlas, un site de géographie et de géopolitique pour lycéens et candidats à Sciences Po.
Voici des articles des dernières 48 heures (id, média, titre, résumé) :
${articles.map((a, i) => `${i + 1}. [${a.media}] ${a.titre} — ${a.resume}`).join("\n")}

Choisis UN sujet pour le dossier approfondi du jour.
Règles :
- Le sujet doit être traité par au moins DEUX médias différents de la liste. Donne 3 à 6 identifiants d'articles, d'au moins deux médias différents.
- Importance internationale, intérêt pédagogique (programmes d'histoire-géographie et de HGGSP) et vraie dimension géographique (des lieux à montrer sur une carte).
- Interdit : sport, faits divers, people, culture, insolite, météo.
- Évite un sujet trop proche des dossiers récents : ${recents.length ? recents.map((r) => `« ${r.titre} » (pays : ${r.pays || "?"})`).join(" ; ") : "aucun"}. Ne reprends pas le même pays principal ni le même fil que les trois derniers dossiers, sauf événement majeur.
- Fils possibles : ${FILS.map((f) => f.id).join(", ")} (ou null).
Réponds en JSON : {"sujet":"...","fil":"... ou null","pays":["codes ISO 3166-1 alpha-3 des 1 à 8 pays principaux"],"articles":[ids],"raison":"une phrase"}`;

const promptRedaction = (sources, choix) => `Tu es rédacteur d'Atlas, un site sérieux de géographie et de géopolitique (niveau lycée et plus, préparation à Sciences Po).
Rédige le dossier du jour sur : « ${choix.sujet} ».

SOURCES — tu ne peux utiliser QUE les textes ci-dessous. Toute information absente de ces textes est interdite.
${sources.map((s, i) => `=== [${i + 1}] ${s.media} — ${s.titre}\n${s.texte}`).join("\n\n")}

RÈGLES IMPÉRATIVES
1. Aucun fait, chiffre, date, nom, citation ou relation géographique qui ne figure pas dans les sources. Pas de connaissances personnelles, même si tu es sûr.
2. Après chaque phrase qui contient un fait, mets la référence de la source : [1], [2]… Plusieurs références possibles : [1][3].
3. Chaque chiffre, chaque date et chaque citation entre guillemets doit aussi figurer dans "affirmations", avec "extrait" = un passage COPIÉ MOT POUR MOT de la source (entre 20 et 300 caractères) qui le prouve.
4. Distingue les faits, les déclarations (« selon… », « a déclaré… »), les analyses et les hypothèses. Les intentions supposées d'un acteur ne sont jamais présentées comme des faits.
5. Guerres : contexte, acteurs et enjeux uniquement. INTERDIT : ligne de front, avancées militaires, pourcentage de territoire contrôlé, « qui contrôle quoi ».
6. Ton neutre, pas de vocabulaire militant. Phrases claires ; définis brièvement chaque mot difficile. Mots du glossaire à privilégier quand ils conviennent : ${GLOSSAIRE.map((g) => g.mot).join(", ")}.
7. Pas de liens, pas d'URL, pas de HTML, pas de markdown.
8. Les sections « niveau 3 » doivent pouvoir se lire seules : ce ne sont pas des résumés tronqués.

FORMAT JSON
{"titre":"titre clair (max 110 caractères)","question":"la question centrale à laquelle répond le dossier","categorie":"une catégorie courte (ex. Énergie, Conflits, Élections, Environnement, Commerce, Démographie)","resume":"résumé introductif de 2 à 3 phrases, sourcé",
"sections":[
 {"id":"essentiel","niveau":3,"titre":"L'essentiel","paragraphes":["120 à 180 mots au total : ce qui se passe, où, depuis quand, pourquoi c'est important [n]"]},
 {"id":"comprendre","niveau":7,"titre":"Comprendre l'événement","paragraphes":["...","..."]},
 {"id":"contexte","niveau":7,"titre":"Le contexte","paragraphes":["origines historiques, géographiques, économiques ou politiques présentes dans les sources"]},
 {"id":"consequences","niveau":7,"titre":"Les conséquences","paragraphes":["distinguer conséquences déjà observées et conséquences possibles"]},
 {"id":"analyse","niveau":15,"titre":"Analyse","paragraphes":["mise en perspective, enjeux de puissance, échelles"]},
 {"id":"limites","niveau":30,"titre":"Limites des sources","paragraphes":["ce que les sources ne disent pas, désaccords entre sources, informations non vérifiables"]}],
"retenir":["3 à 5 idées à retenir, chacune sourcée [n]"],
"acteurs":[{"nom":"...","role":"rôle et intérêts [n]","declare":"objectifs déclarés si connus [n] ou \\"\\"","contraintes":"[n] ou \\"\\""}],
"chrono":[{"date":"date telle qu'écrite dans la source","fait":"...","source":n}],
"perspectives":["2 ou 3 scénarios formulés comme des hypothèses, appuyés sur les sources [n]"],
"oral":{"problematique":"une problématique d'oral","plan":["I. ...","II. ...","III. ..."],"question_piege":"une question qu'un jury pourrait poser","reponse":"réponse courte appuyée sur les sources"},
"lieux":["noms de lieux à placer sur la carte (villes, mers, détroits), en français"],
"chiffre":{"valeur":"le chiffre le plus frappant du jour, tel qu'écrit dans la source (ex. 79 ou 1,5)","unite":"unité courte (%, millions de personnes, morts…)","phrase":"une phrase qui explique ce chiffre","source":n,"extrait":"passage copié mot pour mot qui contient ce chiffre"},
"affirmations":[{"texte":"le fait vérifiable","source":n,"extrait":"passage copié mot pour mot"}]}`;

const promptCorrection = (dossier, problemes, sources) => `Tu as rédigé ce dossier pour Atlas, mais la vérification a relevé des problèmes. Corrige-les en supprimant ou en reformulant les passages concernés, en respectant les mêmes règles (uniquement les sources, références [n], affirmations avec extraits copiés mot pour mot, pas de ligne de front, ton neutre). Si un fait ne peut pas être sourcé, supprime-le.
PROBLÈMES :
${problemes.map((p, i) => `${i + 1}. ${p}`).join("\n")}

SOURCES :
${sources.map((s, i) => `=== [${i + 1}] ${s.media} — ${s.titre}\n${s.texte}`).join("\n\n")}

DOSSIER À CORRIGER (JSON) :
${JSON.stringify(dossier)}

Réponds avec le dossier corrigé complet, au même format JSON.`;

const promptVerif = (texteDossier, affs, sources) => `Vérifie un dossier rédigé par une autre IA à partir de sources de presse.
Pour CHAQUE affirmation numérotée, compare-la au passage de la source et dis si elle est entièrement soutenue (pas d'exagération, pas de chiffre ou de date différents, attribution correcte des déclarations).
Puis relis le texte complet et signale : toute information qui ne figure pas dans les affirmations ou les sources, toute opinion présentée comme un fait, toute formulation militante, toute description de ligne de front ou de contrôle territorial militaire.

AFFIRMATIONS :
${affs.map((a, i) => `${i + 1}. « ${a.texte} » — source [${a.source}] : passage : « ${a.contexte} »`).join("\n")}

TEXTE COMPLET DU DOSSIER :
${texteDossier}

EXTRAITS DES SOURCES (début) :
${sources.map((s, i) => `[${i + 1}] ${s.media} : ${s.texte.slice(0, 1500)}`).join("\n")}

Réponds en JSON : {"verdicts":[{"n":1,"soutenue":true,"raison":"..."}],"problemes":[{"gravite":"bloquant ou mineur","description":"..."}]}
« bloquant » = information fausse, non sourcée, déformée, opinion présentée comme un fait, ligne de front. « mineur » = imprécision de style sans erreur factuelle.`;

// ---------- Filtre programmé ----------
const tousTextes = (d) => [d.titre, d.question, d.resume, ...(d.sections || []).flatMap((s) => [s.titre, ...(s.paragraphes || [])]), ...(d.retenir || []),
  ...(d.acteurs || []).flatMap((a) => [a.nom, a.role, a.declare, a.contraintes]), ...(d.chrono || []).flatMap((c) => [c.date, c.fait]), ...(d.perspectives || []),
  d.oral?.problematique, ...(d.oral?.plan || []), d.oral?.question_piege, d.oral?.reponse].filter((x) => typeof x === "string");

export function filtrer(d, sources) {
  if (!d || typeof d !== "object") return ["Réponse de la rédactrice illisible."];
  const p = [];
  if (!d.titre || !d.question || !d.resume) p.push("Titre, question centrale ou résumé manquant.");
  const niv = new Set((d.sections || []).map((s) => s.niveau));
  if (!niv.has(3) || !niv.has(7)) p.push("Sections de niveau 3 et 7 obligatoires.");
  if ((d.retenir || []).length < 3) p.push("Au moins 3 idées à retenir.");
  if ((d.affirmations || []).length < 4) p.push("Trop peu d'affirmations vérifiables (au moins 4).");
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
  for (const t of textes) for (const m of t.replace(/\[\d+\]/g, "").matchAll(/\d[\d\s.,]*\d|\d/g)) {
    const n = m[0].replace(/[\s  ]/g, "");
    if (n.length && !(n.length === 1 && /^[1-5]$/.test(n))) nombres.add(n);
  }
  for (const n of nombres) if (!preuves.includes(n)) p.push(`Le nombre « ${n} » n'est rattaché à aucune affirmation sourcée.`);
  for (const m of tout.matchAll(/«\s*([^»]{12,})\s*»/g)) if (!sourcesN.some((t) => t.includes(norm(m[1])))) p.push(`Citation non retrouvée dans les sources : « ${m[1].slice(0, 80)} ».`);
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
    if (g.etape === "actus") { g.e.sujetsActu = (g.e.sujetsActu || []).slice(2); await sauver(env, g, "actus", coupe + " Sujets suivants."); return g; }
    if (["sujets", "abandon", "publication"].includes(g.etape)) { await sauver(env, g, "termine", coupe); return g; }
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
    const articles = listes.flat().filter((a) => (!a.date || a.date > limite) && !vus.has(a.url) && vus.add(a.url)).slice(0, 110);
    const medias = new Set(articles.map((a) => a.media));
    if (articles.length < 10 || medias.size < 2) throw new Error(`trop peu d'articles récupérés (${articles.length}, ${medias.size} médias)`);
    const recents = (await env.DB.prepare("SELECT titre, fil, contenu FROM dossiers WHERE statut = 'publie' ORDER BY date DESC LIMIT 3").all()).results
      .map((r) => ({ titre: r.titre, fil: r.fil, pays: (JSON.parse(r.contenu).pays || []).join(",") }));
    g.e.articles = articles; g.e.recents = recents;
    g.e.toutes = articles.map((a) => ({ media: a.media, titre: a.titre, url: a.url, resume: a.resume.slice(0, 160) }));
    await sauver(env, g, "choix", `${articles.length} articles collectés auprès de ${medias.size} médias de la liste blanche.`);
  },
  async choix(env, url, g) {
    const c = await gemini(env, promptChoix(g.e.articles, g.e.recents), 0.4);
    const ids = [...new Set((c.articles || []).map(Number))].filter((i) => g.e.articles[i - 1]).slice(0, 6);
    const medias = new Set(ids.map((i) => g.e.articles[i - 1].media));
    if (ids.length < 2 || medias.size < 2) throw new Error("le sujet proposé n'est pas couvert par deux médias différents");
    const index = await donnee(env, url, "/data/index-pays.json");
    g.e.choix = { sujet: String(c.sujet || "").slice(0, 200), fil: FIL_PAR_ID[c.fil] ? c.fil : filPour(c.sujet), pays: (c.pays || []).filter((p) => index[p]).slice(0, 8), ids, raison: c.raison };
    await sauver(env, g, "lecture", `Sujet choisi : « ${g.e.choix.sujet} » (${ids.length} articles, ${medias.size} médias).`);
  },
  async lecture(env, url, g) {
    const lus = [];
    for (const i of g.e.choix.ids) {
      const a = g.e.articles[i - 1];
      try {
        const r = await fetch(a.url, { headers: { "user-agent": "Mozilla/5.0 (compatible; AtlasBot/1.0)" }, redirect: "follow" });
        if (!r.ok || !domaineAutorise(r.url || a.url)) continue;
        const texte = extraireTexte(await r.text());
        if (texte.length >= 1200) lus.push({ media: a.media, titre: a.titre, url: a.url, texte });
      } catch { /* article illisible : ignoré */ }
    }
    const medias = new Set(lus.map((s) => s.media));
    if (lus.length < 2 || medias.size < 2) {
      g.e.raisons = [`Seulement ${lus.length} article(s) lisible(s) (articles payants ou bloqués) : impossible de vérifier avec deux médias.`];
      await sauver(env, g, "abandon", g.e.raisons[0]);
      return;
    }
    g.e.sources = lus;
    delete g.e.articles;
    await sauver(env, g, "redaction", `${lus.length} articles lus intégralement (${[...medias].join(", ")}).`);
  },
  async redaction(env, url, g) {
    const d = await gemini(env, promptRedaction(g.e.sources, g.e.choix), 0.3);
    g.e.dossier = d;
    const p = filtrer(d, g.e.sources);
    if (p.length) { g.e.problemes = p; await sauver(env, g, g.e.corrige ? "abandon" : "correction", `Filtre programmé : ${p.length} problème(s).`); if (g.e.corrige) g.e.raisons = p; return; }
    await sauver(env, g, "verification", "Rédaction terminée ; filtre programmé passé.");
  },
  async correction(env, url, g) {
    const d = await gemini(env, promptCorrection(g.e.dossier, g.e.problemes, g.e.sources), 0.2);
    g.e.dossier = d; g.e.corrige = true;
    const p = filtrer(d, g.e.sources);
    if (p.length) { g.e.raisons = p; await sauver(env, g, "abandon", `Après correction, le filtre relève encore ${p.length} problème(s).`); return; }
    await sauver(env, g, "verification", "Correction terminée ; filtre programmé passé.");
  },
  async verification(env, url, g) {
    const d = g.e.dossier, S = g.e.sources;
    const affs = (d.affirmations || []).map((a) => {
      const t = S[a.source - 1].texte, k = norm(t).indexOf(norm(a.extrait));
      return { texte: a.texte, source: a.source, contexte: k >= 0 ? t.slice(Math.max(0, k - 300), k + norm(a.extrait).length + 300) : a.extrait };
    });
    const texte = tousTextes(d).join("\n");
    const v = await verificatrice(env, promptVerif(texte, affs, S));
    const refusees = (v.verdicts || []).filter((x) => x.soutenue === false).map((x) => `Affirmation ${x.n} non soutenue : ${x.raison || ""}`);
    const bloquants = (v.problemes || []).filter((x) => /bloq/i.test(x.gravite || "")).map((x) => x.description);
    const mineurs = (v.problemes || []).filter((x) => !/bloq/i.test(x.gravite || "")).map((x) => x.description);
    if (!Array.isArray(v.verdicts) || v.verdicts.length < Math.min(affs.length, 3)) throw new Error("réponse incomplète de la vérificatrice");
    const sensible = FILS_SENSIBLES.includes(g.e.choix.fil) || /guerre|élection|scrutin|présidentielle|législatives|référendum/i.test(d.titre + " " + d.resume);
    const problemes = [...refusees, ...bloquants, ...(sensible ? mineurs : [])];
    g.e.verification = { verdicts: v.verdicts, problemes: v.problemes || [], sensible };
    if (problemes.length) {
      if (!g.e.corrige) { g.e.problemes = problemes; await sauver(env, g, "correction", `Vérification : ${problemes.length} problème(s)${sensible ? " (sujet sensible : aucune réserve tolérée)" : ""}.`); }
      else { g.e.raisons = problemes; await sauver(env, g, "abandon", `Vérification après correction : ${problemes.length} problème(s) restant(s).`); }
      return;
    }
    await sauver(env, g, "publication", `Vérification réussie (${v.verdicts.length} affirmations soutenues${mineurs.length ? `, ${mineurs.length} remarque(s) mineure(s)` : ""}).`);
  },
  async publication(env, url, g) {
    const d = g.e.dossier;
    const contenu = { ...d, resume: String(d.resume).replace(/\s*\[\d+\]/g, ""), fil: g.e.choix.fil, pays: g.e.choix.pays, sources: g.e.sources.map((s, i) => ({ id: "s" + (i + 1), nom: s.titre, organisme: s.media, url: s.url, date: g.date, nature: "Article d'actualité" })),
      publie: g.date, carte: await carteAuto(env, url, d.lieux, g.e.choix.pays), chiffre: chiffreVerifie(d.chiffre, g.e.sources) };
    const slug = `${g.date}-${String(d.titre).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60)}`;
    await env.DB.prepare("INSERT INTO dossiers (slug, date, statut, titre, fil, sensible, contenu, verification, publie_le) VALUES (?, ?, 'publie', ?, ?, ?, ?, ?, datetime('now')) ON CONFLICT(slug) DO UPDATE SET statut = 'publie', contenu = excluded.contenu, verification = excluded.verification")
      .bind(slug, g.date, String(d.titre).slice(0, 200), contenu.fil, g.e.verification.sensible ? 1 : 0, JSON.stringify(contenu), JSON.stringify(g.e.verification)).run();
    g.e = { slug, titre: d.titre, toutes: g.e.toutes || [], sujetDossier: d.titre };
    await sauver(env, g, "sujets", `Publié : /dossiers/${slug}`);
  },
  async abandon(env, url, g) {
    const titre = g.e.dossier?.titre || g.e.choix?.sujet || "Génération du " + g.date;
    const slug = `rejet-${g.date}-${Date.now().toString(36)}`;
    await env.DB.prepare("INSERT INTO dossiers (slug, date, statut, titre, fil, contenu, verification, raisons) VALUES (?, ?, 'rejete', ?, ?, ?, ?, ?)")
      .bind(slug, g.date, String(titre).slice(0, 200), g.e.choix?.fil || null, JSON.stringify(g.e.dossier || {}), JSON.stringify(g.e.verification || null), JSON.stringify(g.e.raisons || g.e.problemes || ["Raison inconnue"])).run();
    g.e = { rejete: slug, toutes: g.e.toutes || [], sujetDossier: titre };
    await sauver(env, g, "sujets", "Dossier non publié : le dossier de la veille reste à la une.");
  },
  // Actus courtes : choix de 8 sujets au plus, puis deux actus rédigées et vérifiées par passage.
  async sujets(env, url, g) {
    const toutes = g.e.toutes || [];
    if (toutes.length < 10) { await sauver(env, g, "termine", "Pas assez d'articles pour les actus."); await notifier(env, url); return; }
    const index = await donnee(env, url, "/data/index-pays.json");
    const c = await gemini(env, promptSujets(toutes, g.e.sujetDossier), 0.3);
    const sujets = (c.sujets || []).map((x) => {
      const ids = [...new Set((x.articles || []).map(Number))].filter((i) => toutes[i - 1]).slice(0, 5);
      const type = ["conflit", "election"].includes(x.type) ? x.type : "actu";
      const lien = type === "conflit" && CONFLIT_PAR_ID[x.lien] ? x.lien : type === "election" && ELECTION_PAR_ID[x.lien] ? x.lien : null;
      return { titre: String(x.sujet || "").slice(0, 160), iso: index[x.pays] ? x.pays : null, type, lien, lieu: String(x.lieu || ""), articles: ids.map((i) => toutes[i - 1]) };
    }).filter((x) => x.iso && x.titre && new Set(x.articles.map((a) => a.media)).size >= 2).slice(0, 10);
    g.e = { slug: g.e.slug, rejete: g.e.rejete, titre: g.e.titre, sujetsActu: sujets, actusFaites: 0 };
    await sauver(env, g, "actus", `${sujets.length} sujets d'actualité retenus (deux médias au moins chacun).`);
  },
  async actus(env, url, g) {
    const liste = g.e.sujetsActu || [];
    if ((g.e.actusFaites || 0) >= 8 || !liste.length) {
      await sauver(env, g, "termine", `Actus du jour : ${g.e.actusFaites || 0} publiée(s).`);
      await notifier(env, url);
      return;
    }
    const lot = liste.splice(0, 2);
    const lignes = [];
    for (const sujet of lot) {
      try {
        const r = await redigerActu(env, url, sujet, g.date);
        if (r.ok) g.e.actusFaites = (g.e.actusFaites || 0) + 1;
        lignes.push(r.ok ? `Actu publiée : ${sujet.titre}.` : `Actu « ${sujet.titre} » non publiée : ${r.raison}`);
      } catch (err) { lignes.push(`Actu « ${sujet.titre} » non publiée : ${err.message}`); }
    }
    await sauver(env, g, "actus", lignes.join(" | "));
  },
};

// ---------- Actus courtes (2 à 3 minutes de lecture) ----------
const promptSujets = (articles, dossier) => `Tu es rédacteur en chef d'Atlas (géopolitique, lycéens et candidats à Sciences Po).
Articles des dernières 48 heures :
${articles.map((a, i) => `${i + 1}. [${a.media}] ${a.titre} — ${a.resume}`).join("\n")}

Choisis jusqu'à 10 sujets d'actualité internationale distincts pour de courtes actus (2 à 3 minutes de lecture). Règles :
- chaque sujet est couvert par au moins DEUX médias différents de la liste (donne 2 à 5 identifiants d'articles) ;
- pas de sport, faits divers, people, culture, insolite ; pas de politique intérieure française ;
- pas le sujet du grand dossier du jour : « ${dossier || "aucun"} » ;
- varie les régions du monde.
Guerres déjà suivies par Atlas (type "conflit", lien = identifiant) : ${CONFLITS.map((c) => `${c.id} (${c.titre})`).join(", ")}.
Élections déjà suivies (type "election", lien = identifiant) : ${ELECTIONS.map((e) => `${e.id} (${e.titre})`).join(", ")}.
Si le sujet porte sur une autre guerre ou une autre élection, mets le type correspondant et lien = null.
JSON : {"sujets":[{"sujet":"...","pays":"code ISO alpha-3 du pays principal","type":"actu|conflit|election","lien":"identifiant ou null","lieu":"ville principale si les articles la nomment, sinon \\"\\"","articles":[ids]}]}`;

const promptActu = (sujet, sources) => `Tu es rédacteur d'Atlas. Écris une actu courte et claire (300 à 450 mots, 2 à 3 minutes de lecture) sur : « ${sujet.titre} ».
SOURCES — uniquement ces textes :
${sources.map((s, i) => `=== [${i + 1}] ${s.media} — ${s.titre}\n${s.texte}`).join("\n\n")}

Règles strictes : aucun fait hors des sources ; référence [n] après chaque phrase factuelle ; chaque chiffre, date et citation entre guillemets dans "affirmations" avec un extrait COPIÉ MOT POUR MOT ; distinguer faits et déclarations ; ton neutre ; pas de ligne de front ni de contrôle territorial militaire ; élections : rapporter les sondages cités par les sources sans jamais faire de pronostic ; pas de lien ni de HTML.
JSON : {"titre":"titre court (max 90 caractères)","chapo":"deux phrases qui résument [n]","sections":[{"titre":"Ce qui se passe","texte":"..."},{"titre":"Le contexte","texte":"..."},{"titre":"Pourquoi c'est important","texte":"..."},{"titre":"À suivre","texte":"..."}],"chiffre":{"valeur":"chiffre marquant tel qu'écrit dans la source, ou \\"\\"","unite":"...","phrase":"...","source":n,"extrait":"..."},"affirmations":[{"texte":"...","source":n,"extrait":"..."}]}`;

// Chiffre du jour : gardé seulement si l'extrait est dans la source et contient la valeur.
export function chiffreVerifie(c, sources) {
  if (!c || !c.valeur || !c.extrait) return null;
  const t = sources[(+c.source || 0) - 1];
  const v = String(c.valeur).replace(/[\s  ]/g, "");
  if (!t || !norm(t.texte).includes(norm(c.extrait)) || !norm(c.extrait).replace(/\s/g, "").includes(v) || !/\d/.test(v)) return null;
  return { valeur: String(c.valeur).slice(0, 20), unite: String(c.unite || "").slice(0, 40), phrase: String(c.phrase || "").replace(/\s*\[\d+\]/g, "").slice(0, 200), source: { nom: t.titre, organisme: t.media, url: t.url } };
}

async function lireSources(liste, max) {
  const lus = [];
  for (const a of liste) {
    if (lus.length >= max) break;
    try {
      const r = await fetch(a.url, { headers: { "user-agent": "Mozilla/5.0 (compatible; AtlasBot/1.0)" }, redirect: "follow" });
      if (!r.ok || !domaineAutorise(r.url || a.url)) continue;
      const texte = extraireTexte(await r.text());
      if (texte.length >= 1200) lus.push({ media: a.media, titre: a.titre, url: a.url, texte: texte.slice(0, 5000) });
    } catch {}
  }
  return lus;
}

async function redigerActu(env, url, sujet, date) {
  const lus = await lireSources(sujet.articles, 3);
  if (new Set(lus.map((s) => s.media)).size < 2) return { ok: false, raison: "moins de deux médias lisibles" };
  const d = await gemini(env, promptActu(sujet, lus), 0.3);
  const sections = (d.sections || []).filter((x) => x && x.titre && x.texte).slice(0, 5);
  const textes = [d.titre, d.chapo, ...sections.flatMap((x) => [x.titre, x.texte])].filter((x) => typeof x === "string");
  const p = controler(textes, d.affirmations, lus);
  if (!d.titre || sections.length < 3 || (d.affirmations || []).length < 3) p.push("actu incomplète");
  if (p.length) return { ok: false, raison: p.slice(0, 3).join(" ; ") };
  const affs = d.affirmations.map((a) => { const t = lus[a.source - 1].texte, k = norm(t).indexOf(norm(a.extrait)); return { texte: a.texte, source: a.source, contexte: k >= 0 ? t.slice(Math.max(0, k - 300), k + a.extrait.length + 300) : a.extrait }; });
  const v = await verificatrice(env, promptVerif(textes.join("\n"), affs, lus));
  if (!Array.isArray(v.verdicts) || v.verdicts.length < Math.min(affs.length, 3)) return { ok: false, raison: "vérification incomplète" };
  // Guerres et élections : aucune réserve tolérée. Autres sujets : les remarques mineures sont acceptées.
  const strict = sujet.type !== "actu";
  const pb = [...v.verdicts.filter((x) => x.soutenue === false).map((x) => "affirmation non soutenue : " + (x.raison || "")), ...(v.problemes || []).filter((x) => strict || /bloq/i.test(x.gravite || "")).map((x) => x.description)];
  if (pb.length) return { ok: false, raison: "vérification : " + pb.slice(0, 2).join(" ; ") };
  const index = await donnee(env, url, "/data/index-pays.json");
  const lieux = await donnee(env, url, "/data/lieux.json");
  const n = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const lieu = sujet.lieu && lieux.find((l) => n(l[0]) === n(sujet.lieu) && l[4] === sujet.iso);
  const base = sujet.lien && (CONFLIT_PAR_ID[sujet.lien]?.lieu || ELECTION_PAR_ID[sujet.lien]?.lieu);
  const [lon, lat] = lieu ? [lieu[2], lieu[3]] : base || [index[sujet.iso].lx, index[sujet.iso].ly];
  const contenu = { titre: d.titre, chapo: String(d.chapo || "").replace(/\s*\[\d+\]/g, ""), chapoCite: d.chapo, sections, sources: lus.map((s) => ({ nom: s.titre, organisme: s.media, url: s.url })), lieu: lieu ? lieu[0] : null, chiffre: chiffreVerifie(d.chiffre, lus) };
  const slug = `${date}-${String(d.titre).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60)}`;
  await env.DB.prepare("INSERT INTO actus (slug, date, iso, type, lien, titre, contenu, lon, lat, verification) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(slug) DO NOTHING")
    .bind(slug, date, sujet.iso, sujet.type, sujet.lien, String(d.titre).slice(0, 140), JSON.stringify(contenu), lon, lat, JSON.stringify(v)).run();
  return { ok: true };
}

// Carte d'un dossier automatique : uniquement des lieux du catalogue vérifié (Natural Earth). L'IA ne donne jamais de coordonnées.
async function carteAuto(env, url, noms, pays) {
  const lieux = await donnee(env, url, "/data/lieux.json");
  const n = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^(le |la |les |l'|detroit d'|detroit de |mer de |golfe de |golfe d')/, "").trim();
  const points = [];
  for (const nom of (noms || []).slice(0, 10)) {
    const l = lieux.find((x) => n(x[0]) === n(nom));
    if (l && !points.some((p) => p.nom === l[0])) points.push({ nom: l[0], type: l[1], lon: l[2], lat: l[3], info: l[1] });
  }
  const lon = points.length ? points.reduce((s, p) => s + p.lon, 0) / points.length : 20;
  const lat = points.length ? points.reduce((s, p) => s + p.lat, 0) / points.length : 25;
  return { centre: [lon, lat], zoom: points.length > 1 ? 3.5 : 2.5, paysSurlignes: pays || [], points, lignes: [], note: "Lieux placés d'après le catalogue Natural Earth d'Atlas. Atlas ne représente aucune position militaire." };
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
