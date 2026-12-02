// Petits outils partagés : dates, chiffre du jour, articles rattachés à une guerre ou une élection.
export const dateFr = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
export const parisJour = (d = new Date()) => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(d);

// Le chiffre du jour vient d'un article d'hier ou d'aujourd'hui (vérifié mot pour mot dans sa source). Sinon : null, et l'accueil prend la Banque mondiale.
export async function chiffreRecent(env) {
  try {
    const rows = (await env.DB.prepare("SELECT date, slug, contenu FROM dossiers WHERE statut = 'publie' AND date >= date('now', '-1 days') ORDER BY date DESC, id LIMIT 6").all()).results;
    for (const r of rows) { const c = JSON.parse(r.contenu); if (c.chiffre) return { ...c.chiffre, date: r.date, url: `/dossiers/${r.slug}`, titre: c.titre }; }
  } catch (e) { console.error("chiffre", e); }
  return null;
}

// Articles du journal rattachés à une guerre ou une élection suivie (champ « lien » choisi par le circuit du matin).
export async function articlesLies(env, lien, limite = 8) {
  try {
    return (await env.DB.prepare("SELECT slug, date, titre FROM dossiers WHERE statut = 'publie' AND json_extract(contenu, '$.lien') = ? ORDER BY date DESC, id DESC LIMIT ?").bind(lien, limite).all()).results;
  } catch (e) { console.error("articles liés", e); return []; }
}
