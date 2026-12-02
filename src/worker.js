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
    // Si le serveur de Robin prépare les articles (dossier serveur/, vers 6 h 30), le Worker ne sert que de secours :
    // il ne démarre qu'après 8 h (heure de Paris) et seulement si le serveur n'a rien fait aujourd'hui.
    if (env.SERVEUR_CLE) {
      const heure = +new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "numeric" }).format(new Date());
      const g = await env.DB.prepare("SELECT journal FROM generation WHERE date = ?").bind(jourParis()).first();
      if (heure < 8 || (g && g.journal.includes("(serveur)"))) return;
    }
    ctx.waitUntil(avancer(env, new URL(env.SITE_URL || "https://atlas.invalid")).catch((e) => console.error("génération", e)));
  },
};
