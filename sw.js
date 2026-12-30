// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + '767894cbc76306cc';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-BftsFrS9.js","./assets/Brief-BZRM-bNE.js","./assets/CalendarTools-Cq16WLO7.js","./assets/CareReview-ZK9IU0r2.js","./assets/Catalogs-vyLYTWr2.js","./assets/Checkup-CEb2Fos7.js","./assets/Daily-CcJj7cMx.js","./assets/EarlyYears-bTCVmd85.js","./assets/Exchange-Csmhs104.js","./assets/Expenses-CpdTaXfk.js","./assets/Family-CV3Lnacu.js","./assets/FamilyBudget-B3FMPh7b.js","./assets/FamilyReading-2lvlJ280.js","./assets/FamilyRoom-D-T5UkR9.js","./assets/FamilyShelf-CnUyRgyk.js","./assets/FoodGuide-Bmht230w.js","./assets/Garden-h8XboBjC.js","./assets/HealthShelf-Cp9PC0OS.js","./assets/HomeCare-B8s6rhen.js","./assets/HomeTrips-Bmk0kxwU.js","./assets/Household-KLQE9RWH.js","./assets/Illustrations-BYLL1daV.js","./assets/KidGuides-CErLm-wb.js","./assets/Kitchen-sM-KpY3Z.js","./assets/Learning-BBySaA7Y.js","./assets/Legal-Dmdk7VD7.js","./assets/Library-RDqnGzcj.js","./assets/MarketYear-CuNo3U3k.js","./assets/MediaPanel-Byt4tf0j.js","./assets/MiniSaasPanel-CG0T2fzv.js","./assets/Movement-BobnwPE4.js","./assets/Nearby-DSYNYouX.js","./assets/Notebook-fh5gfd27.js","./assets/OfficialGuides-BHsQY3bw.js","./assets/Paper-BkmRY6MA.js","./assets/Paperwork-Ck9pzAjY.js","./assets/PhotoReader-59LLT7A8.js","./assets/Plan-D96vSMq3.js","./assets/Planner-Cteh7xdb.js","./assets/Plans-B5udd156.js","./assets/PlayBox-CcdRQhe9.js","./assets/Practical-C74xRBlh.js","./assets/PriceDesk-B0MEL06x.js","./assets/Pricing-DJ5VNGVc.js","./assets/Readings-BvB8kNpF.js","./assets/RecipeImport-CjRTDmQz.js","./assets/RecurringList-D1XV305Z.js","./assets/Reminders-L1Bf4wOi.js","./assets/Samples-GvDA_Udr.js","./assets/ScalarForm-Dpztewkw.js","./assets/Specialists-CiHO6Kei.js","./assets/Storybook-Cp7qZE6X.js","./assets/ToolPage-C7qriVsO.js","./assets/TripShare-DDGdCyoy.js","./assets/UtilityDesk-C5VCzCFB.js","./assets/Validation-DQdVznmZ.js","./assets/Vision-Dh-jdXuF.js","./assets/WeddingAlbum-BmKBi8CU.js","./assets/Wholesale-Cp6RIt3h.js","./assets/Workshop-c9sMLEAR.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-2MRjgp9C.css","./assets/index-DKuf2wRZ.js","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-BwdXn7Us.js","./assets/registry-B_fbHqub.js","./assets/sharing--4U6q46m.js","./assets/shelf-DzfdPrq3.js","./assets/tool-definitions-B78YkCYZ.js","./assets/tool-engine-D2TLNKt8.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Dk8-RHi1.js","./fonts/aref-ruqaa-700.woff2","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2","./fonts/el-messiri-500.woff2","./fonts/el-messiri-600.woff2","./fonts/el-messiri-700.woff2"]].flat(),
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
