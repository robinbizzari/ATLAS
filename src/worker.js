// ATLAS — Worker Cloudflare : pages rendues côté serveur, API, administration et tâche du matin.
import { page, html, esc } from "./vues.js";
import { fichePays, ficheZone, comparer } from "./pays.js";

const ROUTES = [
  [/^\/$/, (c) => accueil(c)],
  [/^\/explorer\/?$/, (c) => explorer(c)],
  [/^\/pays\/([A-Z]{3})\/?$/, (c, m) => fichePays(c.env, c.url, m[1], c.url.searchParams.has("fragment"))],
  [/^\/zones\/([^/]+)\/?$/, (c, m) => ficheZone(c.env, c.url, decodeURIComponent(m[1]), c.url.searchParams.has("fragment"))],
  [/^\/comparer\/?$/, (c) => comparer(c.env, c.url)],
  [/^\/robots\.txt$/, (c) => new Response(`User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: ${c.env.SITE_URL}/sitemap.xml\n`, { headers: { "content-type": "text/plain" } })],
];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const c = { request, env, ctx, url };
    try {
      for (const [re, fn] of ROUTES) {
        const m = url.pathname.match(re);
        if (m) return await fn(c, m);
      }
      return env.ASSETS.fetch(request);
    } catch (e) {
      console.error(e.stack || e);
      return html(page({ titre: "Erreur", corps: `<div class="page"><h1>Une erreur est survenue</h1><p>La page n'a pas pu être affichée. Réessayez dans un instant.</p></div>` }), 500);
    }
  },
};

function explorer({ env }) {
  return html(page({
    titre: "Explorer la carte du monde", rubrique: "explorer", plein: true, canonical: "/explorer", site: env.SITE_URL,
    description: "Carte interactive du monde : population, densité, PIB par habitant et énergie, fiches pays sourcées et territoires contestés.",
    tete: `<link rel="stylesheet" href="/vendor/maplibre-gl.css"><script src="/vendor/maplibre-gl.js" defer></script><script src="/carte.js" defer></script>`,
    corps: `<div class="explorer">
<div id="carte" role="region" aria-label="Carte du monde interactive. Utilisez la recherche pour ouvrir la fiche d'un pays au clavier."></div>
<div class="outil recherche" role="search">
  <svg class="loupe" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
  <label class="sr" for="q">Rechercher un pays, une ville, une mer, un détroit</label>
  <input id="q" type="search" placeholder="Pays, ville, mer, détroit…" autocomplete="off" role="combobox" aria-controls="resultats" aria-expanded="false">
  <ul id="resultats" class="resultats" role="listbox"></ul>
</div>
<section class="outil couches" aria-labelledby="titre-couches">
  <h2 id="titre-couches">Couche de données</h2>
  <div class="choix">
    <label><input type="radio" name="couche" value="" checked> Aucune</label>
    <label><input type="radio" name="couche" value="pop"> Population</label>
    <label><input type="radio" name="couche" value="dens"> Densité</label>
    <label><input type="radio" name="couche" value="pibh"> PIB par habitant</label>
    <label><input type="radio" name="couche" value="ener"> Énergie par habitant</label>
  </div>
  <div id="legende" class="legende" aria-live="polite"></div>
  <div class="cle-zones"><i></i>Territoire contesté : cliquez pour les positions</div>
</section>
<aside id="panneau" class="outil panneau" aria-live="polite"><button id="fermer" class="fermer" aria-label="Fermer la fiche">×</button><div id="panneau-contenu"></div></aside>
<div id="bulle" class="bulle" aria-hidden="true"></div>
<noscript><div class="page"><p>La carte demande JavaScript. Vous pouvez consulter les <a href="/comparer">données par pays</a>.</p></div></noscript>
</div>`,
  }));
}

function accueil({ env }) {
  return html(page({
    rubrique: "aujourdhui", canonical: "/", site: env.SITE_URL,
    description: "Atlas explique le monde par les cartes : un dossier approfondi chaque jour, une carte interactive, des données sourcées.",
    corps: `<div class="page"><span class="surtitre">Aujourd'hui</span><h1>Comprendre le monde, une carte à la fois.</h1>
<p class="colonne">Le dossier du jour arrive bientôt. En attendant, explorez la carte du monde et les fiches pays.</p>
<p><a class="btn btn-plein" href="/explorer">Ouvrir la carte</a> <a class="btn" href="/comparer">Comparer des pays</a></p></div>`,
  }));
}
