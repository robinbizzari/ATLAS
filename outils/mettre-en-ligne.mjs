// Mise en ligne automatique d'Atlas sur Cloudflare (gratuit).
// Lancé par « Mettre en ligne Atlas.bat ». Peut être relancé sans risque : il reprend là où il en est.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import readline from "node:readline/promises";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);
const W = "npx --yes wrangler@latest";
const TOML = path.join(ROOT, "wrangler.toml");
const lire = () => fs.readFileSync(TOML, "utf8");
const ecrire = (re, val) => fs.writeFileSync(TOML, lire().replace(re, val));

const step = (n, t) => console.log(`\n\x1b[1;34m[${n}/8] ${t}\x1b[0m`);
const ok = (t) => console.log(`\x1b[32m✓ ${t}\x1b[0m`);
const avert = (t) => console.log(`\x1b[33m${t}\x1b[0m`);
const fail = (t) => { console.log(`\n\x1b[31m✗ ${t}\x1b[0m\nRelance « Mettre en ligne Atlas » après avoir corrigé, ou envoie une capture d'écran à Claude.`); process.exit(1); };
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

function run(cmd, { input, quiet = false } = {}) {
  return new Promise((resolve) => {
    const child = spawn(cmd, { shell: true, stdio: [input === undefined ? "inherit" : "pipe", "pipe", "pipe"] });
    let out = "";
    const onData = (d) => { out += d; if (!quiet) process.stdout.write(d); };
    child.stdout.on("data", onData);
    child.stderr.on("data", onData);
    if (input !== undefined) { child.stdin.write(input); child.stdin.end(); }
    child.on("close", (code) => resolve({ code, out }));
  });
}
const ouvrir = (url) => spawnSync(process.platform === "win32" ? `start "" "${url}"` : `open "${url}"`, { shell: true });

console.log("\x1b[1m\nMise en ligne d'Atlas\x1b[0m");
console.log("Ce programme fait tout. Tu auras seulement à cliquer « Autoriser » dans Cloudflare, coller ta nouvelle clé Gemini et choisir un mot de passe d'administration.\n");

step(1, "Connexion à Cloudflare");
console.log("Téléchargement de l'outil Cloudflare (1 à 3 minutes la première fois, rien ne s'affiche pendant ce temps)…");
const who = await run(`${W} whoami`);
if (/not authenticated|non authentifi/i.test(who.out) || who.code !== 0) {
  console.log("Une page Cloudflare va s'ouvrir : clique sur « Allow » (Autoriser), puis reviens ici.");
  if ((await run(`${W} login`)).code !== 0) fail("La connexion à Cloudflare n'a pas abouti.");
}
ok("Connecté à Cloudflare");

step(2, "Base de données");
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const trouverBase = async () => { const r = await run(`${W} d1 info atlas --json`, { quiet: true }); return r.code === 0 ? (r.out.match(UUID) || [])[0] : null; };
let dbId = await trouverBase();
if (!dbId) {
  const r = await run(`${W} d1 create atlas`, { input: "n\n" });
  dbId = (r.out.match(/database_id\s*=\s*"([^"]+)"/) || [])[1] || (r.out.match(UUID) || [])[0] || await trouverBase();
}
if (!dbId) fail("Base de données introuvable après création.");
ecrire(/database_id = "[^"]*"/, `database_id = "${dbId}"`);
ok("Base de données prête");

step(3, "Création des tables");
// SQL envoyé directement (--command) : l'envoi de fichier de Cloudflare expire souvent.
const sql = fs.readFileSync(path.join(ROOT, "schema.sql"), "utf8").split("\n").filter((l) => !l.trim().startsWith("--")).join(" ").replace(/\s+/g, " ").trim();
let tables = false;
for (let i = 1; i <= 3 && !tables; i++) {
  tables = (await run(`${W} d1 execute atlas --remote --command "${sql}"`, { input: "y\n" })).code === 0;
  if (!tables && i < 3) { console.log(`Nouvel essai (${i + 1}/3)…`); await pause(5000); }
}
if (!tables) fail("La création des tables a échoué (connexion à Cloudflare trop lente). Réessaie dans quelques minutes.");
ok("Tables créées");

