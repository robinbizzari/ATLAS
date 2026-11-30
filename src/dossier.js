// Rendu des dossiers (dossier de démonstration et dossiers automatiques), de la page Aujourd'hui, des archives et des fils.
import { esc, page, html, barres, nombre, theme, etiquette, THEMES } from "./vues.js";
import { donnee, AFFICHAGE, chiffreDuJour } from "./pays.js";
import { actualite, chiffreRecent } from "./actu.js";
import { ORMUZ, SOURCES as SOURCES_ORMUZ } from "./contenu/ormuz.js";
import { souligner, GLOSSAIRE_PAR_ID } from "./contenu/glossaire.js";
import { FILS, FIL_PAR_ID } from "./contenu/fils.js";
import { RESSOURCE_PAR_SLUG } from "./contenu/ressources.js";
import { FICHES_ZONES } from "./contenu/zones.js";

const NIVEAUX = [[3, "L'essentiel"], [7, "Comprendre"], [15, "Approfondir"], [30, "Exploration approfondie"]];
const dateFr = (iso) => new Date(iso + (iso.length === 10 ? "T12:00:00Z" : "")).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
const parisJour = (d = new Date()) => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(d);

// ---------- Dossiers automatiques : du JSON de l'IA vers la même structure que le dossier manuel ----------
// Le texte de l'IA n'est jamais injecté tel quel : il est échappé, puis seules les citations [n] deviennent des liens.
export function texteSur(t, sources) {
  return esc(t).replace(/\[(\d{1,2})\]/g, (m, n) => {
    const s = sources[+n - 1];
    return s ? `<sup class="cite"><a href="#source-${s.id}" title="${esc(s.organisme)}">[${n}]</a></sup>` : "";
  });
}
export function versStructure(d) {
  const sources = d.sources.map((s, i) => ({ ...s, id: s.id || "s" + (i + 1) }));
  const T = (t) => texteSur(t, sources);
  const para = (liste) => (liste || []).map((p) => `<p>${T(p)}</p>`).join("");
  const sec = (s) => ({ id: s.id, titre: s.titre, html: para(s.paragraphes), niveau: s.niveau });
  const sections = (d.sections || []).map(sec);
  const parNiveau = (n) => sections.filter((s) => s.niveau <= n);
  const retenir = (k) => ({ id: "retenir", titre: k === 3 ? "Trois idées à retenir" : "À retenir", html: `<ol class="retenir">${(d.retenir || []).slice(0, k === 3 ? 3 : 5).map((r) => `<li>${T(r)}</li>`).join("")}</ol>` });
  const acteurs = d.acteurs?.length ? { id: "acteurs", titre: "Les acteurs et leurs intérêts", html: `<ul class="acteurs">${d.acteurs.map((a) => `<li><b>${esc(a.nom)}</b> : ${T(a.role)}${a.declare ? ` <i>Objectifs déclarés :</i> ${T(a.declare)}` : ""}${a.contraintes ? ` <i>Contraintes :</i> ${T(a.contraintes)}` : ""}</li>`).join("")}</ul>` } : null;
  const persp = d.perspectives?.length ? { id: "perspectives", titre: "Perspectives (hypothèses)", html: `<p>Ces scénarios sont des <b>hypothèses</b>, pas des prédictions.</p><ol>${d.perspectives.map((p) => `<li>${T(p)}</li>`).join("")}</ol>` } : null;
  const blocs = (n) => [
    ...parNiveau(n).filter((s) => s.id !== "limites"),
    { id: "carte", bloc: "carte", titre: "La carte" },
    ...(n >= 7 ? [acteurs, { id: "donnees", bloc: "donnees", titre: "Les données essentielles" }] : []),
    ...(n >= 15 ? [{ id: "chrono", bloc: "chrono", titre: "Chronologie" }, persp, { id: "oral", bloc: "oral", titre: "Pour l'oral de Sciences Po" }] : []),
    ...(n >= 30 ? parNiveau(30).filter((s) => s.id === "limites") : []),
    retenir(n),
  ].filter(Boolean);
  return {
    ...d, manuel: false, sources,
    niveaux: { 3: blocs(3), 7: blocs(7), 15: blocs(15), 30: blocs(30) },
    chrono: (d.chrono || []).map((c) => ({ date: c.date, fait: c.fait, srcN: c.source })),
    donnees: { chiffres: [], riverains: (d.pays || []).slice(0, 8) },
    oral: d.oral ? { problematique: d.oral.problematique, plan: d.oral.plan || [], notions: [], references: [], piege: d.oral.question_piege ? { q: d.oral.question_piege, r: d.oral.reponse || "" } : null } : null,
  };
}

