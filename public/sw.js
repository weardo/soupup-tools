const CACHE_NAME = "soupup-tools-v7";
const PRECACHE = [
  "/",
  "/styles.css",
  "/icon.svg",
  "/manifest.webmanifest",
  "/js/app.js",
  "/js/ai-models.js",
  "/js/tool-medical.js",
  "/js/tool-ocr.js",
  "/js/tool-transcribe.js",
  "/js/tool-docsearch.js",
  "/js/tool-audioclean.js",
  "/js/tool-chromakey.js",
  "/js/tool-photo.js",
  "/js/tool-redact.js",
  "/js/tool-pdf.js",
  "/js/tool-bgremove.js",
  "/js/tool-convert.js",
  "/js/tool-media.js",
  "/js/tool-carousel.js",
  "/js/tool-qr.js",
  "/js/tool-audio.js",
  "/js/tool-invoice.js",
  "/js/tool-seller.js",
  "/js/tool-recorder.js",
  "/js/tool-data.js",
  "/js/tool-emi.js",
  "/js/tool-salary.js",
  "/js/tool-share.js",
  "/js/tool-date.js",
  "/js/tool-gpa.js",
  "/js/tool-countdown.js",
  "/js/tool-timer.js",
  "/js/tool-password.js",
  "/js/tool-notepad.js",
  "/js/tool-tictactoe.js",
  "/vendor/pdf-lib.min.js",
  "/vendor/pdf.min.mjs",
  "/vendor/pdf.worker.min.mjs",
  "/vendor/jsQR.js",
  "/vendor/qrcode.js",
  "/vendor/jszip.min.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    event.respondWith(fetch(event.request).catch(() => caches.match("/")));
    return;
  }

  if (url.pathname.startsWith("/vendor/")) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((resp) => {
          if (resp && resp.status === 200) {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
          }
          return resp;
        });
      })
    );
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.status === 200) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
        }
        return resp;
      })
      .catch(() => caches.match(event.request))
  );
});
