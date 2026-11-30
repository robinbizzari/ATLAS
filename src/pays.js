// Fiches pays, fiches de zones contestées et comparateur. Les données viennent des fichiers statiques de public/data.
import { esc, page, html, grandNombreParts, nombre, courbes, PALETTE } from "./vues.js";
import { FICHES_ZONES } from "./contenu/zones.js";
import { blocEnjeux } from "./actu.js";

const cache = {};
export async function donnee(env, url, chemin) {
  if (cache[chemin]) return cache[chemin];
  const r = await env.ASSETS.fetch(new Request(new URL(chemin, url)));
  if (!r.ok) return null;
  const j = await r.json();
  if (!chemin.startsWith("/data/pays/")) cache[chemin] = j; // les petits fichiers par pays ne sont pas gardés en mémoire
  return j;
}

// Comment afficher chaque indicateur
export const AFFICHAGE = {
  pop: (v) => { const [n, m] = grandNombreParts(v); return [n, (m ? m + " d'" : "") + "hab."]; },
  surf: (v) => [nombre(v), "km²"],
  dens: (v) => [nombre(v, v < 10 ? 1 : 0), "hab./km²"],
  pib: (v) => { const [n, m] = grandNombreParts(v); return [n, (m ? m + " de " : "") + "$"]; },
  pibh: (v) => [nombre(v), "$"],
  croiss: (v) => [nombre(v, 1), "%"],
  esp: (v) => [nombre(v, 1), "ans"],
  urb: (v) => [nombre(v, 1), "%"],
  ener: (v) => [nombre(v), "kgep"],
};
const ORDRE = ["pop", "surf", "dens", "pib", "pibh", "croiss", "esp", "urb", "ener"];
const LIB_COURT = { pop: "Population", surf: "Superficie", dens: "Densité", pib: "PIB", pibh: "PIB par habitant", croiss: "Croissance du PIB", esp: "Espérance de vie", urb: "Population urbaine", ener: "Énergie consommée par habitant" };

const SANS_DONNEES = {
  TWN: "La Banque mondiale ne publie pas de données sur Taïwan, qui n'en est pas membre (la République populaire de Chine y représente la Chine depuis 1980).",
  PSE: "La Banque mondiale publie ses données sous le nom « Cisjordanie et Gaza ».",
};

function chiffre(meta, k, serie) {
  if (!serie || !serie.length) return `<div class="chiffre"><div class="lib">${LIB_COURT[k]}</div><div class="val absent">non disponible</div><div class="meta">${esc(meta.organisme)}</div></div>`;
  const [annee, v] = serie[serie.length - 1];
  const [txt, u] = AFFICHAGE[k](v);
  return `<div class="chiffre"><div class="lib">${LIB_COURT[k]}</div><div class="val">${esc(txt)}<small>${u}</small></div><div class="meta">${annee} · <a href="${meta.url}" target="_blank" rel="noopener" title="${esc(meta.nom + " (" + meta.unite + ") — " + meta.organisme)}">source</a></div></div>`;
}

