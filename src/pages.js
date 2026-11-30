// Ressources, glossaire, page « Méthode et sources », sitemap.
import { esc, page, html, etiquette } from "./vues.js";
import { actusRecentes } from "./actu.js";
import { CONFLITS } from "./contenu/conflits.js";
import { ELECTIONS } from "./contenu/elections.js";
import { RESSOURCES, RESSOURCE_PAR_SLUG } from "./contenu/ressources.js";
import { GLOSSAIRE, GLOSSAIRE_PAR_ID, souligner } from "./contenu/glossaire.js";
import { FILS } from "./contenu/fils.js";
import { FICHES_ZONES } from "./contenu/zones.js";
import { dossiersPublies } from "./dossier.js";

const CATEGORIES = ["Géopolitique", "Données et économie", "Sciences et environnement"];

export function pageRessources(env, url) {
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const cat = url.searchParams.get("categorie") || "";
  const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const liste = RESSOURCES.filter((r) => (!cat || r.categorie === cat) && (!q || norm(r.titre + " " + r.intro + " " + r.html.replace(/<[^>]+>/g, " ")).includes(norm(q))));
  const corps = `<div class="page"><span class="surtitre">Comprendre</span><h1>Comprendre le monde</h1>
<p class="colonne">Les notions de fond pour comprendre l'actualité. Chaque fiche est sourcée et reliée aux dossiers.</p>
<form class="filtres" method="get" action="/ressources" role="search"><label class="sr" for="rq">Rechercher</label><input id="rq" type="search" name="q" value="${esc(q)}" placeholder="Rechercher une notion…">
<label class="sr" for="rc">Catégorie</label><select id="rc" name="categorie"><option value="">Toutes les catégories</option>${CATEGORIES.map((c) => `<option${c === cat ? " selected" : ""}>${c}</option>`).join("")}</select><button class="btn">Filtrer</button></form>
${liste.length ? `<ul class="cartes-ressources">${liste.map((r) => `<li><a href="/ressources/${r.slug}">${etiquette(r.categorie)}<b>${esc(r.titre)}</b><span>${esc(r.intro)}</span></a></li>`).join("")}</ul>` : `<p class="discret">Aucune ressource ne correspond.</p>`}
<h2>Territoires contestés</h2><ul class="liens">${Object.values(FICHES_ZONES).map((z) => `<li><a href="/zones/${z.id}">${esc(z.titre)}</a></li>`).join("")}</ul>
<p><a href="/glossaire">Le glossaire</a> · <a href="/a-propos">Méthode et sources</a></p></div>`;
  return html(page({ titre: "Comprendre", rubrique: "ressources", canonical: "/ressources", site: env.SITE_URL, description: "Bibliothèque de notions de géographie, géopolitique et économie, sourcées.", corps }));
}

