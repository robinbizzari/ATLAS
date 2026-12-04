window.VAPID_PUBLIC = (document.querySelector('meta[name="vapid"]') || {}).content || ""; // posé par la page (pas de script en ligne)
// Atlas — administration : boutons, relance pas à pas, abonnement aux notifications.
(function () {
  var post = function (u, b) { return fetch(u, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b || {}) }).then(function (r) { return r.json(); }); };
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-action]"); if (!b) return;
    b.disabled = true;
    post("/api/admin/" + b.dataset.action, { id: b.dataset.id, statut: b.dataset.statut }).then(function () { location.reload(); });
  });
  var rel = document.getElementById("relancer"), cont = document.getElementById("continuer");
  function lancer(depuisZero) {
    if (depuisZero && !confirm("Tout recommencer la génération du jour ? Cela prend plusieurs minutes.")) return;
    rel.disabled = cont.disabled = true;
    var etape = document.getElementById("etape"), journal = document.getElementById("journal");
    (depuisZero ? post("/api/admin/relancer") : Promise.resolve()).then(function boucle() {
      return post("/api/admin/avancer").then(function (g) {
        etape.textContent = g.etape; journal.textContent = g.journal;
        if (g.etape !== "termine") return new Promise(function (ok) { setTimeout(ok, 1500); }).then(boucle);
        rel.disabled = cont.disabled = false;
      });
    }).catch(function (err) { journal.textContent += "\nErreur : " + err.message + " (la page peut être relancée)"; rel.disabled = cont.disabled = false; });
  }
  if (rel) rel.addEventListener("click", function () { lancer(true); });
  if (cont) cont.addEventListener("click", function () { lancer(false); });
  var etat = document.getElementById("etat-push");
  var push = document.getElementById("push");
  if (push) push.addEventListener("click", function () {
    if (!("serviceWorker" in navigator) || !window.PushManager) { etat.textContent = "Notifications non disponibles sur ce navigateur."; return; }
    if (!window.VAPID_PUBLIC) { etat.textContent = "Notifications non configurées sur le serveur."; return; }
    var k = window.VAPID_PUBLIC.replace(/-/g, "+").replace(/_/g, "/"); k += "===".slice((k.length + 3) % 4);
    var cle = Uint8Array.from(atob(k), function (c) { return c.charCodeAt(0); });
    navigator.serviceWorker.register("/sw.js").then(function () { return navigator.serviceWorker.ready; })
      .then(function (reg) { return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cle }); })
      .then(function (s) { return post("/api/admin/push", { endpoint: s.endpoint }); })
      .then(function () { etat.textContent = "Cet appareil recevra une notification chaque matin."; })
      .catch(function (err) { etat.textContent = "Échec : " + err.message; });
  });
  var test = document.getElementById("test-push");
  if (test) test.addEventListener("click", function () { post("/api/admin/test-push").then(function (r) { etat.textContent = r.envoye ? "Notification envoyée." : "Aucune notification envoyée (" + (r.raison || "aucun appareil abonné") + ")."; }); });
})();
