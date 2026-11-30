// ATLAS — carte Explorer (MapLibre GL JS, sans tuiles externes : tout vient de /data).
(function () {
  "use strict";
  var COULEURS = ["#e3ebf3", "#b4cae0", "#7aa2c8", "#3f72a6", "#1c3a5e"];
  var SANS = "#e9e4d8";
  var $ = function (s) { return document.querySelector(s); };
  var norm = function (s) { return (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[’'-]/g, " ").trim(); };
  var nf = function (v, d) { return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: d || 0 }).format(v); };
  var grand = function (v) {
    var a = Math.abs(v);
    if (a >= 1e9) return nf(v / 1e9, 1) + " Md";
    if (a >= 1e6) return nf(v / 1e6, 1) + " M";
    return nf(v, a < 10 ? 1 : 0);
  };
  var FORMAT = { pop: function (v) { return grand(v) + " hab."; }, dens: function (v) { return nf(v, v < 10 ? 1 : 0) + " hab./km²"; },
    pibh: function (v) { return nf(v) + " $"; }, ener: function (v) { return nf(v) + " kgep"; } };
  var METHODE = { pop: "Effectif total.", dens: "Habitants par km² de terres émergées.", pibh: "Dollars courants : ne corrige pas les écarts de prix entre pays.",
    ener: "Énergie primaire consommée (production + importations − exportations), en kilogrammes d'équivalent pétrole par habitant." };

  var carte, couches, index, lieux = [], survol = null, choisi = null, couche = "actu";

  carte = new maplibregl.Map({
    container: "carte", center: [20, 25], zoom: 1.6, minZoom: 1, maxZoom: 9, attributionControl: false, dragRotate: false, pitchWithRotate: false,
    style: {
      version: 8, glyphs: "/glyphs/{fontstack}/{range}.pbf",
      sources: {
        pays: { type: "geojson", data: "/data/pays.geojson", promoteId: "iso" },
        zones: { type: "geojson", data: "/data/zones.geojson", promoteId: "id" },
        noms: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
        capitales: { type: "geojson", data: { type: "FeatureCollection", features: [] } }
      },
      layers: [
        { id: "ocean", type: "background", paint: { "background-color": "#d9e2e7" } },
        { id: "pays-fond", type: "fill", source: "pays", paint: {
          "fill-color": ["case", ["==", ["feature-state", "c"], null], "#fbf8f1", ["==", ["feature-state", "c"], -1], SANS,
            ["match", ["feature-state", "c"], 0, COULEURS[0], 1, COULEURS[1], 2, COULEURS[2], 3, COULEURS[3], COULEURS[4]]] } },
        { id: "zones-fond", type: "fill", source: "zones", paint: { "fill-pattern": "hachure", "fill-opacity": 0.9 } },
        { id: "pays-traits", type: "line", source: "pays", paint: { "line-color": "#9a9384", "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.35, 5, 0.9] } },
        { id: "zones-traits", type: "line", source: "zones", paint: { "line-color": "#a8681a", "line-width": 0.8, "line-dasharray": [2, 1.5] }, minzoom: 2.5 },
        { id: "pays-survol", type: "line", source: "pays", paint: { "line-color": "#2d5a8a", "line-width": ["case", ["boolean", ["feature-state", "survol"], false], 1.6, 0] } },
        { id: "pays-choisi", type: "line", source: "pays", paint: { "line-color": "#1c3a5e", "line-width": ["case", ["boolean", ["feature-state", "choisi"], false], 2.4, 0] } },
        { id: "capitales-pt", type: "circle", source: "capitales", minzoom: 3.5, paint: { "circle-radius": 2.6, "circle-color": "#1a1d21", "circle-stroke-color": "#fbf8f1", "circle-stroke-width": 1 } },
        { id: "capitales-nom", type: "symbol", source: "capitales", minzoom: 4, layout: { "text-field": ["get", "nom"], "text-font": ["Noto Sans Regular"], "text-size": 11, "text-offset": [0, 0.9], "text-anchor": "top", "text-optional": true },
          paint: { "text-color": "#474d55", "text-halo-color": "#fbf8f1", "text-halo-width": 1.2 } },
        { id: "pays-nom", type: "symbol", source: "noms", layout: {
          "text-field": ["get", "nom"], "text-font": ["Noto Sans Medium"], "text-max-width": 7, "text-letter-spacing": 0.02,
          "text-size": ["interpolate", ["linear"], ["zoom"], 1, ["match", ["get", "rang"], [1, 2], 11, 9], 5, ["match", ["get", "rang"], [1, 2], 16, 13]],
          "symbol-sort-key": ["get", "rang"] },
          filter: ["<=", ["get", "rang"], ["step", ["zoom"], 2, 2, 3, 3, 4, 4, 6, 5, 10]],
          paint: { "text-color": "#1a1d21", "text-halo-color": "rgba(251,248,241,.9)", "text-halo-width": 1.4 } }
      ]
    }
  });
  if (window.innerWidth > 760) carte.setPadding({ left: 340, top: 0, right: 0, bottom: 0 });
  carte.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
  carte.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: "Natural Earth · Banque mondiale · Atlas" }));

  // Motif de hachures (ocre) dessiné à la volée
  (function () {
    var n = 8, c = document.createElement("canvas"); c.width = c.height = n * 2;
    var x = c.getContext("2d"); x.scale(2, 2); x.strokeStyle = "rgba(168,104,26,.75)"; x.lineWidth = 1.1;
    x.beginPath(); x.moveTo(0, n); x.lineTo(n, 0); x.moveTo(-1, 1); x.lineTo(1, -1); x.moveTo(n - 1, n + 1); x.lineTo(n + 1, n - 1); x.stroke();
    carte.addImage("hachure", x.getImageData(0, 0, n * 2, n * 2), { pixelRatio: 2 });
  })();

  var bulle = $("#bulle"), panneau = $("#panneau"), contenu = $("#panneau-contenu");

  Promise.all([fetch("/data/couches.json").then(function (r) { return r.json(); }), fetch("/data/index-pays.json").then(function (r) { return r.json(); }),
    fetch("/data/lieux.json").then(function (r) { return r.json(); }), new Promise(function (ok) { carte.on("load", ok); })])
    .then(function (res) {
      couches = res[0]; index = res[1]; lieux = res[2];
      return fetch("/data/pays.geojson").then(function (r) { return r.json(); });
    })
    .then(function (geo) {
      // étiquettes des pays au point officiel de Natural Earth ; emprises pour le zoom
      var vus = {}, noms = [];
      window.__emprises = {};
      geo.features.forEach(function (f) {
        var p = f.properties, b = emprise(f.geometry);
        var e = window.__emprises[p.iso];
        window.__emprises[p.iso] = e && p.type === "Dependency" ? e : (e && aire(e) > aire(b) ? e : b);
        if (vus[p.nom]) return; vus[p.nom] = 1;
        noms.push({ type: "Feature", geometry: { type: "Point", coordinates: [p.lx, p.ly] }, properties: { nom: p.nom, rang: p.rang } });
      });
      carte.getSource("noms").setData({ type: "FeatureCollection", features: noms });
      carte.getSource("capitales").setData({ type: "FeatureCollection", features: lieux.filter(function (l) { return l[1] === "capitale"; })
        .map(function (l) { return { type: "Feature", geometry: { type: "Point", coordinates: [l[2], l[3]] }, properties: { nom: l[0] } }; }) });
      window.atlasActu(carte, { avant: "pays-traits", clicPays: function (iso) { ouvrir(iso, true); } }).then(function (d) { window.__actu = d; appliquer(couche); });
      var depart = decodeURIComponent(location.hash.slice(1));
      if (depart) ouvrir(depart, true);
      document.documentElement.classList.add("pret");
    });

  function emprise(g) {
    var b = [180, 90, -180, -90];
    (g.type === "Polygon" ? [g.coordinates] : g.coordinates).forEach(function (poly) {
      poly[0].forEach(function (c) { b[0] = Math.min(b[0], c[0]); b[1] = Math.min(b[1], c[1]); b[2] = Math.max(b[2], c[0]); b[3] = Math.max(b[3], c[1]); });
    });
    return b;
  }
  function aire(b) { return (b[2] - b[0]) * (b[3] - b[1]); }

  // ---------- Couches thématiques ----------
  function appliquer(k) {
    couche = k;
    Object.keys(index).forEach(function (iso) { carte.setFeatureState({ source: "pays", id: iso }, { c: null }); });
    if (carte.getLayer("actu-pays")) carte.setLayoutProperty("actu-pays", "visibility", k === "actu" ? "visible" : "none");
    var modes = { actu: 1, guerres: 1, elections: 1 };
    if (window.__actu) window.__actu.montrer(modes[k] ? k : "");
    $("#legende").classList.toggle("actu", !!modes[k]);
    var LEG = {
      actu: '<div class="titre">Dans l\'actualité</div><div class="meta"><span class="pastille"></span> Actu (2 à 3 min) · <span class="pastille pastille-dossier"></span> grand dossier. Les points rétrécissent avec le temps.<br>Pays teintés : cités ces deux dernières semaines.</div>',
      guerres: '<div class="titre">Les guerres en cours</div><div class="meta">Cliquez sur un pion pour le contexte, les acteurs et les enjeux. Fiches mises à jour chaque matin par les actus. <a href="/conflits">Toutes les guerres</a>.<br>Atlas ne représente jamais de ligne de front.</div>',
      elections: '<div class="titre">Les élections à suivre</div><div class="meta">Dates, candidats, enjeux et sondages cités par nos sources. Pions pâles : élection passée ou reportée. <a href="/elections">Toutes les élections</a>.</div>',
    };
    if (modes[k]) { $("#legende").innerHTML = LEG[k]; return; }
    if (!k) { $("#legende").innerHTML = ""; return; }
    var vals = couches.valeurs[k], liste = Object.keys(vals).map(function (i) { return vals[i][1]; }).sort(function (a, b) { return a - b; });
    var seuils = [0.2, 0.4, 0.6, 0.8].map(function (q) { return liste[Math.floor(q * (liste.length - 1))]; });
    Object.keys(index).forEach(function (iso) {
      var v = vals[iso], c = -1;
      if (v) { c = 0; while (c < 4 && v[1] > seuils[c]) c++; }
      carte.setFeatureState({ source: "pays", id: iso }, { c: c });
    });
    var annees = {}; Object.keys(vals).forEach(function (i) { annees[vals[i][0]] = (annees[vals[i][0]] || 0) + 1; });
    var ans = Object.keys(annees).map(Number).sort(), principale = ans.reduce(function (a, b) { return annees[b] > annees[a] ? b : a; });
    var m = couches.meta[k];
    var bornes = [liste[0]].concat(seuils, [liste[liste.length - 1]]).map(function (v) { return FORMAT[k](v).replace(/ (hab\.\/km²|hab\.|\$|kgep)$/, ""); });
    $("#legende").innerHTML = '<div class="titre">' + m.nom + " <span class=\"discret\">(" + m.unite + ")</span></div>" +
      '<div class="echelle">' + COULEURS.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + "</div>" +
      '<div class="bornes">' + bornes.filter(function (_, i) { return i % 1 === 0; }).map(function (b) { return "<span>" + b + "</span>"; }).join("") + "</div>" +
      '<div class="nd"><i style="background:' + SANS + '"></i>Pas de donnée</div>' +
      '<div class="meta">' + METHODE[k] + " 5 classes de même effectif (quantiles).<br>Année : " + (ans.length > 1 ? "la plus récente pour chaque pays, " + principale + " pour " + annees[principale] + " pays sur " + liste.length + " (de " + ans[0] + " à " + ans[ans.length - 1] + ")" : principale) +
      '.<br>Source : <a href="' + m.url + '" target="_blank" rel="noopener">' + m.organisme + "</a>, récupéré le " + couches.recupere_le.split("-").reverse().join("/") + ".</div>";
  }
  document.querySelectorAll('input[name="couche"]').forEach(function (r) { r.addEventListener("change", function () { appliquer(r.value); }); });

  // ---------- Survol ----------
  carte.on("mousemove", function (e) {
    var z = carte.queryRenderedFeatures(e.point, { layers: ["zones-fond"] })[0];
    var f = carte.queryRenderedFeatures(e.point, { layers: ["pays-fond"] })[0];
    var iso = f && f.properties.iso;
    if (survol !== iso) {
      if (survol) carte.setFeatureState({ source: "pays", id: survol }, { survol: false });
      survol = iso; if (iso) carte.setFeatureState({ source: "pays", id: iso }, { survol: true });
    }
    carte.getCanvas().style.cursor = f || z ? "pointer" : "";
    if (!f && !z) { bulle.style.display = "none"; return; }
    var txt = z ? "<b>" + esc(z.properties.nom) + "</b> <span>· territoire contesté</span>" : "<b>" + esc(f.properties.nom) + "</b>";
    if (!z && couche === "actu") { var a = window.__actu && window.__actu.pays[iso]; if (a) txt += " <span>· " + esc(a.titre) + "</span>"; }
    else if (!z && couche) { var v = couches.valeurs[couche][iso]; txt += v ? " <span>· " + FORMAT[couche](v[1]) + " (" + v[0] + ")</span>" : " <span>· pas de donnée</span>"; }
    bulle.innerHTML = txt; bulle.style.display = "block"; bulle.style.left = e.point.x + "px"; bulle.style.top = e.point.y + "px";
  });
  carte.on("mouseout", function () { bulle.style.display = "none"; });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // ---------- Sélection et panneau ----------
  carte.on("click", function (e) {
    if (e.originalEvent && e.originalEvent.target.closest && e.originalEvent.target.closest(".pulse")) return; // le point a sa propre bulle
    var z = carte.queryRenderedFeatures(e.point, { layers: ["zones-fond"] })[0];
    if (z) return ouvrirZone(z.properties.id);
    var f = carte.queryRenderedFeatures(e.point, { layers: ["pays-fond"] })[0];
    if (f) ouvrir(f.properties.iso, false); else fermer();
  });
  function marquer(iso) {
    if (choisi) carte.setFeatureState({ source: "pays", id: choisi }, { choisi: false });
    choisi = iso; if (iso) carte.setFeatureState({ source: "pays", id: iso }, { choisi: true });
  }
  function charger(url) {
    panneau.classList.add("ouvert"); contenu.innerHTML = '<p class="discret">Chargement…</p>';
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (h) { contenu.innerHTML = h; panneau.scrollTop = 0; })
      .catch(function () { contenu.innerHTML = '<p class="alerte">La fiche n\'a pas pu être chargée (connexion ?). Réessayez.</p>'; });
  }
  function ouvrir(iso, zoomer) {
    if (!index[iso]) return;
    marquer(iso); history.replaceState(null, "", "#" + iso);
    charger("/pays/" + iso + "?fragment=1");
    if (zoomer && window.__emprises[iso]) {
      var b = window.__emprises[iso];
      carte.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: window.innerWidth > 760 ? { top: 80, bottom: 80, left: 380, right: 460 } : { top: 80, bottom: window.innerHeight * 0.6, left: 30, right: 30 }, maxZoom: 5, duration: 900 });
    }
  }
  function ouvrirZone(id) { marquer(null); history.replaceState(null, "", "#zone-" + id); charger("/zones/" + encodeURIComponent(id) + "?fragment=1"); }
  function fermer() { panneau.classList.remove("ouvert"); marquer(null); history.replaceState(null, "", location.pathname); }
  $("#fermer").addEventListener("click", fermer);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fermer(); });
  window.addEventListener("hashchange", function () { var h = decodeURIComponent(location.hash.slice(1)); if (h.indexOf("zone-") === 0) ouvrirZone(h.slice(5)); else if (h) ouvrir(h, true); });

  // ---------- Recherche ----------
  var champ = $("#q"), res = $("#resultats"), sel = -1, trouves = [];
  champ.addEventListener("input", function () {
    var q = norm(champ.value); sel = -1;
    if (q.length < 2) { res.innerHTML = ""; return; }
    var r = [];
    Object.keys(index).forEach(function (iso) { var n = norm(index[iso].nom); if (n.indexOf(q) >= 0) r.push({ nom: index[iso].nom, type: "pays", iso: iso, score: n.indexOf(q) === 0 ? 0 : 2 }); });
    lieux.forEach(function (l) { var n = norm(l[0]); if (n.indexOf(q) >= 0) r.push({ nom: l[0], type: l[1], lieu: l, score: (n.indexOf(q) === 0 ? 1 : 3) - Math.min(0.9, (l[5] || 0) / 2e7) }); });
    r.sort(function (a, b) { return a.score - b.score || a.nom.length - b.nom.length; });
    trouves = r.slice(0, 8);
    res.innerHTML = trouves.map(function (t, i) {
      var pays = t.lieu && t.lieu[4] && index[t.lieu[4]] ? ", " + index[t.lieu[4]].nom : "";
      return '<li role="option" id="r' + i + '" data-i="' + i + '">' + esc(t.nom) + esc(pays) + "<span>" + t.type + "</span></li>";
    }).join("") || '<li aria-disabled="true">Aucun résultat<span></span></li>';
  });
  function aller(t) {
    res.innerHTML = ""; champ.value = t.nom; champ.blur();
    if (t.type === "pays") return ouvrir(t.iso, true);
    var l = t.lieu; carte.flyTo({ center: [l[2], l[3]], zoom: { capitale: 5.5, ville: 6.5, "océan": 2.5, mer: 4 }[l[1]] || 5, duration: 900 });
    if (l[4] && index[l[4]] && (l[1] === "ville" || l[1] === "capitale")) { marquer(l[4]); charger("/pays/" + l[4] + "?fragment=1"); }
  }
  res.addEventListener("click", function (e) { var li = e.target.closest("li[data-i]"); if (li) aller(trouves[+li.dataset.i]); });
  champ.addEventListener("keydown", function (e) {
    var lis = res.querySelectorAll("li[data-i]");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, Math.min(lis.length - 1, sel + (e.key === "ArrowDown" ? 1 : -1))); }
    else if (e.key === "Enter" && trouves.length) { e.preventDefault(); return aller(trouves[Math.max(0, sel)]); }
    else return;
    lis.forEach(function (li, i) { li.setAttribute("aria-selected", i === sel); });
    champ.setAttribute("aria-activedescendant", "r" + sel);
  });
})();
