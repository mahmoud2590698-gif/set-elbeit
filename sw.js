// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + '87ca8896e13ef770';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-BhsRQ1lY.js","./assets/Brief-CXkNH38t.js","./assets/CalendarTools-BKKgj56O.js","./assets/CareReview-HOnGXXw6.js","./assets/Catalogs-Kv_hHgE-.js","./assets/Checkup-B3awCSZT.js","./assets/Daily-2UUaQ6_X.js","./assets/EarlyYears-y21AKklz.js","./assets/Exchange-Au_TjPDX.js","./assets/Expenses-tbeE6CJ9.js","./assets/Family-03d075dl.js","./assets/FamilyBudget-D7kHh5iI.js","./assets/FamilyReading-Cpe_EoFp.js","./assets/FamilyRoom-SK0xZSLX.js","./assets/FamilyShelf-BOrU5f3p.js","./assets/FoodGuide-TVnnZb-M.js","./assets/Garden-S7ejak-j.js","./assets/HealthShelf-BBXaA-YW.js","./assets/HomeCare-Mslso56x.js","./assets/HomeTrips-DfzlbbU4.js","./assets/Household-DHX5TyVi.js","./assets/Illustrations-BQT0GbMI.js","./assets/KidGuides-MuveNboY.js","./assets/Kitchen-Chdka-4E.js","./assets/Learning-CqOdbkTK.js","./assets/Legal-CAFq30QW.js","./assets/Library-XU_TLaTf.js","./assets/MarketYear-CdaFjiVF.js","./assets/MediaPanel-BmsWsanM.js","./assets/MiniSaasPanel-dtFpdN-A.js","./assets/Movement-BisH4au8.js","./assets/Nearby-Db9PySd_.js","./assets/Notebook-0u4q4bYq.js","./assets/OfficialGuides-R-zidSLI.js","./assets/Paper-B7nfQB_f.js","./assets/Paperwork-GFfQheBr.js","./assets/PhotoReader-PHRjC1UL.js","./assets/Plan-CWRKfGUx.js","./assets/Planner-BMikRrRP.js","./assets/Plans-BlOR0CYL.js","./assets/PlayBox-B5C-HRcH.js","./assets/Practical-TBXTuDrT.js","./assets/PriceDesk-KdrdBhdy.js","./assets/Pricing-CMi6I-Ox.js","./assets/Readings-DW_skNHN.js","./assets/RecipeImport-BbslvwUj.js","./assets/RecurringList-wSHPc7c9.js","./assets/Reminders-D73Cev6Z.js","./assets/Samples-C9fkIQnm.js","./assets/ScalarForm-CLeDX9bE.js","./assets/Specialists-BSvFhvTz.js","./assets/Storybook-BMHHJhP4.js","./assets/ToolPage-DHGSYcET.js","./assets/TripShare-sG2FlHUU.js","./assets/UtilityDesk-oknxdFCd.js","./assets/Validation-Tb52mXJo.js","./assets/Vision-CIVfWC1i.js","./assets/WeddingAlbum-BxIQhDMa.js","./assets/Wholesale-qCk1mVE5.js","./assets/Workshop-s37wnR3h.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-Md9lr4Zb.js","./assets/index-nw0K3rnR.css","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-B3onALDW.js","./assets/registry-wayqoHja.js","./assets/shelf-CTZbDM3j.js","./assets/tool-definitions-DjDUM9YO.js","./assets/tool-engine-DEjyAqSx.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Bvlcdvno.js","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2"]].flat(),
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
