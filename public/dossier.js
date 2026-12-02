// ATLAS — articles et fiches : glossaire au survol, signalement, apparition douce au défilement.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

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

  var calme = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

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
