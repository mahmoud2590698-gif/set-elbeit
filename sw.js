// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + '58cceb93cb77e481';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-Dk0_apwH.js","./assets/Brief-BBOIPi9D.js","./assets/CalendarTools--tgDg-Ag.js","./assets/CareReview-BSITmXkv.js","./assets/Catalogs-Dt30Tnd8.js","./assets/Checkup-Bm0WKcdL.js","./assets/Daily-2dy9S-Bw.js","./assets/EarlyYears-DIBsjzI5.js","./assets/Exchange-B4YY6ENm.js","./assets/Expenses-Dde3pYNq.js","./assets/Family-CXvxkpK3.js","./assets/FamilyBudget-CFv-yMbS.js","./assets/FamilyReading-CSacbYsU.js","./assets/FamilyRoom-CwayKFsD.js","./assets/FamilyShelf-CRvFMD_w.js","./assets/FoodGuide-DtVjpTAY.js","./assets/Garden-CMA1KBS5.js","./assets/HealthShelf-Cp9PC0OS.js","./assets/HomeCare-BiXw2KXm.js","./assets/HomeTrips-45Pmzpxg.js","./assets/Household-DjPKBTAC.js","./assets/Illustrations-DXortneB.js","./assets/KidGuides-BIKTnHg6.js","./assets/Kitchen-D8yQC9Vn.js","./assets/Learning-DblvM9Sa.js","./assets/Legal-BFBj_k4p.js","./assets/Library-BeLjfeoM.js","./assets/MarketYear-CitqwrCa.js","./assets/MediaPanel-CN_gJUfw.js","./assets/MiniSaasPanel-D_0hbtXg.js","./assets/Movement-tBRBkPu2.js","./assets/Nearby-BHXs89ij.js","./assets/Notebook-CH9SM57o.js","./assets/OfficialGuides-BHsQY3bw.js","./assets/Paper-CEDjF8Hu.js","./assets/Paperwork-CHWK-YYQ.js","./assets/PhotoReader-gDuvoeEG.js","./assets/Plan-DfZIoLLx.js","./assets/Planner-Cn6OJFf0.js","./assets/Plans-BgdFmljU.js","./assets/PlayBox-CAOz8-tI.js","./assets/Practical-DzdLME-U.js","./assets/PriceDesk-CsCJwbvi.js","./assets/Pricing-DF2Kzmf3.js","./assets/Pricing-XZzTaQ9Z.css","./assets/Ramadan-CuRyJe5O.js","./assets/Readings-Cc_GB0Bj.js","./assets/RecipeImport-CjRTDmQz.js","./assets/RecurringList-C_waKHcB.js","./assets/Reminders-Y5oifldi.js","./assets/Samples-dR7fdLo1.js","./assets/ScalarForm-FE_dfEwD.js","./assets/Specialists-biMdooWv.js","./assets/Storybook-DAQf9yPt.js","./assets/ToolPage-DsGdp4G5.js","./assets/TripShare-DDGdCyoy.js","./assets/UtilityDesk-BrCVYl-v.js","./assets/Validation-Cl0N2lrO.js","./assets/Vision-CP6oicT1.js","./assets/WeddingAlbum-BmKBi8CU.js","./assets/Wholesale-C_ofdiZK.js","./assets/Workshop-BACwxaRw.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-CeBZEH35.js","./assets/index-wbNtwOI5.css","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-CL61dAYl.js","./assets/registry-CwwDqbw9.js","./assets/sharing--4U6q46m.js","./assets/shelf-CZKc0I72.js","./assets/tool-definitions-B78YkCYZ.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/tool-engine-vSSiqXlH.js","./assets/vendor-Dk8-RHi1.js","./fonts/aref-ruqaa-700.woff2","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2","./fonts/el-messiri-500.woff2","./fonts/el-messiri-600.woff2","./fonts/el-messiri-700.woff2"]].flat(),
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