export async function fichePays(env, url, iso, fragment) {
  const index = await donnee(env, url, "/data/index-pays.json");
  const meta = await donnee(env, url, "/data/indicateurs.json");
  const p = index?.[iso];
  if (!p) return html(page({ titre: "Pays introuvable", corps: `<div class="page"><h1>Pays introuvable</h1><p><a href="/explorer">Retour à la carte</a></p></div>` }), 404);
  const s = (await donnee(env, url, `/data/pays/${iso}.json`)) || {};
  const id = [p.continent, p.capitale ? `capitale : ${p.capitale}` : "", p.souverain ? `territoire rattaché à ${p.souverain}` : ""].filter(Boolean).join(" · ");
  const zones = Object.values(FICHES_ZONES).filter((z) => (z.pays || []).includes(iso));
  const corps = `<article class="fiche">
<div class="fiche-tete">${p.iso2 ? `<img src="/drapeaux/${p.iso2}.svg" alt="Drapeau : ${esc(p.nom)}" width="52" height="39">` : ""}${fragment ? `<h2>${esc(p.nom)}</h2>` : `<h1>${esc(p.nom)}</h1>`}</div>
<p class="fiche-id">${esc(id)}</p>
${SANS_DONNEES[iso] ? `<p class="alerte">${esc(SANS_DONNEES[iso])}</p>` : ""}
${p.type === "Disputed" || p.type === "Indeterminate" ? `<p class="alerte">Statut international débattu : voir la zone hachurée sur la carte pour les positions de chaque partie.</p>` : ""}
${await blocEnjeux(env, iso, p.nom)}
${fragment ? "" : `<figure class="carte-dossier"><div class="mini-carte mini-carte-pays" data-carte="${esc(JSON.stringify({ focus: iso, paysSurlignes: [iso], actu: true }))}" role="img" aria-label="Carte : ${esc(p.nom)} et ses voisins"></div></figure>`}
<h3>Chiffres clés</h3>
<div class="chiffres">${ORDRE.map((k) => chiffre(meta[k], k, s[k])).join("")}</div>
<p class="source">Dernière année disponible pour chaque indicateur. PIB en dollars courants : il ne corrige pas les écarts de prix entre pays. Données récupérées le ${esc(meta.pop.recupere_le.split("-").reverse().join("/"))}.</p>
${s.pop ? `<h3>Population depuis ${s.pop[0][0]}</h3><figure class="graph">${courbes([{ nom: "Population", points: s.pop }], { largeur: fragment ? 380 : 640, hauteur: fragment ? 150 : 190 })}<figcaption>${esc(meta.pop.organisme)}, en habitants.</figcaption></figure>` : ""}
${s.pibh ? `<h3>PIB par habitant depuis ${s.pibh[0][0]}</h3><figure class="graph">${courbes([{ nom: "PIB par habitant", points: s.pibh }], { largeur: fragment ? 380 : 640, hauteur: fragment ? 150 : 190, format: (v) => nombre(v) + " $" })}<figcaption>${esc(meta.pibh.organisme)}, en dollars courants (non corrigés de l'inflation).</figcaption></figure>` : ""}
${zones.length ? `<h3>Territoires contestés</h3><ul class="liens">${zones.map((z) => `<li><a href="/zones/${z.id}">${esc(z.titre)}</a></li>`).join("")}</ul>` : ""}
<h3>Pour aller plus loin</h3>
<ul class="liens">
<li><a href="/comparer?pays=${iso}">Comparer ${esc(p.nom)} avec d'autres pays</a></li>
<li><a href="https://www.diplomatie.gouv.fr/fr/dossiers-pays/" target="_blank" rel="noopener">Dossiers pays du ministère de l'Europe et des Affaires étrangères</a> (relief, climat, langues, politique)</li>
<li><a href="https://donnees.banquemondiale.org/pays" target="_blank" rel="noopener">Toutes les données de la Banque mondiale par pays</a></li>
</ul>
${fragment ? `<p style="margin-top:18px"><a class="btn" href="/pays/${iso}">Ouvrir la fiche complète</a></p>` : ""}
</article>`;
  if (fragment) return html(corps);
  return html(page({ titre: `${p.nom} : chiffres clés et évolution`, description: `${p.nom} en chiffres : population, superficie, PIB, espérance de vie, énergie. Données sourcées de la Banque mondiale, avec leur année.`,
    rubrique: "explorer", canonical: `/pays/${iso}`, site: env.SITE_URL, tete: `<link rel="stylesheet" href="/vendor/maplibre-gl.css"><script src="/vendor/maplibre-gl.js" defer></script><script src="/dossier.js" defer></script>`, corps: `<div class="page"><div class="colonne"><p><a href="/explorer#${iso}">← Voir sur la carte</a></p>${corps}</div></div>` }));
}

export async function ficheZone(env, url, id, fragment) {
  const zones = await donnee(env, url, "/data/zones.geojson");
  const f = zones.features.find((z) => z.properties.id === id);
  const detail = FICHES_ZONES[id] || (f && Object.values(FICHES_ZONES).find((z) => (z.groupes || []).includes(f.properties.groupe)));
  if (!f && !detail) return html(page({ titre: "Zone introuvable", corps: `<div class="page"><h1>Zone introuvable</h1></div>` }), 404);
  const titre = detail?.titre || f.properties.nom;
  const corps = `<article class="fiche">
<span class="surtitre">Territoire contesté</span>
${fragment ? `<h2>${esc(titre)}</h2>` : `<h1>${esc(titre)}</h1>`}
${f && (!detail || f.properties.nom !== detail.titre) ? `<p class="fiche-id">Zone sélectionnée : ${esc(f.properties.nom)}</p>` : ""}
${detail ? detail.html : `<p>${esc(f.properties.note)}</p><p class="source">Statut d'après <a href="https://www.naturalearthdata.com/downloads/10m-cultural-vectors/" target="_blank" rel="noopener">Natural Earth</a> (couche des zones contestées). Fiche détaillée non rédigée pour l'instant.</p>`}
<p class="discret">Sur Atlas, les frontières suivent le tracé reconnu par la France. Une zone hachurée signale un territoire dont le statut est contesté par au moins une partie ou diffère entre la France et l'ONU. Atlas ne représente jamais de ligne de front.</p>
${fragment && detail ? `<p><a class="btn" href="/zones/${detail.id}">Ouvrir la fiche complète</a></p>` : ""}
</article>`;
  if (fragment) return html(corps);
  return html(page({ titre, description: `${titre} : positions des parties et statut international, avec sources.`, rubrique: "explorer", canonical: `/zones/${id}`, site: env.SITE_URL,
    corps: `<div class="page"><div class="colonne"><p><a href="/explorer">← Retour à la carte</a></p>${corps}</div></div>` }));
}

export async function comparer(env, url) {
  const index = await donnee(env, url, "/data/index-pays.json");
  const meta = await donnee(env, url, "/data/indicateurs.json");
  const choisis = [...new Set((url.searchParams.get("pays") || "").toUpperCase().split(",").map((x) => x.trim()).filter((x) => index[x]))].slice(0, 4);
  const ind = AFFICHAGE[url.searchParams.get("ind")] ? url.searchParams.get("ind") : "pop";
  const liste = Object.entries(index).filter(([, p]) => p.type !== "Dependency" && p.type !== "Lease").sort((a, b) => a[1].nom.localeCompare(b[1].nom, "fr"));
  const select = (n, val) => `<label class="sr" for="p${n}">Pays ${n + 1}</label><select id="p${n}" name="p${n}"><option value="">${n < 2 ? "Choisir un pays" : "(facultatif)"}</option>${liste.map(([iso, p]) => `<option value="${iso}"${iso === val ? " selected" : ""}>${esc(p.nom)}</option>`).join("")}</select>`;
  const series = await Promise.all(choisis.map(async (iso) => [iso, (await donnee(env, url, `/data/pays/${iso}.json`)) || {}]));
  let resultat = "";
  if (choisis.length >= 2) {
    const lignes = ORDRE.map((k) => {
      const derniers = series.map(([, s]) => (s[k] || []).at(-1));
      const annees = new Set(derniers.filter(Boolean).map((d) => d[0]));
      const cell = (d) => `<td>${d ? `${esc(AFFICHAGE[k](d[1]).join(" "))}<small class="${annees.size > 1 ? "diff" : ""}">${d[0]}</small>` : `<span class="absent">non disponible</span>`}</td>`;
      return { k, diff: annees.size > 1, tr: `<tr><td>${LIB_COURT[k]}<small>${esc(meta[k].unite)}</small></td>${derniers.map(cell).join("")}</tr>` };
    });
    const diffs = lignes.filter((l) => l.diff).map((l) => LIB_COURT[l.k].toLowerCase());
    // courbes sur la période commune uniquement
    const pts = series.map(([iso, s]) => ({ nom: index[iso].nom, points: s[ind] || [] }));
    const debut = Math.max(...pts.filter((p) => p.points.length).map((p) => p.points[0][0]));
    const manquants = pts.filter((p) => !p.points.length).map((p) => p.nom);
    resultat = `
${diffs.length ? `<p class="alerte"><b>Attention, années différentes</b> pour : ${esc(diffs.join(", "))}. Les années en ocre ne sont pas les mêmes d'un pays à l'autre : la comparaison est indicative.</p>` : ""}
<table class="donnees"><thead><tr><th>Indicateur</th>${choisis.map((iso) => `<th><a href="/pays/${iso}">${esc(index[iso].nom)}</a></th>`).join("")}</tr></thead><tbody>${lignes.map((l) => l.tr).join("")}</tbody></table>
<p class="source">Toutes les valeurs : Banque mondiale, même définition pour tous les pays (dernière année disponible). PIB en dollars courants, non corrigé des écarts de prix. <a href="/a-propos">Méthode</a></p>
<h2>Évolution dans le temps</h2>
<form method="get" action="/comparer"><input type="hidden" name="pays" value="${choisis.join(",")}"><label for="ind">Indicateur</label> <select id="ind" name="ind" style="width:auto" onchange="this.form.submit()">${ORDRE.filter((k) => k !== "surf").map((k) => `<option value="${k}"${k === ind ? " selected" : ""}>${esc(meta[k].nom)}</option>`).join("")}</select> <noscript><button class="btn">Afficher</button></noscript></form>
${manquants.length ? `<p class="alerte">Pas de série pour : ${esc(manquants.join(", "))}.</p>` : ""}
<figure class="graph">${courbes(pts.filter((p) => p.points.length).map((p, i) => ({ ...p, couleur: PALETTE[i], points: p.points.filter((x) => x[0] >= debut) })), { format: (v) => AFFICHAGE[ind](v).join(" ") })}
<figcaption>${esc(meta[ind].nom)} (${esc(meta[ind].unite)}), de ${Number.isFinite(debut) ? debut : "—"} à la dernière année connue. Source : ${esc(meta[ind].organisme)}. Une ligne interrompue signale une année manquante.</figcaption></figure>`;
  }
  const corps = `<div class="page"><span class="surtitre">Comparer</span><h1>Comparer des pays</h1>
<p class="colonne">Choisissez de deux à quatre pays. Atlas affiche leurs chiffres clés côte à côte et leurs courbes sur la période commune, en signalant toute différence d'année.</p>
<form method="get" action="/comparer" id="choix" class="carte-texte" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;align-items:end;margin-bottom:28px">
${[0, 1, 2, 3].map((n) => select(n, choisis[n])).join("")}<input type="hidden" name="ind" value="${ind}"><button class="btn btn-plein">Comparer</button></form>
<script>document.getElementById("choix").addEventListener("submit",function(e){e.preventDefault();var v=[0,1,2,3].map(function(n){return document.getElementById("p"+n).value}).filter(Boolean);location.href="/comparer?pays="+v.join(",")+"&ind=${ind}";});</script>
${resultat || (choisis.length === 1 ? `<p class="discret">Ajoutez au moins un deuxième pays.</p>` : "")}
</div>`;
  const noms = choisis.map((i) => index[i].nom).join(", ");
  return html(page({ titre: choisis.length >= 2 ? `Comparer : ${noms}` : "Comparer des pays", description: "Comparez population, PIB, espérance de vie et énergie de 2 à 4 pays, avec les sources et les années.", rubrique: "comparer", canonical: "/comparer", site: env.SITE_URL, corps }));
}

// Chiffre du jour : une valeur extrême de la Banque mondiale, comparée à la France. Change chaque jour, toujours sourcée.
export async function chiffreDuJour(env, url, jour) {
  const couches = await donnee(env, url, "/data/couches.json");
  const index = await donnee(env, url, "/data/index-pays.json");
  const meta = await donnee(env, url, "/data/indicateurs.json");
  const n = [...jour].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const cles = ["dens", "pibh", "ener", "pop"].filter((k) => couches.valeurs[k]);
  const k = cles[n % cles.length];
  const liste = Object.entries(couches.valeurs[k]).filter(([iso]) => index[iso] && !["Dependency", "Lease", "Indeterminate"].includes(index[iso].type) && iso !== "FRA").sort((a, b) => b[1][1] - a[1][1]);
  const extremes = [...liste.slice(0, 12), ...(k === "pop" ? [] : liste.slice(-12))];
  const [iso, [annee, v]] = extremes[(n >>> 3) % extremes.length];
  const fr = couches.valeurs[k].FRA;
  const ratio = fr && fr[1] ? v / fr[1] : null;
  const comp = !ratio ? "" : ratio >= 1.5 ? `${nombre(ratio, ratio < 10 ? 1 : 0)} fois la France` : ratio <= 0.67 ? `${nombre(1 / ratio, 1 / ratio < 10 ? 1 : 0)} fois moins que la France` : "proche de la France";
  const [txt, unite] = AFFICHAGE[k](v);
  return { iso, nom: index[iso].nom, iso2: index[iso].iso2, lib: meta[k].nom, txt, unite, annee, comp, frTxt: fr ? AFFICHAGE[k](fr[1]).join(" ") : "", source: meta[k].organisme, url: meta[k].url };
}
