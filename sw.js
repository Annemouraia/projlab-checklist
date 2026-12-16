/* Checklist de frota — Projlab
   Rede primeiro: sempre busca a versão nova; a cópia guardada só entra
   quando está sem internet. Banco de dados (Supabase) e bibliotecas de
   fora (CDN) nunca ficam guardados aqui. */
var CACHE = "checklist-projlab-v18";
var ARQUIVOS = [
  "./",
  "./index.html",
  "./manifest-v4.webmanifest",
  "./icon-192-v4.png",
  "./icon-512-v4.png",
  "./apple-touch-icon-v4.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ARQUIVOS).catch(function () {});
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (nomes) {
      return Promise.all(nomes.map(function (nome) {
        return nome === CACHE ? null : caches.delete(nome);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase/CDN: direto, sem cache
  event.respondWith(
    fetch(req).then(function (resp) {
      var copia = resp.clone();
      caches.open(CACHE).then(function (cache) { cache.put(req, copia); });
      return resp;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true });
    })
  );
});
