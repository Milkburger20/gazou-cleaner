// Keeps the app on the device so it works offline.
// The app shell is refreshed with each new version; models are kept across versions.
const SHELL='shell-202612171431',MODELS='models-v1';
const shell=["./","./index.html","./manifest.webmanifest","./lib/tf.min.js","./icons/icon-192.png","./icons/icon-512.png","./icons/apple-touch-icon.png","./icons/favicon-32.png"];
const core=["./models/esrgan-slim-x2.json","./models/esrgan-slim-x4.json","./models/esrgan-medium-x2.json","./models/esrgan-medium-x4.json"];
self.addEventListener('install',e=>{e.waitUntil((async()=>{
 await (await caches.open(SHELL)).addAll(shell);
 const m=await caches.open(MODELS);
 for(const u of core)if(!(await m.match(u)))await m.add(u);
 await self.skipWaiting();
})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==SHELL&&k!==MODELS)await caches.delete(k);
 await self.clients.claim();
})())});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin)return;
 if(r.mode==='navigate'){ // newest page when online, the kept copy when not
  e.respondWith((async()=>{
   try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),4000);const res=await fetch(r,{signal:ctl.signal});clearTimeout(t);if(res.ok)(await caches.open(SHELL)).put('./index.html',res.clone());return res}
   catch(_){return (await caches.match('./index.html'))||Response.error()}
  })());return;
 }
 const isModel=u.pathname.includes('/models/');
 e.respondWith((async()=>{
  const hit=await caches.match(r,{ignoreSearch:true});if(hit)return hit;
  const res=await fetch(r);
  if(res.ok)(await caches.open(isModel?MODELS:SHELL)).put(r,res.clone());
  return res;
 })());
});