// ---------- Blocs ----------
function blocCarte(d) {
  return `<figure class="carte-dossier"><div class="mini-carte" data-carte="${esc(JSON.stringify(d.carte || {}))}" role="img" aria-label="Carte : ${esc(d.carte?.note || d.titreCourt || d.titre)}"></div>
<figcaption>${esc(d.carte?.note || "Frontières : Natural Earth, vue « France ». Atlas ne représente aucune position militaire.")} <a href="/explorer">Ouvrir la carte complète</a></figcaption>
${d.carte?.points?.length ? `<details class="carte-texte-alt"><summary>Description textuelle de la carte</summary><ul>${d.carte.points.map((p) => `<li><b>${esc(p.nom)}</b> : ${esc(p.info || "")}</li>`).join("")}</ul></details>` : ""}</figure>`;
}
async function blocDonnees(env, url, d, niveau) {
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
    h += `<h3>Les pays concernés en chiffres</h3><table class="donnees"><thead><tr><th>Pays</th><th>Population</th><th>PIB par habitant</th><th>Énergie consommée par habitant</th></tr></thead><tbody>${lignes.map(([iso, s]) => `<tr><td><a href="/pays/${iso}">${esc(index[iso].nom)}</a></td><td>${cell(s, "pop")}</td><td>${cell(s, "pibh")}</td><td>${cell(s, "ener")}</td></tr>`).join("")}</tbody></table>
<p class="source">Source : ${esc(meta.pop.organisme)} ; ${esc(meta.pibh.organisme)} (dollars courants) ; ${esc(meta.ener.organisme)}. Dernière année disponible, indiquée sous chaque valeur. <a href="/comparer?pays=${riv.slice(0, 4).join(",")}&ind=pibh">Comparer ces pays</a></p>`;
  }
  return h || `<p class="absent">Pas de données chiffrées vérifiées pour ce dossier.</p>`;
}
function blocChrono(d, niveau) {
  const liste = (d.chrono || []).filter((c) => !c.min || c.min <= niveau);
  if (!liste.length) return `<p class="absent">Pas de chronologie vérifiée pour ce dossier.</p>`;
  return `<ol class="chrono">${liste.map((c) => {
    const s = c.src ? d.sources.find((x) => x.id === c.src) : d.sources[(c.srcN || 0) - 1];
    return `<li><time>${esc(c.date)}</time><span>${esc(c.fait)}${s ? ` <sup class="cite"><a href="#source-${s.id}" title="${esc(s.organisme)}">[${d.sources.indexOf(s) + 1}]</a></sup>` : ""}</span></li>`;
  }).join("")}</ol>`;
}
function blocOral(d) {
  const o = d.oral;
  if (!o) return "";
  const n = (ids) => (ids || []).map((id) => { const s = d.sources.find((x) => x.id === id); return s ? `<sup class="cite"><a href="#source-${id}">[${d.sources.indexOf(s) + 1}]</a></sup>` : ""; }).join("");
  return `<aside class="oral"><span class="surtitre">Préparer l'oral</span>
<p><b>Une problématique possible</b><br>${esc(o.problematique)}</p>
${o.plan?.length ? `<p><b>Un plan en ${o.plan.length} parties</b></p><ol class="plan">${o.plan.map((p) => `<li>${esc(p.replace(/^[IVX]+\.\s*/, ""))}</li>`).join("")}</ol>` : ""}
${o.notions?.length ? `<p><b>Notions à maîtriser</b> : ${o.notions.map((id) => GLOSSAIRE_PAR_ID[id]).filter(Boolean).map((g) => `<a href="/glossaire#${g.id}">${esc(g.mot)}</a>`).join(" · ")}</p>` : ""}
${o.references?.length ? `<p><b>Références à citer</b></p><ul>${o.references.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul>` : ""}
${o.piege ? `<details class="piege"><summary><b>La question piège du jury</b> : ${esc(o.piege.q)}</summary><p>${esc(o.piege.r)}${n(o.piegeSrc)}</p></details>` : ""}
<p class="discret">Pour t'entraîner avec des quiz et ta revue de presse, utilise aussi Agora.</p></aside>`;
}

// ---------- Page dossier ----------
const minutes = (blocs) => {
  const mots = blocs.map((b) => (b.html || "").replace(/<[^>]+>/g, " ")).join(" ").split(/\s+/).filter(Boolean).length;
  const extra = blocs.filter((b) => b.bloc).length;
  return Math.max(2, Math.round(mots / 180 + extra * 1.2));
};

export async function pageDossier(env, url, d) {
  const demande = +url.searchParams.get("niveau");
  const actif = [3, 7, 15, 30].includes(demande) ? demande : 7;
  const dejaVus = {};
  const corpsNiveau = async (n) => {
    const deja = new Set();
    const blocs = d.niveaux[n].filter((b) => b.bloc !== "carte"); // la carte ouvre le dossier, en grand
    const parties = [];
    for (const b of blocs) {
      let contenu;
      if (b.bloc === "carte") contenu = blocCarte(d);
      else if (b.bloc === "donnees") contenu = await blocDonnees(env, url, d, n);
      else if (b.bloc === "chrono") contenu = blocChrono(d, n);
      else if (b.bloc === "oral") contenu = blocOral(d);
      else contenu = souligner(b.html, deja).html;
      parties.push(`<section id="${n}-${b.id}" data-section="${b.id}"><h2>${esc(b.titre)}</h2>${contenu}</section>`);
    }
    dejaVus[n] = deja;
    const toc = `<nav class="toc" aria-label="Sommaire"><b>Sommaire</b><ol>${blocs.map((b) => `<li><a href="#${n}-${b.id}">${esc(b.titre)}</a></li>`).join("")}</ol></nav>`;
    return `<div class="niveau" data-niveau="${n}" id="niveau-${n}"${n === actif ? "" : " hidden"}>${toc}${parties.join("")}</div>`;
  };
  const niveauxHtml = [];
  for (const [n] of NIVEAUX) niveauxHtml.push(await corpsNiveau(n));
  const termes = new Set(Object.values(dejaVus).flatMap((s) => [...s]));
  const defs = Object.fromEntries([...termes].map((id) => { const g = GLOSSAIRE_PAR_ID[id]; return [id, { m: g.mot, d: g.def, s: g.source[0], u: g.source[1] }]; }));
  const fil = d.fil && FIL_PAR_ID[d.fil];
  const ressources = (d.manuel ? ["les-detroits-strategiques", "les-routes-maritimes", "les-hydrocarbures", "comprendre-le-pib"] : []).map((s) => RESSOURCE_PAR_SLUG[s]).filter(Boolean);
  const mention = d.manuel
    ? "Dossier de démonstration préparé par IA (Claude) et vérifié source par source le " + dateFr(d.verifie) + ". Sources consultables ci-dessous."
    : "Préparé et vérifié automatiquement par IA, sources consultables.";
  const index = await donnee(env, url, "/data/index-pays.json");
  const drapeaux = (d.carte?.paysSurlignes || []).filter((i) => index?.[i]).length ? `<ul class="drapeaux">${d.carte.paysSurlignes.filter((i) => index[i]).map((i) => `<li><a href="/pays/${i}">${index[i].iso2 ? `<img src="/drapeaux/${index[i].iso2}.svg" alt="" width="24" height="18">` : ""}${esc(index[i].nom)}</a></li>`).join("")}</ul>` : "";
  const corps = `<article class="page dossier" style="--theme:${theme(d.categorie).couleur}">
<header class="dossier-tete colonne">
<span class="surtitre-theme">${etiquette(d.categorie || "Dossier")}${fil ? ` <a class="fil-lien" href="/fils/${fil.id}">Fil : ${esc(fil.titre)}</a>` : ""}</span>
<h1>${esc(d.titre)}</h1>
<p class="question">${esc(d.question)}</p>
<p class="meta-dossier">Publié le ${dateFr(d.publie)} · <span class="badge-ia">${esc(mention)}</span></p>
</header>
<div class="carte-tete">${blocCarte(d)}${drapeaux}</div>
<div class="colonne">
<p class="chapo">${esc(d.resume)}</p>
${d.ou ? `<div class="ou"><b>${esc(d.ou.split(" — ")[0])}</b><p>${esc(d.ou.split(" — ").slice(1).join(" — "))}</p></div>` : ""}
</div>
<div class="niveaux colonne" role="tablist" aria-label="Temps de lecture">${NIVEAUX.map(([n, lib]) => `<a role="tab" href="?niveau=${n}" data-n="${n}" aria-selected="${n === actif}"><b>${n} min</b><span>${lib}</span><small>≈ ${minutes(d.niveaux[n])} min de lecture</small></a>`).join("")}</div>
<div class="dossier-corps">${niveauxHtml.join("")}</div>
<section class="colonne" id="sources"><h2>Sources</h2><ol class="sources">${d.sources.map((s) => `<li id="source-${s.id}"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.nom)}</a><br><span>${esc(s.organisme)}${s.date ? ` · ${esc(s.date)}` : ""}${s.nature ? ` · <i>${esc(s.nature)}</i>` : ""}</span></li>`).join("")}</ol></section>
<section class="colonne">
${ressources.length ? `<h2>Pour comprendre le fond</h2><ul class="liens">${ressources.map((r) => `<li><a href="/ressources/${r.slug}">${esc(r.titre)}</a></li>`).join("")}</ul>` : ""}
<div class="signaler"><button class="btn" id="btn-signaler" type="button">Signaler une erreur</button>
<form id="form-signaler" hidden><label for="msg-signaler">Qu'est-ce qui est faux ou imprécis ? (une source aide beaucoup)</label><textarea id="msg-signaler" name="message" rows="4" maxlength="2000" required></textarea><input type="hidden" name="page" value="${esc(url.pathname)}"><button class="btn btn-plein">Envoyer</button> <span id="etat-signaler" class="discret" aria-live="polite"></span></form></div>
</section>
<script type="application/json" id="glossaire-defs">${JSON.stringify(defs).replace(/</g, "\\u003c")}</script>
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: d.titre, datePublished: d.publie, inLanguage: "fr", description: d.resume, publisher: { "@type": "Organization", name: "Atlas" } }).replace(/</g, "\\u003c")}</script>
</article>`;
  return html(page({ titre: d.titreCourt || d.titre, description: d.resume, rubrique: "aujourdhui", canonical: `/dossiers/${d.slug}`, site: env.SITE_URL, corps,
    tete: `<link rel="stylesheet" href="/vendor/maplibre-gl.css"><script src="/vendor/maplibre-gl.js" defer></script><script src="/actu.js" defer></script><script src="/dossier.js" defer></script>` }));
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
  try { rows = (await env.DB.prepare("SELECT slug, date, titre, fil FROM dossiers WHERE statut = 'publie' ORDER BY date DESC, id DESC LIMIT ?").bind(limite).all()).results; } catch (e) { console.error(e); }
  return [...rows, { slug: ORMUZ.slug, date: ORMUZ.publie, titre: ORMUZ.titre, fil: ORMUZ.fil, demo: true }].sort((a, b) => b.date.localeCompare(a.date));
}

