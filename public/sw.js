const V='sfy1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(['/','/manifest.json','/icon-192.png'])));self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.pathname.startsWith('/api'))return;
e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(u.pathname.endsWith('.jpg')){const c=n.clone();caches.open(V).then(x=>x.put(e.request,c))}return n}).catch(()=>caches.match('/'))))});
