// Basit önbellek: önce ağ, bağlantı yoksa son kopya
const C='mw-erp-v7';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(C).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r)))});
// Bildirime dokununca uygulamayı öne getir ve ilgili sayfayı aç
self.addEventListener('notificationclick',e=>{e.notification.close();const r=(e.notification.data||{}).route||'';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus'in c){c.postMessage({route:r});return c.focus()}}
    return self.clients.openWindow('./'+(r?'#'+r.split(':')[0]:''))}))});
