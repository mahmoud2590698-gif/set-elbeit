// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + '8ad39964b94395a5';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-V-Yup4lS.js","./assets/Brief-BxuoQtgH.js","./assets/CalendarTools-CJzRkyze.js","./assets/CareReview-CzQOCkNP.js","./assets/Catalogs-BAjrm1rP.js","./assets/Checkup-IvMdxsD1.js","./assets/Daily-Na7SXJ0C.js","./assets/EarlyYears-BdWxP98i.js","./assets/Exchange-ClbO4PUH.js","./assets/Expenses-lCZs6Sj0.js","./assets/Family-D2EmIC2F.js","./assets/FamilyBudget-BHGWm0WR.js","./assets/FamilyReading-D4v6dDHq.js","./assets/FamilyRoom-DyiuRlNr.js","./assets/FamilyShelf-DOiARz9i.js","./assets/FoodGuide-ySUI9aI0.js","./assets/Garden-DWDlzfB3.js","./assets/HealthShelf-Cp9PC0OS.js","./assets/HomeCare-BgoscRwz.js","./assets/HomeTrips-DqUYiy98.js","./assets/Household-qgm_Q5Rd.js","./assets/Illustrations-DCvnMMs5.js","./assets/KidGuides-C9HHNVmf.js","./assets/Kitchen-uNknrMkQ.js","./assets/Learning-BhE7Doul.js","./assets/Legal-Dbtz0Y8f.js","./assets/Library-CP3j0lIK.js","./assets/MarketYear-BxODiczE.js","./assets/MediaPanel-OjTIJzjQ.js","./assets/MiniSaasPanel-BxhFpaNl.js","./assets/Movement-BsYut9Bj.js","./assets/Nearby-V1umgeNS.js","./assets/Notebook-FocQoKDi.js","./assets/OfficialGuides-BHsQY3bw.js","./assets/Paper-PNIJi0Ry.js","./assets/Paperwork-DG76as3J.js","./assets/PhotoReader-D9SqZKXZ.js","./assets/Plan-6H2kFLYS.js","./assets/Planner-eW55Zz-S.js","./assets/Plans-Cknfzdhu.js","./assets/PlayBox-BfBaClZt.js","./assets/Practical-CKZUJpe-.js","./assets/PriceDesk-DLnG31cF.js","./assets/Pricing-Bpg1Zw2n.js","./assets/Readings-wSZOZGD4.js","./assets/RecipeImport-CjRTDmQz.js","./assets/RecurringList-Czi8nNDJ.js","./assets/Reminders-DoE-uaFg.js","./assets/Samples-CFH9FJnM.js","./assets/ScalarForm-CenrTFdo.js","./assets/Specialists-Bosy9wPL.js","./assets/Storybook-BpDSjZbi.js","./assets/ToolPage-BiOJ0Yh4.js","./assets/TripShare-DDGdCyoy.js","./assets/UtilityDesk-CLMnklxu.js","./assets/Validation-CaKGmy31.js","./assets/Vision-COMN3Syk.js","./assets/WeddingAlbum-BmKBi8CU.js","./assets/Wholesale-DtiLUZ5j.js","./assets/Workshop-CugXhlZv.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-BRRsib4n.js","./assets/index-oHdbxpYO.css","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-D-dDuYnm.js","./assets/registry-BmSvulfs.js","./assets/sharing--4U6q46m.js","./assets/shelf-CTaq4riD.js","./assets/tool-definitions-B78YkCYZ.js","./assets/tool-engine-B3lwzuKG.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Dk8-RHi1.js","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2"]].flat(),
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
