const CACHE_NAME = "dogtrainer-cache-v1";
const ASSETS = [
    "index.html",
    "app.js",
    "manifest.json",
    "icon-192.png",
    "icon-512.png",
    "reward1.mp3",
    "reward2.mp3",
    "reward3.mp3"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS.filter(Boolean)))
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
        )
    );
});

self.addEventListener("fetch", event => {
    event.respondWith(
        caches.match(event.request).then(res => res || fetch(event.request))
    );
});
