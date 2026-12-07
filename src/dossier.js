// Rendu des dossiers (dossier de démonstration et dossiers automatiques), de la page Aujourd'hui, des archives et des fils.
import { esc, page, html, barres, nombre, theme, etiquette, THEMES } from "./vues.js";
import { donnee, AFFICHAGE, chiffreDuJour } from "./pays.js";
import { chiffreRecent } from "./actu.js";
import { CONFLITS } from "./contenu/conflits.js";
import { ELECTIONS, statutElection } from "./contenu/elections.js";
import { ORMUZ, SOURCES as SOURCES_ORMUZ } from "./contenu/ormuz.js";
import { souligner, GLOSSAIRE_PAR_ID, GLOSSAIRE } from "./contenu/glossaire.js";
import { FILS, FIL_PAR_ID } from "./contenu/fils.js";
import { RESSOURCE_PAR_SLUG } from "./contenu/ressources.js";
import { FICHES_ZONES } from "./contenu/zones.js";

const dateFr = (iso) => new Date(iso + (iso.length === 10 ? "T12:00:00Z" : "")).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
const parisJour = (d = new Date()) => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(d);

// ---------- Dossiers automatiques : du JSON de l'IA vers la même structure que le dossier manuel ----------
// Le texte de l'IA n'est jamais injecté tel quel : il est échappé, puis seules les citations [n] deviennent des liens.
export function texteSur(t, sources) {
  // Une même source citée plusieurs fois de suite dans un paragraphe n'est appelée qu'une fois, à la fin de la série (lecture plus fluide).
  const appels = [...String(t).matchAll(/\[(\d{1,2})\]/g)].map((x) => x[1]);
  let k = -1;
  return esc(t).replace(/(\s*)\[(\d{1,2})\]/g, (m, esp, n) => {
    k++;
    const s = sources[+n - 1];
    if (!s || appels[k + 1] === n) return "";
    return `${esp}<sup class="cite"><a href="#source-${s.id}" title="${esc(s.organisme)}">[${n}]</a></sup>`;
  });
}
export function versStructure(d) {
  const sources = d.sources.map((s, i) => ({ ...s, id: s.id || "s" + (i + 1) }));
  const T = (t) => texteSur(t, sources);
  const para = (liste) => (liste || []).map((p) => `<p>${T(p)}</p>`).join("");
  const sec = (s) => ({ id: s.id, titre: s.titre, html: para(s.paragraphes), niveau: s.niveau });
  const sections = (d.sections || []).map(sec);
  const retenir = (k) => ({ id: "retenir", titre: k === 3 ? "Trois idées à retenir" : "À retenir", html: `<ol class="retenir">${(d.retenir || []).slice(0, k === 3 ? 3 : 5).map((r) => `<li>${T(r)}</li>`).join("")}</ol>` });
  const acteurs = d.acteurs?.length ? { id: "acteurs", titre: "Les acteurs et leurs intérêts", html: `<ul class="acteurs">${d.acteurs.map((a) => `<li><b>${esc(a.nom)}</b> : ${T(a.role)}${a.declare ? ` <i>Objectifs déclarés :</i> ${T(a.declare)}` : ""}${a.contraintes ? ` <i>Contraintes :</i> ${T(a.contraintes)}` : ""}</li>`).join("")}</ul>` } : null;
  const persp = d.perspectives?.length ? { id: "perspectives", titre: "Perspectives (hypothèses)", html: `<p>Ces scénarios sont des <b>hypothèses</b>, pas des prédictions.</p><ol>${d.perspectives.map((p) => `<li>${T(p)}</li>`).join("")}</ol>` } : null;
  // Un seul format : tout le contenu, dans l'ordre de lecture.
  // Repères : où, qui, depuis quand, chiffre clé — pour situer le sujet en dix secondes.
  const reperes = (d.reperes || []).filter((r) => r && r.lib && r.val).slice(0, 4);
  const blocReperes = reperes.length ? { id: "reperes", titre: "Repères", html: `<dl class="reperes">${reperes.map((r) => `<div><dt>${esc(r.lib)}</dt><dd>${T(r.val)}</dd></div>`).join("")}</dl>` } : null;
  const finale = (s) => s.id === "limites" || /ne-disent-pas/.test(s.id || "") || /ne (disent|précisent) pas/i.test(s.titre || "");
  const blocs = [
    ...(blocReperes ? [blocReperes] : []),
    ...sections.filter((s) => !finale(s)),
    ...(acteurs ? [acteurs] : []),
    ...(d.chrono?.length ? [{ id: "chrono", bloc: "chrono", titre: "Chronologie" }] : []),
    persp,
    ...sections.filter(finale),
    ...(d.oral ? [{ id: "oral", bloc: "oral", titre: "Pour l'oral de Sciences Po" }] : []),
    retenir(5),
  ].filter(Boolean);
  return {
    ...d, manuel: false, sources, blocs,
    chrono: (d.chrono || []).map((c) => ({ date: c.date, fait: c.fait, explication: typeof c.explication === "string" ? c.explication : "", srcN: c.source })),
    donnees: { chiffres: [], riverains: (d.pays || []).slice(0, 8) },
    oral: d.oral ? { problematique: d.oral.problematique, plan: d.oral.plan || [], notions: (d.oral.notions || []).filter((x) => typeof x === "string").slice(0, 6), references: [], piege: d.oral.question_piege ? { q: d.oral.question_piege, r: d.oral.reponse || "" } : null } : null,
  };
}

