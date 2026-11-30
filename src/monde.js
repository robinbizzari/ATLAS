// Pages « monde » : actus courtes, guerres en cours, élections. Les fiches de fond sont datées ; les actus du jour s'y ajoutent seules.
import { esc, page, html, etiquette } from "./vues.js";
import { texteSur } from "./dossier.js";
import { actusRecentes, rendreActu, dateFr, parisJour } from "./actu.js";
import { CONFLITS, CONFLIT_PAR_ID, MAJ_CONFLITS } from "./contenu/conflits.js";
import { ELECTIONS, ELECTION_PAR_ID, statutElection } from "./contenu/elections.js";
import { donnee } from "./pays.js";

const TETE = `<link rel="stylesheet" href="/vendor/maplibre-gl.css"><script src="/vendor/maplibre-gl.js" defer></script><script src="/actu.js" defer></script><script src="/dossier.js" defer></script>`;
const sourcesFond = (liste) => liste.map((x, i) => ({ id: `src-${i + 1}`, nom: x.t, organisme: x.o, url: x.u, date: x.d }));
const listeSources = (sources) => `<ol class="sources">${sources.map((s) => `<li id="source-${s.id}"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.nom)}</a><br><span>${esc(s.organisme)}${s.date ? ` · ${esc(s.date)}` : ""}</span></li>`).join("")}</ol>`;
const carte = (cfg, label) => `<figure class="carte-dossier"><div class="mini-carte" data-carte="${esc(JSON.stringify({ actu: true, ...cfg }))}" role="img" aria-label="${esc(label)}"></div></figure>`;
const TYPES = { actu: "Actu", conflit: "Guerre", election: "Élection" };

async function blocActusLiees(env, lien) {
  const actus = await actusRecentes(env, { jours: 120, lien, limite: 8 });
  return `<section class="actus-liees"><h2><span class="pastille" aria-hidden="true"></span>Les dernières actus <span class="discret">· mises à jour chaque matin</span></h2>
${actus.length ? `<ol class="chrono">${actus.map((a) => `<li><time>${dateFr(a.date)}</time><span><a href="/actus/${a.slug}">${esc(a.titre)}</a></span></li>`).join("")}</ol>`
    : `<p class="discret">Pas encore d'actu automatique rattachée à cette fiche. Elles apparaîtront ici dès que le sujet sera traité par plusieurs médias.</p>`}</section>`;
}

export async function pageActu(env, url, slug) {
  const r = await env.DB.prepare("SELECT * FROM actus WHERE slug = ? AND statut = 'publie'").bind(slug).first().catch(() => null);
  if (!r) return null;
  const c = JSON.parse(r.contenu);
  const { sources, html: corpsActu } = rendreActu(c, "a");
  const index = await donnee(env, url, "/data/index-pays.json");
  const p = index[r.iso] || {};
  const lien = r.type === "conflit" ? CONFLIT_PAR_ID[r.lien] : r.type === "election" ? ELECTION_PAR_ID[r.lien] : null;
  const autres = (await actusRecentes(env, { jours: 3, limite: 12 })).filter((x) => x.slug !== slug).slice(0, 6);
  const corps = `<article class="page dossier actu"><div class="colonne">
<span class="surtitre-theme"><span class="theme" style="--theme:#d7263d"><span class="pastille" aria-hidden="true"></span>${TYPES[r.type] || "Actu"} · ${dateFr(r.date)}</span>${p.nom ? ` <a class="fil-lien" href="/pays/${r.iso}">${esc(p.nom)}</a>` : ""}</span>
<h1>${esc(c.titre)}</h1>
<p class="chapo">${texteSur(c.chapoCite || c.chapo, sources)}</p>
<p class="meta-dossier">≈ 2 à 3 minutes de lecture · <span class="badge-ia">Préparé et vérifié automatiquement par IA, sources consultables.</span></p>
</div>
<div class="carte-tete">${carte({ centre: [r.lon, r.lat], zoom: 4.2, paysSurlignes: [r.iso], points: [{ nom: c.lieu || p.nom || "", lon: r.lon, lat: r.lat, info: c.titre }] }, `Carte : ${p.nom || ""}`)}</div>
<div class="colonne dossier-corps">
${c.chiffre ? `<aside class="chiffre-actu"><b>${esc(c.chiffre.valeur)}</b> ${esc(c.chiffre.unite)}<span>${esc(c.chiffre.phrase)}</span></aside>` : ""}
${corpsActu}
${lien ? `<p class="encadre-lien">Pour tout comprendre : <a href="/${r.type === "conflit" ? "conflits" : "elections"}/${lien.id}">${esc(lien.titre)}</a></p>` : ""}
<h2>Sources</h2>${listeSources(sources)}
${autres.length ? `<h2>Autres actus</h2><ul class="liens">${autres.map((x) => `<li><a href="/actus/${x.slug}">${esc(x.titre)}</a> <span class="discret">${dateFr(x.date)}</span></li>`).join("")}</ul>` : ""}
<div class="signaler"><button class="btn" id="btn-signaler" type="button">Signaler une erreur</button>
<form id="form-signaler" hidden><label for="msg-signaler">Qu'est-ce qui est faux ou imprécis ?</label><textarea id="msg-signaler" name="message" rows="4" maxlength="2000" required></textarea><input type="hidden" name="page" value="${esc(url.pathname)}"><button class="btn btn-plein">Envoyer</button> <span id="etat-signaler" class="discret" aria-live="polite"></span></form></div>
</div></article>`;
  return html(page({ titre: c.titre, description: c.chapo, rubrique: "aujourdhui", canonical: `/actus/${slug}`, site: env.SITE_URL, corps, tete: TETE }));
}

