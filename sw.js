const C = 'arcanos-170edcf34f', ARQUIVOS = ["./","./assets/alegreya-sans-latin-400-normal-8v6QDuOr.woff2","./assets/alegreya-sans-latin-500-normal-C8RXoljA.woff2","./assets/alegreya-sans-latin-700-normal-C1A0Anck.woff2","./assets/eb-garamond-latin-wght-italic-Bn9fGtjd.woff2","./assets/eb-garamond-latin-wght-normal-SzrJ8xPA.woff2","./assets/im-fell-dw-pica-latin-400-italic-DK2J8txi.woff2","./assets/im-fell-dw-pica-latin-400-normal-_SmyYkuH.woff2","./assets/im-fell-dw-pica-sc-latin-400-normal-BSPD-wl_.woff2","./icone-180.png","./icone-192.png","./icone-512.png","./icone.svg","./manifest.webmanifest","./pacote-a7adc00ebf.bin","./portao-8476be0d54.js"];
// Hospedagem que responde com Vary: Origin faria o navegador ignorar a copia guardada
const V = { ignoreVary: true };
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('arcanos-') && k !== C) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Pagina: rede primeiro, para receber versoes novas. Resto: nomes com hash, cache primeiro.
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('./', V)));
  else e.respondWith(caches.match(e.request, V).then(r => r ?? fetch(e.request))); });
