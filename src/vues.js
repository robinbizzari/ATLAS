// Gabarit commun des pages, formats de nombres et graphiques SVG rendus côté serveur.

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const nf = (d) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: d, minimumFractionDigits: 0 });

// 68720337 -> "68,7 millions" ; 3.2e12 -> "3 162 milliards"
export function grandNombre(v) { return grandNombreParts(v).join(" "); }
// [nombre, mot] : 68720337 -> ["68,7", "millions"] ; 3.4e12 -> ["3 400", "milliards"] (on évite « billion », source de confusion)
export function grandNombreParts(v) {
  const a = Math.abs(v);
  if (a >= 1e9) return [nf(a >= 1e11 ? 0 : 1).format(v / 1e9), "milliard" + (a >= 2e9 ? "s" : "")];
  if (a >= 1e6) return [nf(a >= 1e8 ? 0 : 1).format(v / 1e6), "million" + (a >= 2e6 ? "s" : "")];
  return [nf(0).format(v), ""];
}
export const nombre = (v, d = 0) => nf(d).format(v);
// pour les axes : 68 M, 3,2 Md, 1 200
export function compact(v) {
  const a = Math.abs(v);
  if (a >= 1e12) return nf(1).format(v / 1e12) + " T";
  if (a >= 1e9) return nf(1).format(v / 1e9) + " Md";
  if (a >= 1e6) return nf(1).format(v / 1e6) + " M";
  if (a >= 1e4) return nf(0).format(v / 1e3) + " k";
  return nf(a < 10 ? 1 : 0).format(v);
}

const ICONES = {
  aujourdhui: '<path d="M4 5h16v14H4z M4 9h16 M8 3v4 M16 3v4" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  dossiers: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2z M17 9h3v8a2 2 0 0 1-2 2 M7 9h7 M7 12h7 M7 15h4" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  ressources: '<path d="M5 4h10l4 4v12H5z M15 4v4h4 M8 12h8 M8 16h6" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  monde: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 12h17 M12 3.5c3 3 3 14 0 17 M12 3.5c-3 3-3 14 0 17" fill="none" stroke="currentColor" stroke-width="1.3"/>',
};
const RUBRIQUES = [["aujourdhui", "/", "Aujourd'hui"], ["dossiers", "/dossiers", "Articles"], ["ressources", "/ressources", "Comprendre"], ["monde", "/monde", "Le monde"]];
const LOGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="#1c3a5e" stroke-width="1.6"/><path d="M2 12h20 M12 2c4 4 4 16 0 20 M12 2c-4 4-4 16 0 20" fill="none" stroke="#1c3a5e" stroke-width="1.1"/><circle cx="15.5" cy="9" r="1.8" fill="#a8681a"/></svg>';

export function page({ titre, description = "", rubrique = "", corps, plein = false, canonical = "", image = "", tete = "", site = "" }) {
  const t = titre ? `${titre} — Atlas` : "Atlas — Le journal pour comprendre le monde";
  const nav = (cls, icones) => RUBRIQUES.map(([id, href, lib]) =>
    `<a href="${href}"${id === rubrique ? ' aria-current="page"' : ""}>${icones ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONES[id]}</svg>` : ""}${lib}</a>`).join("");
  const url = site && canonical ? site + canonical : "";
  return `<!doctype html>
<html lang="fr"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(t)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#f6f3ec">
${url ? `<link rel="canonical" href="${esc(url)}">` : ""}
<meta property="og:type" content="website"><meta property="og:locale" content="fr_FR"><meta property="og:site_name" content="Atlas">
<meta property="og:title" content="${esc(titre || "Atlas")}"><meta property="og:description" content="${esc(description)}">
${url ? `<meta property="og:url" content="${esc(url)}">` : ""}
<meta property="og:image" content="${esc((site || "") + (image || "/og.png"))}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/fonts/newsreader-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/ibm-plex-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/atlas.css?v=20261203">
${tete}
</head><body${plein ? ' class="plein"' : ""}>
<a class="sr" href="#contenu">Aller au contenu</a>
<header class="nav"><a class="marque" href="/">${LOGO}ATLAS</a>
<nav class="nav-liens" aria-label="Rubriques">${nav("", false)}</nav>
<div class="nav-droite"><a href="/glossaire">Glossaire</a></div></header>
<main id="contenu">${corps}</main>
${plein ? "" : `<footer class="pied">Atlas — le journal pour comprendre le monde. Chaque article cite ses sources ; les articles automatiques sont préparés et vérifiés par IA. <a href="/a-propos">Méthode et sources</a> · <a href="/glossaire">Glossaire</a> · <a href="/admin" rel="nofollow">Administration</a></footer>`}
<nav class="nav-bas" aria-label="Rubriques">${nav("", true)}</nav>
</body></html>`;
}

export const html = (body, status = 200, extra = {}) => new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", ...extra } });

// Courbes historiques. series = [{nom, couleur, points:[[année, valeur], ...]}]
export const PALETTE = ["#1c3a5e", "#a8681a", "#3f8f7a", "#8a4f9e"];
export function courbes(series, { format = (v) => grandNombre(v), hauteur = 190, largeur = 640, legende = true } = {}) {
  const pts = series.flatMap((s) => s.points);
  if (pts.length < 2) return '<p class="absent">Pas assez de données pour tracer une évolution.</p>';
  const W = largeur, H = hauteur, g = 48, d = 10, h = 12, b = 26;
  const x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0]));
  let y0 = Math.min(0, ...pts.map((p) => p[1])), y1 = Math.max(...pts.map((p) => p[1]));
  if (y1 === y0) y1 = y0 + 1;
  const X = (v) => g + ((v - x0) / Math.max(1, x1 - x0)) * (W - g - d);
  const Y = (v) => H - b - ((v - y0) / (y1 - y0)) * (H - b - h);
  const ticks = [y0, y0 + (y1 - y0) / 2, y1];
  const ans = x1 - x0 > 30 ? [x0, Math.round((x0 + x1) / 2), x1] : [x0, x1];
  const lignes = series.map((s, i) => {
    // une rupture dans les années (donnée manquante) coupe la ligne au lieu de relier silencieusement
    let path = "", prev = null;
    for (const [a, v] of s.points) { path += (prev !== null && a - prev > 1 ? "M" : path ? "L" : "M") + X(a).toFixed(1) + " " + Y(v).toFixed(1); prev = a; }
    return `<path d="${path}" fill="none" stroke="${s.couleur || PALETTE[i]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  }).join("");
  const desc = series.map((s) => { const a = s.points[0], z = s.points[s.points.length - 1]; return `${s.nom} : ${format(a[1])} en ${a[0]}, ${format(z[1])} en ${z[0]}`; }).join(" ; ");
  return `${legende && series.length > 1 ? `<div class="legende-series">${series.map((s, i) => `<span><i style="background:${s.couleur || PALETTE[i]}"></i>${esc(s.nom)}</span>`).join("")}</div>` : ""}
<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(desc)}">
${ticks.map((t) => `<line x1="${g}" x2="${W - d}" y1="${Y(t)}" y2="${Y(t)}" stroke="#e4ded2"/><text class="axe" x="${g - 6}" y="${Y(t) + 4}" text-anchor="end">${esc(compact(t))}</text>`).join("")}
${ans.map((a, i) => `<text class="axe" x="${X(a)}" y="${H - 6}" text-anchor="${i === 0 ? "start" : i === ans.length - 1 ? "end" : "middle"}">${a}</text>`).join("")}
${lignes}</svg>`;
}

