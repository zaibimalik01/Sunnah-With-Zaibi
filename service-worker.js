const C='sunnah-with-zaibi-v48';
const FILES=['./','./index.html','./fonts.css?v=45','./style.css?v=45','./script.js?v=45','./prayer.js?v=45','./data.js?v=45','./translations.js?v=45','./extra-data.js?v=45','./quran-full-1.js?v=45','./quran-full-2.js?v=45','./quran-full-3.js?v=45','./quran-full-4.js?v=45','./quran-full-5.js?v=45','./quran-full-6.js?v=45','./quran-full-7.js?v=45','./add-hadith.js?v=45','./add-general.js?v=45','./languages.js?v=45','./islam-expand.js?v=45','./manifest.json','./icon.svg','./icon-192.png','./icon-512.png','./icon-maskable-512.png',
'https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Manrope:wght@400;600;700;800&family=Noto+Nastaliq+Urdu:wght@400;600;700&family=Noto+Sans+KR:wght@400;700&display=swap','https://cdn.jsdelivr.net/npm/jameel-noori/fonts/jameel-noori-nastaleeq4.woff2'];
const AYAT=[[2,255],[13,28],[94,6],[65,3],[40,60],[14,7],[2,152]];
const QKEYS=['urdu_junagarhi','english_rwwad','korean_rwwad'];
const API_FILES=[];
QKEYS.forEach(k=>AYAT.forEach(([s,a])=>API_FILES.push(`https://quranenc.com/api/v1/translation/aya/${k}/${s}/${a}`)));
API_FILES.push('https://hadeethenc.com/api/v1/hadeeths/one?language=ur&id=4560');
API_FILES.push('https://hadeethenc.com/api/v1/hadeeths/one?language=en&id=4560');
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>Promise.allSettled(FILES.concat(API_FILES).map(u=>
    fetch(u,{cache:'reload'}).then(r=>{if(r&&r.ok)return c.put(u,r);}).catch(()=>{})
  ))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('sunnah-with-zaibi-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const isTilawat=e.request.url.includes('cdn.islamic.network');
  if(isTilawat){e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(cc=>cc.put(e.request,cp)).catch(()=>{});}return r;})));return;}
  const isApi=e.request.url.includes('quranenc.com/api/')||e.request.url.includes('hadeethenc.com/api/');
  if(isApi){
    e.respondWith(caches.match(e.request).then(cached=>{
      const net=fetch(e.request).then(res=>{
        if(res&&res.ok){const copy=res.clone();caches.open(C).then(c=>c.put(e.request,copy)).catch(()=>{});}
        return res;
      }).catch(()=>cached||Response.error());
      return cached||net;
    }));
    return;
  }
  /* Same-origin files hamesha network se fresh (HTTP cache bypass),
     taake phone puranay buttons/code par atka na rahe. Offline par cache. */
  const fresh=e.request.url.startsWith(self.location.origin)
    ? fetch(e.request,{cache:'no-cache'}) : fetch(e.request);
  e.respondWith(
    fresh.then(res=>{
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