export async function pageActus(env) {
  const actus = await actusRecentes(env, { jours: 30, limite: 100 });
  const parJour = {};
  for (const a of actus) (parJour[a.date] = parJour[a.date] || []).push(a);
  const corps = `<div class="page colonne"><span class="surtitre">Actus</span><h1>Les actus courtes</h1><p class="chapo">Chaque matin, jusqu'à huit actus de 2 à 3 minutes, rédigées à partir d'au moins deux médias et vérifiées par une seconde IA.</p>
${Object.keys(parJour).length ? Object.entries(parJour).map(([j, l]) => `<h2>${dateFr(j)}</h2><ul class="liens">${l.map((a) => `<li><a href="/actus/${a.slug}">${esc(a.titre)}</a> <span class="discret">${TYPES[a.type] || ""}</span></li>`).join("")}</ul>`).join("") : `<p class="discret">Les premières actus seront publiées demain matin.</p>`}</div>`;
  return html(page({ titre: "Les actus courtes", rubrique: "aujourdhui", canonical: "/actus", site: env.SITE_URL, description: "Les actus courtes d'Atlas, sourcées et vérifiées.", corps }));
}

// ---------- Guerres ----------
export async function pageConflits(env) {
  const cartes = { centre: [30, 20], zoom: 1.4, paysSurlignes: CONFLITS.flatMap((c) => c.pays), couche: null, guerres: true };
  const corps = `<div class="page"><span class="surtitre">Le monde en guerre</span><h1>Les guerres en cours</h1>
<p class="colonne" style="margin-left:0">Contexte, acteurs et enjeux de ${CONFLITS.length} guerres et crises armées suivies par Atlas. Règle : jamais de ligne de front ni de carte « qui contrôle quoi ». Point de fond au ${dateFr(MAJ_CONFLITS)} ; les actus s'ajoutent chaque matin.</p>
${carte(cartes, "Carte des guerres suivies par Atlas")}
<ul class="cartes-ressources cartes-guerres">${CONFLITS.map((c) => `<li><a href="/conflits/${c.id}"><span class="theme" style="--theme:#9b2c2c">${esc(c.statut)}</span><b>${esc(c.titre)}</b><span>${esc(c.resume)}</span></a></li>`).join("")}</ul></div>`;
  return html(page({ titre: "Les guerres en cours", rubrique: "explorer", canonical: "/conflits", site: env.SITE_URL, description: "Les guerres et crises armées en cours : contexte, acteurs, enjeux, avec sources.", corps, tete: TETE }));
}