// ---------- Pages ----------
export async function pageAujourdhui(env, url) {
  const liste = await dossiersPublies(env, 10);
  const une = liste.find((x) => !x.demo) || liste[0];
  const d = await trouverDossier(env, une.slug);
  const autres = liste.filter((x) => x.slug !== une.slug).slice(0, 5);
  const [act, recent, index] = await Promise.all([actualite(env), chiffreRecent(env), donnee(env, url, "/data/index-pays.json")]);
  const chiffre = recent ? null : await chiffreDuJour(env, url, parisJour());
  const pointsPays = act.points.filter((p) => p.type !== "dossier").slice(0, 8);
  const T = { actu: "Actu", conflit: "Guerre", election: "Élection" };
  const t = theme(d.categorie);
  const carte = { globe: true, actu: true, centre: [(d.carte?.centre?.[0] ?? 20) + 25, 20], zoom: 1.35, paysSurlignes: [] };
  const corps = `<section class="hero">
<div class="mini-carte hero-carte" data-carte="${esc(JSON.stringify(carte))}" role="img" aria-label="Globe : les points rouges signalent l'actualité du moment. Cliquez sur un point pour voir ce qui se passe."></div>
<div class="hero-texte">
<span class="hero-date">Aujourd'hui · ${dateFr(parisJour())}</span>
<a class="une" href="/dossiers/${d.slug}" style="--theme:${t.couleur}">
${etiquette(d.categorie, une.date !== parisJour() ? ` · dossier du ${dateFr(une.date)}` : "")}
<h1>${esc(d.titre)}</h1>
<p>${esc(d.resume)}</p>
<span class="btn btn-plein">Lire le dossier</span>
</a>
<p class="hero-aide"><span class="pastille"></span> Touchez un point rouge pour voir ce qui se passe à cet endroit.</p>
</div>
</section>
<div class="page accueil">
<div class="grille-accueil">
<section class="apparait"><h2>Les actus du jour</h2>
${pointsPays.length ? `<ul class="cartes-actu">${pointsPays.map((p) => { const i = index[p.iso] || {}; return `<li><a href="${p.url}">${i.iso2 ? `<img src="/drapeaux/${i.iso2}.svg" alt="" width="36" height="27">` : ""}<span><b>${esc(p.titre)}</b><small>${T[p.type] || "Actu"} · ${esc(i.nom || "")} · ${dateFr(p.date)}</small></span></a></li>`; }).join("")}</ul>`
  : `<p class="discret">Chaque matin, après le grand dossier, Atlas publie jusqu'à huit actus courtes (2 à 3 minutes), sourcées et vérifiées. Elles apparaîtront ici et sur la carte.</p>`}
<p><a class="btn" href="/explorer">La carte de l'actualité</a> <a class="btn" href="/actus">Toutes les actus</a></p>
</section>
<aside class="chiffre-jour apparait">
<span class="surtitre">Le chiffre du jour</span>
${recent ? `<div class="cj-val">${esc(recent.valeur)}<small>${esc(recent.unite)}</small></div>
<p class="cj-comp">${esc(recent.phrase)}</p>
<p class="source">${dateFr(recent.date)} · <a href="${recent.url}">${esc(recent.titre)}</a> · source : <a href="${esc(recent.source.url)}" target="_blank" rel="noopener">${esc(recent.source.organisme)}</a></p>`
  : `<div class="cj-pays">${chiffre.iso2 ? `<img src="/drapeaux/${chiffre.iso2}.svg" alt="" width="32" height="24">` : ""}<a href="/pays/${chiffre.iso}">${esc(chiffre.nom)}</a></div>
<div class="cj-val">${esc(chiffre.txt)}<small>${esc(chiffre.unite)}</small></div>
<div class="cj-lib">${esc(chiffre.lib)}</div>
${chiffre.comp ? `<p class="cj-comp">Soit <b>${esc(chiffre.comp)}</b>${chiffre.frTxt ? ` (${esc(chiffre.frTxt)})` : ""}.</p>` : ""}
<p class="source">Dernière donnée annuelle publiée : ${chiffre.annee}. Source : <a href="${esc(chiffre.url)}" target="_blank" rel="noopener">${esc(chiffre.source)}</a>. Les jours où le dossier ou une actu en contient un, le chiffre du jour vient directement de l&apos;actualité.</p>`}
</aside>
</div>
<section class="apparait"><h2>Les fils de suivi</h2><ul class="cartes-fils">${FILS.map((f) => `<li><a href="/fils/${f.id}"><b>${esc(f.titre)}</b><span>${esc(f.sousTitre)}</span></a></li>`).join("")}</ul></section>
<div class="grille-accueil">
<section class="apparait"><h2>Dossiers précédents</h2>${autres.length ? `<ul class="liens">${autres.map((x) => `<li><a href="/dossiers/${x.slug}">${esc(x.titre)}</a> <span class="discret">${dateFr(x.date)}</span></li>`).join("")}</ul>` : `<p class="discret">Les prochains dossiers quotidiens apparaîtront ici.</p>`}<p><a href="/dossiers">Toutes les archives</a></p></section>
<section class="apparait"><h2>Explorer</h2><ul class="cartes-ressources raccourcis">
<li><a href="/conflits">${THEMES.conflits.picto}<b>Les guerres en cours</b><span>Contexte, acteurs, enjeux, mis à jour chaque matin.</span></a></li>
<li><a href="/elections">${THEMES.politique.picto}<b>Les élections à suivre</b><span>Dates, candidats, enjeux, sondages.</span></a></li>
<li><a href="/explorer">${THEMES.monde.picto}<b>La carte du monde</b><span>Population, richesse, énergie, territoires contestés.</span></a></li>
<li><a href="/comparer">${THEMES.economie.picto}<b>Comparer des pays</b><span>Jusqu'à quatre pays côte à côte.</span></a></li>
<li><a href="/ressources">${THEMES.societe.picto}<b>Comprendre</b><span>Les notions de fond, sourcées.</span></a></li>
</ul></section>
</div></div>`;
  return html(page({ rubrique: "aujourdhui", canonical: "/", site: env.SITE_URL, description: "Atlas explique le monde par les cartes : un dossier approfondi chaque jour, une carte de l'actualité, des données sourcées.", corps,
    tete: `<link rel="stylesheet" href="/vendor/maplibre-gl.css"><script src="/vendor/maplibre-gl.js" defer></script><script src="/actu.js" defer></script><script src="/dossier.js" defer></script>` }));
}

export async function pageArchives(env) {
  const liste = await dossiersPublies(env, 200);
  const corps = `<div class="page colonne"><span class="surtitre">Archives</span><h1>Tous les dossiers</h1><ul class="liens">${liste.map((x) => `<li><a href="/dossiers/${x.slug}">${esc(x.titre)}</a> <span class="discret">${dateFr(x.date)}${x.fil && FIL_PAR_ID[x.fil] ? " · " + esc(FIL_PAR_ID[x.fil].titre) : ""}</span></li>`).join("")}</ul></div>`;
  return html(page({ titre: "Archives des dossiers", rubrique: "aujourdhui", canonical: "/dossiers", site: env.SITE_URL, description: "Tous les dossiers d'Atlas.", corps }));
}

export async function pageFil(env, url, id) {
  const f = FIL_PAR_ID[id];
  if (!f) return null;
  const liste = (await dossiersPublies(env, 200)).filter((x) => x.fil === id);
  const dernier = liste[0] && (await trouverDossier(env, liste[0].slug));
  const ou = dernier ? (dernier.ou || `Dernier point (${dateFr(liste[0].date)}) — ${dernier.resume}`) : null;
  const index = await donnee(env, url, "/data/index-pays.json");
  const corps = `<div class="page colonne">
<span class="surtitre">Fil de suivi</span><h1>${esc(f.titre)}</h1><p class="question">${esc(f.sousTitre)}</p>
<div class="ou">${ou ? `<b>${esc(ou.split(" — ")[0])}</b><p>${esc(ou.split(" — ").slice(1).join(" — "))}</p><p class="discret">Repris du dossier « <a href="/dossiers/${liste[0].slug}">${esc(liste[0].titre)}</a> », où chaque fait est sourcé.</p>` : `<b>Où en est-on ?</b><p>Aucun dossier n'a encore été publié sur ce fil. Le paragraphe « Où en est-on ? » apparaîtra avec le premier dossier : Atlas n'écrit pas de point de situation sans sources.</p>`}</div>
<h2>Frise des dossiers</h2>${liste.length ? `<ol class="chrono">${liste.map((x) => `<li><time>${dateFr(x.date)}</time><span><a href="/dossiers/${x.slug}">${esc(x.titre)}</a></span></li>`).join("")}</ol>` : `<p class="discret">Pas encore de dossier.</p>`}
${f.zones.length ? `<h2>Territoires contestés</h2><ul class="liens">${f.zones.map((z) => FICHES_ZONES[z]).filter(Boolean).map((z) => `<li><a href="/zones/${z.id}">${esc(z.titre)}</a></li>`).join("")}</ul>` : ""}
${f.ressources.length ? `<h2>Comprendre</h2><ul class="liens">${f.ressources.map((r) => RESSOURCE_PAR_SLUG[r]).filter(Boolean).map((r) => `<li><a href="/ressources/${r.slug}">${esc(r.titre)}</a></li>`).join("")}</ul>` : ""}
<h2>Les pays du fil</h2><ul class="liens">${f.pays.map((iso) => `<li><a href="/pays/${iso}">${esc(index?.[iso]?.nom || iso)}</a></li>`).join("")}</ul>
<p class="discret">Règle d'Atlas : contexte, acteurs et enjeux uniquement. Jamais de ligne de front ni de carte « qui contrôle quoi ».</p>
</div>`;
  return html(page({ titre: `Fil de suivi : ${f.titre}`, rubrique: "aujourdhui", canonical: `/fils/${f.id}`, site: env.SITE_URL, description: `Suivre dans le temps : ${f.titre} (${f.sousTitre}).`, corps }));
}
