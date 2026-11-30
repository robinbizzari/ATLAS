// Notifications sans contenu : on demande l'état du jour au serveur au moment de les afficher.
self.addEventListener("push", function (e) {
  e.waitUntil(fetch("/api/etat").then(function (r) { return r.json(); }).catch(function () { return { titre: "Atlas", corps: "Nouvelles du dossier du jour.", url: "/admin" }; })
    .then(function (m) { return self.registration.showNotification(m.titre, { body: m.corps, icon: "/favicon.svg", data: { url: m.url } }); }));
});
self.addEventListener("notificationclick", function (e) { e.notification.close(); e.waitUntil(clients.openWindow(e.notification.data && e.notification.data.url || "/")); });
