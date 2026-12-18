/* ClockMyLoad service worker
   - Pages (/, /index.html, navigations): network-first, so GitHub Pages updates
     show immediately when online; falls back to the cached page when offline.
   - App shell assets (icons, manifest): cache-first, refreshed in the background.
   - Everything else (fonts, etc.): network, with cache fallback if offline. */
"use strict";

var VERSION = "v1";
var CACHE = "clockmyload-" + VERSION;
var PAGE = "/index.html";
var PRECACHE = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/apple-touch-icon.png",
  "/icon-192.png",
  "/icon-512.png"
];
var SHELL = ["/manifest.webmanifest", "/apple-touch-icon.png", "/icon-192.png", "/icon-512.png"];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(PRECACHE.map(function (url) {
        return fetch(new Request(url, { cache: "reload" })).then(function (res) {
          if (res && res.ok) return cache.put(url, res);
        }).catch(function () { /* offline during install: filled in on first fetch */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf("clockmyload-") === 0 && k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function isPage(request, url) {
  if (request.mode === "navigate") return true;
  return url.pathname === "/" || url.pathname === "/index.html";
}

function networkFirst(request) {
  return fetch(request).then(function (res) {
    if (res && res.ok && res.type === "basic") {
      var copy = res.clone();
      caches.open(CACHE).then(function (cache) {
        cache.put(PAGE, copy.clone());
        cache.put("/", copy);
      });
    }
    return res;
  }).catch(function () {
    return caches.match(PAGE).then(function (hit) {
      return hit || caches.match("/");
    }).then(function (hit) {
      return hit || new Response(
        "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><title>ClockMyLoad offline</title>" +
        "<body style='background:#14171b;color:#f2f3f0;font-family:sans-serif;padding:40px;text-align:center'>" +
        "<h1 style='color:#f59e0b'>ClockMyLoad</h1><p>You're offline and this page hasn't been saved yet. Reconnect once and it will work at the dock.</p>",
        { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
      );
    });
  });
}

function cacheFirst(request) {
  return caches.match(request, { ignoreSearch: true }).then(function (hit) {
    var refresh = fetch(request).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
      }
      return res;
    }).catch(function () { return hit; });
    return hit || refresh;
  });
}

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;
  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // fonts etc. go straight to the network

  if (isPage(request, url)) {
    event.respondWith(networkFirst(request));
    return;
  }
  if (SHELL.indexOf(url.pathname) !== -1) {
    event.respondWith(cacheFirst(request));
    return;
  }
  event.respondWith(
    fetch(request).then(function (res) {
      if (res && res.ok && res.type === "basic") {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
      }
      return res;
    }).catch(function () { return caches.match(request); })
  );
});
