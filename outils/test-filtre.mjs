// Vérification rapide du filtre programmé : node outils/test-filtre.mjs
import assert from "node:assert";
import { filtrer, extraireTexte, domaineAutorise } from "../src/pipeline.js";
const sources = [{ texte: "Le détroit d'Ormuz voit passer environ 20 millions de barils par jour, selon l'Agence internationale de l'énergie. Le ministre a déclaré : « nous ne céderons pas »." }, { texte: "Le Qatar mène une médiation entre les deux pays depuis le mois de juillet." }];
const ok = { titre: "Ormuz", question: "Pourquoi ?", resume: "Un détroit clé [1].", retenir: ["a [1]", "b [2]", "c [1]"],
  sections: [{ niveau: 3, titre: "L'essentiel", paragraphes: ["Environ 20 millions de barils par jour [1]. Le ministre a dit « nous ne céderons pas » [1]."] }, { niveau: 7, titre: "Contexte", paragraphes: ["Médiation du Qatar [2]."] }],
  affirmations: [
    { texte: "20 millions de barils par jour", source: 1, extrait: "environ 20 millions de barils par jour" },
    { texte: "citation", source: 1, extrait: "nous ne céderons pas" },
    { texte: "médiation", source: 2, extrait: "Le Qatar mène une médiation" },
    { texte: "AIE", source: 1, extrait: "selon l'Agence internationale de l'énergie" }] };
assert.deepStrictEqual(filtrer(ok, sources), []);
const p = filtrer({ ...ok, sections: [...ok.sections, { niveau: 15, titre: "x", paragraphes: ["Les forces contrôlent 18 % du territoire [3]. « une phrase inventée de toutes pièces » https://x.fr"] }],
  affirmations: [...ok.affirmations, { texte: "faux", source: 2, extrait: "phrase qui n'existe pas dans la source" }] }, sources).join("\n");
for (const m of ["ligne de front", "[3]", "lien", "18", "inventée", "mot pour mot"]) assert(p.includes(m), "attendu : " + m + "\n" + p);
assert(extraireTexte("<nav><p>menu menu menu menu menu menu menu menu menu menu</p></nav><article><p>" + "Texte de l'article assez long pour compter. ".repeat(3) + "</p><p>Abonnez-vous à la newsletter pour lire la suite de cet article.</p></article>").startsWith("Texte"));
assert(domaineAutorise("https://www.lemonde.fr/x") && domaineAutorise("https://geoconfluences.ens-lyon.fr/a") && !domaineAutorise("https://lemonde.fr.evil.com/"));
console.log("filtre : OK");

// Détection des pays dans l'actualité (au moins deux médias, France exclue, capitales reconnues)
import fs from "node:fs";
import { paysDansActu } from "../src/pipeline.js";
const env = { ASSETS: { fetch: async (req) => new Response(fs.readFileSync(new URL("../public" + new URL(req.url).pathname, import.meta.url))) }, DB: { prepare: () => { throw new Error("pas de base"); } } };
const art = (media, titre) => ({ media, titre, resume: "", url: "https://www.rfi.fr/x" });
const c = await paysDansActu(env, new URL("https://atlas.test/"), [art("RFI", "Moscou et Kiev reprennent les discussions"), art("France 24", "Ukraine : nouvelles frappes"), art("Le Monde", "La France et le Niger"), art("RFI", "Paris réagit"), art("France 24", "Le Nigeria vote")]);
assert(c.some((p) => p.iso === "UKR") && !c.some((p) => p.iso === "FRA") && !c.some((p) => p.iso === "NER") && !c.some((p) => p.iso === "NGA"), JSON.stringify(c.map((p) => p.iso)));
console.log("pays dans l'actualité : OK");
