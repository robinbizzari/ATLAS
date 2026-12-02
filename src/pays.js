// Données par pays (fichiers statiques de public/data, Banque mondiale) : lecture, affichage, chiffre du jour.
import { nombre, grandNombreParts } from "./vues.js";

const cache = {};
export async function donnee(env, url, chemin) {
  if (cache[chemin]) return cache[chemin];
  const r = await env.ASSETS.fetch(new Request(new URL(chemin, url)));
  if (!r.ok) return null;
  const j = await r.json();
  if (!chemin.startsWith("/data/pays/")) cache[chemin] = j; // les petits fichiers par pays ne sont pas gardés en mémoire
  return j;
}

// Comment afficher chaque indicateur
export const AFFICHAGE = {
  pop: (v) => { const [n, m] = grandNombreParts(v); return [n, (m ? m + " d'" : "") + "hab."]; },
  surf: (v) => [nombre(v), "km²"],
  dens: (v) => [nombre(v, v < 10 ? 1 : 0), "hab./km²"],
  pib: (v) => { const [n, m] = grandNombreParts(v); return [n, (m ? m + " de " : "") + "$"]; },
  pibh: (v) => [nombre(v), "$"],
  croiss: (v) => [nombre(v, 1), "%"],
  esp: (v) => [nombre(v, 1), "ans"],
  urb: (v) => [nombre(v, 1), "%"],
  ener: (v) => [nombre(v), "kgep"],
};
// Chiffre du jour : une valeur extrême de la Banque mondiale, comparée à la France. Change chaque jour, toujours sourcée.
export async function chiffreDuJour(env, url, jour) {
  const couches = await donnee(env, url, "/data/couches.json");
  const index = await donnee(env, url, "/data/index-pays.json");
  const meta = await donnee(env, url, "/data/indicateurs.json");
  const n = [...jour].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const cles = ["dens", "pibh", "ener", "pop"].filter((k) => couches.valeurs[k]);
  const k = cles[n % cles.length];
  const liste = Object.entries(couches.valeurs[k]).filter(([iso]) => index[iso] && !["Dependency", "Lease", "Indeterminate"].includes(index[iso].type) && iso !== "FRA").sort((a, b) => b[1][1] - a[1][1]);
  const extremes = [...liste.slice(0, 12), ...(k === "pop" ? [] : liste.slice(-12))];
  const [iso, [annee, v]] = extremes[(n >>> 3) % extremes.length];
  const fr = couches.valeurs[k].FRA;
  const ratio = fr && fr[1] ? v / fr[1] : null;
  const comp = !ratio ? "" : ratio >= 1.5 ? `${nombre(ratio, ratio < 10 ? 1 : 0)} fois la France` : ratio <= 0.67 ? `${nombre(1 / ratio, 1 / ratio < 10 ? 1 : 0)} fois moins que la France` : "proche de la France";
  const [txt, unite] = AFFICHAGE[k](v);
  return { iso, nom: index[iso].nom, iso2: index[iso].iso2, lib: meta[k].nom, txt, unite, annee, comp, frTxt: fr ? AFFICHAGE[k](fr[1]).join(" ") : "", source: meta[k].organisme, url: meta[k].url };
}