step(4, "Clé Gemini (rédaction des dossiers)");
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const cleFichier = path.join(ROOT, "outils", ".gemini-ok");
let cle = null, modele = null;
if (fs.existsSync(cleFichier)) {
  const r = (await rl.question("Une clé Gemini est déjà enregistrée. Entrée pour la garder, ou colle une nouvelle clé : ")).trim();
  if (!r) modele = lire().match(/GEMINI_MODEL = "([^"]*)"/)[1]; else cle = r;
}
if (!modele) {
  if (!cle) {
    console.log("Crée une NOUVELLE clé, dans un projet différent de celui d'Agora (chaque projet a son propre quota gratuit).");
    console.log("Sur la page qui s'ouvre : « Create API key » → « Create API key in new project », puis copie la clé.");
    ouvrir("https://aistudio.google.com/apikey");
  } else console.log("Vérification de la clé auprès de Google…");
  while (!modele) {
    cle = cle || (await rl.question("Colle ta clé Gemini puis Entrée : ")).trim();
    if (!cle) continue;
    try {
      const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { headers: { "x-goog-api-key": cle } });
      if (!res.ok) throw new Error(`clé refusée (${res.status})`);
      const { models = [] } = await res.json();
      // Atlas rédige de longs dossiers : on préfère « flash » à « flash-lite », et une version stable.
      const score = (n) => (/lite/.test(n) ? 10 : 0) + (/preview/.test(n) ? 5 : 0) - parseFloat((n.match(/(\d+(\.\d+)?)/) || [0, 0])[1]) / 100;
      const candidats = models.filter((m) => (m.supportedGenerationMethods || []).includes("generateContent")).map((m) => m.name.replace(/^models\//, ""))
        .filter((n) => /flash/.test(n) && !/(image|tts|audio|live|embedding|thinking|exp)/.test(n)).sort((a, b) => score(a) - score(b));
      for (const c of candidats) {
        const t = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${c}:generateContent`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": cle }, body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: "Réponds juste OK." }] }] }) });
        if (t.ok) { modele = c; break; }
      }
      if (!modele) throw new Error("aucun modèle gratuit ne répond avec cette clé");
    } catch (e) {
      if (/fetch failed|ENOTFOUND|ECONN|ETIMEDOUT|certificate/i.test(String(e.message) + String(e.cause?.code || ""))) {
        avert("Cet ordinateur ne peut pas joindre Google (réseau filtré ?). La clé est gardée telle quelle.");
        modele = "gemini-2.5-flash";
      } else { avert(`Problème avec la clé : ${e.message}. Réessaie.`); cle = null; }
    }
  }
  ecrire(/GEMINI_MODEL = "[^"]*"/, `GEMINI_MODEL = "${modele}"`);
}
ok(`Gemini prêt (modèle ${modele})`);

step(5, "Mot de passe d'administration");
const mdpFichier = path.join(ROOT, "cle-admin.txt");
let mdp = fs.existsSync(mdpFichier) ? fs.readFileSync(mdpFichier, "utf8").trim() : "";
if (mdp) console.log("Mot de passe déjà choisi (dans cle-admin.txt).");
while (!mdp || mdp.length < 10) {
  mdp = (await rl.question("Choisis un mot de passe pour /admin (10 caractères minimum), ou Entrée pour en générer un : ")).trim() || crypto.randomBytes(12).toString("base64url");
  if (mdp.length < 10) avert("Trop court.");
}
fs.writeFileSync(mdpFichier, mdp);
rl.close();
ok("Mot de passe enregistré dans cle-admin.txt (ne le partage pas)");

// Clés des notifications (créées une seule fois)
const vapidFichier = path.join(ROOT, "outils", ".vapid-private.json");
if (!fs.existsSync(vapidFichier) || /VAPID_PUBLIC = ""/.test(lire())) {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const pub = publicKey.export({ format: "jwk" });
  const brut = Buffer.concat([Buffer.from([4]), Buffer.from(pub.x, "base64url"), Buffer.from(pub.y, "base64url")]).toString("base64url");
  fs.writeFileSync(vapidFichier, JSON.stringify(privateKey.export({ format: "jwk" })));
  ecrire(/VAPID_PUBLIC = "[^"]*"/, `VAPID_PUBLIC = "${brut}"`);
  ok("Clés de notification créées");
}

// Horaires de la tâche du matin (mis à jour à chaque version d'Atlas, sans toucher au reste du fichier)
ecrire(/crons = \[[^\]]*\]/, 'crons = ["*/10 4-7 * * *"]');
ecrire(/run_worker_first = \[[^\]]*\]/, 'run_worker_first = ["/", "/explorer", "/explorer/", "/pays/*", "/zones/*", "/comparer", "/comparer/", "/aujourdhui", "/dossiers", "/dossiers/*", "/ressources", "/ressources/*", "/glossaire", "/glossaire/", "/fils/*", "/actus", "/actus/*", "/monde", "/monde/", "/conflits", "/conflits/*", "/elections", "/elections/*", "/a-propos", "/a-propos/", "/admin", "/admin/", "/api/*", "/sitemap.xml", "/robots.txt"]');

step(6, "Publication du site");
let dep = await run(`${W} deploy`);
if (dep.code !== 0) fail("La publication a échoué. Si Cloudflare demande de créer un sous-domaine workers.dev, fais-le dans le tableau de bord (Workers & Pages), puis relance.");
// La vraie adresse est la dernière affichée (la première est souvent SITE_URL dans la liste des réglages).
const url = (dep.out.match(/https:\/\/[a-z0-9.-]+\.workers\.dev/gi) || []).filter((u) => !/example/.test(u)).pop();
if (url && !lire().includes(`SITE_URL = "${url}"`)) { // adresse réelle pour le référencement et les notifications
  ecrire(/SITE_URL = "[^"]*"/, `SITE_URL = "${url}"`);
  dep = await run(`${W} deploy`, { quiet: true });
}
ok(`Site publié${url ? ` : ${url}` : ""}`);

step(7, "Enregistrement des secrets");
const secret = async (nom, val) => (await run(`${W} secret put ${nom}`, { input: val + "\n", quiet: true })).code === 0;
if (cle && !(await secret("GEMINI_API_KEY", cle))) fail("L'enregistrement de la clé Gemini a échoué.");
if (cle) fs.writeFileSync(cleFichier, "ok");
if (!(await secret("ADMIN_PASSWORD", mdp))) fail("L'enregistrement du mot de passe d'administration a échoué.");
if (!(await secret("VAPID_PRIVATE_JWK", fs.readFileSync(vapidFichier, "utf8")))) avert("Les notifications ne sont pas encore actives (clé non enregistrée).");
// Clé partagée avec le serveur de Robin (articles du matin préparés sur le serveur, voir serveur/installer.sh)
const cleServeurFichier = path.join(ROOT, "cle-serveur.txt");
const cleServeur = fs.existsSync(cleServeurFichier) ? fs.readFileSync(cleServeurFichier, "utf8").trim() : crypto.randomBytes(24).toString("base64url");
fs.writeFileSync(cleServeurFichier, cleServeur);
if (!(await secret("SERVEUR_CLE", cleServeur))) avert("La clé du serveur n'a pas pu être enregistrée.");
ok("Secrets enregistrés");

step(8, "Premier dossier automatique");
if (!url) { console.log("Adresse non détectée : ouvre le tableau de bord Cloudflare > Workers & Pages > atlas."); process.exit(0); }
await pause(8000);
try {
  const cnx = await fetch(`${url}/api/admin/connexion`, { method: "POST", body: new URLSearchParams({ motdepasse: mdp }), redirect: "manual" });
  const cookie = (cnx.headers.get("set-cookie") || "").split(";")[0];
  if (!cookie.startsWith("atlas_admin=")) throw new Error("connexion à l'administration refusée");
  const post = (p) => fetch(url + p, { method: "POST", headers: { cookie, "content-type": "application/json" }, body: "{}" }).then((r) => r.json());
  await post("/api/admin/relancer");
  let vu = "";
  for (let i = 0; i < 40; i++) {
    const g = await post("/api/admin/avancer");
    process.stdout.write(g.journal.slice(vu.length)); vu = g.journal;
    if (g.etape === "termine") break;
    await pause(2000);
  }
  ok("Génération terminée (publiée ou refusée : le détail est dans /admin)");
} catch (e) { avert(`Le premier dossier sera préparé demain matin automatiquement (${e.message}).`); }
ouvrir(url);

console.log(`\n\x1b[1mPour que ton serveur prépare les articles du matin\x1b[0m (plus de sources, aucune limite de calcul), colle cette ligne dans le terminal de ton serveur, en remplaçant TA_CLE_GEMINI par ta clé Gemini d'Atlas :`);
console.log(`\x1b[36mgit clone https://github.com/robinbizzari/ATLAS.git atlas-serveur 2>/dev/null || git -C atlas-serveur pull; bash atlas-serveur/serveur/installer.sh ${url} ${cleServeur} TA_CLE_GEMINI\x1b[0m`);
console.log("Tant que le serveur n'est pas installé, Cloudflare ne prépare plus les articles : installe-le juste après.\n");
console.log(`\n\x1b[1;32mC'est en ligne !\x1b[0m\nAdresse : ${url}\nAdministration : ${url}/admin (mot de passe dans cle-admin.txt)`);
console.log("Pour les notifications du matin sur iPhone : ouvre l'adresse dans Safari > Partager > « Sur l'écran d'accueil », puis /admin depuis l'icône > « Recevoir les notifications ».\n");
