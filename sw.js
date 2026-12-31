// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + 'c53e6f81a874bba7';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-Dpce8TJP.js","./assets/Brief-CvBbf7-j.js","./assets/CalendarTools-lk0giNm7.js","./assets/CareReview-Dr4OUSF-.js","./assets/Catalogs-Bo_JqpoS.js","./assets/Checkup-xKaeVKfa.js","./assets/Daily-DIJppXVo.js","./assets/EarlyYears-B3CufLX7.js","./assets/Exchange-BkLejmHu.js","./assets/Expenses-BRlC_vQ6.js","./assets/Family-BWjfCkRR.js","./assets/FamilyBudget-BGr4HjXS.js","./assets/FamilyReading-ComIirIf.js","./assets/FamilyRoom-DOuaNrQa.js","./assets/FamilyShelf-j7GCTtjp.js","./assets/FoodGuide-m1EhPB3J.js","./assets/Garden-B75eP5sJ.js","./assets/HealthShelf-Cp9PC0OS.js","./assets/HomeCare-XsPzE9kJ.js","./assets/HomeTrips-nw3BDrUm.js","./assets/Household-DUjIu36n.js","./assets/Illustrations-DXortneB.js","./assets/KidGuides-DABbBiar.js","./assets/Kitchen-Ctm1QbKg.js","./assets/Learning-OVtYNK56.js","./assets/Legal-ukplXYwY.js","./assets/Library-DoYw-Yxg.js","./assets/MarketYear-DsmZbX5K.js","./assets/MediaPanel-mkKlTvkz.js","./assets/MiniSaasPanel-DoRh9vow.js","./assets/Movement-DP9TXRKs.js","./assets/Nearby-CNr4a7df.js","./assets/Notebook-oP9EonJ6.js","./assets/OfficialGuides-BHsQY3bw.js","./assets/Paper-v_GEibis.js","./assets/Paperwork-CHWK-YYQ.js","./assets/PhotoReader-CMSmV4iM.js","./assets/Plan-BaJ1y1et.js","./assets/Planner-R3mFMuaZ.js","./assets/Plans-BWEg-NJv.js","./assets/PlayBox-BsEiLZLr.js","./assets/Practical-CJGoJsyL.js","./assets/PriceDesk-QDCkS9Ju.js","./assets/Pricing-C9iO6dBn.js","./assets/Pricing-XZzTaQ9Z.css","./assets/Ramadan-GLT4H1XQ.js","./assets/Readings-Cc_GB0Bj.js","./assets/RecipeImport-CjRTDmQz.js","./assets/RecurringList-D0hYwPu0.js","./assets/Reminders-BKs_djQi.js","./assets/Samples-Bu4JqpSd.js","./assets/ScalarForm-FE_dfEwD.js","./assets/Specialists-BhrABkQa.js","./assets/Storybook-CtQa7EKk.js","./assets/ToolPage-CSLDEUIv.js","./assets/TripShare-DDGdCyoy.js","./assets/UtilityDesk-BCibxuaX.js","./assets/Validation-BBBxdbc2.js","./assets/Vision-Mqtd8nqn.js","./assets/WeddingAlbum-BmKBi8CU.js","./assets/Wholesale-DfB6T91I.js","./assets/Workshop-gKvWyXj3.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-Cyn-DXAk.js","./assets/index-wbNtwOI5.css","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-C2-eJt8C.js","./assets/registry-DCo4B-jY.js","./assets/sharing--4U6q46m.js","./assets/shelf-CZKc0I72.js","./assets/tool-definitions-B78YkCYZ.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/tool-engine-vSSiqXlH.js","./assets/vendor-Dk8-RHi1.js","./fonts/aref-ruqaa-700.woff2","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2","./fonts/el-messiri-500.woff2","./fonts/el-messiri-600.woff2","./fonts/el-messiri-700.woff2"]].flat(),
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
