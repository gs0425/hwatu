// 앱 파일을 폰에 저장해 두고 저장본으로 바로 열어요. 새 버전은 뒤에서 받아 두었다가 다음에 열 때 보여요.
const CACHE='hwatu-v2';
const FILES=['./','index.html','cards.webp','firebase-config.js','manifest.webmanifest','icon-192.png','icon-512.png'];
const FONTS=/^https:\/\/fonts\.(googleapis|gstatic)\.com$/;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.origin!==location.origin&&!FONTS.test(u.origin))return; // Firebase는 그대로 인터넷에서
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:u.origin===location.origin});
    const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r;});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit;}
    return net;
  }));
});
