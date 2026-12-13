// Service worker for the installed app (manifest.json). Network first: when online every
// file comes from the site as usual, so a deploy is picked up on the next load and the
// viewer and the character packs never get out of step. A copy of each file is kept, and
// used only when the network fails (offline). Replays fetched from other sites are not
// touched.
const CACHE = "sandberts-space";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok && res.type === "basic") {
        const copy = res.clone();
        e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy)));
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || Promise.reject(new Error("offline"))))
  );
});
