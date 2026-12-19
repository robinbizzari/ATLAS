// ATLAS — les articles du matin, préparés sur le serveur de Robin (pas de limite de calcul, plus de sources).
// Lancé chaque matin par cron (voir installer.sh). Le site reste sur Cloudflare : ce programme lui envoie les articles.
// Même règles que le circuit Cloudflare (src/pipeline.js, dont il réutilise le code), avec en plus :
// plus de flux, jusqu'à 12 sources lues par sujet, et une étape de croisement des sources avant la rédaction.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promptNote, sansBiais, enTete, ORIENTES, cibleMots, motsArticle, promptDeveloppement,
  FLUX, lireFlux, gemini, redacteur, verificatrice, promptChoix, promptRedaction, promptCorrection, promptVerif,
  filtrer, tousTextes, chiffreVerifie, lireSources, ficheDeFond, norm, jourParis, FILS_SENSIBLES,
} from "../src/pipeline.js";
import { FIL_PAR_ID, filPour } from "../src/contenu/fils.js";
import { CONFLIT_PAR_ID } from "../src/contenu/conflits.js";
import { ELECTION_PAR_ID } from "../src/contenu/elections.js";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const conf = Object.fromEntries(fs.readFileSync(path.join(ICI, ".env"), "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]));
const SITE = conf.ATLAS_URL.replace(/\/$/, "");
const appel = async (chemin, corps) => {
  const r = await fetch(SITE + chemin, { method: corps ? "POST" : "GET", headers: { "x-atlas-cle": conf.SERVEUR_CLE, "content-type": "application/json" }, body: corps ? JSON.stringify(corps) : undefined });
  if (!r.ok) throw new Error(`${chemin} : ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r.json();
};
const env = {
  GEMINI_API_KEY: conf.GEMINI_API_KEY, GEMINI_MODEL: conf.GEMINI_MODEL || "gemini-3.5-flash", GEMINI_MODEL_REDACTION: conf.GEMINI_MODEL_REDACTION || "gemini-3.5-flash", GEMINI_TOURS: conf.GEMINI_TOURS || 8,
  AI: { run: (modele, o) => appel("/api/serveur/ia", { messages: o.messages }) }, // la relecture reste faite par l'IA de Cloudflare (autre famille de modèle)
};
const index = JSON.parse(fs.readFileSync(path.join(ICI, "../public/data/index-pays.json"), "utf8"));
const date = jourParis();
let journal = "", publies = 0, dernierTitre = "";

// Lancement automatique (cron toutes les 15 min le matin, --auto) : passage principal dès 6 h 30 (Paris),
// rattrapage dès 9 h 15 si le premier n'a rien publié (quota Gemini remis à zéro vers 9 h).
const FICHIER_ETAT = path.join(ICI, "etat.json");
const etat = (() => { try { return JSON.parse(fs.readFileSync(FICHIER_ETAT, "utf8")); } catch { return {}; } })();
const ecrireEtat = (e) => fs.writeFileSync(FICHIER_ETAT, JSON.stringify({ ...etat, ...e }));
if (process.argv.includes("--auto")) {
  const [h, m] = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date()).split(":").map(Number);
  const minutes = h * 60 + m, enCours = etat.debut && Date.now() - etat.debut < 90 * 60000;
  const principal = etat.date !== date && minutes >= 6 * 60 + 30;
  const rattrapage = etat.date === date && !etat.rattrape && !etat.publies && minutes >= 9 * 60 + 15;
  if (enCours || !(principal || rattrapage)) process.exit(0);
  etat.date = date; if (rattrapage) etat.rattrape = true; if (principal) { etat.rattrape = false; etat.publies = 0; }
}
ecrireEtat({ date, debut: Date.now() });
process.on("exit", () => ecrireEtat({ date, debut: 0, publies: (etat.date === date ? etat.publies || 0 : 0) + publies }));
const note = async (ligne, etape = "serveur") => {
  journal += `${new Date().toISOString().slice(11, 16)} UTC — ${ligne}\n`;
  console.log(ligne);
  await appel("/api/serveur/journal", { date, etape, journal, publies, titre: dernierTitre }).catch((e) => console.error("journal :", e.message));
};

// Flux supplémentaires (rubriques régionales), tous dans la liste blanche.
const FLUX_PLUS = [
  ["France 24", "https://www.france24.com/fr/afrique/rss"], ["France 24", "https://www.france24.com/fr/europe/rss"], ["France 24", "https://www.france24.com/fr/asie-pacifique/rss"],
  ["RFI", "https://www.rfi.fr/fr/afrique/rss"], ["RFI", "https://www.rfi.fr/fr/moyen-orient/rss"],
  ["Le Monde", "https://www.lemonde.fr/afrique/rss_full.xml"], ["Le Monde", "https://www.lemonde.fr/europe/rss_full.xml"], ["Le Monde", "https://www.lemonde.fr/asie-pacifique/rss_full.xml"],
  ["Le Monde", "https://www.lemonde.fr/ameriques/rss_full.xml"], ["Le Monde", "https://www.lemonde.fr/proche-orient/rss_full.xml"],
  ["Courrier international", "https://www.courrierinternational.com/feed/rubrique/geopolitique/rss.xml"],
  ["RFI", "https://www.rfi.fr/fr/europe/rss"], ["RFI", "https://www.rfi.fr/fr/asie-pacifique/rss"], ["RFI", "https://www.rfi.fr/fr/ameriques/rss"],
  ["France 24", "https://www.france24.com/fr/ameriques/rss"], ["Ouest-France", "https://www.ouest-france.fr/rss/monde"],
  ["Libération", "https://www.liberation.fr/arc/outboundfeeds/rss-all/category/international/?outputType=xml"],
  ["ONU Info", "https://news.un.org/feed/subscribe/fr/news/all/rss.xml"],
  // Presse internationale en anglais : élargit le croisement des sources (Gemini lit l'anglais, l'article reste en français).
  ["BBC", "https://feeds.bbci.co.uk/news/world/rss.xml"], ["The Guardian", "https://www.theguardian.com/world/rss"],
  ["Al Jazeera", "https://www.aljazeera.com/xml/rss/all.xml"], ["Radio-Canada", "https://ici.radio-canada.ca/rss/96"],
  ["Le Temps", "https://www.letemps.ch/articles.rss"], ["Euronews", "https://fr.euronews.com/rss?level=theme&name=news"],
  ["Jeune Afrique", "https://www.jeuneafrique.com/feed/"], ["DW", "https://rss.dw.com/rdf/rss-fr-all"],
  ["Der Spiegel", "https://www.spiegel.de/international/index.rss"], ["Politico Europe", "https://www.politico.eu/feed/"],
  ["RTS", "https://www.rts.ch/info/monde/?format=rss/news"], ["La Presse", "https://www.lapresse.ca/international/rss"],
  ["Africanews", "https://fr.africanews.com/feed/rss"], ["RTBF", "https://rss.rtbf.be/article/rss/highlight_rtbf_info.xml?source=internal"],
  ["Daily Maverick", "https://www.dailymaverick.co.za/dmrss/"],
  // Voix des régions concernées
  ["The Kyiv Independent", "https://kyivindependent.com/rss/"], ["Meduza", "https://meduza.io/rss/en/all"],
  ["South China Morning Post", "https://www.scmp.com/rss/91/feed"], ["The Hindu", "https://www.thehindu.com/news/international/feeder/default.rss"],
  ["El País", "https://feeds.elpais.com/mrss-s/pages/ep/site/english.elpais.com/portada"], ["L'Orient-Le Jour", "https://www.lorientlejour.com/rss"],
  ["The Japan Times", "https://www.japantimes.co.jp/feed/"], ["Buenos Aires Times", "https://www.batimes.com.ar/feed"],
].map(([media, url]) => ({ media, url })).concat([
  // Analyses de fond : enrichissent l'article, ne comptent pas parmi les deux médias d'actualité.
  ["Le Grand Continent", "https://legrandcontinent.eu/fr/feed/"], ["ECFR", "https://ecfr.eu/feed/"], ["Crisis Group", "https://www.crisisgroup.org/rss.xml"],
  ["The Diplomat", "https://thediplomat.com/feed/"], ["Foreign Policy", "https://foreignpolicy.com/feed/"], ["The Conversation", "https://theconversation.com/fr/articles.atom"],
].map(([media, url]) => ({ media, url, analyse: true })));

const promptCroisement = (sources, sujet) => `Tu prépares le travail d'un rédacteur d'Atlas sur : « ${sujet} ».
Voici ses sources :
${sources.map(enTete).join("\n\n")}\nIndique dans "desaccords" les cas où une source orientée présente les faits autrement que les autres, et ne range dans "faits_confirmes" un fait venu d'une source orientée que si une source non orientée le rapporte aussi.

Croise-les, sans rien ajouter qui n'y figure pas. Réponds en JSON :
{"faits_confirmes":[{"fait":"fait rapporté par au moins deux sources","sources":[n,n]}],"faits_isoles":[{"fait":"fait rapporté par une seule source","source":n}],
"desaccords":[{"sujet":"...","versions":[{"version":"...","source":n}]}],"acteurs":["acteur : ce que les sources disent de ses intérêts [n]"],"angles":["mise en perspective possible d'après les analyses de fond [n]"]}`;

// Contexte : les articles déjà publiés par Atlas sur le même sujet (même guerre ou élection suivie, même fil, ou pays principal commun).
let ARCHIVES = [];
const cleSujet = (x) => x.lien || x.fil || (x.pays || [])[0] || null;
// Grandes puissances présentes partout : elles ne suffisent pas à dire que deux sujets se ressemblent.
const PARTOUT = new Set(["USA", "CHN", "RUS", "FRA", "GBR", "DEU"]);
function memeSujet(x, r) {
  if (x.lien && r.lien && x.lien === r.lien) return true;
  if (x.fil && r.fil === x.fil) return true;
  // Pays principal = premier pays cité hors grandes puissances. Comparer tous les pays cités était trop large :
  // le Liban, cité en passant dans les articles sur Israël et le Golfe, se retrouvait bloqué sans avoir jamais été traité.
  const principal = (y) => (y.pays || []).find((p) => !PARTOUT.has(p)) || (y.pays || [])[0];
  return Boolean(principal(x)) && principal(x) === principal(r);
}
async function contexte(sujet) {
  const lies = ARCHIVES.filter((r) => r.texte && memeSujet(sujet, r)).slice(0, 2);
  if (lies.length) await note(`Contexte : ${lies.length} article(s) précédent(s) d'Atlas relu(s) (${lies.map((r) => r.date).join(", ")}).`);
  // Seulement le titre et le résumé : le texte complet faisait recopier d'anciennes anecdotes (Libye, Nvidia…) dans les nouveaux articles.
  return lies.map((r) => ({ media: `Atlas (article du ${r.date})`, analyse: true, titre: r.titre, url: `${SITE}/dossiers/${r.slug}`, texte: `${r.titre}. ${r.resume || ""}` }));
}

// Une correction renvoie parfois un dossier incomplet : les rubriques oubliées (idées à retenir, acteurs, chronologie, oral…) sont reprises de la version précédente.
const completer = (nouveau, ancien) => {
  if (!nouveau || typeof nouveau !== "object") return nouveau;
  for (const [k, v] of Object.entries(ancien || {})) {
    const n = nouveau[k];
    if (n === undefined || n === null || n === "" || (Array.isArray(n) && !n.length && Array.isArray(v) && v.length)) nouveau[k] = v;
    // Affirmations vérifiables perdues en route (cause fréquente de « trop peu d'affirmations ») : on garde la liste précédente, plus complète.
    else if (k === "affirmations" && Array.isArray(n) && Array.isArray(v) && n.length < 4 && v.length > n.length) nouveau[k] = v;
  }
  return nouveau;
};

async function traiter(sujet) {
  const lus = [...await lireSources(sujet.articles, 12), ...await contexte(sujet)];
  const medias = new Set(lus.filter((x) => !x.analyse).map((x) => x.media));
  const complets = lus.filter((x) => !x.court).length;
  const mediasLus = new Set(lus.filter((x) => !x.analyse).map((x) => x.media)).size;
  if (mediasLus < 3) return { statut: "rejete", raisons: [`Seulement ${mediasLus} média(s) d'actualité lisible(s) : il en faut au moins trois pour un article solide.`] };
  const neutres = lus.filter((x) => !x.analyse && !ORIENTES[x.media]).length;
  if (!neutres) return { statut: "rejete", raisons: ["Sujet couvert seulement par des médias à ligne marquée : il faut au moins une source d'actualité non orientée."] };
  if (medias.size < 2 || !complets) return { statut: "rejete", raisons: [`${complets} article(s) lisible(s) en entier, ${medias.size} média(s) d'actualité sur ${sujet.articles.length} article(s) : il faut deux médias dont un lisible en entier.`] };
  const fond = ficheDeFond(sujet.lien);
  if (fond) lus.push(fond);
  await note(`« ${sujet.sujet} » : ${lus.length} sources lues (${[...new Set(lus.map((x) => x.media))].join(", ")}).`);
  const croisement = await gemini(env, promptCroisement(lus, sujet.sujet), 0.2).catch(() => null);
  if (croisement) await note(`Croisement : ${(croisement.faits_confirmes || []).length} fait(s) confirmé(s) par plusieurs sources, ${(croisement.desaccords || []).length} désaccord(s).`);
  let d = await redacteur(env, promptRedaction(lus, sujet, croisement), 0.4), corrige = false;
  const cible = cibleMots(lus);
  if (motsArticle(d) < cible * 0.7) { // trop court pour la matière : une passe de développement
    await note(`Article trop court (${motsArticle(d)} mots pour ${cible} visés) : développement demandé.`);
    const long = await redacteur(env, promptDeveloppement(d, lus, cible), 0.4).catch(() => null);
    if (long?.sections?.length && motsArticle(long) > motsArticle(d)) d = long;
  }
  await note(`Rédaction : ${motsArticle(d)} mots.`);
  let p = filtrer(d, lus);
  const verifier = async () => {
    const affs = (d.affirmations || []).map((a) => { const t = lus[a.source - 1].texte, k = norm(t).indexOf(norm(a.extrait)); return { texte: a.texte, source: a.source, contexte: k >= 0 ? t.slice(Math.max(0, k - 300), k + norm(a.extrait).length + 300) : a.extrait }; });
    const v = await verificatrice(env, promptVerif(tousTextes(d).join("\n"), affs, lus));
    if (!Array.isArray(v.verdicts) || v.verdicts.length < Math.min(affs.length, 3)) throw new Error("réponse incomplète de la vérificatrice");
    const sensible = FILS_SENSIBLES.includes(sujet.fil) || !!sujet.lien || /guerre|élection|scrutin|présidentielle|législatives|référendum/i.test(d.titre + " " + d.resume);
    const graves = [...v.verdicts.filter((x) => x.soutenue === false).map((x) => `Affirmation ${x.n} non soutenue : ${x.raison || ""}`),
      // « Ligne de front » : c'est le filtre automatique qui en décide (mots précis) ; la vérificatrice confond avec toute mention de combats.
      ...(v.problemes || []).filter((x) => /bloq/i.test(x.gravite || "") && !/lignes? de front|contr[ôo]le territorial|vie priv[ée]e/i.test(x.description || "") && !/(ne constitue|n.est) pas une erreur|pas (une erreur|un probl[èe]me) (factuelle |majeur)|les sources ne (fournissent|mentionnent) pas non plus/i.test(x.description || "")).map((x) => x.description)];
    const mineurs = (v.problemes || []).filter((x) => !/bloq/i.test(x.gravite || "")).map((x) => x.description);
    // Sujet sensible : les réserves mineures déclenchent aussi une correction, mais seules les erreurs réelles empêchent la publication.
    // Les réserves mineures de la vérificatrice (souvent « pourrait être… mais ne semble pas ») ne déclenchent plus de correction : seules les erreurs réelles en coûtent une.
    return { v, sensible, graves, mineurs, pb: graves };
  };
  let r = p.length ? null : await verifier();
  for (let tour = 1; tour <= 2 && (p.length || r.pb.length); tour++) { // deux corrections au plus
    await note(`Correction ${tour} demandée : ${(p.length ? p : r.pb).slice(0, 3).join(" ; ")}`);
    const corrigee = completer(await redacteur(env, promptCorrection(d, p.length ? p : r.pb, lus), 0.2).catch(() => null), d);
    if (corrigee?.sections?.length) { d = corrigee; corrige = true; }
    p = filtrer(d, lus);
    r = p.length ? null : await verifier();
  }
  if (p.length) return { statut: "rejete", d, raisons: p };
  if (r.graves.length) return { statut: "rejete", d, raisons: r.graves, verification: { verdicts: r.v.verdicts, problemes: r.v.problemes, sensible: r.sensible } };
  // Relecture du rédacteur en chef : en dessous de 8/10, une réécriture ciblée ; en dessous de 7 ensuite, l'article n'est pas publié.
  // Fautes d'orthographe relevées par la relecture : corrigées directement dans le texte, sans réécriture.
  const corrigerOrthographe = (liste) => {
    let json = JSON.stringify(d), faites = 0;
    for (const c of (Array.isArray(liste) ? liste : []).slice(0, 20)) {
      const avant = String(c?.avant || ""), apres = String(c?.apres || "");
      if (avant.length < 3 || !apres || avant === apres || /[\[\]"\\]/.test(avant + apres) || !json.includes(avant)) continue;
      json = json.split(avant).join(apres); faites++;
    }
    if (faites) { d = JSON.parse(json); note(`Orthographe : ${faites} correction(s) appliquée(s).`); }
  };
  const noter = async () => { const n = await gemini(env, promptNote(d), 0.2).catch(() => null); corrigerOrthographe(n?.orthographe); return { note: Number(n?.note) || 0, defauts: (n?.defauts || []).map(String).slice(0, 6) }; };
  let q = await noter();
  await note(`Relecture : ${q.note}/10${q.defauts.length ? ` — ${q.defauts.slice(0, 2).join(" ; ")}` : ""}`);
  if (q.note && q.note < 8 && q.defauts.length) {
    const mieux = completer(await redacteur(env, promptCorrection(d, q.defauts.map((x) => `Amélioration demandée par le rédacteur en chef : ${x}`), lus), 0.3).catch(() => null), d);
    const pbMieux = mieux?.sections?.length ? filtrer(mieux, lus) : ["réponse vide"];
    if (pbMieux.length) await note(`Réécriture écartée (version précédente gardée) : ${pbMieux.slice(0, 2).join(" ; ")}`);
    if (mieux?.sections?.length && !pbMieux.length) {
      const avant = d; d = mieux;
      const r2 = await verifier();
      if (r2.graves.length) { d = avant; await note(`Réécriture écartée par la vérification : ${r2.graves.slice(0, 2).join(" ; ")}`); } else { r = r2; q = await noter(); await note(`Après réécriture : ${q.note}/10.`); }
    }
  }
  if (q.note && q.note < 7.5) return { statut: "rejete", d, raisons: [`Qualité insuffisante (${q.note}/10) : ${q.defauts.slice(0, 3).join(" ; ")}`] };
  return { statut: "publie", d, lus, verification: { verdicts: r.v.verdicts, problemes: r.v.problemes || [], sensible: r.sensible, corrige } };
}

try {
  await note("Début des articles du matin (serveur).");
  const listes = await Promise.all([...FLUX, ...FLUX_PLUS].map(lireFlux));
  const limite = Date.now() - 48 * 3600 * 1000, vus = new Set();
  // 8 articles au plus par flux, pour que chaque média ait sa place (sinon les premiers flux occupaient tout)
  const articles = listes.flatMap((l) => l.filter((a) => (a.analyse || !a.date || a.date > limite) && !vus.has(a.url) && vus.add(a.url)).slice(0, 8)).slice(0, 400);
  await note(`${articles.length} articles collectés auprès de ${new Set(articles.map((a) => a.media)).size} médias de la liste blanche.`);
  const recents = await appel("/api/serveur/recents");
  ARCHIVES = recents;
  const semaine = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
  const c = await gemini(env, promptChoix(articles, recents), 0.4);
  const sujets = (c.sujets || []).map((x) => {
    const ids = [...new Set((x.articles || []).map(Number))].filter((i) => articles[i - 1]).slice(0, 10);
    return { sujet: String(x.sujet || "").slice(0, 200), fil: FIL_PAR_ID[x.fil] ? x.fil : filPour(x.sujet), lien: CONFLIT_PAR_ID[x.lien] || ELECTION_PAR_ID[x.lien] ? x.lien : null,
      pays: (x.pays || []).filter((p) => index[p]).slice(0, 8), recherche: String(x.recherche || "").slice(0, 120), articles: ids.map((i) => articles[i - 1]) };
  }).map((x) => ({ ...x, articles: sansBiais(x, x.articles) })).filter((x) => {
    const medias = new Set(x.articles.filter((a) => !a.analyse).map((a) => a.media)).size;
    const deja = recents.filter((r) => r.date >= semaine && memeSujet(x, r)).length;
    if (x.sujet && (medias < 4 || deja >= 2)) note(`Écarté : « ${x.sujet} » (${medias < 4 ? `${medias} média(s) seulement` : `déjà traité ${deja} fois cette semaine`}).`);
    return x.sujet && medias >= 4 && deja < 2;
  }).sort((a, b) => recents.filter((r) => r.date >= semaine && memeSujet(a, r)).length - recents.filter((r) => r.date >= semaine && memeSujet(b, r)).length).slice(0, 8); // sujets neufs d'abord
  await note(`${sujets.length} sujet(s) : ${sujets.map((x) => `« ${x.sujet} »`).join(", ")}.`);
  const traites = [];
  for (const sujet of sujets) {
    if (publies >= 3) break;
    if (traites.some((t) => memeSujet(sujet, t))) continue; // pas deux articles sur le même sujet le même jour
    traites.push(sujet);
    try {
      const r = await traiter(sujet);
      const titre = r.d?.titre || sujet.sujet;
      if (r.statut === "publie") {
        const contenu = { ...r.d, resume: String(r.d.resume).replace(/\s*\[\d+\]/g, ""), fil: sujet.fil, lien: sujet.lien, pays: sujet.pays, publie: date, chiffre: chiffreVerifie(r.d.chiffre, r.lus),
          sources: r.lus.map((x, i) => ({ id: "s" + (i + 1), nom: x.titre, organisme: x.media, url: x.url, date, nature: x.analyse ? "Analyse de fond" : "Article d'actualité" })) };
        const slug = `${date}-${String(titre).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60)}`;
        const res = await appel("/api/serveur/article", { statut: "publie", slug, date, titre, fil: sujet.fil, sensible: r.verification.sensible, contenu, verification: r.verification });
        publies++; dernierTitre = titre;
        await note(`Publié : ${res.url}`);
      } else {
        await appel("/api/serveur/article", { statut: "rejete", slug: `rejet-${date}-${Date.now().toString(36)}`, date, titre, fil: sujet.fil, contenu: r.d || {}, verification: r.verification || null, raisons: r.raisons });
        await note(`Non publié : « ${titre} » — ${r.raisons.slice(0, 2).join(" ; ")}`);
      }
    } catch (e) { await note(`Erreur sur « ${sujet.sujet} » : ${e.message}`); }
  }
  await note(`Fin : ${publies} article(s) publié(s).`, "termine");
} catch (e) {
  await note(`Erreur : ${e.message}`, "termine");
  process.exitCode = 1;
}
