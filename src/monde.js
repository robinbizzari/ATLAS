// Le monde : guerres en cours et élections. Les fiches de fond sont datées ; les articles du jour s'y ajoutent seuls.
import { esc, page, html } from "./vues.js";
import { texteSur } from "./dossier.js";
import { articlesLies, dateFr, parisJour } from "./actu.js";
import { CONFLITS, CONFLIT_PAR_ID, MAJ_CONFLITS } from "./contenu/conflits.js";
import { ELECTIONS, ELECTION_PAR_ID, statutElection } from "./contenu/elections.js";

const sourcesFond = (liste) => liste.map((x, i) => ({ id: `src-${i + 1}`, nom: x.t, organisme: x.o, url: x.u, date: x.d }));
const listeSources = (sources) => `<ol class="sources">${sources.map((s) => `<li id="source-${s.id}"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.nom)}</a><br><span>${esc(s.organisme)}${s.date ? ` · ${esc(s.date)}` : ""}</span></li>`).join("")}</ol>`;

async function blocArticlesLies(env, lien) {
  const liste = await articlesLies(env, lien);
  return `<section class="actus-liees"><h2><span class="pastille" aria-hidden="true"></span>Les derniers articles <span class="discret">· ajoutés automatiquement</span></h2>
${liste.length ? `<ol class="chrono">${liste.map((a) => `<li><time>${dateFr(a.date)}</time><span><a href="/dossiers/${a.slug}">${esc(a.titre)}</a></span></li>`).join("")}</ol>`
    : `<p class="discret">Pas encore d'article du journal sur ce sujet. Ils apparaîtront ici dès qu'Atlas en publiera un.</p>`}</section>`;
}

export async function pageMonde(env) {
  const jour = parisJour();
  const tri = [...ELECTIONS].sort((a, b) => { const o = { avenir: 0, passe: 1, reporte: 2 }; return o[statutElection(a, jour).cle] - o[statutElection(b, jour).cle] || a.date.localeCompare(b.date); });
  const corps = `<div class="page"><span class="surtitre">Le monde</span><h1>Guerres et élections</h1>
<p class="colonne" style="margin-left:0">Contexte, acteurs et enjeux des guerres en cours ; dates, candidats et sondages des élections à suivre. Point de fond au ${dateFr(MAJ_CONFLITS)}, complété chaque matin par les articles du journal.</p>
<h2 id="guerres">Les guerres en cours</h2>
<ul class="cartes-ressources cartes-guerres">${CONFLITS.map((c) => `<li><a href="/conflits/${c.id}"><span class="theme" style="--theme:#9b2c2c">${esc(c.statut)}</span><b>${esc(c.titre)}</b><span>${esc(c.resume)}</span></a></li>`).join("")}</ul>
<p class="discret">Règle d'Atlas : jamais de ligne de front ni de « qui contrôle quoi ».</p>
<h2 id="elections">Les élections à suivre</h2>
<ul class="cartes-ressources cartes-elections">${tri.map((e) => { const st = statutElection(e, jour); return `<li><a href="/elections/${e.id}"><span class="theme" style="--theme:#6b3fa0">${esc(st.lib)} · ${esc(e.dateTexte)}</span><b>${esc(e.titre)}</b><span>${esc(e.resume)}</span></a></li>`; }).join("")}</ul>
<p class="discret">Atlas rapporte les sondages publiés par les médias de sa liste ; il ne fait jamais de pronostic.</p></div>`;
  return html(page({ titre: "Guerres et élections", rubrique: "monde", canonical: "/monde", site: env.SITE_URL, description: "Les guerres en cours et les élections à suivre : contexte, acteurs, enjeux, candidats, sondages.", corps }));
}

// ---------- Guerres ----------
export async function pageConflit(env, url, id) {
  const c = CONFLIT_PAR_ID[id];
  if (!c) return null;
  const sources = sourcesFond(c.sources);
  const corps = `<article class="page dossier" style="--theme:#9b2c2c"><div class="colonne">
<span class="surtitre-theme"><span class="theme" style="--theme:#9b2c2c">Guerre · depuis ${esc(c.depuis)}</span> <a class="fil-lien" href="/monde#guerres">Toutes les guerres</a></span>
<h1>${esc(c.titre)}</h1><p class="question">${esc(c.statut)}</p><p class="chapo">${esc(c.resume)}</p></div>
<div class="colonne dossier-corps">
${await blocArticlesLies(env, id)}
<p class="enjeux-lib">Le point de fond · ${dateFr(MAJ_CONFLITS)}</p>
${c.sections.map(([t, p]) => `<section><h2>${esc(t)}</h2><p>${texteSur(p, sources)}</p></section>`).join("")}
${c.dossier ? `<p class="encadre-lien">L'article complet : <a href="/dossiers/${c.dossier}">Le détroit d'Ormuz</a></p>` : ""}
<p class="discret">Atlas décrit le contexte, les acteurs et les enjeux. Il ne représente jamais de ligne de front ni de contrôle territorial militaire.</p>
<h2>Sources</h2>${listeSources(sources)}</div></article>`;
  return html(page({ titre: c.titre, rubrique: "monde", canonical: `/conflits/${id}`, site: env.SITE_URL, description: c.resume, corps }));
}

// ---------- Élections ----------
export async function pageElection(env, url, id) {
  const e = ELECTION_PAR_ID[id];
  if (!e) return null;
  const sources = sourcesFond(e.sources);
  const st = statutElection(e, parisJour());
  const corps = `<article class="page dossier" style="--theme:#6b3fa0"><div class="colonne">
<span class="surtitre-theme"><span class="theme" style="--theme:#6b3fa0">${esc(e.type)} · ${esc(st.lib)}</span> <a class="fil-lien" href="/monde#elections">Toutes les élections</a></span>
<h1>${esc(e.titre)}</h1><p class="question">${esc(e.dateTexte)}</p><p class="chapo">${esc(e.resume)}</p></div>
<div class="colonne dossier-corps">
${await blocArticlesLies(env, id)}
<p class="enjeux-lib">Le point de fond · ${dateFr(MAJ_CONFLITS)}</p>
${e.candidats.length ? `<section><h2>Les principaux candidats</h2><ul class="acteurs">${e.candidats.map(([n, r]) => `<li><b>${esc(n)}</b> : ${esc(r)}</li>`).join("")}</ul></section>` : ""}
<section><h2>Les enjeux</h2><p>${texteSur(e.enjeux, sources)}</p></section>
<section><h2>Ce que disent les sondages</h2><p>${texteSur(e.sondages, sources)}</p><p class="discret">Atlas rapporte les sondages publiés par les médias de sa liste ; il ne fait jamais de pronostic.</p></section>
<h2>Sources</h2>${listeSources(sources)}</div></article>`;
  return html(page({ titre: e.titre, rubrique: "monde", canonical: `/elections/${id}`, site: env.SITE_URL, description: e.resume, corps }));
}
