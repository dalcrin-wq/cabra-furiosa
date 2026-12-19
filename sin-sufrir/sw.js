const CACHE = "sin-sufrir-v1";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-512-maskable.png", "apple-touch-icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("sin-sufrir-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
 if(e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
 e.respondWith(fetch(e.request).then(async r => { if(r.ok){try{const c=await caches.open(CACHE);await c.put(e.request,r.clone());}catch(e){}}return r; }).catch(async () => (await caches.match(e.request)) || (e.request.mode === "navigate" ? await caches.match("index.html") : null) || Response.error()));
});
