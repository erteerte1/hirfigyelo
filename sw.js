/* Hírfigyelő – minimális service worker (a telepíthetőséghez kell); semmit nem tárol, mindent a hálózatról kér. */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function () { /* a böngésző alapértelmezett hálózati kérése */ });
