// Service worker do Checklist de frota — Projlab
// Rede primeiro (para pegar sempre a versão nova), cache como reserva offline.
var CACHE = "checklist-projlab-v10";
var ARQUIVOS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(ARQUIVOS); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (chaves) {
      return Promise.all(chaves.filter(function (c) { return c !== CACHE; }).map(function (c) { return caches.delete(c); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  // Banco de dados e CDN: sempre rede, nunca cache (dados de login/histórico).
  if (new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request).then(function (resposta) {
      var copia = resposta.clone();
      caches.open(CACHE).then(function (cache) { cache.put(event.request, copia); });
      return resposta;
    }).catch(function () {
      return caches.match(event.request).then(function (guardado) {
        return guardado || caches.match("./index.html");
      });
    })
  );
});
