/* Service Worker: cache offline com atualização em segundo plano.
   Ao alterar qualquer arquivo do app, aumente o número da versão abaixo. */
const VERSAO = 'brt-consulta-v22';

const ARQUIVOS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json'
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(VERSAO)
      .then((cache) => cache.addAll(ARQUIVOS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((chaves) => Promise.all(
        chaves.filter((c) => c !== VERSAO).map((c) => caches.delete(c))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evento) => {
  const req = evento.request;
  const url = new URL(req.url);

  // O Service Worker só cuida de arquivos GET do PRÓPRIO site (cache offline).
  // Qualquer outra requisição NÃO passa por aqui: o navegador faz a chamada normal na rede.
  // Isso inclui a API do Google Gemini (generativelanguage.googleapis.com), outros domínios e todo POST.
  if (url.hostname.endsWith('googleapis.com')) return;
  if (url.origin !== self.location.origin) return;
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return;
  if (req.method !== 'GET') return;

  evento.respondWith(
    caches.match(req, { ignoreSearch: true }).then((emCache) => {
      const rede = fetch(req)
        .then((resp) => {
          if (resp && resp.status === 200) {
            const copia = resp.clone();
            caches.open(VERSAO).then((cache) => cache.put(req, copia));
          }
          return resp;
        })
        .catch(() => null);

      if (emCache) {
        // Responde na hora pelo cache e atualiza em segundo plano
        evento.waitUntil(rede);
        return emCache;
      }

      return rede.then((resp) => {
        if (resp) return resp;
        // Sem rede e sem cache: se for navegação, devolve a página principal
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 503, statusText: 'Offline' });
      });
    })
  );
});
