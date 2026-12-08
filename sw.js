/* موفق: الشبكة أولاً (التحديثات تظهر مباشرة)، والنسخة المخزنة عند انقطاع الإنترنت */
const CACHE="mowafaq-v5";
const CORE=["./","index.html","courses.js","site.js","pages.css","login.html","signup.html","about.html","manifest.json","icon-192.png","icon-512.png","logo.svg"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x!=="mw-state").map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);
 // طلبات الخادم والمواقع الخارجية لا تُخزَّن
 if(r.method!=="GET"||u.origin!==location.origin||u.pathname.endsWith("admin.html"))return;
 e.respondWith(fetch(r,{cache:"no-cache"}).then(res=>{if(res.ok){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)))}return res})
  .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):Response.error()))))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(L=>L.length?L[0].focus():clients.openWindow("index.html#dhikr")))});
// تذكير الأذكار في الخلفية (حيث يدعمه المتصفح)
self.addEventListener("periodicsync",e=>{if(e.tag==="nw-adhkar")e.waitUntil(remind())});
async function remind(){const d=new Date(),h=d.getHours(),p=h>=4&&h<12?"الصباح":h>=15?"المساء":null;if(!p||Notification.permission!=="granted")return;
 const c=await caches.open("mw-state"),key="rem-"+d.toDateString().replace(/ /g,"-")+"-"+(h<12?"m":"e");if(await c.match(key))return;await c.put(key,new Response("1"));
 await self.registration.showNotification("موفق",{body:"حان وقت أذكار "+p,icon:"icon-192.png",tag:"nw-adhkar",lang:"ar",dir:"rtl"})}