export function pageRessource(env, slug) {
  const r = RESSOURCE_PAR_SLUG[slug];
  if (!r) return null;
  const { html: texte, termes } = souligner(r.html);
  const defs = Object.fromEntries([...termes].map((id) => { const g = GLOSSAIRE_PAR_ID[id]; return [id, { m: g.mot, d: g.def, s: g.source[0], u: g.source[1] }]; }));
  const corps = `<article class="page"><div class="colonne">
${etiquette(r.categorie)}<h1>${esc(r.titre)}</h1><p class="chapo">${esc(r.intro)}</p>
<figure class="carte-dossier"><div class="mini-carte" data-carte="${esc(JSON.stringify(r.carte))}" role="img" aria-label="${esc(r.carte.legende)}"></div><figcaption>${esc(r.carte.legende)}. <a href="/explorer">Ouvrir la carte complète</a></figcaption></figure>
${texte}
<h2>Sources</h2><ul class="liens">${r.sources.map((s) => `<li><a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a> — ${esc(s.o)}</li>`).join("")}</ul>
<h2>Pour aller plus loin</h2><ul class="liens">${r.dossiers.map((d) => `<li>Dossier : <a href="/dossiers/${d}">Le détroit d'Ormuz</a></li>`).join("")}${r.liees.map((s) => RESSOURCE_PAR_SLUG[s]).filter(Boolean).map((x) => `<li>Ressource : <a href="/ressources/${x.slug}">${esc(x.titre)}</a></li>`).join("")}</ul>
</div>
<script type="application/json" id="glossaire-defs">${JSON.stringify(defs).replace(/</g, "\\u003c")}</script></article>`;
  return html(page({ titre: r.titre, rubrique: "ressources", canonical: `/ressources/${r.slug}`, site: env.SITE_URL, description: r.intro, corps,
    tete: `<link rel="stylesheet" href="/vendor/maplibre-gl.css"><script src="/vendor/maplibre-gl.js" defer></script><script src="/dossier.js" defer></script>` }));
}

export function pageGlossaire(env) {
  const tri = [...GLOSSAIRE].sort((a, b) => a.mot.localeCompare(b.mot, "fr"));
  const lettres = [...new Set(tri.map((g) => g.mot[0].toUpperCase().normalize("NFD")[0]))];
  const corps = `<div class="page colonne"><span class="surtitre">Glossaire</span><h1>Les mots d'Atlas</h1>
<p>Chaque définition est reformulée simplement et renvoie à sa source. Dans les dossiers, ces mots sont légèrement soulignés : survolez-les ou touchez-les pour lire la définition.</p>
<p class="lettres">${lettres.map((l) => `<a href="#lettre-${l}">${l}</a>`).join(" ")}</p>
<dl class="glossaire">${tri.map((g, i) => {
    const l = g.mot[0].toUpperCase().normalize("NFD")[0];
    const premier = i === 0 || tri[i - 1].mot[0].toUpperCase().normalize("NFD")[0] !== l;
    return `${premier ? `<h2 id="lettre-${l}">${l}</h2>` : ""}<dt id="${g.id}">${esc(g.mot)}</dt><dd>${esc(g.def)} <span class="source">Source : <a href="${esc(g.source[1])}" target="_blank" rel="noopener">${esc(g.source[0])}</a></span></dd>`;
  }).join("")}</dl></div>`;
  return html(page({ titre: "Glossaire", canonical: "/glossaire", site: env.SITE_URL, description: "Définitions sourcées des mots de la géographie, de la géopolitique et de l'économie.", corps }));
}

export function pageAPropos(env) {
  const corps = `<div class="page colonne"><span class="surtitre">Méthode et sources</span><h1>Comment Atlas est fait</h1>
<h2>Les données</h2>
<p>Les frontières viennent de <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a> (domaine public), dans sa version « point de vue de la France ». Quand la position de la France et le statut à l'ONU diffèrent, ou qu'un territoire est revendiqué, la zone est hachurée et une fiche présente les positions de chaque partie. Les indicateurs (population, densité, PIB, PIB par habitant, croissance, espérance de vie, urbanisation, énergie, superficie) viennent de l'API de la <a href="https://donnees.banquemondiale.org/" target="_blank" rel="noopener">Banque mondiale</a>. Chaque valeur est affichée avec son année ; quand une donnée manque, Atlas l'indique au lieu de l'estimer.</p>
<p>La couche « énergie » montre la <b>consommation</b> d'énergie primaire par habitant (Banque mondiale, d'après l'AIE) : l'indicateur de production d'énergie que publiait la Banque mondiale a été archivé, et aucune série de production gratuite et à jour n'a pu être intégrée de façon fiable.</p>
<h2>Les dossiers quotidiens</h2>
<p>Chaque matin, un programme lit les flux d'actualité des médias autorisés, choisit un sujet couvert par au moins deux d'entre eux, puis une première IA (Gemini) rédige un dossier <b>uniquement à partir des articles récupérés</b>. Un filtre automatique rejette toute source hors de la liste blanche et vérifie que chaque chiffre, date et citation est rattaché à un extrait d'article. Une seconde IA, d'une autre famille (Cloudflare Workers AI), relit ensuite chaque affirmation face à sa source. Si un problème subsiste après une correction, le dossier n'est pas publié et celui de la veille reste à la une. Pour les guerres en cours et les élections, aucune réserve n'est tolérée. Chaque dossier automatique porte la mention « Préparé et vérifié automatiquement par IA, sources consultables », et un bouton permet de signaler une erreur.</p>
<h2>Les règles éditoriales</h2>
<ul><li>Français, niveau lycée et plus, chaque mot difficile défini.</li><li>Distinction entre faits, déclarations, analyses et hypothèses.</li><li>Guerres en cours : contexte, acteurs et enjeux uniquement. Jamais de ligne de front ni de carte « qui contrôle quoi ».</li><li>Aucune donnée inventée : en cas de doute, la valeur est absente et c'est signalé.</li></ul>
<h2>La liste blanche des sources</h2>
<p><b>Données</b> : INSEE, Ined, Banque de France, Eurostat, ONU (versions françaises), Banque mondiale, FMI, OCDE, AIE, GIEC, Météo-France, BRGM.<br>
<b>Analyse et pédagogie</b> : Géoconfluences (ENS de Lyon), Vie-publique.fr, La Documentation française, diplomatie.gouv.fr, IFRI, IRIS, FRS, CERI Sciences Po, Diploweb, Le Dessous des cartes (Arte), CNRS Le Journal.<br>
<b>Actualité</b> (faits récents uniquement) : AFP, France 24, RFI, franceinfo, Le Monde, Les Échos, Le Figaro, Courrier international.</p>
<h2>Crédits techniques</h2>
<p>Carte : MapLibre GL JS (licence BSD), polices Noto Sans (OFL) pour les noms sur la carte, Newsreader et IBM Plex Sans (OFL) pour le texte, drapeaux flag-icons (MIT). Hébergement : Cloudflare.</p>
</div>`;
  return html(page({ titre: "Méthode et sources", canonical: "/a-propos", site: env.SITE_URL, description: "Comment Atlas choisit, vérifie et source ses contenus.", corps }));
}

export async function sitemap(env, url) {
  const base = env.SITE_URL || url.origin;
  const index = JSON.parse(await (await env.ASSETS.fetch(new Request(new URL("/data/index-pays.json", url)))).text());
  const dossiers = await dossiersPublies(env, 1000);
  const actus = await actusRecentes(env, { jours: 365, limite: 2000 });
  const urls = ["/", "/explorer", "/comparer", "/ressources", "/glossaire", "/dossiers", "/a-propos", "/actus", "/conflits", "/elections",
    ...CONFLITS.map((c) => `/conflits/${c.id}`), ...ELECTIONS.map((e) => `/elections/${e.id}`), ...actus.map((a) => `/actus/${a.slug}`),
    ...dossiers.map((d) => `/dossiers/${d.slug}`), ...RESSOURCES.map((r) => `/ressources/${r.slug}`), ...FILS.map((f) => `/fils/${f.id}`),
    ...Object.keys(FICHES_ZONES).map((z) => `/zones/${z}`), ...Object.entries(index).filter(([, p]) => p.type !== "Dependency" && p.type !== "Lease").map(([iso]) => `/pays/${iso}`)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${base}${u}</loc></url>`).join("")}</urlset>`, { headers: { "content-type": "application/xml; charset=utf-8" } });
}
