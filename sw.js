const prefix = "fondue-mas:" + self.registration.scope + ":";
const version = prefix + "v1";
const files = [
  "./",
  "index.html",
  "app.js",
  "style.css",
  "songs.js",
  "manifest.webmanifest",
  "assets/qrcode.js",
  "assets/philly.webp",
  ...[180, 192, 512].map((size) => "assets/icon-" + size + ".png"),
  ...["lobster", "fraunces", "nunito-sans"].map(
    (font) => "assets/fonts/" + font + ".woff2",
  ),
  ...[
    "angel",
    "bells",
    "bus",
    "candle",
    "church",
    "holly",
    "pot",
    "star",
    "wreath",
  ].map((icon) => "assets/icons/" + icon + ".webp"),
];
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(version)
      .then((cache) =>
        cache.addAll(
          files.map((file) => new Request(file, { cache: "reload" })),
        ),
      ),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith(prefix) && name !== version)
          await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope))
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(version);
      return (await cache.match(req, { ignoreSearch: true })) || fetch(req);
    })(),
  );
});
