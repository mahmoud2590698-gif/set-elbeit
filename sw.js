// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + 'fadf92f0a18bfae9';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const PRECACHE = [
  ...[["./assets/Activities-DGJr_ldH.js","./assets/Brief-CYLVakqK.js","./assets/CalendarTools-1GUafIhB.js","./assets/CareReview-BgYEboci.js","./assets/Catalogs-BwPsSEsx.js","./assets/Checkup-BwqL-per.js","./assets/Daily-nQbj4wDD.js","./assets/EarlyYears-CHJXJRPl.js","./assets/Exchange-B2l58VXH.js","./assets/Expenses-kybQfONe.js","./assets/Family-CSLwHEyd.js","./assets/FamilyBudget-BVPXGZPu.js","./assets/FamilyReading-DVsmYTJy.js","./assets/FamilyRoom-D0E5PmCi.js","./assets/FamilyShelf-C5i2lLwl.js","./assets/FoodGuide-BbYJNd4T.js","./assets/Garden-CYvNVZus.js","./assets/HealthShelf-BBXaA-YW.js","./assets/HomeCare-DYBoiz_d.js","./assets/HomeTrips-Dwjky0Wo.js","./assets/Household-CX52Dohi.js","./assets/Illustrations-BQT0GbMI.js","./assets/KidGuides-BYlo9nkc.js","./assets/Kitchen-Djm_r3xq.js","./assets/Learning-FFQuLvzT.js","./assets/Legal-Cq7kUhOI.js","./assets/Library-CpAPBO8z.js","./assets/MarketYear-ChYy3-gG.js","./assets/MediaPanel--sxMrfzz.js","./assets/MiniSaasPanel-Cb-EfCRd.js","./assets/Movement-BFzAgQEm.js","./assets/Nearby-CDeDvRqh.js","./assets/Notebook-B5Gf1cAY.js","./assets/OfficialGuides-R-zidSLI.js","./assets/Paper-DH1GFkFi.js","./assets/Paperwork-GFfQheBr.js","./assets/PhotoReader-r4Fs0m8S.js","./assets/Plan-Cl2Jeq2Y.js","./assets/Planner-CNMDROcl.js","./assets/Plans-DXcnbC4B.js","./assets/PlayBox-Bp7pTzQo.js","./assets/Practical-kLOxBU0N.js","./assets/PriceDesk-CUZbROVX.js","./assets/Pricing-B6n8rBu3.js","./assets/Readings-DW_skNHN.js","./assets/RecipeImport-BbslvwUj.js","./assets/RecurringList-Dw7hK__z.js","./assets/Reminders-BeBEmg7N.js","./assets/Samples-B963aaBs.js","./assets/ScalarForm-CLeDX9bE.js","./assets/Specialists-CpUf2D1r.js","./assets/Storybook-DEm2uD8p.js","./assets/ToolPage-wMZgxHOv.js","./assets/TripShare-sG2FlHUU.js","./assets/UtilityDesk-D9GWj_Xq.js","./assets/Validation-X5KnJkYO.js","./assets/Vision-C5XWi0nI.js","./assets/WeddingAlbum-BWlISBjt.js","./assets/Wholesale-BCWbvuzq.js","./assets/Workshop-BOX3coDG.js","./assets/catalogue-data-BkgZvuTu.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-AZxGEAm5.css","./assets/index-jB-4H7pr.js","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-DBPjW5PJ.js","./assets/shelf-CTZbDM3j.js","./assets/tool-definitions-D9S_pLdh.js","./assets/tool-engine-DEjyAqSx.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Bvlcdvno.js","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/worker.js"]].flat(),
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k!==SHELL_CACHE && k!==RUNTIME_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (!url.href.startsWith(self.registration.scope) || url.pathname.includes('/api/')) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (!res.ok) return caches.open(SHELL_CACHE).then(c => c.match('./index.html')).then(cached => cached || res);
          return res;
        })
        .catch(() => caches.open(SHELL_CACHE).then(c => c.match('./index.html')))
    );
    return;
  }

  // Only build-owned public files may ignore Vary. Vite's Origin header
  // differs between installation and browser module requests.
  event.respondWith(
    caches.open(SHELL_CACHE).then(c=>c.match(req,{ignoreVary:true})).then(hit=>hit||caches.open(RUNTIME_CACHE).then(c=>c.match(req))).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res.status === 200 && ['image','font','style','script'].includes(req.destination) && !/no-store|private/i.test(res.headers.get('Cache-Control')||'')) {
          const copy = res.clone();
          caches.open(RUNTIME_CACHE).then(cache => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});


self.addEventListener('notificationclick', event => {
  const id=Number(event.notification.data?.tool);
  event.notification.close();
  if (!Number.isInteger(id)||id<1||id>1021) return;
  const target=new URL('./#/tool/'+id,self.registration.scope);
  event.waitUntil((async()=>{
    const clients=await self.clients.matchAll({type:'window'});
    const existing=clients.find(c=>c.url.startsWith(self.registration.scope));
    if(existing) {
      await existing.focus();
      existing.postMessage({type:'seb-open-reminder',id});
    } else await self.clients.openWindow(target.href);
  })());
});
