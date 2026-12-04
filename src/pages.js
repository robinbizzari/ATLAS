// Comprendre, glossaire, page « Méthode et sources », sitemap.
import { esc, page, html, etiquette } from "./vues.js";
import { CONFLITS } from "./contenu/conflits.js";
import { ELECTIONS } from "./contenu/elections.js";
import { RESSOURCES, RESSOURCE_PAR_SLUG } from "./contenu/ressources.js";
import { GLOSSAIRE, GLOSSAIRE_PAR_ID, souligner } from "./contenu/glossaire.js";
import { FILS } from "./contenu/fils.js";
import { dossiersPublies } from "./dossier.js";

const CATEGORIES = ["Institutions internationales", "Notions de géopolitique", "Géopolitique", "Territoires contestés", "Données et économie"];

export function pageRessources(env, url) {
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const norm = (x) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const liste = RESSOURCES.filter((r) => !q || norm(r.titre + " " + r.intro + " " + r.html.replace(/<[^>]+>/g, " ")).includes(norm(q)));
  const groupes = CATEGORIES.map((c) => [c, liste.filter((r) => r.categorie === c)]).filter(([, l]) => l.length);
  const corps = `<div class="page"><span class="surtitre">Comprendre</span><h1>Comprendre le monde</h1>
<p class="colonne" style="margin-left:0">Les notions, les institutions et les territoires qu'il faut connaître pour lire l'actualité internationale. ${RESSOURCES.length} fiches, toutes sourcées.</p>
<form class="filtres" method="get" action="/ressources" role="search"><label class="sr" for="rq">Rechercher</label><input id="rq" type="search" name="q" value="${esc(q)}" placeholder="Rechercher une notion, un pays, une institution…"><button class="btn">Rechercher</button></form>
${groupes.length ? groupes.map(([c, l]) => `<h2>${esc(c)}</h2><ul class="cartes-ressources">${l.map((r) => `<li><a href="/ressources/${r.slug}">${etiquette(r.categorie)}<b>${esc(r.titre)}</b><span>${esc(r.intro)}</span></a></li>`).join("")}</ul>`).join("") : `<p class="discret">Aucune fiche ne correspond.</p>`}
<h2>Les guerres et les élections</h2><p><a class="btn" href="/monde">Les guerres en cours et les élections à suivre</a></p>
<p><a href="/glossaire">Le glossaire</a> · <a href="/a-propos">Méthode et sources</a></p></div>`;
  return html(page({ titre: "Comprendre", rubrique: "ressources", canonical: "/ressources", site: env.SITE_URL, description: "Les notions, institutions et territoires pour comprendre l'actualité internationale, en fiches sourcées.", corps }));
}

