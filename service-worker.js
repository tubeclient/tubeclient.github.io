// OneSignal push (v16). Çevrimdışıyken CDN'e ulaşılamazsa SW'nin kurulumu bozulmasın.
try { importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js"); } catch (e) {}

const CACHE_NAME = "tube-pwa-v40";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./kedi-evi/index.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    // Önceki sürümden cache kalmışsa bu bir güncellemedir (ilk kurulumda yoktur).
    const isUpdate = keys.some((key) => key !== CACHE_NAME);
    await Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)));
    await self.clients.claim();
    if (isUpdate) {
      try {
        await self.registration.showNotification("Tube 2.7 hazır", {
          body: "Yeni sürüm yüklendi. Dokunarak güncelle.",
          icon: "./icons/icon-192.png",
          badge: "./icons/icon-192.png",
          tag: "tube-update-2.7",
          data: { tubeLocal: true, url: self.registration.scope + "?upd=2.7" }
        });
      } catch (e) {
        // Bildirim izni yoksa sessizce geç; uygulama içi bildirim yine görünür.
      }
    }
  })());
});

self.addEventListener("notificationclick", (event) => {
  // OneSignal bildirimlerini OneSignal yönetir; burada sadece Tube'un yerel güncelleme bildirimi.
  if (!(event.notification.data && event.notification.data.tubeLocal)) return;
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || self.registration.scope;
  event.waitUntil((async () => {
    const list = await clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of list) {
      if ("navigate" in client) {
        await client.focus();
        await client.navigate(url);
        return;
      }
    }
    await clients.openWindow(url);
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => {
        if (cached) return cached;
        if (request.mode === "navigate") return caches.match("./index.html");
        return Response.error();
      }))
  );
});
