// ATLAS — Worker Cloudflare : pages rendues côté serveur, API, administration et tâche du matin.
import { page, html } from "./vues.js";
import { fichePays, ficheZone, comparer } from "./pays.js";
import { pageDossier, trouverDossier, pageAujourdhui, pageArchives, pageFil } from "./dossier.js";
import { pageRessources, pageRessource, pageGlossaire, pageAPropos, sitemap } from "./pages.js";
import { api, pageAdmin } from "./admin.js";
import { avancer } from "./pipeline.js";
import { pageActu, pageActus, pageConflits, pageConflit, pageElections, pageElection } from "./monde.js";

const introuvable = () => html(page({ titre: "Page introuvable", corps: `<div class="page colonne"><h1>Page introuvable</h1><p>Cette page n'existe pas ou n'est plus en ligne.</p><p><a class="btn" href="/">Retour à l'accueil</a></p></div>` }), 404);
const ou404 = async (p) => (await p) || introuvable();

const ROUTES = [
  [/^\/$/, (c) => pageAujourdhui(c.env, c.url)],
  [/^\/aujourdhui\/?$/, () => new Response(null, { status: 301, headers: { location: "/" } })],
  [/^\/explorer\/?$/, (c) => explorer(c)],
  [/^\/pays\/([A-Z]{3})\/?$/, (c, m) => fichePays(c.env, c.url, m[1], c.url.searchParams.has("fragment"))],
  [/^\/zones\/([^/]+)\/?$/, (c, m) => ficheZone(c.env, c.url, decodeURIComponent(m[1]), c.url.searchParams.has("fragment"))],
  [/^\/comparer\/?$/, (c) => comparer(c.env, c.url)],
  [/^\/dossiers\/?$/, (c) => pageArchives(c.env)],
  [/^\/dossiers\/([a-z0-9-]+)\/?$/, async (c, m) => { const d = await trouverDossier(c.env, m[1]); return d ? pageDossier(c.env, c.url, d) : introuvable(); }],
  [/^\/fils\/([a-z-]+)\/?$/, (c, m) => ou404(pageFil(c.env, c.url, m[1]))],
  [/^\/actus\/?$/, (c) => pageActus(c.env)],
  [/^\/actus\/([a-z0-9-]+)\/?$/, (c, m) => ou404(pageActu(c.env, c.url, m[1]))],
  [/^\/conflits\/?$/, (c) => pageConflits(c.env)],
  [/^\/conflits\/([a-z0-9-]+)\/?$/, (c, m) => ou404(pageConflit(c.env, c.url, m[1]))],
  [/^\/elections\/?$/, (c) => pageElections(c.env)],
  [/^\/elections\/([a-z0-9-]+)\/?$/, (c, m) => ou404(pageElection(c.env, c.url, m[1]))],
  [/^\/ressources\/?$/, (c) => pageRessources(c.env, c.url)],
  [/^\/ressources\/([a-z0-9-]+)\/?$/, (c, m) => ou404(pageRessource(c.env, m[1]))],
  [/^\/glossaire\/?$/, (c) => pageGlossaire(c.env)],
  [/^\/a-propos\/?$/, (c) => pageAPropos(c.env)],
  [/^\/admin\/?$/, (c) => pageAdmin(c.request, c.env, c.url)],
  [/^\/api\//, (c) => api(c.request, c.env, c.url, c.ctx)],
  [/^\/sitemap\.xml$/, (c) => sitemap(c.env, c.url)],
  [/^\/robots\.txt$/, (c) => new Response(`User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: ${c.env.SITE_URL || c.url.origin}/sitemap.xml\n`, { headers: { "content-type": "text/plain" } })],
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
      const r = await env.ASSETS.fetch(request);
      return r.status === 404 ? introuvable() : r;
    } catch (e) {
      console.error(e.stack || e);
      return html(page({ titre: "Erreur", corps: `<div class="page colonne"><h1>Une erreur est survenue</h1><p>La page n'a pas pu être affichée. Réessayez dans un instant.</p></div>` }), 500);
    }
  },
  // Tâche du matin : une étape de génération à chaque passage (voir wrangler.toml).
  async scheduled(event, env, ctx) {
    ctx.waitUntil(avancer(env, new URL(env.SITE_URL || "https://atlas.invalid")).catch((e) => console.error("génération", e)));
  },
};

function explorer({ env }) {
  return html(page({
    titre: "Explorer la carte du monde", rubrique: "explorer", plein: true, canonical: "/explorer", site: env.SITE_URL,
    description: "Carte interactive du monde : population, densité, PIB par habitant et énergie, fiches pays sourcées et territoires contestés.",
    tete: `<link rel="stylesheet" href="/vendor/maplibre-gl.css"><script src="/vendor/maplibre-gl.js" defer></script><script src="/actu.js" defer></script><script src="/carte.js" defer></script>`,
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
    <label><input type="radio" name="couche" value="actu" checked> <span class="pastille" aria-hidden="true"></span>Actualité</label>
    <label><input type="radio" name="couche" value="guerres"> <span class="pictol pictol-guerre" aria-hidden="true"></span>Guerres</label>
    <label><input type="radio" name="couche" value="elections"> <span class="pictol pictol-election" aria-hidden="true"></span>Élections</label>
    <label><input type="radio" name="couche" value=""> Aucune</label>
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
