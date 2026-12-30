// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + '4597b4d2d76a2301';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-zuNDoGkT.js","./assets/Brief-D5eLBhUU.js","./assets/CalendarTools-BFGjNBYE.js","./assets/CareReview-CrKBG4ZG.js","./assets/Catalogs-Cgk7zFE-.js","./assets/Checkup-D2EPWnpo.js","./assets/Daily-DftJnCnd.js","./assets/EarlyYears-3wR2_mXJ.js","./assets/Exchange-DgTAwhy9.js","./assets/Expenses-D83acrWQ.js","./assets/Family-BULvWK_R.js","./assets/FamilyBudget-D83SHBPr.js","./assets/FamilyReading-kP2Wgpqh.js","./assets/FamilyRoom-CJvvd_A9.js","./assets/FamilyShelf-HTrA9xcM.js","./assets/FoodGuide-DDAxxIsb.js","./assets/Garden-CLtBpxca.js","./assets/HealthShelf-Cp9PC0OS.js","./assets/HomeCare-Dongt101.js","./assets/HomeTrips-d8YlXmUH.js","./assets/Household-BOgcpxnU.js","./assets/Illustrations-BYLL1daV.js","./assets/KidGuides-B3MxdGWv.js","./assets/Kitchen-CnXDDe3E.js","./assets/Learning-XIpdNDTb.js","./assets/Legal-CATTDHeD.js","./assets/Library-CO3tOPiE.js","./assets/MarketYear-BX5PtoiL.js","./assets/MediaPanel-BYMr-tqg.js","./assets/MiniSaasPanel-56lvfCi6.js","./assets/Movement-fb0CsSRc.js","./assets/Nearby-CVeTvWWH.js","./assets/Notebook-DYklfSgQ.js","./assets/OfficialGuides-BHsQY3bw.js","./assets/Paper-B8Qew6Ob.js","./assets/Paperwork-Ck9pzAjY.js","./assets/PhotoReader-CtkVUZtf.js","./assets/Plan-DsT9nmNG.js","./assets/Planner-DL_fNHhm.js","./assets/Plans-DfXGpP0s.js","./assets/PlayBox-C4Hg6UID.js","./assets/Practical-C1Riek5y.js","./assets/PriceDesk-h7KFRfGt.js","./assets/Pricing-D7c-Z8BB.js","./assets/Pricing-XZzTaQ9Z.css","./assets/Readings-BvB8kNpF.js","./assets/RecipeImport-CjRTDmQz.js","./assets/RecurringList-CnjJwYEQ.js","./assets/Reminders-Dbmq_O1h.js","./assets/Samples-DIpiqqTV.js","./assets/ScalarForm-Dpztewkw.js","./assets/Specialists-BlZYAMKP.js","./assets/Storybook-DnPmH3hf.js","./assets/ToolPage-GwIhELcg.js","./assets/TripShare-DDGdCyoy.js","./assets/UtilityDesk-Ds9rGcCR.js","./assets/Validation-CfN5WgjS.js","./assets/Vision-Ds-38A0x.js","./assets/WeddingAlbum-BmKBi8CU.js","./assets/Wholesale-ds0Yhq4i.js","./assets/Workshop-CP-SNtgy.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-CoPu3RbJ.js","./assets/index-DqbM2Cc7.css","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-mb-eqjlB.js","./assets/registry-f_SqKQJ6.js","./assets/sharing--4U6q46m.js","./assets/shelf-DzfdPrq3.js","./assets/tool-definitions-B78YkCYZ.js","./assets/tool-engine-D2TLNKt8.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Dk8-RHi1.js","./fonts/aref-ruqaa-700.woff2","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2","./fonts/el-messiri-500.woff2","./fonts/el-messiri-600.woff2","./fonts/el-messiri-700.woff2"]].flat(),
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
