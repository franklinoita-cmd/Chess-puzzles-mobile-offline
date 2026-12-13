// Uses the newest files when online and the saved copy when offline.
const V='ocp-v2';
const FILES=['./','index.html','chess.js','puzzles.json','manifest.webmanifest','icon-192.png','icon-512.png','sounds/move.ogg','sounds/capture.ogg',
  ...['cburnett','california','staunty'].flatMap(s=>['w','b'].flatMap(c=>[...'KQRBNP'].map(t=>`pieces/${s}/${c}${t}.svg`)))];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ocp-')&&k!==V).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  if(new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{
    if(r.status===200){const copy=r.clone();caches.open(V).then(c=>c.put(e.request,copy))}
    return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
