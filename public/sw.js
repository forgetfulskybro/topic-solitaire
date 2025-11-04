const CACHE_NAME = "topic-solitaire-v3";
const urlsToCache = [
  "/",
  "/manifest.json",
  "/screenshot-mobile.png",
  "/screenshot-desktop.png",
  "/topicSolitaire.png",
  "/cardBack.png",
  "/crownGold.png",
  "/crown.png",
  "/chevron.svg",
];

const isLocalhost =
  self.location.hostname === "localhost" ||
  self.location.hostname === "127.0.0.1" ||
  self.location.port === "3000";

self.addEventListener("install", (event) => {
  if (isLocalhost) {
    return;
  }

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache))
  );
});

self.addEventListener("fetch", (event) => {
  if (!event.request.url.startsWith(self.location.origin)) {
    return;
  }

  if (event.request.url.includes("/_next/static/")) {
    event.respondWith(fetch(event.request));
    return;
  }

  if (isLocalhost) {
    event.respondWith(fetch(event.request));
    return;
  }

  const acceptHeader = event.request.headers.get("accept") || "";
  const isNavigation =
    event.request.mode === "navigate" || acceptHeader.includes("text/html");

  if (isNavigation) {
    event.respondWith(
      fetch(event.request)
        .then((fetchResponse) => fetchResponse)
        .catch(() => caches.match("/"))
    );
    return;
  }

  event.respondWith(
    caches
      .match(event.request)
      .then((response) => {
        if (response) return response;

        return fetch(event.request).then((fetchResponse) => {
          if (
            !fetchResponse ||
            fetchResponse.status !== 200 ||
            fetchResponse.type !== "basic"
          ) {
            return fetchResponse;
          }

          const responseToCache = fetchResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            const accept = event.request.headers.get("accept") || "";
            if (
              !accept.includes("text/html") &&
              event.request.method === "GET"
            ) {
              cache.put(event.request, responseToCache);
            }
          });

          return fetchResponse;
        });
      })
      .catch(() => {
        if (event.request.destination === "document") {
          return caches.match("/");
        }
      })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
