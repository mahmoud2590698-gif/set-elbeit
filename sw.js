// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + 'a0e13839b5ec10a4';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const PRECACHE = [
  ...[["./assets/Activities-LxsYvgsz.js","./assets/Brief-Cqmmy71J.js","./assets/CalendarTools-Q4HL4jVn.js","./assets/CareReview-KrnKDKR7.js","./assets/Catalogs-DBk-Usga.js","./assets/Checkup-CZi6J4fZ.js","./assets/Daily-D77WqpER.js","./assets/EarlyYears--VZuWZBU.js","./assets/Exchange-CR9GrBL_.js","./assets/Expenses-3Hqggo2L.js","./assets/Family-kAaWSgXv.js","./assets/FamilyBudget-Coj0Khx-.js","./assets/FamilyReading-BIpiMvQi.js","./assets/FamilyRoom-BXMb1TiJ.js","./assets/FamilyShelf-BBNclJsO.js","./assets/FoodGuide-Ce44MEEM.js","./assets/Garden-CzuQu7Sf.js","./assets/HealthShelf-BBXaA-YW.js","./assets/HomeCare-BpXhhXPj.js","./assets/HomeTrips-CVfXyUA2.js","./assets/Household-4mjGsZYv.js","./assets/Illustrations-BQT0GbMI.js","./assets/KidGuides-DMwKIriU.js","./assets/Kitchen-R92jfkBG.js","./assets/Learning-BMYu4hty.js","./assets/Legal-C_zbT6yg.js","./assets/Library-awkskdTD.js","./assets/MarketYear-DD3bDau1.js","./assets/MediaPanel-e99YR1d2.js","./assets/MiniSaasPanel-uzyliuuJ.js","./assets/Movement-CyDQfvtn.js","./assets/Nearby-P67pGN78.js","./assets/Notebook-hlUF8PLP.js","./assets/OfficialGuides-R-zidSLI.js","./assets/Paper-BPSPhgeL.js","./assets/Paperwork-GFfQheBr.js","./assets/PhotoReader-7N9UKGje.js","./assets/Plan-Dc0gT9PG.js","./assets/Planner-K_1OH1s1.js","./assets/Plans-BIUk3tEy.js","./assets/PlayBox-DBLRjbrg.js","./assets/Practical-DFsMgOXS.js","./assets/PriceDesk-Bo0EwvWD.js","./assets/Pricing-B7q5U9JG.js","./assets/Readings-DW_skNHN.js","./assets/RecipeImport-BbslvwUj.js","./assets/RecurringList-ZOqGN5B6.js","./assets/Reminders-D7pR9U3q.js","./assets/Samples-BjK9XYPO.js","./assets/ScalarForm-CLeDX9bE.js","./assets/Specialists-B5GvpOvz.js","./assets/Storybook-CS-pWCoO.js","./assets/ToolPage-BI4LbMCa.js","./assets/TripShare-sG2FlHUU.js","./assets/UtilityDesk-DTDQUChc.js","./assets/Validation-Ccr0xg7b.js","./assets/Vision-DtZWKSvH.js","./assets/WeddingAlbum-BWlISBjt.js","./assets/Wholesale-HjBHk2mG.js","./assets/Workshop-C7p3xAaY.js","./assets/catalogue-data-BkgZvuTu.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-AZxGEAm5.css","./assets/index-NAzWAWIs.js","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-hMPvKjDM.js","./assets/shelf-CTZbDM3j.js","./assets/tool-definitions-D9S_pLdh.js","./assets/tool-engine-DEjyAqSx.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Bvlcdvno.js","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/worker.js"]].flat(),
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