export function pageRessource(env, slug) {
  const r = RESSOURCE_PAR_SLUG[slug];
  if (!r) return null;
  const { html: texte, termes } = souligner(r.html);
  const defs = Object.fromEntries([...termes].map((id) => { const g = GLOSSAIRE_PAR_ID[id]; return [id, { m: g.mot, d: g.def, s: g.source[0], u: g.source[1] }]; }));
  const liees = [...r.dossiers.map((d) => `<li>Article : <a href="/dossiers/${d}">Le détroit d'Ormuz</a></li>`), ...r.liees.map((x) => RESSOURCE_PAR_SLUG[x]).filter(Boolean).map((x) => `<li><a href="/ressources/${x.slug}">${esc(x.titre)}</a></li>`),
    ...RESSOURCES.filter((x) => x.categorie === r.categorie && x.slug !== r.slug && !r.liees.includes(x.slug)).slice(0, 3).map((x) => `<li><a href="/ressources/${x.slug}">${esc(x.titre)}</a></li>`)];
  const corps = `<article class="page dossier"><div class="colonne">
${etiquette(r.categorie)}<h1>${esc(r.titre)}</h1><p class="chapo">${esc(r.intro)}</p></div>
<div class="colonne dossier-corps fiche-comprendre">
${texte}
${r.sources.length ? `<h2>Sources</h2><ul class="liens">${r.sources.map((x) => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a> — ${esc(x.o)}</li>`).join("")}</ul>` : ""}
${liees.length ? `<h2>Pour aller plus loin</h2><ul class="liens">${liees.join("")}</ul>` : ""}
<p><a href="/ressources">← Toutes les fiches Comprendre</a></p>
</div>
<script type="application/json" id="glossaire-defs">${JSON.stringify(defs).replace(/</g, "\\u003c")}</script></article>`;
  return html(page({ titre: r.titre, rubrique: "ressources", canonical: `/ressources/${r.slug}`, site: env.SITE_URL, description: r.intro, corps, tete: `<script src="/dossier.js" defer></script>` }));
}

export function pageGlossaire(env) {
  const tri = [...GLOSSAIRE].sort((a, b) => a.mot.localeCompare(b.mot, "fr"));
  const lettres = [...new Set(tri.map((g) => g.mot[0].toUpperCase().normalize("NFD")[0]))];
  const corps = `<div class="page colonne"><span class="surtitre">Glossaire</span><h1>Les mots d'Atlas</h1>
<p>Chaque définition est reformulée simplement et renvoie à sa source. Dans les articles, ces mots sont légèrement soulignés : survolez-les ou touchez-les pour lire la définition.</p>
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
<p>Les chiffres par pays (population, PIB par habitant, énergie consommée…) viennent de l'API de la <a href="https://donnees.banquemondiale.org/" target="_blank" rel="noopener">Banque mondiale</a>. Chaque valeur est affichée avec son année ; quand une donnée manque, Atlas l'indique au lieu de l'estimer.</p>
<h2>Les articles quotidiens</h2>
<p>Chaque matin, un programme lit les flux d'actualité des médias autorisés et choisit jusqu'à trois sujets couverts chacun par au moins deux d'entre eux. Pour chacun, une première IA (Gemini, le modèle le plus puissant disponible gratuitement) rédige un article, en s'appuyant aussi sur les analyses de Diploweb, de l'IRIS et sur les fiches de fond d'Atlas quand elles existent, <b>uniquement à partir des articles récupérés</b>. Un filtre automatique rejette toute source hors de la liste blanche, vérifie que chaque chiffre figure dans les articles et que chaque citation est rattachée à un extrait mot pour mot. Une seconde IA, d'une autre famille (Cloudflare Workers AI), relit ensuite chaque affirmation face à sa source. Si un problème subsiste après une correction, l'article n'est pas publié. Pour les guerres en cours et les élections, aucune réserve n'est tolérée. Chaque article automatique porte la mention « Préparé et vérifié automatiquement par IA, sources consultables », et un bouton permet de signaler une erreur.</p>
<h2>Les règles éditoriales</h2>
<ul><li>Français, niveau lycée et plus, chaque mot difficile défini.</li><li>Distinction entre faits, déclarations, analyses et hypothèses.</li><li>Guerres en cours : contexte, acteurs et enjeux uniquement. Jamais de ligne de front ni de « qui contrôle quoi ».</li><li>Aucune donnée inventée : en cas de doute, la valeur est absente et c'est signalé.</li></ul>
<h2>La liste blanche des sources</h2>
<p><b>Données</b> : INSEE, Ined, Banque de France, Eurostat, ONU, Banque mondiale, FMI, OCDE, AIE, GIEC, Météo-France, BRGM.<br>
<b>Analyse et pédagogie</b> : Géoconfluences (ENS de Lyon), Vie-publique.fr, La Documentation française, diplomatie.gouv.fr, IFRI, IRIS, FRS, Sciences Po, Diploweb, Le Dessous des cartes (Arte), CNRS Le Journal, Le Grand Continent, ECFR, International Crisis Group, The Diplomat, Foreign Policy, The Conversation.<br>
<b>Actualité</b> (faits récents uniquement) : AFP, France 24, RFI, franceinfo, Le Monde, Le Figaro, Libération, Ouest-France, Les Échos, Courrier international, ONU Info, RTS, RTBF, Le Temps, La Presse, Radio-Canada, Euronews, DW, Der Spiegel, Politico Europe, BBC, The Guardian, Jeune Afrique, Africanews, Daily Maverick, Al Jazeera.</p>
<h2>Neutralité</h2>
<p>Aucun média n'est parfaitement neutre : chacun a sa ligne éditoriale. Atlas limite ces biais de trois façons. Un fait n'est retenu que s'il est rapporté par au moins deux médias différents. Les tribunes, éditoriaux et pages d'opinion sont écartés : seuls les articles d'information servent de sources. Enfin, Al Jazeera, financée par l'État qatari, n'est jamais utilisée pour les sujets sur le Golfe et le Proche-Orient.</p>
<h2>Mentions légales et données personnelles</h2>
<p>Atlas est édité à titre non professionnel par Robin Bizzari (contact : bizarrirobin66@gmail.com), directeur de la publication. Hébergement : Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, États-Unis.</p>
<p>Atlas ne demande aucun compte et ne dépose aucun cookie de suivi ni outil de mesure d’audience. Quand vous signalez une erreur, seuls le message et l’adresse de la page sont gardés, pour corriger l’article ; ils sont effacés un an après traitement : n’y écrivez pas d’information personnelle. Pour limiter les abus, une empreinte non réversible de l’adresse IP est gardée au plus 24 heures. L’hébergeur peut traiter des données techniques de connexion, y compris aux États-Unis. Vous pouvez demander l’accès ou l’effacement de vos données à l’adresse ci-dessus, et saisir la CNIL (cnil.fr).</p>
<h2>Crédits techniques</h2>
<p>Polices Newsreader et IBM Plex Sans (OFL), drapeaux flag-icons (MIT). Hébergement : Cloudflare.</p>
</div>`;
  return html(page({ titre: "Méthode et sources", canonical: "/a-propos", site: env.SITE_URL, description: "Comment Atlas choisit, vérifie et source ses contenus.", corps }));
}

export async function sitemap(env, url) {
  const base = env.SITE_URL || url.origin;
  const dossiers = await dossiersPublies(env, 1000);
  const urls = ["/", "/dossiers", "/ressources", "/monde", "/glossaire", "/a-propos",
    ...CONFLITS.map((c) => `/conflits/${c.id}`), ...ELECTIONS.map((e) => `/elections/${e.id}`),
    ...dossiers.map((d) => `/dossiers/${d.slug}`), ...RESSOURCES.map((r) => `/ressources/${r.slug}`), ...FILS.map((f) => `/fils/${f.id}`)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${base}${u}</loc></url>`).join("")}</urlset>`, { headers: { "content-type": "application/xml; charset=utf-8" } });
}