// ---------- Blocs ----------
async function blocDonnees(env, url, d, niveau = 30) {
  const S = (id) => d.sources.find((s) => s.id === id);
  const cite = (id) => { const s = S(id); return s ? `<a href="#source-${id}">${esc(s.organisme)}</a>` : ""; };
  let h = "";
  if (d.donnees?.chiffres?.length) {
    h += `<div class="chiffres">${d.donnees.chiffres.map((x) => `<div class="chiffre"><div class="lib">${esc(x.lib)}</div><div class="val">${esc(x.val)}<small>${esc(x.unite)}</small></div><div class="meta">${esc(x.periode)} · ${cite(x.src)}</div></div>`).join("")}</div>`;
  }
  if (niveau >= 15 && d.donnees?.exportateurs) {
    const e = d.donnees.exportateurs;
    h += `<figure class="graph"><figcaption style="font-size:.9rem;color:var(--encre);margin-bottom:6px"><b>${esc(e.titre)}</b></figcaption>${barres(e.valeurs, { format: (v) => nombre(v, 2) })}<figcaption>En ${esc(e.unite)}. Source : ${cite(e.src)}.</figcaption></figure>`;
  }
  if (niveau >= 7 && d.donnees?.chute) {
    const e = d.donnees.chute;
    h += `<figure class="graph"><figcaption style="font-size:.9rem;color:var(--encre);margin-bottom:6px"><b>${esc(e.titre)}</b></figcaption>${barres(e.valeurs, { format: (v) => nombre(v, 1), couleur: "#a8681a" })}<figcaption>En ${esc(e.unite)}. Source : ${cite(e.src)}.</figcaption></figure>`;
  }
  const riv = d.donnees?.riverains || [];
  if (riv.length && niveau >= 7) {
    const index = await donnee(env, url, "/data/index-pays.json");
    const meta = await donnee(env, url, "/data/indicateurs.json");
    const lignes = await Promise.all(riv.filter((i) => index[i]).map(async (iso) => [iso, (await donnee(env, url, `/data/pays/${iso}.json`)) || {}]));
    const cell = (s, k) => { const v = (s[k] || []).at(-1); return v ? `${esc(AFFICHAGE[k](v[1]).join(" "))}<small>${v[0]}</small>` : `<span class="absent">n.d.</span>`; };
    h += `<table class="donnees"><thead><tr><th>Pays</th><th>Population</th><th>PIB par habitant</th><th>Énergie consommée par habitant</th></tr></thead><tbody>${lignes.map(([iso, s]) => `<tr><td>${esc(index[iso].nom)}</td><td>${cell(s, "pop")}</td><td>${cell(s, "pibh")}</td><td>${cell(s, "ener")}</td></tr>`).join("")}</tbody></table>
<p class="source">Source : ${esc(meta.pop.organisme)} ; ${esc(meta.pibh.organisme)} (dollars courants) ; ${esc(meta.ener.organisme)}. Dernière année disponible, indiquée sous chaque valeur.</p>`;
  }
  return h || `<p class="absent">Pas de données chiffrées vérifiées pour ce dossier.</p>`;
}
function blocChrono(d, niveau) {
  const liste = (d.chrono || []).filter((c) => !c.min || c.min <= niveau);
  if (!liste.length) return `<p class="absent">Pas de chronologie vérifiée pour ce dossier.</p>`;
  const aide = liste.some((c) => c.explication) ? `<p class="discret">Touchez un événement marqué + pour le comprendre.</p>` : "";
  return `${aide}<ol class="chrono">${liste.map((c) => {
    const s = c.src ? d.sources.find((x) => x.id === c.src) : d.sources[(c.srcN || 0) - 1];
    const fait = `${esc(String(c.fait).replace(/\s*\[\d{1,2}\]/g, ""))}${s ? ` <sup class="cite"><a href="#source-${s.id}" title="${esc(s.organisme)}">[${d.sources.indexOf(s) + 1}]</a></sup>` : ""}`;
    // Un événement avec explication se déplie au toucher (élément natif <details>, sans JavaScript).
    return c.explication
      ? `<li><time>${esc(c.date)}</time><details class="chrono-detail"><summary>${fait}</summary><p>${texteSur(c.explication, d.sources)}</p></details></li>`
      : `<li><time>${esc(c.date)}</time><span>${fait}</span></li>`;
  }).join("")}</ol>`;
}
function blocOral(d) {
  const o = d.oral;
  if (!o) return "";
  const n = (ids) => (ids || []).map((id) => { const s = d.sources.find((x) => x.id === id); return s ? `<sup class="cite"><a href="#source-${id}">[${d.sources.indexOf(s) + 1}]</a></sup>` : ""; }).join("");
  return `<aside class="oral"><span class="surtitre">Préparer l'oral</span>
<p><b>Une problématique possible</b><br>${esc(o.problematique)}</p>
${o.plan?.length ? `<p><b>Un plan en ${o.plan.length} parties</b></p><ol class="plan">${o.plan.map((p) => `<li>${esc(p.replace(/^[IVX]+\.\s*/, ""))}</li>`).join("")}</ol>` : ""}
${o.notions?.length ? `<p><b>Notions à maîtriser</b> : ${o.notions.map((n) => { const g = GLOSSAIRE_PAR_ID[n] || GLOSSAIRE.find((x) => x.mot.toLowerCase() === String(n).toLowerCase()); return g ? `<a href="/glossaire#${g.id}">${esc(g.mot)}</a>` : esc(n); }).join(" · ")}</p>` : ""}
${o.references?.length ? `<p><b>Références à citer</b></p><ul>${o.references.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul>` : ""}
${o.piege ? `<details class="piege"><summary><b>La question piège du jury</b> : ${esc(o.piege.q)}</summary><p>${esc(o.piege.r)}${n(o.piegeSrc)}</p></details>` : ""}
<p class="discret">Pour t'entraîner avec des quiz et ta revue de presse, utilise aussi Agora.</p></aside>`;
}

// ---------- Page article ----------
const minutes = (blocs) => {
  const mots = blocs.map((b) => (b.html || "").replace(/<[^>]+>/g, " ")).join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(mots / 200 + blocs.filter((b) => b.bloc).length * 0.8));
};

