// Atlas — administration : boutons, relance pas à pas, abonnement aux notifications.
(function () {
  var post = function (u, b) { return fetch(u, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b || {}) }).then(function (r) { return r.json(); }); };
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-action]"); if (!b) return;
    b.disabled = true;
    post("/api/admin/" + b.dataset.action, { id: b.dataset.id, statut: b.dataset.statut }).then(function () { location.reload(); });
  });
  var rel = document.getElementById("relancer");
  if (rel) rel.addEventListener("click", function () {
    if (!confirm("Relancer la génération du dossier du jour ? Cela prend quelques minutes.")) return;
    rel.disabled = true;
    var etape = document.getElementById("etape"), journal = document.getElementById("journal");
    post("/api/admin/relancer").then(function boucle() {
      return post("/api/admin/avancer").then(function (g) {
        etape.textContent = g.etape; journal.textContent = g.journal;
        if (g.etape !== "termine") return new Promise(function (ok) { setTimeout(ok, 1500); }).then(boucle);
        rel.disabled = false;
      });
    }).catch(function (err) { journal.textContent += "\nErreur : " + err.message; rel.disabled = false; });
  });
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
