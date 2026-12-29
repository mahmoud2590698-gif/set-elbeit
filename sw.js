// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + 'fd79a13f738396a3';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-6rZO6ss7.js","./assets/Brief-2ZARpflF.js","./assets/CalendarTools-mYc14Cay.js","./assets/CareReview-CSQIR4L2.js","./assets/Catalogs-BkLogEKV.js","./assets/Checkup-CleqUl-3.js","./assets/Daily-BPUTGFDG.js","./assets/EarlyYears-BZhx66jP.js","./assets/Exchange-CO3fQUsH.js","./assets/Expenses-SGMicuqN.js","./assets/Family-o2c3h1fG.js","./assets/FamilyBudget-DT9ncmb6.js","./assets/FamilyReading-BCrxGNiW.js","./assets/FamilyRoom-VrR_MrSE.js","./assets/FamilyShelf-aMQp0zlo.js","./assets/FoodGuide-gKADoOlD.js","./assets/Garden-CtZHZ_Bw.js","./assets/HealthShelf-BBXaA-YW.js","./assets/HomeCare-CvxqWx0K.js","./assets/HomeTrips-Cvr0hpd5.js","./assets/Household-B1o85Ys9.js","./assets/Illustrations-BYG9-RaE.js","./assets/KidGuides-jspD_UcP.js","./assets/Kitchen-C81iLEtA.js","./assets/Learning-C2em0Ha_.js","./assets/Legal-D9WcnO3W.js","./assets/Library-B-g1njOy.js","./assets/MarketYear-Dx3L7Xt-.js","./assets/MediaPanel-BGmUzlrY.js","./assets/MiniSaasPanel-Dgqrl52Q.js","./assets/Movement-Demm2OGH.js","./assets/Nearby-Bu0SS19b.js","./assets/Notebook-CwgDzJxN.js","./assets/OfficialGuides-R-zidSLI.js","./assets/Paper-DpvNR08F.js","./assets/Paperwork-CO9t69eL.js","./assets/PhotoReader-CiSZM_6k.js","./assets/Plan-4ocUtSM9.js","./assets/Planner-C4XOsuhU.js","./assets/Plans-_J8atl4z.js","./assets/PlayBox-DeD_jShh.js","./assets/Practical-rxeTZ2aW.js","./assets/PriceDesk-2ofy0S6d.js","./assets/Pricing-C5MVR0Bo.js","./assets/Readings-CdnrlAnS.js","./assets/RecipeImport-BbslvwUj.js","./assets/RecurringList-DQorDW2N.js","./assets/Reminders-BV9iKWNe.js","./assets/Samples-CGV7vuhZ.js","./assets/ScalarForm-BqMete58.js","./assets/Specialists-DL5vQ2E4.js","./assets/Storybook-DRukj2bk.js","./assets/ToolPage-DKqaZh0O.js","./assets/TripShare-sG2FlHUU.js","./assets/UtilityDesk-CHFYK8dp.js","./assets/Validation-CezwTlzB.js","./assets/Vision-8kD1qwkJ.js","./assets/WeddingAlbum-D-oSyMCQ.js","./assets/Wholesale-7WVreZpX.js","./assets/Workshop-C6U9_CI_.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-BO5fnsf5.css","./assets/index-ubZth8tC.js","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-BusfbALF.js","./assets/registry-CF5nXojS.js","./assets/sharing--4U6q46m.js","./assets/shelf-C509-K9s.js","./assets/tool-definitions-B78YkCYZ.js","./assets/tool-engine-B3IGLO-e.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Bvlcdvno.js","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2"]].flat(),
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