export async function pageDossier(env, url, d) {
  const blocs = (d.blocs || d.niveaux[15]).filter((b) => b.bloc !== "carte");
  const deja = new Set(), parties = [];
  for (const b of blocs) {
    const contenu = b.bloc === "donnees" ? await blocDonnees(env, url, d) : b.bloc === "chrono" ? blocChrono(d, 30) : b.bloc === "oral" ? blocOral(d) : souligner(b.html, deja).html;
    if (contenu) parties.push(`<section id="${b.id}"><h2>${esc(b.titre)}</h2>${contenu}</section>`);
  }
  const defs = Object.fromEntries([...deja].map((id) => { const g = GLOSSAIRE_PAR_ID[id]; return [id, { m: g.mot, d: g.def, s: g.source[0], u: g.source[1] }]; }));
  const fil = d.fil && FIL_PAR_ID[d.fil];
  const lien = d.lien && (CONFLITS.find((c) => c.id === d.lien) || ELECTIONS.find((e) => e.id === d.lien));
  const ressources = (d.manuel ? ["les-detroits-strategiques", "les-routes-maritimes", "les-hydrocarbures", "comprendre-le-pib"] : []).map((x) => RESSOURCE_PAR_SLUG[x]).filter(Boolean);
  const mention = d.manuel ? "Article préparé par IA (Claude) et vérifié source par source le " + dateFr(d.verifie) + "." : "Préparé et vérifié automatiquement par IA, sources consultables.";
  const corps = `<article class="page dossier" style="--theme:${theme(d.categorie).couleur}">
<header class="dossier-tete colonne">
<span class="surtitre-theme">${etiquette(d.categorie || "Article")}${fil ? ` <a class="fil-lien" href="/fils/${fil.id}">Fil : ${esc(fil.titre)}</a>` : ""}</span>
<h1>${esc(d.titre)}</h1>
<p class="question">${esc(d.question)}</p>
<p class="meta-dossier">${dateFr(d.publie)} · ≈ ${minutes(blocs)} min de lecture · <span class="badge-ia">${esc(mention)}</span></p>
<p class="chapo">${esc(d.resume)}</p>
${d.ou ? `<div class="ou"><b>${esc(d.ou.split(" — ")[0])}</b><p>${esc(d.ou.split(" — ").slice(1).join(" — "))}</p></div>` : ""}
<nav class="toc" aria-label="Sommaire"><b>Sommaire</b><ol>${blocs.map((b) => `<li><a href="#${b.id}">${esc(b.titre)}</a></li>`).join("")}</ol></nav>
</header>
<div class="dossier-corps colonne">${parties.join("")}</div>
<section class="colonne" id="sources"><h2>Sources</h2><ol class="sources">${d.sources.map((x) => `<li id="source-${x.id}"><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.nom)}</a><br><span>${esc(x.organisme)}${x.date ? ` · ${esc(x.date)}` : ""}${x.nature ? ` · <i>${esc(x.nature)}</i>` : ""}</span></li>`).join("")}</ol></section>
<section class="colonne">
${lien || ressources.length ? `<h2>Pour comprendre le fond</h2><ul class="liens">${lien ? `<li><a href="/${lien.dateTexte ? "elections" : "conflits"}/${lien.id}">${esc(lien.titre)}</a></li>` : ""}${ressources.map((r) => `<li><a href="/ressources/${r.slug}">${esc(r.titre)}</a></li>`).join("")}</ul>` : ""}
<div class="signaler"><button class="btn" id="btn-signaler" type="button">Signaler une erreur</button>
<form id="form-signaler" hidden><label for="msg-signaler">Qu'est-ce qui est faux ou imprécis ? (une source aide beaucoup)</label><textarea id="msg-signaler" name="message" rows="4" maxlength="2000" required></textarea><input type="hidden" name="page" value="${esc(url.pathname)}"><button class="btn btn-plein">Envoyer</button> <span id="etat-signaler" class="discret" aria-live="polite"></span></form></div>
</section>
<script type="application/json" id="glossaire-defs">${JSON.stringify(defs).replace(/</g, "\\u003c")}</script>
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "NewsArticle", headline: d.titre, datePublished: d.publie, inLanguage: "fr", description: d.resume, publisher: { "@type": "Organization", name: "Atlas" } }).replace(/</g, "\\u003c")}</script>
</article>`;
  return html(page({ titre: d.titreCourt || d.titre, description: d.resume, rubrique: "dossiers", canonical: `/dossiers/${d.slug}`, site: env.SITE_URL, corps, tete: `<script src="/dossier.js" defer></script>` }));
}

