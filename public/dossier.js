// ATLAS — dossiers et ressources : temps de lecture, glossaire au survol, cartes intégrées, signalement.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---------- Changer de niveau sans perdre sa place ----------
  var onglets = $$(".niveaux [data-n]");
  onglets.forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var n = a.dataset.n, actuel = $(".niveau:not([hidden])");
      // section la plus proche du haut de l'écran dans le niveau actuel
      var repere = null;
      if (actuel) $$("section[data-section]", actuel).forEach(function (s) { if (s.getBoundingClientRect().top < 140) repere = s.dataset.section; });
      $$(".niveau").forEach(function (d) { d.hidden = d.dataset.niveau !== n; });
      onglets.forEach(function (o) { o.setAttribute("aria-selected", o === a); });
      history.replaceState(null, "", "?niveau=" + n + location.hash);
      cartes();
      if (repere) { var cible = $("#" + n + "-" + repere); if (cible) cible.scrollIntoView({ block: "start" }); }
    });
  });

  // ---------- Glossaire ----------
  var defs = {};
  try { defs = JSON.parse(($("#glossaire-defs") || {}).textContent || "{}"); } catch (e) {}
  var bulle = document.createElement("div");
  bulle.className = "def"; bulle.setAttribute("role", "tooltip"); bulle.id = "def-bulle"; bulle.hidden = true;
  document.body.appendChild(bulle);
  var ouvert = null;
  function montrer(el) {
    var d = defs[el.dataset.g]; if (!d) return;
    bulle.innerHTML = "<b></b><p></p><a target=\"_blank\" rel=\"noopener\"></a> · <a href=\"/glossaire#" + el.dataset.g + "\">Glossaire</a>";
    bulle.querySelector("b").textContent = d.m; bulle.querySelector("p").textContent = d.d;
    var src = bulle.querySelector("a"); src.textContent = "Source : " + d.s; src.href = d.u;
    bulle.hidden = false;
    var r = el.getBoundingClientRect(), l = Math.min(window.innerWidth - bulle.offsetWidth - 12, Math.max(12, r.left + window.scrollX));
    bulle.style.left = l + "px";
    bulle.style.top = (r.bottom + window.scrollY + 8) + "px";
    el.setAttribute("aria-describedby", "def-bulle"); ouvert = el;
  }
  function cacher() { bulle.hidden = true; if (ouvert) ouvert.removeAttribute("aria-describedby"); ouvert = null; }
  $$("dfn.g").forEach(function (el) {
    el.addEventListener("mouseenter", function () { montrer(el); });
    el.addEventListener("mouseleave", function () { setTimeout(function () { if (!bulle.matches(":hover")) cacher(); }, 150); });
    el.addEventListener("focus", function () { montrer(el); });
    el.addEventListener("click", function (e) { e.stopPropagation(); ouvert === el ? cacher() : montrer(el); });
  });
  bulle.addEventListener("mouseleave", cacher);
  document.addEventListener("click", function (e) { if (!bulle.contains(e.target)) cacher(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cacher(); });

  // ---------- Cartes intégrées ----------
  var donnees = null;
  function charger() {
    if (!donnees) donnees = Promise.all(["/data/pays.geojson", "/data/zones.geojson", "/data/couches.json"].map(function (u) { return fetch(u).then(function (r) { return r.json(); }); }));
    return donnees;
  }
  var COULEURS = ["#e3ebf3", "#b4cae0", "#7aa2c8", "#3f72a6", "#1c3a5e"];
  var calme = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function emprise(f) {
    var b = [180, 90, -180, -90], g = f.geometry;
    (g.type === "Polygon" ? [g.coordinates] : g.coordinates).forEach(function (poly) { poly[0].forEach(function (c) { b[0] = Math.min(b[0], c[0]); b[1] = Math.min(b[1], c[1]); b[2] = Math.max(b[2], c[0]); b[3] = Math.max(b[3], c[1]); }); });
    return b;
  }
  function cartes() {
    if (!window.maplibregl) return;
    $$(".mini-carte").forEach(function (el) {
      if (el.dataset.fait || el.offsetParent === null) return;
      el.dataset.fait = "1";
      var cfg = JSON.parse(el.dataset.carte || "{}");
      charger().then(function (res) {
        var pays = res[0], zones = res[1], couches = res[2];
        var surl = cfg.paysSurlignes || [];
        var fond = ["case", ["in", ["get", "iso"], ["literal", surl]], "#f8efe0", "#fbf8f1"];
        if (cfg.couche && couches.valeurs[cfg.couche]) {
          var vals = couches.valeurs[cfg.couche], l = Object.keys(vals).map(function (k) { return vals[k][1]; }).sort(function (a, b) { return a - b; });
          var s = [0.2, 0.4, 0.6, 0.8].map(function (q) { return l[Math.floor(q * (l.length - 1))]; });
          var m = ["match", ["get", "iso"]];
          Object.keys(vals).forEach(function (k) { var v = vals[k][1], c = 0; while (c < 4 && v > s[c]) c++; m.push(k, COULEURS[c]); });
          m.push("#e9e4d8"); fond = m;
        }
        var points = { type: "FeatureCollection", features: (cfg.points || []).map(function (p) { return { type: "Feature", geometry: { type: "Point", coordinates: Array.isArray(p) ? [p[1], p[2]] : [p.lon, p.lat] }, properties: { nom: Array.isArray(p) ? p[0] : p.nom, info: p.info || "", type: p.type || "" } }; }) };
        var lignes = { type: "FeatureCollection", features: (cfg.lignes || []).map(function (l) { return { type: "Feature", geometry: { type: "LineString", coordinates: l.coords }, properties: { nom: l.nom, type: l.type } }; }) };
        var style = { version: 8, glyphs: "/glyphs/{fontstack}/{range}.pbf",
          sources: { pays: { type: "geojson", data: pays }, zones: { type: "geojson", data: zones }, points: { type: "geojson", data: points }, lignes: { type: "geojson", data: lignes } },
          layers: [
            { id: "o", type: "background", paint: { "background-color": "#d9e2e7" } },
            { id: "p", type: "fill", source: "pays", paint: { "fill-color": fond } },
            { id: "z", type: "fill", source: "zones", paint: { "fill-color": "rgba(168,104,26,.45)" } },
            { id: "zl", type: "line", source: "zones", paint: { "line-color": "#a8681a", "line-width": 1, "line-dasharray": [2, 1] } },
            { id: "t", type: "line", source: "pays", paint: { "line-color": "#9a9384", "line-width": 0.6 } },
            { id: "ts", type: "line", source: "pays", filter: ["in", ["get", "iso"], ["literal", surl]], paint: { "line-color": "#1c3a5e", "line-width": 1.4 } },
            { id: "lr", type: "line", source: "lignes", filter: ["==", ["get", "type"], "route"], paint: { "line-color": "#1c3a5e", "line-width": 2, "line-dasharray": [3, 2] } },
            { id: "lo", type: "line", source: "lignes", filter: ["==", ["get", "type"], "oleoduc"], paint: { "line-color": "#a8681a", "line-width": 2.4 } },
            { id: "pt", type: "circle", source: "points", paint: { "circle-radius": 5, "circle-color": "#1c3a5e", "circle-stroke-color": "#fff", "circle-stroke-width": 1.5 } },
            { id: "pn", type: "symbol", source: "points", layout: { "text-field": ["get", "nom"], "text-font": ["Noto Sans Medium"], "text-size": 11.5, "text-offset": [0, 1], "text-anchor": "top", "text-max-width": 9 }, paint: { "text-color": "#1a1d21", "text-halo-color": "#fbf8f1", "text-halo-width": 1.5 } },
          ] };
        if (cfg.globe) style.projection = { type: "globe" };
        var carte = new maplibregl.Map({ container: el, style: style, center: cfg.centre || [20, 25], zoom: (cfg.zoom || 2) + (cfg.globe && window.innerWidth > 760 ? 0.55 : 0), minZoom: 0.5, maxZoom: 8, attributionControl: false, dragRotate: false, cooperativeGestures: !cfg.globe });
        carte.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
        carte.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: "Natural Earth · Atlas" }));
        if (cfg.focus) {
          var f = pays.features.filter(function (x) { return x.properties.iso === cfg.focus && x.properties.type !== "Dependency"; })
            .sort(function (a, b) { var ea = emprise(a), eb = emprise(b); return (eb[2] - eb[0]) * (eb[3] - eb[1]) - (ea[2] - ea[0]) * (ea[3] - ea[1]); })[0];
          if (f) { var e = emprise(f), dx = Math.max(4, (e[2] - e[0]) * 0.6), dy = Math.max(3, (e[3] - e[1]) * 0.6); carte.fitBounds([[Math.max(-180, e[0] - dx), Math.max(-85, e[1] - dy)], [Math.min(180, e[2] + dx), Math.min(85, e[3] + dy)]], { duration: 0, padding: 10 }); }
        }
        if (window.ResizeObserver) new ResizeObserver(function () { carte.resize(); }).observe(el); // la taille finale arrive parfois après le chargement des polices
        var actu = null;
        carte.on("load", function () {
          if (cfg.actu && window.atlasActu) window.atlasActu(carte, { avant: "t", mode: cfg.guerres ? "guerres" : cfg.elections ? "elections" : "actu" }).then(function (d) { actu = d; });
          if (cfg.globe && !calme) { // la Terre tourne doucement jusqu'au premier geste
            var tourne = true, stop = function () { tourne = false; };
            ["mousedown", "touchstart", "wheel", "dragstart"].forEach(function (ev) { carte.on(ev, stop); });
            carte.on("click", stop);
            (function pas() { if (!tourne) return; var c = carte.getCenter(); c.lng -= 0.04; carte.jumpTo({ center: c }); requestAnimationFrame(pas); })();
          }
        });
        carte.on("click", function (e) {
          if (carte.queryRenderedFeatures(e.point, { layers: ["pt"] }).length || (e.originalEvent && e.originalEvent.target.closest && e.originalEvent.target.closest(".pulse"))) return;
          var f = carte.queryRenderedFeatures(e.point, { layers: ["p"] })[0];
          if (!f) return;
          var iso = f.properties.iso, a = actu && actu.pays[iso];
          var div = document.createElement("div"); div.className = "pop-actu";
          var b = document.createElement("b"); b.textContent = f.properties.nom; div.appendChild(b);
          if (a) { var t = document.createElement("p"); t.textContent = a.titre; div.appendChild(t); }
          var l = document.createElement("a"); l.href = "/pays/" + iso; l.textContent = a ? "Les enjeux et les chiffres" : "Fiche du pays"; l.className = "btn"; div.appendChild(l);
          new maplibregl.Popup({ offset: 6, maxWidth: "260px" }).setLngLat(e.lngLat).setDOMContent(div).addTo(carte);
        });
        carte.on("click", "pt", function (e) {
          var p = e.features[0].properties;
          var div = document.createElement("div"); var b = document.createElement("b"); b.textContent = p.nom; div.appendChild(b);
          if (p.info) { var t = document.createElement("p"); t.style.margin = "4px 0 0"; t.textContent = p.info; div.appendChild(t); }
          new maplibregl.Popup({ offset: 10 }).setLngLat(e.lngLat).setDOMContent(div).addTo(carte);
        });
        carte.on("mouseenter", "p", function () { carte.getCanvas().style.cursor = "pointer"; });
        carte.on("mouseleave", "p", function () { carte.getCanvas().style.cursor = ""; });
        if (cfg.lignes && cfg.lignes.length) {
          var leg = document.createElement("div"); leg.className = "leg-mini";
          leg.innerHTML = "<span><i style=\"border-top:2px dashed #1c3a5e\"></i>Route maritime (schéma)</span><span><i style=\"border-top:3px solid #a8681a\"></i>Oléoduc (schéma)</span><span><i style=\"background:rgba(168,104,26,.45)\"></i>Territoire contesté</span>";
          el.parentNode.insertBefore(leg, el.nextSibling);
        }
      });
    });
  }
  window.addEventListener("load", cartes);
  if ("IntersectionObserver" in window && !calme) {
    var obs = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vu"); obs.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$(".apparait").forEach(function (el) { el.classList.add("cache"); obs.observe(el); });
  }

  // ---------- Signaler une erreur ----------
  var btn = $("#btn-signaler"), form = $("#form-signaler");
  if (btn && form) {
    btn.addEventListener("click", function () { form.hidden = !form.hidden; if (!form.hidden) $("textarea", form).focus(); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var etat = $("#etat-signaler"); etat.textContent = "Envoi…";
      fetch("/api/signaler", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ page: form.page.value, message: form.message.value }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.erreur || "Erreur"); }); })
        .then(function () { etat.textContent = "Merci, le signalement a été transmis."; form.message.value = ""; })
        .catch(function (err) { etat.textContent = err.message || "Échec de l'envoi, réessayez."; });
    });
  }
})();
