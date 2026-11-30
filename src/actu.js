// Actualité : actus courtes, dossiers récents, guerres et élections suivies, chiffre du jour.
import { esc } from "./vues.js";
import { ORMUZ } from "./contenu/ormuz.js";
import { CONFLITS } from "./contenu/conflits.js";
import { ELECTIONS, statutElection } from "./contenu/elections.js";
import { texteSur } from "./dossier.js";

export const dateFr = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
export const parisJour = (d = new Date()) => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(d);
const age = (date, jour) => Math.max(0, Math.round((Date.parse(jour) - Date.parse(date)) / 864e5));
const DUREE_DOSSIER = 10, DUREE_ACTU = 14; // jours sur la carte ; les points rétrécissent avec l'âge

export async function actusRecentes(env, { jours = DUREE_ACTU, iso = null, lien = null, limite = 60 } = {}) {
  try {
    let q = "SELECT slug, date, iso, type, lien, titre, contenu, lon, lat FROM actus WHERE statut = 'publie' AND date >= date('now', ?)", b = [`-${jours} days`];
    if (iso) { q += " AND iso = ?"; b.push(iso); }
    if (lien) { q += " AND lien = ?"; b.push(lien); }
    return (await env.DB.prepare(q + " ORDER BY date DESC, id DESC LIMIT ?").bind(...b, limite).all()).results;
  } catch (e) { console.error("actus", e); return []; }
}

// Tout ce que les cartes affichent. Chaque point porte son âge (en jours) pour sa taille.
export async function actualite(env) {
  const jour = parisJour();
  const points = [];
  for (const r of await actusRecentes(env)) points.push({ type: r.type === "actu" ? "actu" : r.type, iso: r.iso, lien: r.lien, titre: r.titre, date: r.date, age: age(r.date, jour), lon: r.lon, lat: r.lat, url: `/actus/${r.slug}` });
  let dossiers = [];
  try { dossiers = (await env.DB.prepare(`SELECT slug, date, titre, contenu FROM dossiers WHERE statut = 'publie' AND date >= date('now', '-${DUREE_DOSSIER} days') ORDER BY date DESC LIMIT 10`).all()).results; } catch (e) { console.error(e); }
  for (const r of dossiers) { const c = JSON.parse(r.contenu); points.push({ type: "dossier", titre: r.titre, date: r.date, age: age(r.date, jour), lon: c.carte?.centre?.[0], lat: c.carte?.centre?.[1], pays: c.pays || [], url: `/dossiers/${r.slug}` }); }
  if (age(ORMUZ.publie, jour) <= DUREE_DOSSIER) points.push({ type: "dossier", titre: ORMUZ.titre, date: ORMUZ.publie, age: age(ORMUZ.publie, jour), lon: 56.3, lat: 26.5, pays: ORMUZ.carte.paysSurlignes, url: `/dossiers/${ORMUZ.slug}` });
  const pays = {};
  for (const p of points) for (const iso of p.type === "dossier" ? p.pays : [p.iso]) if (iso && !pays[iso]) pays[iso] = { titre: p.titre, date: p.date, url: p.url };
  // Guerres et élections suivies + nouvelles repérées par le circuit du matin (sans fiche écrite).
  const derniere = (type, id) => points.find((p) => p.type === type && p.lien === id);
  const conflits = [
    ...CONFLITS.map((c) => ({ id: c.id, titre: c.titre, statut: c.statut, pays: c.zone || c.pays, lon: c.lieu[0], lat: c.lieu[1], url: `/conflits/${c.id}`, maj: derniere("conflit", c.id)?.date || null })),
    ...points.filter((p) => p.type === "conflit" && !p.lien).map((p) => ({ id: null, titre: p.titre, statut: "Actualité du " + dateFr(p.date), pays: [p.iso], lon: p.lon, lat: p.lat, url: p.url, maj: p.date })),
  ];
  const elections = [
    ...ELECTIONS.map((e) => ({ id: e.id, titre: e.titre, date: e.dateTexte, statut: statutElection(e, jour), pays: [e.pays], lon: e.lieu[0], lat: e.lieu[1], url: `/elections/${e.id}`, maj: derniere("election", e.id)?.date || null })),
    ...points.filter((p) => p.type === "election" && !p.lien).map((p) => ({ id: null, titre: p.titre, date: dateFr(p.date), statut: { cle: "actu", lib: "Dans l'actualité" }, pays: [p.iso], lon: p.lon, lat: p.lat, url: p.url, maj: p.date })),
  ];
  return { jour, points: points.filter((p) => typeof p.lon === "number" && typeof p.lat === "number"), pays, conflits, elections };
}

