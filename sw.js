// Simpan app dalam telefon supaya boleh dibuka tanpa internet. Versi baru ambil alih sendiri.
const V='mz-5925161515',F=['./','kira.js','bahasa.js','nacl.js','kod.js','lesen.js','logo.png','inter.woff2','grotesk.woff2','manifest.json','ikon-180.png'];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mz-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
