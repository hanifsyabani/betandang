/// <reference lib="webworker" />

// Injected by scripts/pwa.ts for this release only.
declare const offline: { files: string[]; paths: string[] };
declare const version: string;

const worker = globalThis as unknown as ServiceWorkerGlobalScope;
const prefix = "betandang-public-";
const cacheName = prefix + version;
const files = new Set(offline.files);
const paths = new Set(offline.paths);

worker.addEventListener("install", (event) => {
  // addAll commits the complete snapshot or nothing. Keep the active build on failure.
  const requests = offline.files.map((path) => new Request(path, { cache: "no-cache", credentials: "omit" }));
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(requests)));
});

worker.addEventListener("activate", (event) => {
  // Let the previous worker finish serving open tabs, including forms in progress.
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(prefix) && key !== cacheName).map((key) => caches.delete(key)));
    await worker.clients.claim();
  })());
});

worker.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("Authorization") || request.headers.has("Range")) return;
  const url = new URL(request.url);
  if (url.origin !== worker.location.origin) return;

  const path = url.pathname.replace(/\/+$/, "") || "/";
  const isPage = request.mode === "navigate" && paths.has(path);
  if (!isPage && (url.search || !files.has(url.pathname))) return;

  // Only read known public build files. Never store navigations, API responses or form data.
  const key = isPage ? "/index.html" : url.pathname;
  event.respondWith((async () => {
    const cached = await caches.match(key, { cacheName });
    return cached ?? fetch(request);
  })());
});