// Le chiffre du jour vient de l'actualité du jour (dossier ou actu vérifiés). Sinon : null, et l'accueil prend la Banque mondiale.
export async function chiffreRecent(env) {
  try {
    const rows = [
      ...(await env.DB.prepare("SELECT date, contenu, slug, 'dossiers' AS t FROM dossiers WHERE statut = 'publie' AND date >= date('now', '-1 days') ORDER BY date DESC LIMIT 3").all()).results,
      ...(await env.DB.prepare("SELECT date, contenu, slug, 'actus' AS t FROM actus WHERE statut = 'publie' AND date >= date('now', '-1 days') ORDER BY date DESC, id LIMIT 10").all()).results,
    ];
    for (const r of rows) { const c = JSON.parse(r.contenu); if (c.chiffre) return { ...c.chiffre, date: r.date, url: `/${r.t}/${r.slug}`, titre: c.titre }; }
  } catch (e) { console.error("chiffre", e); }
  return null;
}

// Fiche pays : « les enjeux du moment » = dernières actus vérifiées sur ce pays, et dossiers qui en parlent.
export async function blocEnjeux(env, iso, nom) {
  const actus = await actusRecentes(env, { jours: 60, iso, limite: 4 });
  let dossiers = [];
  try { dossiers = (await env.DB.prepare("SELECT slug, date, titre FROM dossiers WHERE statut = 'publie' AND contenu LIKE ? ORDER BY date DESC LIMIT 4").bind(`%"${iso}"%`).all()).results; } catch (e) { console.error(e); }
  if (ORMUZ.carte.paysSurlignes.includes(iso)) dossiers.push({ slug: ORMUZ.slug, date: ORMUZ.publie, titre: ORMUZ.titre });
  const conflits = CONFLITS.filter((c) => c.pays.includes(iso)), elections = ELECTIONS.filter((e) => e.pays === iso);
  const liens = [
    ...conflits.map((c) => `<li><a href="/conflits/${c.id}">Guerre : ${esc(c.titre)}</a></li>`),
    ...elections.map((e) => `<li><a href="/elections/${e.id}">Élection : ${esc(e.titre)}</a> <span class="discret">${esc(e.dateTexte)}</span></li>`),
    ...dossiers.map((d) => `<li><a href="/dossiers/${d.slug}">Dossier : ${esc(d.titre)}</a> <span class="discret">${dateFr(d.date)}</span></li>`),
  ];
  const suite = liens.length ? `<p class="enjeux-lib">Pour aller plus loin</p><ul class="liens">${liens.join("")}</ul>` : "";
  if (!actus.length) {
    // Pas d'actu du jour : on montre la guerre ou l'élection suivie (fiche de fond datée et sourcée), s'il y en a une.
    const fond = [...elections.map((e) => ({ lib: `Élection · ${statutElection(e, parisJour()).lib} · ${e.dateTexte}`, titre: e.titre, resume: e.resume, url: `/elections/${e.id}`, bouton: "Candidats, enjeux, sondages" })),
      ...conflits.map((c) => ({ lib: `Guerre · ${c.statut}`, titre: c.titre, resume: c.resume, url: `/conflits/${c.id}`, bouton: "Contexte, acteurs, enjeux" }))];
    if (fond.length) return `<section class="enjeux"><h3><span class="pastille" aria-hidden="true"></span>Les enjeux du moment</h3>${fond.map((f) => `<p class="enjeux-lib">${esc(f.lib)}</p><p class="enjeux-titre"><a href="${f.url}">${esc(f.titre)}</a></p><p>${esc(f.resume)}</p><p><a class="btn" href="${f.url}">${esc(f.bouton)}</a></p>`).join("")}
${dossiers.length ? `<p class="enjeux-lib">Dans les dossiers d'Atlas</p><ul class="liens">${dossiers.map((d) => `<li><a href="/dossiers/${d.slug}">${esc(d.titre)}</a></li>`).join("")}</ul>` : ""}</section>`;
    return `<section class="enjeux enjeux-vide"><h3>Les enjeux du moment</h3><p class="discret">Pas d'actu récente sur ${esc(nom)}. Atlas en publie dès que le pays fait l'actualité dans plusieurs médias.</p>${suite}</section>`;
  }
  const [a, ...autres] = actus;
  const c = JSON.parse(a.contenu);
  return `<section class="enjeux"><h3><span class="pastille" aria-hidden="true"></span>Les enjeux du moment <span class="discret">· ${dateFr(a.date)}</span></h3>
<p class="enjeux-titre"><a href="/actus/${a.slug}">${esc(c.titre)}</a></p>
<p>${esc(c.chapo)}</p>
<p><a class="btn" href="/actus/${a.slug}">Lire l'actu (2 à 3 min)</a></p>
${autres.length ? `<p class="enjeux-lib">Actus précédentes</p><ul class="liens">${autres.map((x) => `<li><a href="/actus/${x.slug}">${esc(x.titre)}</a> <span class="discret">${dateFr(x.date)}</span></li>`).join("")}</ul>` : ""}
${suite}</section>`;
}

export function rendreActu(c, prefixe) {
  const sources = c.sources.map((s, i) => ({ ...s, id: `${prefixe}-${i + 1}` }));
  return { sources, html: (c.sections || []).map((s) => `<h2>${esc(s.titre)}</h2><p>${texteSur(s.texte, sources)}</p>`).join("") };
}
