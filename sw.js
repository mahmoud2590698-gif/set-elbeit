// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + '117f5b9c9fe46efb';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-ix0SmwwN.js","./assets/Brief-DnXnuECO.js","./assets/CalendarTools-hysC_2PG.js","./assets/CareReview-CVG300C9.js","./assets/Catalogs-Cgw92xwx.js","./assets/Checkup-C_nHkOAM.js","./assets/Daily-Ncy-lYwv.js","./assets/EarlyYears-C_Mny3I_.js","./assets/Exchange-pg1vTgI_.js","./assets/Expenses-D_P1SR8M.js","./assets/Family-CQ1xLXzz.js","./assets/FamilyBudget-Cnne5dxA.js","./assets/FamilyReading-CjIs45kj.js","./assets/FamilyRoom-CAMLkVq5.js","./assets/FamilyShelf-CQScu-AN.js","./assets/FoodGuide-vjKc5R9E.js","./assets/Garden-DCZ5N8vJ.js","./assets/HealthShelf-Cp9PC0OS.js","./assets/HomeCare-CWXYKR-C.js","./assets/HomeTrips-DQi3smbf.js","./assets/Household-COBdQHN4.js","./assets/Illustrations-BYLL1daV.js","./assets/KidGuides-Gugs3m2h.js","./assets/Kitchen-Db6PAWJB.js","./assets/Learning-DGIaZefR.js","./assets/Legal-DBgaDpn5.js","./assets/Library-A4acG1XC.js","./assets/MarketYear-Bi2dOM82.js","./assets/MediaPanel-BYAmrHYx.js","./assets/MiniSaasPanel-DSrBWyhZ.js","./assets/Movement-CzZC9VJR.js","./assets/Nearby-B8UOct0p.js","./assets/Notebook-F14auK5H.js","./assets/OfficialGuides-BHsQY3bw.js","./assets/Paper-CMVfU2zZ.js","./assets/Paperwork-Ck9pzAjY.js","./assets/PhotoReader-o_JyREGt.js","./assets/Plan-DJNEDYHN.js","./assets/Planner-DmHVzZ9u.js","./assets/Plans-zSTJAAVm.js","./assets/PlayBox-DWyd-uZP.js","./assets/Practical-LkNoTSRP.js","./assets/PriceDesk-DoXGj5eN.js","./assets/Pricing-BlnWzWue.js","./assets/Readings-BvB8kNpF.js","./assets/RecipeImport-CjRTDmQz.js","./assets/RecurringList-DpBfNarA.js","./assets/Reminders-DUM2bpVC.js","./assets/Samples-C_7djDjy.js","./assets/ScalarForm-Dpztewkw.js","./assets/Specialists-C2-w0mJY.js","./assets/Storybook-BsWUnbEg.js","./assets/ToolPage-B_s5OK0T.js","./assets/TripShare-DDGdCyoy.js","./assets/UtilityDesk-DNghzCRK.js","./assets/Validation-BExiBRqE.js","./assets/Vision-CCLjVs4a.js","./assets/WeddingAlbum-BmKBi8CU.js","./assets/Wholesale-CqeVHJ4u.js","./assets/Workshop-CMQ6sd9M.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-CL5U8FBO.js","./assets/index-oHdbxpYO.css","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-CrzjC-gF.js","./assets/registry-DIIExqzM.js","./assets/sharing--4U6q46m.js","./assets/shelf-DzfdPrq3.js","./assets/tool-definitions-B78YkCYZ.js","./assets/tool-engine-D2TLNKt8.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Dk8-RHi1.js","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2"]].flat(),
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
