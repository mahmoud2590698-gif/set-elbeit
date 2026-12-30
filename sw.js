// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + '2c0de2290cf1fa9c';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities--Ffv4sZT.js","./assets/Brief-D05J_jbI.js","./assets/CalendarTools-00QHy07W.js","./assets/CareReview-DAbho147.js","./assets/Catalogs-BZlYq_2f.js","./assets/Checkup-Dw3bRE3Y.js","./assets/Daily-CUmSjf9E.js","./assets/EarlyYears-BbLBoEdk.js","./assets/Exchange-C6mkMbet.js","./assets/Expenses-DfNZ65tk.js","./assets/Family-CpuelY4-.js","./assets/FamilyBudget-Cohquc6G.js","./assets/FamilyReading-C0QiRy7M.js","./assets/FamilyRoom-BJ2cnSYo.js","./assets/FamilyShelf-BG1ro9K7.js","./assets/FoodGuide-B2JdSg8y.js","./assets/Garden-CAOi6WXp.js","./assets/HealthShelf-Cp9PC0OS.js","./assets/HomeCare-DDGKRNtU.js","./assets/HomeTrips-DXRGDrw9.js","./assets/Household-BS7HolKk.js","./assets/Illustrations-BYLL1daV.js","./assets/KidGuides-Dfv7UUNB.js","./assets/Kitchen-DEMsJM48.js","./assets/Learning-vYmXgGkG.js","./assets/Legal-ZyvUmTAd.js","./assets/Library-CJsisW7q.js","./assets/MarketYear-BTBcN-Fh.js","./assets/MediaPanel-Dbwi8aOF.js","./assets/MiniSaasPanel-Ck1cRwNe.js","./assets/Movement-CX0yFEh2.js","./assets/Nearby-BbFwkSu9.js","./assets/Notebook-2tIbNecC.js","./assets/OfficialGuides-BHsQY3bw.js","./assets/Paper-CiRyf6vz.js","./assets/Paperwork-Ck9pzAjY.js","./assets/PhotoReader-DHX-u-Bj.js","./assets/Plan-yDx5nVcd.js","./assets/Planner-DySSnsGU.js","./assets/Plans-CEh9gUi7.js","./assets/PlayBox-CNFD7PuZ.js","./assets/Practical-BoDO96HW.js","./assets/PriceDesk-CZjmaI5r.js","./assets/Pricing-Dswh7f63.js","./assets/Readings-BvB8kNpF.js","./assets/RecipeImport-CjRTDmQz.js","./assets/RecurringList-B2vAbaYH.js","./assets/Reminders-elW9pk8Y.js","./assets/Samples-BLMykZkn.js","./assets/ScalarForm-Dpztewkw.js","./assets/Specialists-uWDGPMNh.js","./assets/Storybook-e2fZhrVW.js","./assets/ToolPage-CDytv6OM.js","./assets/TripShare-DDGdCyoy.js","./assets/UtilityDesk-BFYdVRbb.js","./assets/Validation-CbAWdij2.js","./assets/Vision-F-Jkrwbe.js","./assets/WeddingAlbum-BmKBi8CU.js","./assets/Wholesale-A8Tes7ww.js","./assets/Workshop-CEPQjQxL.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-BAEKCdzz.js","./assets/index-C5zKI6QH.css","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-CtKQK6qp.js","./assets/registry-CfWUdjgK.js","./assets/sharing--4U6q46m.js","./assets/shelf-DzfdPrq3.js","./assets/tool-definitions-B78YkCYZ.js","./assets/tool-engine-D2TLNKt8.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Dk8-RHi1.js","./fonts/aref-ruqaa-700.woff2","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2","./fonts/el-messiri-500.woff2","./fonts/el-messiri-600.woff2","./fonts/el-messiri-700.woff2"]].flat(),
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
