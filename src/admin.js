// Administration (mot de passe en secret Cloudflare ADMIN_PASSWORD), signalements et API.
import { esc, page, html } from "./vues.js";
import { avancer, demarrer, jourParis, notifier } from "./pipeline.js";
import { actualite } from "./actu.js";

const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
async function signer(env, texte) {
  const k = await crypto.subtle.importKey("raw", enc.encode("atlas-session:" + env.ADMIN_PASSWORD), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(texte)));
}
const egal = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
async function connecte(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const c = (request.headers.get("cookie") || "").match(/atlas_admin=(\d+)\.([0-9a-f]{64})/);
  return !!c && +c[1] > Date.now() && egal(await signer(env, c[1]), c[2]);
}
async function limiter(env, cle, max, fenetre) {
  const now = Math.floor(Date.now() / 1000), debut = now - (now % fenetre);
  const r = await env.DB.prepare("INSERT INTO limites (cle, nombre, fenetre) VALUES (?, 1, ?) ON CONFLICT(cle) DO UPDATE SET nombre = CASE WHEN fenetre = excluded.fenetre THEN nombre + 1 ELSE 1 END, fenetre = excluded.fenetre RETURNING nombre")
    .bind(cle, debut).first();
  return r.nombre <= max;
}
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

export async function api(request, env, url, ctx) {
  const ip = request.headers.get("cf-connecting-ip") || "?";
  if (url.pathname === "/api/signaler" && request.method === "POST") {
    if (!(await limiter(env, "sig:" + ip, 5, 3600))) return json({ erreur: "Trop de signalements, réessayez plus tard." }, 429);
    const b = await request.json().catch(() => ({}));
    const message = String(b.message || "").trim().slice(0, 2000), pageSig = String(b.page || "").slice(0, 200);
    if (message.length < 5 || !pageSig.startsWith("/")) return json({ erreur: "Message trop court." }, 400);
    await env.DB.prepare("INSERT INTO signalements (page, message) VALUES (?, ?)").bind(pageSig, message).run();
    return json({ ok: true });
  }
  if (url.pathname === "/api/actu") return new Response(JSON.stringify(await actualite(env)), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=300" } });
  if (url.pathname === "/api/etat") { // lu par le téléphone à la réception d'une notification
    const g = await env.DB.prepare("SELECT etape, etat FROM generation WHERE date = ?").bind(jourParis()).first();
    const e = g ? JSON.parse(g.etat) : {};
    return json(g?.etape === "termine" ? (e.slug ? { titre: "Dossier du jour publié", corps: e.titre, url: "/dossiers/" + e.slug } : { titre: "Dossier du jour non publié", corps: "La vérification a échoué : le dossier de la veille reste à la une. Voir pourquoi dans l'admin.", url: "/admin" }) : { titre: "Atlas", corps: "Génération en cours.", url: "/admin" });
  }
  // --- Routes réservées à l'administration ---
  if (url.pathname === "/api/admin/connexion" && request.method === "POST") {
    if (!(await limiter(env, "cnx:" + ip, 8, 900))) return json({ erreur: "Trop d'essais. Attendez 15 minutes." }, 429);
    const b = await request.formData().catch(() => null);
    const mdp = String(b?.get("motdepasse") || "");
    if (!env.ADMIN_PASSWORD || !egal(await signer(env, "mdp:" + mdp), await signer(env, "mdp:" + env.ADMIN_PASSWORD)))
      return new Response(null, { status: 303, headers: { location: "/admin?erreur=1" } });
    const exp = String(Date.now() + 30 * 86400 * 1000);
    return new Response(null, { status: 303, headers: { location: "/admin", "set-cookie": `atlas_admin=${exp}.${await signer(env, exp)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${30 * 86400}` } });
  }
  if (!(await connecte(request, env))) return json({ erreur: "Non connecté." }, 401);
  if (request.method !== "POST") return json({ erreur: "Méthode non autorisée." }, 405);
  const b = await request.json().catch(() => ({}));
  if (url.pathname === "/api/admin/statut") {
    const statut = b.statut === "publie" ? "publie" : "depublie";
    await env.DB.prepare("UPDATE dossiers SET statut = ? WHERE id = ? AND statut IN ('publie', 'depublie')").bind(statut, +b.id).run();
    return json({ ok: true });
  }
  if (url.pathname === "/api/admin/point") { await env.DB.prepare("UPDATE actus SET statut = ? WHERE slug = ?").bind(b.statut === "publie" ? "publie" : "retire", String(b.id)).run(); return json({ ok: true }); }
  if (url.pathname === "/api/admin/signalement") { await env.DB.prepare("UPDATE signalements SET traite = 1 WHERE id = ?").bind(+b.id).run(); return json({ ok: true }); }
  if (url.pathname === "/api/admin/relancer") { await demarrer(env, jourParis(), true); return json({ ok: true }); }
  if (url.pathname === "/api/admin/avancer") { const g = await avancer(env, url); return json({ etape: g.etape, journal: g.journal }); }
  if (url.pathname === "/api/admin/push") {
    const ep = String(b.endpoint || "");
    if (!/^https:\/\//.test(ep)) return json({ erreur: "Abonnement invalide." }, 400);
    await env.DB.prepare("INSERT OR IGNORE INTO push_abos (endpoint) VALUES (?)").bind(ep).run();
    return json({ ok: true });
  }
  if (url.pathname === "/api/admin/test-push") return json(await notifier(env));
  return json({ erreur: "Inconnu." }, 404);
}

const STATUTS = { publie: "Publié", rejete: "Rejeté", depublie: "Dépublié", brouillon: "Brouillon" };
export async function pageAdmin(request, env, url) {
  if (!env.ADMIN_PASSWORD) return html(page({ titre: "Administration", corps: `<div class="page colonne"><h1>Administration</h1><p class="alerte">Le mot de passe d'administration n'est pas encore configuré. Lancez « Mettre en ligne Atlas ».</p></div>` }), 503);
  if (!(await connecte(request, env))) {
    return html(page({ titre: "Administration", corps: `<div class="page colonne" style="max-width:420px"><h1>Administration</h1>${url.searchParams.has("erreur") ? `<p class="alerte">Mot de passe incorrect.</p>` : ""}
<form method="post" action="/api/admin/connexion"><label for="mdp">Mot de passe</label><input id="mdp" type="password" name="motdepasse" autocomplete="current-password" required autofocus><p><button class="btn btn-plein">Se connecter</button></p></form></div>` }), 200, { "cache-control": "no-store", "x-robots-tag": "noindex" });
  }
  const dossiers = (await env.DB.prepare("SELECT id, slug, date, statut, titre, fil, sensible, raisons, verification FROM dossiers ORDER BY date DESC, id DESC LIMIT 60").all()).results;
  const sigs = (await env.DB.prepare("SELECT * FROM signalements ORDER BY traite, id DESC LIMIT 50").all()).results;
  const points = (await env.DB.prepare("SELECT slug, iso, date, titre, type, statut FROM actus ORDER BY date DESC, id DESC LIMIT 60").all()).results;
  const gen = await env.DB.prepare("SELECT * FROM generation WHERE date = ?").bind(jourParis()).first();
  const ligne = (d) => {
    const raisons = d.raisons ? JSON.parse(d.raisons) : [];
    const verif = d.verification ? JSON.parse(d.verification) : null;
    return `<tr><td>${esc(d.date)}</td><td style="text-align:left">${d.statut === "publie" || d.statut === "depublie" ? `<a href="/dossiers/${esc(d.slug)}">${esc(d.titre)}</a>` : esc(d.titre)}${d.sensible ? ' <span class="discret">(sensible)</span>' : ""}
${raisons.length ? `<details><summary>Pourquoi ce rejet (${raisons.length})</summary><ul>${raisons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></details>` : ""}
${verif?.verdicts ? `<details><summary>Rapport de vérification</summary><ul>${verif.verdicts.map((v) => `<li>${v.soutenue ? "✓" : "✗"} Affirmation ${v.n} : ${esc(v.raison || "")}</li>`).join("")}${(verif.problemes || []).map((p) => `<li>⚠ ${esc(p.gravite)} : ${esc(p.description)}</li>`).join("")}</ul></details>` : ""}</td>
<td><span class="statut statut-${d.statut}">${STATUTS[d.statut] || d.statut}</span></td>
<td>${d.statut === "publie" ? `<button class="btn" data-action="statut" data-id="${d.id}" data-statut="depublie">Dépublier</button>` : d.statut === "depublie" ? `<button class="btn" data-action="statut" data-id="${d.id}" data-statut="publie">Republier</button>` : ""}</td></tr>`;
  };
  const corps = `<div class="page admin"><span class="surtitre">Administration</span><h1>Tableau de bord</h1>
<section><h2>Génération du jour (${jourParis()})</h2>
<p>Étape : <b id="etape">${esc(gen?.etape || "pas encore démarrée")}</b></p>
<pre id="journal" class="journal">${esc(gen?.journal || "La génération démarre automatiquement chaque matin entre 5 h et 8 h (heure de Paris).")}</pre>
<p><button class="btn btn-plein" id="continuer">Continuer la génération</button> <button class="btn" id="relancer">Tout recommencer</button> <span class="discret">Le dossier déjà publié aujourd'hui reste en ligne tant qu'un nouveau n'est pas validé.</span></p></section>
<section><h2>Notifications</h2><p><button class="btn" id="push">Recevoir les notifications sur cet appareil</button> <button class="btn" id="test-push">Envoyer une notification de test</button> <span id="etat-push" class="discret"></span></p><p class="discret">Sur iPhone : ajoutez d'abord Atlas à l'écran d'accueil (Partager → Sur l'écran d'accueil), puis ouvrez /admin depuis l'icône.</p></section>
<section><h2>Signalements</h2>${sigs.length ? `<table class="donnees"><thead><tr><th>Date</th><th style="text-align:left">Page et message</th><th></th></tr></thead><tbody>${sigs.map((s) => `<tr${s.traite ? ' class="traite"' : ""}><td>${esc(s.cree_le.slice(0, 16))}</td><td style="text-align:left"><a href="${esc(s.page)}">${esc(s.page)}</a><br>${esc(s.message)}</td><td>${s.traite ? "Traité" : `<button class="btn" data-action="signalement" data-id="${s.id}">Marquer traité</button>`}</td></tr>`).join("")}</tbody></table>` : `<p class="discret">Aucun signalement.</p>`}</section>
<section><h2>Actus courtes</h2>${points.length ? `<table class="donnees"><thead><tr><th>Date</th><th style="text-align:left">Pays et titre</th><th>Statut</th><th></th></tr></thead><tbody>${points.map((p) => `<tr><td>${esc(p.date)}</td><td style="text-align:left">${esc(p.iso || "")} · ${p.statut === "publie" ? `<a href="/actus/${esc(p.slug)}">${esc(p.titre)}</a>` : esc(p.titre)} <span class="discret">${esc(p.type)}</span></td><td><span class="statut statut-${p.statut === "publie" ? "publie" : "rejete"}">${p.statut === "publie" ? "Publié" : "Retiré"}</span></td><td><button class="btn" data-action="point" data-id="${esc(p.slug)}" data-statut="${p.statut === "publie" ? "retire" : "publie"}">${p.statut === "publie" ? "Retirer" : "Republier"}</button></td></tr>`).join("")}</tbody></table>` : `<p class="discret">Aucune actu pour l'instant : jusqu'à huit sont rédigées chaque matin après le dossier.</p>`}</section>
<section><h2>Dossiers</h2><table class="donnees"><thead><tr><th>Date</th><th style="text-align:left">Titre</th><th>Statut</th><th></th></tr></thead><tbody>${dossiers.map(ligne).join("") || `<tr><td colspan="4" class="discret">Aucun dossier automatique pour l'instant. Le dossier Ormuz est intégré au site.</td></tr>`}</tbody></table></section>
</div>
<script>window.VAPID_PUBLIC=${JSON.stringify(env.VAPID_PUBLIC || "")};</script><script src="/admin.js" defer></script>`;
  return html(page({ titre: "Administration", corps }), 200, { "cache-control": "no-store", "x-robots-tag": "noindex" });
}