export async function pageConflit(env, url, id) {
  const c = CONFLIT_PAR_ID[id];
  if (!c) return null;
  const sources = sourcesFond(c.sources);
  const index = await donnee(env, url, "/data/index-pays.json");
  const corps = `<article class="page dossier" style="--theme:#9b2c2c"><div class="colonne">
<span class="surtitre-theme"><span class="theme" style="--theme:#9b2c2c">Guerre · depuis ${esc(c.depuis)}</span> <a class="fil-lien" href="/conflits">Toutes les guerres</a></span>
<h1>${esc(c.titre)}</h1><p class="question">${esc(c.statut)}</p><p class="chapo">${esc(c.resume)}</p></div>
<div class="carte-tete">${carte({ centre: c.lieu, zoom: 3.6, paysSurlignes: c.pays }, `Carte : ${c.titre}`)}
<ul class="drapeaux">${c.pays.filter((i) => index[i]).map((i) => `<li><a href="/pays/${i}">${index[i].iso2 ? `<img src="/drapeaux/${index[i].iso2}.svg" alt="" width="24" height="18">` : ""}${esc(index[i].nom)}</a></li>`).join("")}</ul></div>
<div class="colonne dossier-corps">
${await blocActusLiees(env, id)}
<p class="enjeux-lib">Le point de fond · ${dateFr(MAJ_CONFLITS)}</p>
${c.sections.map(([t, p]) => `<section><h2>${esc(t)}</h2><p>${texteSur(p, sources)}</p></section>`).join("")}
${c.dossier ? `<p class="encadre-lien">Le dossier complet : <a href="/dossiers/${c.dossier}">Le détroit d'Ormuz</a></p>` : ""}
<p class="discret">Atlas décrit le contexte, les acteurs et les enjeux. Il ne représente jamais de ligne de front ni de contrôle territorial militaire.</p>
<h2>Sources</h2>${listeSources(sources)}</div></article>`;
  return html(page({ titre: c.titre, rubrique: "explorer", canonical: `/conflits/${id}`, site: env.SITE_URL, description: c.resume, corps, tete: TETE }));
}

// ---------- Élections ----------
export async function pageElections(env) {
  const jour = parisJour();
  const tri = [...ELECTIONS].sort((a, b) => { const sa = statutElection(a, jour).cle, sb = statutElection(b, jour).cle; const o = { avenir: 0, passe: 1, reporte: 2 }; return o[sa] - o[sb] || a.date.localeCompare(b.date); });
  const corps = `<div class="page"><span class="surtitre">Le monde vote</span><h1>Les élections à suivre</h1>
<p class="colonne" style="margin-left:0">Dates, candidats, enjeux et ce que disent les sondages cités par nos sources. Atlas ne fait jamais de pronostic. Le statut de chaque élection se met à jour selon sa date, et les actus s'ajoutent chaque matin.</p>
${carte({ centre: [10, 25], zoom: 1.4, paysSurlignes: ELECTIONS.map((e) => e.pays), elections: true }, "Carte des élections suivies par Atlas")}
<ul class="cartes-ressources">${tri.map((e) => { const st = statutElection(e, jour); return `<li><a href="/elections/${e.id}"><span class="theme" style="--theme:#6b3fa0">${esc(st.lib)} · ${esc(e.dateTexte)}</span><b>${esc(e.titre)}</b><span>${esc(e.resume)}</span></a></li>`; }).join("")}</ul></div>`;
  return html(page({ titre: "Les élections à suivre", rubrique: "explorer", canonical: "/elections", site: env.SITE_URL, description: "Les élections dans le monde : dates, candidats, enjeux, sondages.", corps, tete: TETE }));
}

export async function pageElection(env, url, id) {
  const e = ELECTION_PAR_ID[id];
  if (!e) return null;
  const sources = sourcesFond(e.sources);
  const st = statutElection(e, parisJour());
  const index = await donnee(env, url, "/data/index-pays.json");
  const p = index[e.pays] || {};
  const corps = `<article class="page dossier" style="--theme:#6b3fa0"><div class="colonne">
<span class="surtitre-theme"><span class="theme" style="--theme:#6b3fa0">${esc(e.type)} · ${esc(st.lib)}</span> <a class="fil-lien" href="/elections">Toutes les élections</a></span>
<h1>${esc(e.titre)}</h1><p class="question">${esc(e.dateTexte)}</p><p class="chapo">${esc(e.resume)}</p></div>
<div class="carte-tete">${carte({ focus: e.pays, paysSurlignes: [e.pays] }, `Carte : ${p.nom || ""}`)}</div>
<div class="colonne dossier-corps">
${await blocActusLiees(env, id)}
<p class="enjeux-lib">Le point de fond · ${dateFr(MAJ_CONFLITS)}</p>
${e.candidats.length ? `<section><h2>Les principaux candidats</h2><ul class="acteurs">${e.candidats.map(([n, r]) => `<li><b>${esc(n)}</b> : ${esc(r)}</li>`).join("")}</ul></section>` : ""}
<section><h2>Les enjeux</h2><p>${texteSur(e.enjeux, sources)}</p></section>
<section><h2>Ce que disent les sondages</h2><p>${texteSur(e.sondages, sources)}</p><p class="discret">Atlas rapporte les sondages publiés par les médias de sa liste ; il ne fait jamais de pronostic.</p></section>
<h2>Sources</h2>${listeSources(sources)}</div></article>`;
  return html(page({ titre: e.titre, rubrique: "explorer", canonical: `/elections/${id}`, site: env.SITE_URL, description: e.resume, corps, tete: TETE }));
}
