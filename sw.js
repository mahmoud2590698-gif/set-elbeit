// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + 'bcab7c5f4e54e2df';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-Cd7LB7ma.js","./assets/Brief-DC5oZPet.js","./assets/CalendarTools-CQYFNrWh.js","./assets/CareReview-CVyuLvPd.js","./assets/Catalogs-BABMk1mo.js","./assets/Checkup-DnGd8yyq.js","./assets/Daily-C7zQngJW.js","./assets/EarlyYears-BMs_k3Nw.js","./assets/Exchange-DPXs1r9D.js","./assets/Expenses-BNUmmHjG.js","./assets/Family-CrJqeDou.js","./assets/FamilyBudget-02pCZTzm.js","./assets/FamilyReading-Dz4jautY.js","./assets/FamilyRoom-CZb3GegH.js","./assets/FamilyShelf-D0dtdmJA.js","./assets/FoodGuide-CrhbC4MH.js","./assets/Garden-IUJLQPUA.js","./assets/HealthShelf-Cp9PC0OS.js","./assets/HomeCare-CtmE3o7c.js","./assets/HomeTrips-DgZbsLFS.js","./assets/Household-DhKpS3jl.js","./assets/Illustrations-BYLL1daV.js","./assets/KidGuides-B6BiPrnS.js","./assets/Kitchen-Dy7dyXwA.js","./assets/Learning-D_NP4Uwp.js","./assets/Legal-DN_YceKt.js","./assets/Library-CrTPMoud.js","./assets/MarketYear-Da325lR7.js","./assets/MediaPanel-B7JHqKLz.js","./assets/MiniSaasPanel-BrGRnbDD.js","./assets/Movement-7wyFtH_L.js","./assets/Nearby-BaJ1zkAt.js","./assets/Notebook-C83Is3qt.js","./assets/OfficialGuides-BHsQY3bw.js","./assets/Paper-BnuL0gGt.js","./assets/Paperwork-Ck9pzAjY.js","./assets/PhotoReader-DfX4JCwf.js","./assets/Plan-BC2gC6sm.js","./assets/Planner-BHGCMQ9o.js","./assets/Plans-oGO_JoGD.js","./assets/PlayBox-CUtrATNC.js","./assets/Practical-CcB03f6a.js","./assets/PriceDesk-BjRFcf8e.js","./assets/Pricing-h3tObG6q.js","./assets/Readings-BvB8kNpF.js","./assets/RecipeImport-CjRTDmQz.js","./assets/RecurringList-DE5gmZo5.js","./assets/Reminders-BpolXGxA.js","./assets/Samples-DBU1HcDk.js","./assets/ScalarForm-Dpztewkw.js","./assets/Specialists-DrF_aSO3.js","./assets/Storybook-glBcXTW1.js","./assets/ToolPage-B019QHYt.js","./assets/TripShare-DDGdCyoy.js","./assets/UtilityDesk-CXXTCI_c.js","./assets/Validation-BRvZAaoB.js","./assets/Vision-DdoOndsd.js","./assets/WeddingAlbum-BmKBi8CU.js","./assets/Wholesale-BdF8i0nJ.js","./assets/Workshop-BSJDto2G.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-Dkm3s3lv.js","./assets/index-N5v7jq0n.css","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-BGjkaRrx.js","./assets/registry-BY_7lkHY.js","./assets/sharing--4U6q46m.js","./assets/shelf-DzfdPrq3.js","./assets/tool-definitions-B78YkCYZ.js","./assets/tool-engine-D2TLNKt8.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Dk8-RHi1.js","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2"]].flat(),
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
