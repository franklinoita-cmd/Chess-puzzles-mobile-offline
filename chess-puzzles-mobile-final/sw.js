// Uses the newest files when online and the saved copy when offline.
const V='ocp-v3';
const FILES=['./','index.html','chess.js','puzzles.json','manifest.webmanifest','icon-192.png','icon-512.png','sounds/move.ogg','sounds/capture.ogg','engine/stockfish-19-lite-single.js','engine/stockfish-19-lite-single.wasm',
  ...['cburnett','california','staunty'].flatMap(s=>['w','b'].flatMap(c=>[...'KQRBNP'].map(t=>`pieces/${s}/${c}${t}.svg`)))];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ocp-')&&k!==V).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  if(new URL(e.request.url).origin!==location.origin)return;
  // The engine never changes, so use the saved copy first to save data.
  if(e.request.url.includes('/engine/'))return e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
  e.respondWith(fetch(e.request).then(r=>{
    if(r.status===200){const copy=r.clone();caches.open(V).then(c=>c.put(e.request,copy))}
    return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
