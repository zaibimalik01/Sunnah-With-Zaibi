const C='sunnah-with-zaibi-v15';
const FILES=['./','./index.html','./style.css','./script.js','./data.js','./manifest.json','./icon.svg','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>Promise.allSettled(FILES.map(u=>
    fetch(u,{cache:'reload'}).then(r=>{if(r&&r.ok)return c.put(u,r);}).catch(()=>{})
  ))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('sunnah-with-zaibi-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(
    fetch(e.request).then(res=>{
      if(res&&res.ok){const copy=res.clone();caches.open(C).then(c=>c.put(e.request,copy)).catch(()=>{});}
      return res;
    }).catch(async()=>{
      const cached=await caches.match(e.request,{ignoreSearch:true});
      if(cached)return cached;
      if(e.request.mode==='navigate'){
        return (await caches.match('./index.html'))||(await caches.match('./'))||Response.error();
      }
      return Response.error();
    })
  );
});
