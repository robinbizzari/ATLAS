// ATLAS — points sur les cartes : actus (rouge), dossiers (ocre, gros), guerres, élections.
// Les points rétrécissent avec l'âge du sujet. window.atlasActu(carte, { mode: "actu"|"guerres"|"elections", avant })
(function () {
  "use strict";
  var donnees = null;
  var dateFr = function (d) { return new Date(d + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long" }); };
  window.atlasActuDonnees = function () { if (!donnees) donnees = fetch("/api/actu").then(function (r) { return r.json(); }).catch(function () { return { points: [], pays: {}, conflits: [], elections: [] }; }); return donnees; };
  var LIB = { actu: "Actu", conflit: "Guerre", election: "Élection", dossier: "Dossier" };
  // taille en pixels selon l'âge : un dossier part gros (30) et fond en 10 jours, une actu part à 18 et fond en 14 jours
  function taille(p) { return p.type === "dossier" ? Math.max(14, 30 - p.age * 1.6) : Math.max(9, 18 - p.age * 0.65); }

  function marqueur(carte, o) {
    var el = document.createElement("button");
    el.type = "button"; el.className = o.classe; el.setAttribute("aria-label", o.label);
    if (o.taille) { el.style.width = el.style.height = o.taille + "px"; }
    if (o.vieux) el.classList.add("calme");
    var div = document.createElement("div"); div.className = "pop-actu";
    var s = document.createElement("span"); s.className = "pop-cat"; s.textContent = o.cat; div.appendChild(s);
    var b = document.createElement("b"); b.textContent = o.titre; div.appendChild(b);
    if (o.sous) { var t = document.createElement("p"); t.textContent = o.sous; div.appendChild(t); }
    var a = document.createElement("a"); a.href = o.url; a.className = "btn btn-plein"; a.textContent = o.bouton; div.appendChild(a);
    var popup = new maplibregl.Popup({ offset: 14, maxWidth: Math.min(280, window.innerWidth - 90) + "px", focusAfterOpen: false }).setDOMContent(div);
    return new maplibregl.Marker({ element: el }).setLngLat([o.lon, o.lat]).setPopup(popup).addTo(carte);
  }

  window.atlasActu = function (carte, opts) {
    opts = opts || {};
    var groupes = { actu: [], guerres: [], elections: [] };
    return window.atlasActuDonnees().then(function (d) {
      var tous = function (l) { return [].concat.apply([], l.map(function (x) { return x.pays; })); };
      if (carte.getSource("pays") && !carte.getLayer("actu-pays")) {
        carte.addLayer({ id: "actu-pays", type: "fill", source: "pays", filter: ["in", ["get", "iso"], ["literal", Object.keys(d.pays)]], paint: { "fill-color": "#c0392b", "fill-opacity": 0.13 } }, opts.avant);
        carte.addLayer({ id: "guerres-pays", type: "fill", source: "pays", filter: ["in", ["get", "iso"], ["literal", tous(d.conflits)]], paint: { "fill-color": "#7a1f1f", "fill-opacity": 0.2 }, layout: { visibility: "none" } }, opts.avant);
        carte.addLayer({ id: "elections-pays", type: "fill", source: "pays", filter: ["in", ["get", "iso"], ["literal", tous(d.elections)]], paint: { "fill-color": "#6b3fa0", "fill-opacity": 0.16 }, layout: { visibility: "none" } }, opts.avant);
      }
      // les plus vieux d'abord, pour que les récents passent dessus
      d.points.slice().sort(function (a, b) { return b.age - a.age; }).forEach(function (p) {
        groupes.actu.push(marqueur(carte, { classe: "pulse" + (p.type === "dossier" ? " pulse-dossier" : ""), taille: taille(p), vieux: p.age > 3, label: LIB[p.type] + " : " + p.titre,
          cat: (p.type === "dossier" ? "Grand dossier · " : LIB[p.type] + " · ") + dateFr(p.date), titre: p.titre, url: p.url,
          bouton: p.type === "dossier" ? "Lire le dossier" : "Voir ce qui se passe (2 min)", lon: p.lon, lat: p.lat }));
      });
      d.conflits.forEach(function (c) {
        groupes.guerres.push(marqueur(carte, { classe: "pion pion-guerre", label: "Guerre : " + c.titre, cat: "Guerre · " + c.statut, titre: c.titre, sous: c.maj ? "Dernière actu : " + dateFr(c.maj) : "", url: c.url, bouton: "Les enjeux", lon: c.lon, lat: c.lat }));
      });
      d.elections.forEach(function (e) {
        groupes.elections.push(marqueur(carte, { classe: "pion pion-election" + (e.statut.cle === "reporte" || e.statut.cle === "passe" ? " calme" : ""), label: "Élection : " + e.titre, cat: "Élection · " + e.statut.lib, titre: e.titre, sous: e.date, url: e.url, bouton: "Candidats et enjeux", lon: e.lon, lat: e.lat }));
      });
      function montrer(mode) {
        Object.keys(groupes).forEach(function (k) { groupes[k].forEach(function (m) { m.getElement().style.display = k === mode ? "" : "none"; if (k !== mode && m.getPopup().isOpen()) m.togglePopup(); }); });
        if (carte.getLayer("actu-pays")) {
          carte.setLayoutProperty("actu-pays", "visibility", mode === "actu" ? "visible" : "none");
          carte.setLayoutProperty("guerres-pays", "visibility", mode === "guerres" ? "visible" : "none");
          carte.setLayoutProperty("elections-pays", "visibility", mode === "elections" ? "visible" : "none");
        }
      }
      montrer(opts.mode === undefined ? "actu" : opts.mode);
      d.montrer = montrer;
      return d;
    });
  };
})();
