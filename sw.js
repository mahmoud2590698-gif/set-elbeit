// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + '9a4f89b5974f4f52';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = [["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"]];
const PRECACHE = [
  ...[["./assets/Activities-BGZUVyVT.js","./assets/Brief-DojvvSrN.js","./assets/CalendarTools-BHx69SXy.js","./assets/CareReview-R9wZdKzC.js","./assets/Catalogs-Wl93daXV.js","./assets/Checkup-DFP4JtxT.js","./assets/Daily-DIc61MD7.js","./assets/EarlyYears-BrwgSES0.js","./assets/Exchange-CeOeMbZR.js","./assets/Expenses-C-WQXeOk.js","./assets/Family-RhNmHuAX.js","./assets/FamilyBudget-1Vu5Y_dJ.js","./assets/FamilyReading-C7d7tQL3.js","./assets/FamilyRoom-BnAT0B0-.js","./assets/FamilyShelf-DdDep55c.js","./assets/FoodGuide-BoLS2mTH.js","./assets/Garden-Cu22fZ16.js","./assets/HealthShelf-BBXaA-YW.js","./assets/HomeCare-D3aUsHdB.js","./assets/HomeTrips-ptBJMRdx.js","./assets/Household-CAV5BMOV.js","./assets/Illustrations-BQT0GbMI.js","./assets/KidGuides-CxEEr1TO.js","./assets/Kitchen-DdpZkytg.js","./assets/Learning-fvIu7n0A.js","./assets/Legal-ZqGq-Bbk.js","./assets/Library-BIwztAgx.js","./assets/MarketYear-DbADiUKk.js","./assets/MediaPanel-cDgHK8U8.js","./assets/MiniSaasPanel-CjhetAvQ.js","./assets/Movement-Cms6jH1F.js","./assets/Nearby-cvM0e6xH.js","./assets/Notebook-Da4Vmubv.js","./assets/OfficialGuides-R-zidSLI.js","./assets/Paper-fOH-nPNC.js","./assets/Paperwork-GFfQheBr.js","./assets/PhotoReader-D1StbTcB.js","./assets/Plan-DepGZ6L4.js","./assets/Planner-BX2OGlyF.js","./assets/Plans-BsPZpkd-.js","./assets/PlayBox-CT1om14x.js","./assets/Practical-Ut31HlR1.js","./assets/PriceDesk-BWIMQc6u.js","./assets/Pricing-DwNZDfbZ.js","./assets/Readings-DW_skNHN.js","./assets/RecipeImport-BbslvwUj.js","./assets/RecurringList-CaQg9iuB.js","./assets/Reminders-DhSGzxgy.js","./assets/Samples-Dn7wgScO.js","./assets/ScalarForm-CLeDX9bE.js","./assets/Specialists-DIYIonp3.js","./assets/Storybook-D2_nD8Sf.js","./assets/ToolPage-BBs5uk8X.js","./assets/TripShare-sG2FlHUU.js","./assets/UtilityDesk-DJCUv1IX.js","./assets/Validation-CZt2o-E1.js","./assets/Vision-BIe128kb.js","./assets/WeddingAlbum-BWlISBjt.js","./assets/Wholesale-DOgB8X8I.js","./assets/Workshop-Ckt6Kyy1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/index-TGC1FIIZ.js","./assets/index-nw0K3rnR.css","./assets/mediaStore-b2Dz_qls.js","./assets/practical-CX4nukxJ.js","./assets/registry-DA8lDzl9.js","./assets/shelf-CTZbDM3j.js","./assets/tool-definitions-DjDUM9YO.js","./assets/tool-engine-DEjyAqSx.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Bvlcdvno.js","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2"]].flat(),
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
        const runtimeHit = RUNTIME_ASSETS.some(path => url.pathname.endsWith(path.replace(/^\./,'')));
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
