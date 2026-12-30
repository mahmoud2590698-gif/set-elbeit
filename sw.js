// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + '49781f16e7a5e116';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-D7GCtp0s.js","./assets/Brief-9jMNe2lZ.js","./assets/CalendarTools-Cuq5CuyA.js","./assets/CareReview-D7VeBN9O.js","./assets/Catalogs-CZIMpTki.js","./assets/Checkup-Be9G1D6W.js","./assets/Daily-DV5OWGWg.js","./assets/EarlyYears-CC8delix.js","./assets/Exchange-D7r2vEPR.js","./assets/Expenses-CN8-CYUF.js","./assets/Family-BfH4QSU8.js","./assets/FamilyBudget-DPDKnEmF.js","./assets/FamilyReading-DcMeGxWp.js","./assets/FamilyRoom-z-hv3DJU.js","./assets/FamilyShelf-Bzv_L7u8.js","./assets/FoodGuide-C0WPmlAr.js","./assets/Garden-B3Uw-FFj.js","./assets/HealthShelf-Cp9PC0OS.js","./assets/HomeCare-o0ygHEai.js","./assets/HomeTrips-D8do6dx-.js","./assets/Household-CQwHo_8Z.js","./assets/Illustrations-BYLL1daV.js","./assets/KidGuides-DzUY2pdB.js","./assets/Kitchen-Dmau_MNG.js","./assets/Learning-CxyVwuda.js","./assets/Legal-Bochex2M.js","./assets/Library-Nv1JDUsU.js","./assets/MarketYear-DQZcMaM6.js","./assets/MediaPanel-Dy9OGQ3L.js","./assets/MiniSaasPanel-QG7Ny0EK.js","./assets/Movement-BeEBvXUt.js","./assets/Nearby-CRARB9eb.js","./assets/Notebook-IHq1f--S.js","./assets/OfficialGuides-BHsQY3bw.js","./assets/Paper-VuuTH-D_.js","./assets/Paperwork-Ck9pzAjY.js","./assets/PhotoReader-PYY2gnF_.js","./assets/Plan-31JYsEc5.js","./assets/Planner-BdoPHsj4.js","./assets/Plans-LVY7ZsoZ.js","./assets/PlayBox-D8QSVvnV.js","./assets/Practical-B3AbYpJu.js","./assets/PriceDesk-Pr6vsRsM.js","./assets/Pricing-2aTbSh3g.js","./assets/Readings-BvB8kNpF.js","./assets/RecipeImport-CjRTDmQz.js","./assets/RecurringList-BxnqFtfO.js","./assets/Reminders-B7l9KOMG.js","./assets/Samples-ex8u5xA0.js","./assets/ScalarForm-Dpztewkw.js","./assets/Specialists-Dakt321r.js","./assets/Storybook-B6IuLzwx.js","./assets/ToolPage-DJ1EwTLX.js","./assets/TripShare-DDGdCyoy.js","./assets/UtilityDesk-CFLxdoKc.js","./assets/Validation-CIqRnDs4.js","./assets/Vision-KujvU008.js","./assets/WeddingAlbum-BmKBi8CU.js","./assets/Wholesale-CcnABDR9.js","./assets/Workshop-C3koGoOG.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-BR3cQY1J.js","./assets/index-CZFoHBMw.css","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-xC1tL0fG.js","./assets/registry-xke8Gmj2.js","./assets/sharing--4U6q46m.js","./assets/shelf-DzfdPrq3.js","./assets/tool-definitions-B78YkCYZ.js","./assets/tool-engine-D2TLNKt8.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Dk8-RHi1.js","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2"]].flat(),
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
        const runtimeList = Array.isArray(RUNTIME_ASSETS?.[0]) ? RUNTIME_ASSETS[0] : (RUNTIME_ASSETS || []);
        const runtimeHit = runtimeList.some(path => url.pathname.endsWith(String(path).replace(/^\./,'')));
        if (res.status === 200 && (runtimeHit || ['image','font','style','script','audio'].includes(req.destination)) && !/no-store|private/i.test(res.headers.get('Cache-Control')||'')) {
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
