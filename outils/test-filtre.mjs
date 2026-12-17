// Vérification rapide du filtre programmé : node outils/test-filtre.mjs
import assert from "node:assert";
import { filtrer, extraireTexte, domaineAutorise } from "../src/pipeline.js";
const sources = [{ texte: "Le détroit d'Ormuz voit passer environ 20 millions de barils par jour, selon l'Agence internationale de l'énergie. Le ministre a déclaré : « nous ne céderons pas »." }, { texte: "Le Qatar mène une médiation entre les deux pays depuis le mois de juillet." }];
const ok = { titre: "Ormuz", question: "Pourquoi ?", resume: "Un détroit clé [1].", retenir: ["a [1]", "b [2]", "c [1]"],
  sections: [{ niveau: 3, titre: "Ce qu'il faut savoir sur Ormuz", paragraphes: ["Environ 20 millions de barils par jour [1]. Le ministre a dit « nous ne céderons pas » [1].", ...Array(90).fill("Le passage maritime reste essentiel pour le commerce de la région [1].")] }, { niveau: 7, titre: "Le blocus continue", paragraphes: ["Le trafic reste perturbé [1]."] }, { niveau: 7, titre: "Pourquoi le Qatar arbitre", paragraphes: ["Médiation du Qatar [2]."] }, { titre: "Limites", paragraphes: ["Les sources divergent peu."] }],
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

// Chiffre du jour : refusé s'il n'est pas dans la source
import { chiffreVerifie } from "../src/pipeline.js";
const S2 = [{ titre: "t", media: "RFI", url: "https://www.rfi.fr/x", texte: "La participation a atteint 79 % dimanche, un record." }];
assert(chiffreVerifie({ valeur: "79", unite: "%", phrase: "p", source: 1, extrait: "La participation a atteint 79 %" }, S2));
assert(!chiffreVerifie({ valeur: "81", unite: "%", phrase: "p", source: 1, extrait: "La participation a atteint 79 %" }, S2));
assert(!chiffreVerifie({ valeur: "79", unite: "%", phrase: "p", source: 1, extrait: "La participation a atteint 79 % lundi" }, S2));
console.log("chiffre du jour : OK");
// Al Jazeera écartée sur le Proche-Orient et le Golfe, gardée ailleurs
{
  const { sansBiais } = await import("../src/pipeline.js");
  const arts = [{ media: "Al Jazeera" }, { media: "Le Monde" }];
  if (sansBiais({ sujet: "Gaza : nouvelle trêve" }, arts).length !== 1) throw new Error("Al Jazeera aurait dû être écartée");
  if (sansBiais({ sujet: "Élection au Chili" }, arts).length !== 2) throw new Error("Al Jazeera aurait dû rester");
  console.log("Al Jazeera : OK");
}
// Sources orientées signalées à Gemini
{
  const { enTete } = await import("../src/pipeline.js");
  if (!enTete({ media: "Al Jazeera", titre: "t", texte: "x" }, 0).includes("SOURCE ORIENTÉE")) throw new Error("mention orientée absente");
  if (enTete({ media: "RFI", titre: "t", texte: "x" }, 0).includes("ORIENTÉE")) throw new Error("RFI marquée à tort");
  console.log("sources orientées : OK");
}
// Dates calculées admises, tics d'écriture refusés
{
  const { controler } = await import("../src/pipeline.js");
  const src = [{ texte: "Le PDG a démissionné le 12 novembre et a été réintégré onze jours plus tard." }];
  const p1 = controler(["Il est réintégré le 23 novembre [1]."], [], src);
  if (p1.some((x) => x.includes("« 23 »"))) throw new Error("une date calculée a été refusée");
  const p2 = controler(["Cet enjeu majeur est crucial [1]."], [], src);
  if (!p2.some((x) => x.startsWith("Formules creuses"))) throw new Error("tics non détectés");
  console.log("dates et tics : OK");
}
// Jugements de valeur refusés hors citation
{
  const { controler } = await import("../src/pipeline.js");
  const src = [{ texte: "Il a dit : heureusement personne n'est blessé." }];
  if (!controler(["La police agit à juste titre [1]."], [], src).some((x) => x.startsWith("Jugement"))) throw new Error("jugement non détecté");
  if (controler(["Il a dit : « heureusement personne n'est blessé » [1]."], [], src).some((x) => x.startsWith("Jugement"))) throw new Error("citation prise pour un jugement");
  console.log("jugements : OK");
}
// Anglais oublié et phrases trop longues
{
  const { controler } = await import("../src/pipeline.js");
  const src = [{ texte: "Peskov a déclaré que Moscou ne doutait pas du document." }];
  if (!controler(["Dmitri Peskov a declared que Moscou ne doutait pas du document [1]."], [], src).some((x) => x.startsWith("Mots anglais"))) throw new Error("anglais non détecté");
  if (controler(["Selon The Guardian, Peskov a déclaré que Moscou ne doutait pas du document [1]."], [], src).some((x) => x.startsWith("Mots anglais"))) throw new Error("nom de journal pris pour de l'anglais");
  const longue = Array(50).fill("mot").join(" ") + ".";
  if (!controler([longue, longue, longue], [], src).some((x) => x.startsWith("Phrases trop longues"))) throw new Error("phrases longues non détectées");
  console.log("anglais et longueur des phrases : OK");
}
// Texte abîmé par le modèle
{
  const { controler } = await import("../src/pipeline.js");
  const src = [{ texte: "Cet accord devait poser les bases d'une stabilisation." }];
  if (!controler(["Cet accord devait poser les bases d me stabilisation [1]."], [], src).some((x) => x.startsWith("Texte abîmé"))) throw new Error("texte abîmé non détecté");
  if (controler(["Il me semble que cet accord devait poser les bases d'une stabilisation [1]."], [], src).some((x) => x.startsWith("Texte abîmé"))) throw new Error("faux positif « il me semble »");
  console.log("texte abîmé : OK");
}
// Structure éditoriale exigée
{
  const sans = filtrer({ ...ok, sections: ok.sections.map((s) => ({ ...s, titre: s.titre.replace(/^Pourquoi/, "Ce que veut") })), chrono: [{ date: "Septembre", fait: "x", source: 1 }] }, sources);
  if (!sans.some((x) => x.includes("« Pourquoi »"))) throw new Error("section Pourquoi non exigée");
  if (!sans.some((x) => x.startsWith("Dates de la chronologie sans année"))) throw new Error("date sans année non détectée");
  console.log("structure éditoriale : OK");
}
// Réparations automatiques : références groupées et extraits approximatifs
{
  const { reparer } = await import("../src/pipeline.js");
  const src = [{ texte: "Le procès s'ouvre lundi. Vincent Bolloré encourt jusqu'à dix ans de prison dans cette affaire, selon le parquet." }, { texte: "x" }];
  const d = reparer({ resume: "Un procès [1,2].", affirmations: [{ source: 1, extrait: "Vincent Bolloré encourt jusqu'à dix ans de prison dans ce dossier" }] }, src);
  if (d.resume !== "Un procès [1][2].") throw new Error("références groupées non éclatées : " + d.resume);
  if (!d.affirmations[0].extrait.startsWith("Vincent Bolloré encourt jusqu'à dix ans de prison dans cette affaire")) throw new Error("extrait non réparé");
  console.log("réparations : OK");
}
// L'année en cours n'est pas un chiffre inventé
{
  const { controler, jourParis } = await import("../src/pipeline.js");
  const an = jourParis().slice(0, 4);
  if (controler([`Le texte est publié le 6 décembre ${an} [1].`], [], [{ texte: "Publié mardi." }]).some((x) => x.includes(`« ${an} »`))) throw new Error("année en cours refusée");
  console.log("année en cours : OK");
}
// « en 2026, 351 personnes » : deux nombres, pas « 2026,351 »
{
  const { controler } = await import("../src/pipeline.js");
  const p = controler(["En 2026, 351 personnes ont été tuées [1]."], [], [{ texte: "Au total, 351 personnes ont été tuées." }]);
  if (p.some((x) => x.includes("2026,351"))) throw new Error("nombres fusionnés");
  console.log("virgule et nombres : OK");
}
// Arrondis admis, idées à retenir complétées
{
  const { controler, filtrer } = await import("../src/pipeline.js");
  const src = [{ texte: "L'épidémie a fait 6 495 morts sur 13 037 cas." }];
  if (controler(["L'épidémie a fait environ 6 500 morts [1]."], [], src).some((x) => x.includes("6500"))) throw new Error("arrondi refusé");
  if (!controler(["L'épidémie a fait 9 000 morts [1]."], [], src).some((x) => x.includes("9000"))) throw new Error("chiffre inventé accepté");
  const d = { ...ok, retenir: [] };
  filtrer(d, sources);
  if ((d.retenir || []).length < 1) throw new Error("idées à retenir non complétées");
  console.log("arrondis et idées à retenir : OK");
}
// Anglais dans un intertitre, notion vague retirée d'office
{
  const { controler, reparer } = await import("../src/pipeline.js");
  if (!controler(["Le contexte political de la Serbie [1]."], [], [{ texte: "x" }]).some((x) => x.startsWith("Mots anglais"))) throw new Error("« political » non détecté");
  const d = reparer({ oral: { notions: ["Géopolitique", "Souveraineté"] } }, []);
  if (d.oral.notions.join() !== "Souveraineté") throw new Error("notion « Géopolitique » non retirée");
  console.log("anglais et notions : OK");
}
// JSON de Gemini avec virgule finale
{
  const m = await import("../src/pipeline.js");
  if (m.jsonSouple) {
    const d = m.jsonSouple('```json\n{"sources":[{"nom":"a"},],\n"oral":{"plan":["I"],},}\n```');
    if (d.oral.plan[0] !== "I") throw new Error("JSON avec virgules finales non réparé");
    console.log("JSON souple : OK");
  }
}
// « un millier » vaut 1 000 ; Atlas jamais cité comme source ; Pourquoi après l'actualité
{
  const { controler, filtrer } = await import("../src/pipeline.js");
  if (controler(["Plus de 1 000 prisonniers ont été libérés [1]."], [], [{ texte: "Un millier de prisonniers libérés." }]).some((x) => x.includes("1000"))) throw new Error("« un millier » non reconnu");
  const p = filtrer({ ...ok, resume: "Une fiche d'information d'Atlas indique un chiffre [1]." }, sources);
  if (!p.some((x) => x.startsWith("Ne cite jamais Atlas"))) throw new Error("mention d'Atlas non détectée");
  console.log("ordres de grandeur et Atlas : OK");
}
// Structure réparée automatiquement, années anciennes, décimales anglaises, citations avec espace insécable
{
  const { reparer, controler } = await import("../src/pipeline.js");
  const d = reparer({ sections: [{ titre: "Pourquoi Alger insiste" }, { titre: "Les essais du Sahara" }, { titre: "Le procès" }, { titre: "Ce que les sources ne disent pas" }] }, []);
  const t = d.sections.map((s) => s.titre);
  if (!/^Ce qu'il faut savoir/.test(t[0]) || t[2] !== "Pourquoi Alger insiste" || t[3] !== "Ce que les sources ne disent pas") throw new Error("structure non réparée : " + t.join(" | "));
  const src = [{ texte: "GDP fell 1.3% while he said « ne demande pas un centime » in 1830." }];
  const p = controler(["Le PIB a reculé de 1,3 % [1]. Il dit « ne demande pas un centime\u202f» [1]."], [], src);
  if (p.some((x) => x.includes("1,3") || x.startsWith("Citation"))) throw new Error("décimale ou citation refusée à tort : " + p.join(" / "));
  console.log("structure et formats : OK");
}
