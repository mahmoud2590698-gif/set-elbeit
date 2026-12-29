// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + 'fede34778b6f89de';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const PRECACHE = [
  ...[["./assets/Activities-CQtY6paD.js","./assets/Brief-9Et9JUxd.js","./assets/CalendarTools-DccJ-uyu.js","./assets/CareReview-umq1Dka6.js","./assets/Catalogs-DW3Xclqn.js","./assets/Checkup-BeA4W_8Z.js","./assets/Daily-CSUeT1xq.js","./assets/EarlyYears-C4ES-878.js","./assets/Exchange-47MZ68zZ.js","./assets/Expenses-D90Y3So3.js","./assets/Family-Ce0wIB3Q.js","./assets/FamilyBudget-DQuYbsfn.js","./assets/FamilyReading-CKth4VaQ.js","./assets/FamilyRoom-v2KMNF9f.js","./assets/FamilyShelf-DsMTH6UT.js","./assets/FoodGuide-yw-75bCv.js","./assets/Garden-Bq97L2eK.js","./assets/HealthShelf-BBXaA-YW.js","./assets/HomeCare-BUUSWPrC.js","./assets/HomeTrips-CR8rBJvN.js","./assets/Household-BYUuHwNz.js","./assets/Illustrations-BQT0GbMI.js","./assets/KidGuides-BresoCuN.js","./assets/Kitchen-CZBx65YR.js","./assets/Learning-COEuxJuo.js","./assets/Legal-DWeRawHQ.js","./assets/Library-BN7PkWO3.js","./assets/MarketYear-C1O_e-pm.js","./assets/MediaPanel-CVuo_tJ8.js","./assets/MiniSaasPanel-DbeLbOwZ.js","./assets/Movement-DAKbPtya.js","./assets/Nearby-cOvBkwGM.js","./assets/Notebook-BpSwAXua.js","./assets/OfficialGuides-R-zidSLI.js","./assets/Paper-BEw_wZKd.js","./assets/Paperwork-GFfQheBr.js","./assets/PhotoReader-d11GyYN9.js","./assets/Plan-D03tZrU6.js","./assets/Planner-6TmJWWKv.js","./assets/Plans-Du5cHV2z.js","./assets/PlayBox-Bj-IfiB4.js","./assets/Practical-B2IEYjRG.js","./assets/PriceDesk-BS4j4i1W.js","./assets/Pricing-QIkOUwul.js","./assets/Readings-DW_skNHN.js","./assets/RecipeImport-BbslvwUj.js","./assets/RecurringList-CihzEys3.js","./assets/Reminders-CizWYkw_.js","./assets/Samples-WNmNsMYq.js","./assets/ScalarForm-CLeDX9bE.js","./assets/Specialists-COXfo0Vu.js","./assets/Storybook-DRUKvi9e.js","./assets/ToolPage-D55u8uXS.js","./assets/TripShare-sG2FlHUU.js","./assets/UtilityDesk-DerY4Qb5.js","./assets/Validation-CQd4Cm2i.js","./assets/Vision-CW5mJhsj.js","./assets/WeddingAlbum-BWlISBjt.js","./assets/Wholesale-DNmXGcXE.js","./assets/Workshop-CJCVi2Sf.js","./assets/catalogue-data-BkgZvuTu.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-AZxGEAm5.css","./assets/index-C8LkFp12.js","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-Y_VZV6pt.js","./assets/shelf-CTZbDM3j.js","./assets/tool-definitions-D9S_pLdh.js","./assets/tool-engine-DEjyAqSx.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Bvlcdvno.js","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/worker.js"]].flat(),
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
