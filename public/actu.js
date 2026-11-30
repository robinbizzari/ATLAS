// ATLAS — points d'actualité (points rouges qui pulsent) et pays dans l'actualité, sur n'importe quelle carte MapLibre.
// window.atlasActu(carte, { avant: "id de couche", clicPays: function (iso) {} })
(function () {
  "use strict";
  var donnees = null;
  var dateFr = function (d) { return new Date(d + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long" }); };
  window.atlasActuDonnees = function () { if (!donnees) donnees = fetch("/api/actu").then(function (r) { return r.json(); }).catch(function () { return { points: [], pays: {} }; }); return donnees; };
  window.atlasActu = function (carte, opts) {
    opts = opts || {};
    var marqueurs = [];
    return window.atlasActuDonnees().then(function (d) {
      var isos = Object.keys(d.pays);
      if (carte.getSource("pays") && !carte.getLayer("actu-pays")) {
        carte.addLayer({ id: "actu-pays", type: "fill", source: "pays", filter: ["in", ["get", "iso"], ["literal", isos]], paint: { "fill-color": "#c0392b", "fill-opacity": 0.13 } }, opts.avant);
      }
      d.points.forEach(function (p) {
        var el = document.createElement("button");
        el.type = "button";
        el.className = "pulse" + (p.type === "dossier" ? " pulse-dossier" : "");
        el.setAttribute("aria-label", (p.type === "dossier" ? "Dossier : " : "Actualité : ") + p.titre);
        var div = document.createElement("div"); div.className = "pop-actu";
        var s = document.createElement("span"); s.className = "pop-cat"; s.textContent = (p.type === "dossier" ? "Dossier · " : "Les enjeux du moment · ") + dateFr(p.date); div.appendChild(s);
        var b = document.createElement("b"); b.textContent = p.titre; div.appendChild(b);
        var a = document.createElement("a"); a.href = p.url; a.className = "btn btn-plein"; a.textContent = p.type === "dossier" ? "Lire le dossier" : "Voir ce qui se passe"; div.appendChild(a);
        if (p.type === "pays" && opts.clicPays) a.addEventListener("click", function (e) { e.preventDefault(); popup.remove(); opts.clicPays(p.iso); });
        var popup = new maplibregl.Popup({ offset: 14, maxWidth: Math.min(280, window.innerWidth - 90) + "px", focusAfterOpen: false }).setDOMContent(div);
        marqueurs.push(new maplibregl.Marker({ element: el }).setLngLat([p.lon, p.lat]).setPopup(popup).addTo(carte));
      });
      return d;
    });
  };
})();