// ---------- Accès aux dossiers ----------
export const DOSSIER_DEMO = { ...ORMUZ, sources: SOURCES_ORMUZ };

export async function trouverDossier(env, slug) {
  if (slug === ORMUZ.slug) return DOSSIER_DEMO;
  const row = await env.DB.prepare("SELECT * FROM dossiers WHERE slug = ? AND statut = 'publie'").bind(slug).first();
  if (!row) return null;
  return { ...versStructure(JSON.parse(row.contenu)), slug: row.slug, publie: row.date, verifie: row.date, fil: row.fil };
}
export async function dossiersPublies(env, limite = 30) {
  let rows = [];
  try { rows = (await env.DB.prepare("SELECT slug, date, titre, fil, json_extract(contenu, '$.categorie') AS categorie, json_extract(contenu, '$.resume') AS resume FROM dossiers WHERE statut = 'publie' ORDER BY date DESC, id DESC LIMIT ?").bind(limite).all()).results; } catch (e) { console.error(e); }
  return [...rows, { slug: ORMUZ.slug, date: ORMUZ.publie, titre: ORMUZ.titre, fil: ORMUZ.fil, categorie: ORMUZ.categorie, resume: ORMUZ.resume, demo: true }].sort((a, b) => b.date.localeCompare(a.date));
}

