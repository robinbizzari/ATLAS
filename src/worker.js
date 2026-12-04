// ATLAS — Worker Cloudflare : pages rendues côté serveur, API, administration et tâche du matin.
import { page, html } from "./vues.js";
import { pageDossier, trouverDossier, pageAujourdhui, pageArchives, pageFil } from "./dossier.js";
import { pageRessources, pageRessource, pageGlossaire, pageAPropos, sitemap } from "./pages.js";
import { api, pageAdmin } from "./admin.js";
import { avancer, jourParis } from "./pipeline.js";
import { pageMonde, pageConflit, pageElection } from "./monde.js";
import { FICHES_ZONES } from "./contenu/zones.js";

const introuvable = () => html(page({ titre: "Page introuvable", corps: `<div class="page colonne"><h1>Page introuvable</h1><p>Cette page n'existe pas ou n'est plus en ligne.</p><p><a class="btn" href="/">Retour à l'accueil</a></p></div>` }), 404);
const ou404 = async (p) => (await p) || introuvable();
// En-têtes de sécurité sur toutes les réponses du Worker (les fichiers statiques ont les mêmes via public/_headers).
const SECURITE = { "content-security-policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'", "x-content-type-options": "nosniff", "x-frame-options": "DENY", "referrer-policy": "strict-origin-when-cross-origin", "permissions-policy": "camera=(), microphone=(), geolocation=()", "strict-transport-security": "max-age=31536000", "cross-origin-opener-policy": "same-origin" };
const securiser = (r) => { const s = new Response(r.body, r); for (const [k, v] of Object.entries(SECURITE)) s.headers.set(k, v); return s; };
const vers = (u) => new Response(null, { status: 301, headers: { location: u } });

const ROUTES = [
  [/^\/$/, (c) => pageAujourdhui(c.env, c.url)],
  // Atlas est devenu un journal : la carte, les fiches pays et le comparateur ont été retirés.
  [/^\/(explorer|comparer|pays\/[A-Z]{3})\/?$/, () => vers("/")],
  [/^\/zones\/([^/]+)\/?$/, (c, m) => vers(FICHES_ZONES[m[1]] ? `/ressources/territoire-${m[1]}` : "/ressources")],
  [/^\/(actus|aujourdhui)(\/.*)?$/, () => vers("/")],
  [/^\/dossiers\/?$/, (c) => pageArchives(c.env)],
  [/^\/dossiers\/([a-z0-9-]+)\/?$/, async (c, m) => { const d = await trouverDossier(c.env, m[1]); return d ? pageDossier(c.env, c.url, d) : introuvable(); }],
  [/^\/fils\/([a-z-]+)\/?$/, (c, m) => ou404(pageFil(c.env, c.url, m[1]))],
  [/^\/monde\/?$/, (c) => pageMonde(c.env)],
  [/^\/conflits\/?$/, () => vers("/monde#guerres")],
  [/^\/conflits\/([a-z0-9-]+)\/?$/, (c, m) => ou404(pageConflit(c.env, c.url, m[1]))],
  [/^\/elections\/?$/, () => vers("/monde#elections")],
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
        if (m) return securiser(await fn(c, m));
      }
      const r = await env.ASSETS.fetch(request);
      return r.status === 404 ? securiser(introuvable()) : r;
    } catch (e) {
      console.error(e.stack || e);
      return securiser(html(page({ titre: "Erreur", corps: `<div class="page colonne"><h1>Une erreur est survenue</h1><p>La page n'a pas pu être affichée. Réessayez dans un instant.</p></div>` }), 500));
    }
  },
  // Tâche du matin : une étape de génération à chaque passage (voir wrangler.toml).
  async scheduled(event, env, ctx) {
    // Quand le serveur de Robin prépare les articles (SERVEUR_CLE défini), le circuit Cloudflare est coupé : le serveur fait tout.
    if (env.SERVEUR_CLE) return;
    ctx.waitUntil(avancer(env, new URL(env.SITE_URL || "https://atlas.invalid")).catch((e) => console.error("génération", e)));
  },
};