// Barres horizontales. valeurs = [[libellé, nombre], ...]
export function barres(valeurs, { format = (v) => nombre(v, 1), couleur = "#1c3a5e" } = {}) {
  const max = Math.max(...valeurs.map((v) => v[1])) || 1;
  const L = 640, gauche = 210, h = 26, H = valeurs.length * h + 6;
  const desc = valeurs.map(([l, v]) => `${l} : ${format(v)}`).join(" ; ");
  return `<svg viewBox="0 0 ${L} ${H}" role="img" aria-label="${esc(desc)}">${valeurs.map(([l, v], i) => {
    const w = Math.max(2, (v / max) * (L - gauche - 70)), y = i * h + 4;
    return `<text class="axe" x="${gauche - 8}" y="${y + 15}" text-anchor="end" style="font-size:12px;fill:#474d55">${esc(l)}</text><rect x="${gauche}" y="${y + 3}" width="${w.toFixed(1)}" height="16" rx="2" fill="${couleur}"/><text class="axe" x="${gauche + w + 6}" y="${y + 15}" style="font-size:12px;fill:#1a1d21">${esc(format(v))}</text>`;
  }).join("")}</svg>`;
}

// ---------- Thèmes : une couleur et un picto par grande catégorie ----------
const P = (d) => `<svg class="picto" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const THEMES = {
  energie: { nom: "Énergie", couleur: "#a8681a", picto: P('<path d="M12 3s5 5.5 5 10a5 5 0 0 1-10 0c0-4.5 5-10 5-10z"/><path d="M12 17a2 2 0 0 1-2-2c0-1.5 2-3.5 2-3.5s2 2 2 3.5a2 2 0 0 1-2 2z"/>') },
  conflits: { nom: "Conflits et sécurité", couleur: "#9b2c2c", picto: P('<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/>') },
  politique: { nom: "Politique et élections", couleur: "#6b3fa0", picto: P('<path d="M4 20h16M6 20V10M18 20V10M12 20V10M3 10l9-6 9 6z"/>') },
  environnement: { nom: "Environnement", couleur: "#2f7d4f", picto: P('<path d="M5 19c0-8 6-13 15-14-1 9-6 15-14 15"/><path d="M5 19 13 11"/>') },
  economie: { nom: "Économie et commerce", couleur: "#1f6f8b", picto: P('<path d="M3 17h18l-2 4H5zM6 17V9h12v8M9 9V5h6v4"/>') },
  societe: { nom: "Sociétés et populations", couleur: "#b04a7a", picto: P('<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 20c0-2.5 1-4.5 3-5 2 .5 3 2.5 3 5"/>') },
  monde: { nom: "Monde", couleur: "#1c3a5e", picto: P('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>') },
};
export function theme(categorie) {
  const c = String(categorie || "").toLowerCase();
  const k = /énerg|energ|pétrol|gaz|nucléaire/.test(c) ? "energie" : /conflit|guerre|défense|sécurit|terror|militaire/.test(c) ? "conflits"
    : /élect|politi|gouvern|diplomat|institution/.test(c) ? "politique" : /environ|climat|eau|biodiv|catastrophe/.test(c) ? "environnement"
    : /économ|commerce|finance|industr|maritime|transport/.test(c) ? "economie" : /démogr|migra|société|santé|population/.test(c) ? "societe" : "monde";
  return { cle: k, ...THEMES[k] };
}
export const etiquette = (categorie, extra = "") => { const t = theme(categorie); return `<span class="theme" style="--theme:${t.couleur}">${t.picto}${esc(categorie || t.nom)}${extra}</span>`; };
