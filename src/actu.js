// Actualité sur la carte : points pays (« les enjeux du moment ») et dossiers récents.
import { esc } from "./vues.js";
import { ORMUZ } from "./contenu/ormuz.js";
import { texteSur } from "./dossier.js";

const dateFr = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

// Points rouges de la carte : un par point pays récent, un par dossier récent (au lieu central de sa carte).
export async function actualite(env) {
  const points = [];
  try {
    const pp = (await env.DB.prepare("SELECT iso, date, titre, lon, lat FROM points_pays WHERE statut = 'publie' AND date >= date('now', '-14 days') ORDER BY date DESC LIMIT 40").all()).results;
    for (const r of pp) points.push({ type: "pays", iso: r.iso, titre: r.titre, date: r.date, lon: r.lon, lat: r.lat, url: `/explorer#${r.iso}` });
    const ds = (await env.DB.prepare("SELECT slug, date, titre, contenu FROM dossiers WHERE statut = 'publie' AND date >= date('now', '-7 days') ORDER BY date DESC LIMIT 7").all()).results;
    for (const r of ds) {
      const c = JSON.parse(r.contenu);
      points.push({ type: "dossier", titre: r.titre, date: r.date, lon: c.carte?.centre?.[0], lat: c.carte?.centre?.[1], pays: c.pays || [], url: `/dossiers/${r.slug}`, categorie: c.categorie });
    }
  } catch (e) { console.error("actualité", e); }
  if (!points.some((p) => p.type === "dossier")) // dossier de démonstration tant qu'aucun dossier automatique récent
    points.push({ type: "dossier", titre: ORMUZ.titre, date: ORMUZ.publie, lon: 56.3, lat: 26.5, pays: ORMUZ.carte.paysSurlignes, url: `/dossiers/${ORMUZ.slug}`, categorie: ORMUZ.categorie });
  const pays = {};
  for (const p of points) for (const iso of p.type === "pays" ? [p.iso] : p.pays) pays[iso] = pays[iso] || { titre: p.titre, date: p.date, url: p.url };
  return { points: points.filter((p) => typeof p.lon === "number" && typeof p.lat === "number"), pays };
}

// Encadré de la fiche pays : dernier point vérifié et dossiers d'Atlas qui parlent du pays.
export async function blocEnjeux(env, iso, nom) {
  let pt = null, dossiers = [];
  try {
    pt = await env.DB.prepare("SELECT date, contenu FROM points_pays WHERE iso = ? AND statut = 'publie'").bind(iso).first();
    dossiers = (await env.DB.prepare("SELECT slug, date, titre FROM dossiers WHERE statut = 'publie' AND contenu LIKE ? ORDER BY date DESC LIMIT 4").bind(`%"${iso}"%`).all()).results;
  } catch (e) { console.error("enjeux", e); }
  if (ORMUZ.carte.paysSurlignes.includes(iso)) dossiers.push({ slug: ORMUZ.slug, date: ORMUZ.publie, titre: ORMUZ.titre });
  const liste = dossiers.length ? `<p class="enjeux-lib">Dans les dossiers d'Atlas</p><ul class="liens">${dossiers.map((d) => `<li><a href="/dossiers/${d.slug}">${esc(d.titre)}</a> <span class="discret">${dateFr(d.date)}</span></li>`).join("")}</ul>` : "";
  if (!pt) {
    return `<section class="enjeux enjeux-vide"><h3>Les enjeux du moment</h3><p class="discret">Pas de point d'actualité récent sur ${esc(nom)}. Atlas en rédige un, sourcé et vérifié, quand le pays fait l'actualité dans plusieurs médias.</p>${liste}</section>`;
  }
  const c = JSON.parse(pt.contenu);
  const sources = c.sources.map((s, i) => ({ ...s, id: `pp-${iso}-${i + 1}` }));
  return `<section class="enjeux"><h3><span class="pastille" aria-hidden="true"></span>Les enjeux du moment <span class="discret">· ${dateFr(pt.date)}</span></h3>
<p class="enjeux-titre">${esc(c.titre)}</p>
${c.paragraphes.map((p) => `<p>${texteSur(p, sources)}</p>`).join("")}
<ol class="sources sources-courtes">${sources.map((s) => `<li id="source-${s.id}"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.nom)}</a> <span>${esc(s.organisme)}</span></li>`).join("")}</ol>
<p class="badge-ia">Préparé et vérifié automatiquement par IA à partir de ces articles.</p>
${liste}</section>`;
}
