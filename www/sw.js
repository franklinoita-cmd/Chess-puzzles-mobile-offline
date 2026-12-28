// Uses the newest files when online and the saved copy when offline.
const V='ocp-v6';
const set=s=>['w','b'].flatMap(c=>[...'KQRBNP'].map(t=>`pieces/${s}/${c}${t}.svg`));
// Install fails only if a required file is missing.
const REQUIRED=['./','index.html','chess.js','puzzles.json','openings.json','openings.js','stats.js','account.js','manifest.webmanifest',...set('cburnett')];
const OPTIONAL=['icon-192.png','icon-512.png','sounds/move.ogg','sounds/capture.ogg','engine/boot.js','engine/stockfish-19-lite-single.js','engine/stockfish-19-lite-single.wasm',...set('california'),...set('staunty')];
const fresh=f=>new Request(f,{cache:'reload'});
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(async c=>{
  await c.addAll(REQUIRED.map(fresh));
  await Promise.allSettled(OPTIONAL.map(f=>c.add(fresh(f))));
  await self.skipWaiting();
})));
// Reports how many files are still missing, retrying each one first.
self.addEventListener('message',e=>{
  if(e.data!=='check')return;
  e.waitUntil(caches.open(V).then(async c=>{
    const r=await Promise.allSettled([...REQUIRED,...OPTIONAL].map(async f=>{if(!await c.match(f))await c.add(fresh(f))}));
    e.ports[0].postMessage(r.filter(x=>x.status==='rejected').length);
  }));
});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ocp-')&&k!==V).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  if(new URL(e.request.url).origin!==location.origin)return;
  // The engine never changes, so use the saved copy first to save data.
  if(e.request.url.includes('/engine/'))return e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true});if(hit)return hit;
    const r=await fetch(e.request);if(r.status===200)c.put(e.request,r.clone());return r;
  }));
  e.respondWith(fetch(e.request).then(r=>{
    if(r.status===200){const copy=r.clone();caches.open(V).then(c=>c.put(e.request,copy))}
    return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
