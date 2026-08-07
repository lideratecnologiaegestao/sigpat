// SIGPAT — service worker mínimo (habilita instalação como PWA)
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {}); // passthrough (offline avançado na Fase 4)
