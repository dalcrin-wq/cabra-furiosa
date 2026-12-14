const CACHE = 'cf-lab-shell-1';
const ROOT = self.registration.scope;
const files = ['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(f=>new URL(f,ROOT).href);
self.addEventListener('install', e=>e.waitUntil((async()=>{
 const records=await Promise.all(files.map(async url=>{
   const r=await fetch(url,{cache:'reload'});
   if(!r.ok||!r.url.startsWith(ROOT))throw Error('LAB unavailable');
   return [url,r];
 }));
 const c=await caches.open(CACHE);
 await Promise.all(records.map(([u,r])=>c.put(u,r)));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('cf-lab-shell-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const q=e.request;
 if(q.method!=='GET'||!q.url.startsWith(ROOT))return;
 const url=new URL(q.url);url.search='';
 if(!files.includes(url.href))return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  try{
   const r=await fetch(q,{cache:'no-cache'});
   if(r.ok&&r.url.startsWith(ROOT)){try{await c.put(url.href,r.clone())}catch{}return r}
   return (await c.match(url.href))||r;
  }catch{return (await c.match(url.href))||Response.error()}
 })());
});
