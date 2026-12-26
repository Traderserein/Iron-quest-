// Hybrid Trail 27, mode hors connexion.
// La page : réseau d'abord (3 s maximum), sinon la copie gardée sur le téléphone.
// Icônes et polices : copie d'abord. Changer le numéro de version à chaque nouvelle icône ou police.
const CACHE='ht27-v1';
const SHELL=['./','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png',
  './fonts/barlow-condensed-500.woff2','./fonts/barlow-condensed-600.woff2','./fonts/barlow-condensed-700.woff2',
  './fonts/barlow-400.woff2','./fonts/barlow-500.woff2','./fonts/barlow-600.woff2'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>fetch(u,{cache:'reload'}).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ht27-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){
    const fresh=fetch(r.url,{cache:'no-store',credentials:'same-origin'}).then(async res=>{
      if(!res.ok)throw new Error(res.status);
      const page=res.redirected?new Response(await res.blob(),{headers:res.headers}):res;
      await (await caches.open(CACHE)).put('./',page.clone());
      return page;
    });
    e.waitUntil(fresh.catch(()=>{}));
    e.respondWith(caches.open(CACHE).then(c=>c.match('./')).then(kept=>kept?Promise.race([fresh.catch(()=>kept),new Promise(ok=>setTimeout(()=>ok(kept),3000))]):fresh));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async c=>{
    const kept=await c.match(r);if(kept)return kept;
    const res=await fetch(r);if(res.ok)c.put(r,res.clone());return res;
  }));
});
