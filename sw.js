/* Service worker: guarda la app para que funcione sin conexión.
   tools/build.py completa la versión y la lista; al publicar archivos nuevos se actualiza solo. */
const PREFIX = "consultas-fiba-";
const CACHE = PREFIX + "0fef037906";
const FILES = ["index.html", "manifest.webmanifest", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-192.png", "icons/maskable-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE)
    .then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // las llamadas a la IA (otro dominio) van directo a la red
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const home = request.mode === "navigate" && /\/(index\.html)?$/.test(url.pathname);
  event.respondWith(caches.open(CACHE)
    .then((cache) => cache.match(home ? "index.html" : request, { ignoreSearch: true }))
    .then((saved) => saved || fetch(request)));
});
