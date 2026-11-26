// Troque o número da versão sempre que alterar algum arquivo do app,
// para o celular baixar a versão nova.
const CACHE = 'metas-v2';
const ARQUIVOS = [
  './',
  'index.html',
  'manifest.json',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(chaves.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Abre rápido pelo cache (funciona offline) e atualiza o cache em segundo plano.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const guardado = await cache.match(e.request, { ignoreSearch: true });
      const rede = fetch(e.request)
        .then((r) => {
          if (r && r.ok && new URL(e.request.url).origin === self.location.origin) {
            cache.put(e.request, r.clone());
          }
          return r;
        })
        .catch(() => guardado);
      return guardado || rede;
    })
  );
});
