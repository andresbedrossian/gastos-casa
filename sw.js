// Gastos casa: recibe la señal de un aviso, le pide a la planilla qué pasó y lo muestra
var API_URL = "https://script.google.com/macros/s/AKfycbwFQh2FYO09dr2Q9czZGbdG7g3vJfK6_7Ls3Afal8QUuYoZRfqIPQ6xFwbCjaPA7SjJbA/exec";
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (ev) { ev.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (ev) {
  ev.waitUntil(self.registration.pushManager.getSubscription().then(function (sub) {
    if (!sub) return [];
    return fetch(API_URL, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: 'apiAvisosPendientes', arg: { endpoint: sub.endpoint } }) })
      .then(function (r) { return r.json(); }).then(function (j) {
        // El número de movimientos del otro sin ver: en el ícono y en la app abierta
        if (j && typeof j.noVistos === 'number') {
          try { if (self.navigator.setAppBadge) { if (j.noVistos) self.navigator.setAppBadge(j.noVistos); else self.navigator.clearAppBadge(); } } catch (e) {}
          self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) { cs.forEach(function (c) { c.postMessage({ registro: j.noVistos }); }); });
        }
        return (j && j.avisos) || [];
      });
  }).catch(function () { return []; }).then(function (lista) {
    // Siempre se muestra algo: si no se pudo traer el detalle, un aviso general
    if (!lista.length) lista = [{ titulo: 'Gastos casa', texto: 'Hay un movimiento nuevo.' }];
    return Promise.all(lista.map(function (a) {
      return self.registration.showNotification(String(a.titulo || 'Gastos casa'), { body: String(a.texto || ''), icon: 'icono-192.png', badge: 'icono-192.png' });
    }));
  }));
});
self.addEventListener('notificationclick', function (ev) {
  ev.notification.close();
  ev.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) if ('focus' in cs[i]) { cs[i].postMessage({ abrir: 'registro' }); return cs[i].focus(); }
    return self.clients.openWindow('./?registro=1');
  }));
});