// ---------- Pages ----------
export async function pageAujourdhui(env, url) {
  const liste = await dossiersPublies(env, 20);
  const une = liste[0];
  const d = await trouverDossier(env, une.slug);
  const jour = parisJour();
  const duJour = liste.slice(1).filter((x) => x.date === une.date);
  const precedents = liste.slice(1).filter((x) => x.date !== une.date).slice(0, 6);
  const recent = await chiffreRecent(env);
  const chiffre = recent ? null : await chiffreDuJour(env, url, jour);
  const t = theme(d.categorie);
  const carteArticle = (x) => `<li><a href="/dossiers/${x.slug}">${etiquette(x.categorie)}<b>${esc(x.titre)}</b>${x.resume ? `<span>${esc(x.resume)}</span>` : ""}<small>${dateFr(x.date)}</small></a></li>`;
  const guerres = CONFLITS.slice(0, 5), elections = ELECTIONS.filter((e) => statutElection(e, jour).cle === "avenir").slice(0, 3);
  const corps = `<section class="une-journal" style="--theme:${t.couleur}">
<div class="une-interieur">
<span class="hero-date">${dateFr(jour)}</span>
<a class="une-titre" href="/dossiers/${d.slug}">
${etiquette(d.categorie, une.date !== jour ? ` · ${dateFr(une.date)}` : "")}
<h1>${esc(d.titre)}</h1>
<p class="une-question">${esc(d.question)}</p>
<p>${esc(d.resume)}</p>
<span class="btn btn-plein">Lire l'article</span>
</a>
</div>
</section>
<div class="page accueil">
<div class="grille-accueil">
<section class="apparait"><h2>${duJour.length ? "Les autres articles du jour" : "Les articles précédents"}</h2>
<ul class="cartes-articles">${(duJour.length ? duJour : precedents.slice(0, 4)).map(carteArticle).join("") || `<li class="discret">Chaque matin, Atlas publie jusqu'à trois articles approfondis, sourcés et vérifiés.</li>`}</ul>
<p><a class="btn" href="/dossiers">Tous les articles</a></p>
</section>
<aside class="chiffre-jour apparait">
<span class="surtitre">Le chiffre du jour</span>
${recent ? `<div class="cj-val">${esc(recent.valeur)}<small>${esc(recent.unite)}</small></div>
<p class="cj-comp">${esc(recent.phrase)}</p>
<p class="source">${dateFr(recent.date)} · <a href="${recent.url}">${esc(recent.titre)}</a> · source : <a href="${esc(recent.source.url)}" target="_blank" rel="noopener">${esc(recent.source.organisme)}</a></p>`
  : `<div class="cj-pays">${chiffre.iso2 ? `<img src="/drapeaux/${chiffre.iso2}.svg" alt="" width="32" height="24">` : ""}<span>${esc(chiffre.nom)}</span></div>
<div class="cj-val">${esc(chiffre.txt)}<small>${esc(chiffre.unite)}</small></div>
<div class="cj-lib">${esc(chiffre.lib)}</div>
${chiffre.comp ? `<p class="cj-comp">Soit <b>${esc(chiffre.comp)}</b>${chiffre.frTxt ? ` (${esc(chiffre.frTxt)})` : ""}.</p>` : ""}
<p class="source">Dernière donnée annuelle publiée : ${chiffre.annee}. Source : <a href="${esc(chiffre.url)}" target="_blank" rel="noopener">${esc(chiffre.source)}</a>. Les jours où un article en contient un, le chiffre du jour vient de l'actualité.</p>`}
</aside>
</div>
${duJour.length && precedents.length ? `<section class="apparait"><h2>Les jours précédents</h2><ul class="cartes-articles cartes-articles-grille">${precedents.map(carteArticle).join("")}</ul></section>` : ""}
<section class="apparait"><h2>Comprendre</h2><p class="discret">Les notions de fond pour lire l'actualité, toutes sourcées.</p>
<ul class="cartes-ressources">${COMPRENDRE_UNE.map((x) => RESSOURCE_PAR_SLUG[x]).filter(Boolean).map((r) => `<li><a href="/ressources/${r.slug}">${etiquette(r.categorie)}<b>${esc(r.titre)}</b><span>${esc(r.intro)}</span></a></li>`).join("")}</ul>
<p><a class="btn" href="/ressources">Toutes les fiches</a></p></section>
<div class="grille-accueil">
<section class="apparait"><h2>Les guerres en cours</h2><ul class="liens">${guerres.map((c) => `<li><a href="/conflits/${c.id}">${esc(c.titre)}</a> <span class="discret">${esc(c.statut)}</span></li>`).join("")}</ul><p><a href="/monde">Toutes les guerres et élections</a></p></section>
<section class="apparait"><h2>Les prochaines élections</h2><ul class="liens">${elections.map((e) => `<li><a href="/elections/${e.id}">${esc(e.titre)}</a> <span class="discret">${esc(e.dateTexte)}</span></li>`).join("")}</ul></section>
</div>
<section class="apparait"><h2>Les fils de suivi</h2><ul class="cartes-fils">${FILS.map((f) => `<li><a href="/fils/${f.id}"><b>${esc(f.titre)}</b><span>${esc(f.sousTitre)}</span></a></li>`).join("")}</ul></section>
</div>`;
  return html(page({ rubrique: "aujourdhui", canonical: "/", site: env.SITE_URL, description: "Atlas, le journal de géopolitique : chaque jour des articles approfondis, sourcés et vérifiés, et des fiches pour comprendre le monde.", corps, tete: `<script src="/dossier.js" defer></script>` }));
}
const COMPRENDRE_UNE = ["le-conseil-de-securite", "l-otan", "la-puissance", "les-detroits-strategiques", "la-mondialisation", "les-brics"];

export async function pageArchives(env) {
  const liste = await dossiersPublies(env, 200);
  const corps = `<div class="page colonne"><span class="surtitre">Le journal</span><h1>Tous les articles</h1><ul class="liens">${liste.map((x) => `<li><a href="/dossiers/${x.slug}">${esc(x.titre)}</a> <span class="discret">${dateFr(x.date)}${x.fil && FIL_PAR_ID[x.fil] ? " · " + esc(FIL_PAR_ID[x.fil].titre) : ""}</span></li>`).join("")}</ul></div>`;
  return html(page({ titre: "Tous les articles", rubrique: "dossiers", canonical: "/dossiers", site: env.SITE_URL, description: "Tous les articles d'Atlas.", corps }));
}

export async function pageFil(env, url, id) {
  const f = FIL_PAR_ID[id];
  if (!f) return null;
  const liste = (await dossiersPublies(env, 200)).filter((x) => x.fil === id);
  const dernier = liste[0] && (await trouverDossier(env, liste[0].slug));
  const ou = dernier ? (dernier.ou || `Dernier point (${dateFr(liste[0].date)}) — ${dernier.resume}`) : null;
  const corps = `<div class="page colonne">
<span class="surtitre">Fil de suivi</span><h1>${esc(f.titre)}</h1><p class="question">${esc(f.sousTitre)}</p>
<div class="ou">${ou ? `<b>${esc(ou.split(" — ")[0])}</b><p>${esc(ou.split(" — ").slice(1).join(" — "))}</p><p class="discret">Repris du dossier « <a href="/dossiers/${liste[0].slug}">${esc(liste[0].titre)}</a> », où chaque fait est sourcé.</p>` : `<b>Où en est-on ?</b><p>Aucun article n'a encore été publié sur ce fil. Le paragraphe « Où en est-on ? » apparaîtra avec le premier dossier : Atlas n'écrit pas de point de situation sans sources.</p>`}</div>
<h2>Les articles du fil</h2>${liste.length ? `<ol class="chrono">${liste.map((x) => `<li><time>${dateFr(x.date)}</time><span><a href="/dossiers/${x.slug}">${esc(x.titre)}</a></span></li>`).join("")}</ol>` : `<p class="discret">Pas encore de dossier.</p>`}
${f.zones.length ? `<h2>Territoires contestés</h2><ul class="liens">${f.zones.map((z) => FICHES_ZONES[z]).filter(Boolean).map((z) => `<li><a href="/ressources/territoire-${z.id}">${esc(z.titre)}</a></li>`).join("")}</ul>` : ""}
${f.ressources.length ? `<h2>Comprendre</h2><ul class="liens">${f.ressources.map((r) => RESSOURCE_PAR_SLUG[r]).filter(Boolean).map((r) => `<li><a href="/ressources/${r.slug}">${esc(r.titre)}</a></li>`).join("")}</ul>` : ""}
<p class="discret">Règle d'Atlas : contexte, acteurs et enjeux uniquement. Jamais de ligne de front ni de carte « qui contrôle quoi ».</p>
</div>`;
  return html(page({ titre: `Fil de suivi : ${f.titre}`, rubrique: "aujourdhui", canonical: `/fils/${f.id}`, site: env.SITE_URL, description: `Suivre dans le temps : ${f.titre} (${f.sousTitre}).`, corps }));
}
