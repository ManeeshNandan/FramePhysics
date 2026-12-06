const scope=new URL(self.registration.scope);
const prefix='framephysics:'+scope.pathname+':';
const CACHE=prefix+'1.0.0-rc.2';
const ASSETS=["./index.html","./style.css","./app.js","./optics.js","./exposure.js","./geometry.js","./scene3d.js","./equipment.js","./equipment-ui.js","./advanced.js","./macro-ui.js","./cinema.js","./cinema-ui.js","./academy.js","./academy-ui.js","./projects.js","./projects-ui.js","./offline.js","./manifest.webmanifest","./icon.svg"];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(p=>new Request(new URL(p,scope),{cache:'reload'})))))});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==CACHE)await caches.delete(name);await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const shell=new URL('./index.html',scope);
 if(req.mode==='navigate'&&(url.pathname===scope.pathname||url.pathname===shell.pathname)){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(shell)||fetch(req)})());return;
 }
 if(ASSETS.some(p=>new URL(p,scope).href===url.href))event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(req)||fetch(req)})());
});

self.addEventListener('message',event=>{if(event.data?.type==='FRAMEPHYSICS_ACTIVATE')event.waitUntil(self.skipWaiting())});
