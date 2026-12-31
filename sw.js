// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + '87be35155d604fbb';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-CiABYlwN.js","./assets/Brief-dWVP5sNG.js","./assets/CalendarTools-D6fa2hQk.js","./assets/CareReview-B0K2tJRL.js","./assets/Catalogs-BYTe2-5A.js","./assets/Checkup-D30zKmxo.js","./assets/Daily-7j4i9g5k.js","./assets/EarlyYears-BgsQNVsa.js","./assets/Exchange-50hhalGu.js","./assets/Expenses-B-etP5ln.js","./assets/Family-BOizddIS.js","./assets/FamilyBudget-CGNlvouu.js","./assets/FamilyReading-DVrW4Dik.js","./assets/FamilyRoom-DkjNGKgk.js","./assets/FamilyShelf-DWkxqLW7.js","./assets/FoodGuide-C9ymc4p8.js","./assets/Garden-YxKq0yki.js","./assets/HealthShelf-Cp9PC0OS.js","./assets/HomeCare-2M1LgOV3.js","./assets/HomeTrips-Cu0FC470.js","./assets/Household-BLAJtcgd.js","./assets/Illustrations-DXortneB.js","./assets/KidGuides-DdBlaXVd.js","./assets/Kitchen-S_wY37qA.js","./assets/Learning-D_MBdDQY.js","./assets/Legal-CrIgGtEe.js","./assets/Library-MNo_zk4a.js","./assets/MarketYear-BWBzdlBB.js","./assets/MediaPanel-CjdxtjSA.js","./assets/MiniSaasPanel-v08X-DC3.js","./assets/Movement-DHbZOvNF.js","./assets/Nearby-jiPd1P6f.js","./assets/Notebook-DkeA8UCt.js","./assets/OfficialGuides-BHsQY3bw.js","./assets/Paper-Dfmh7muZ.js","./assets/Paperwork-CHWK-YYQ.js","./assets/PhotoReader-DH5UWK1I.js","./assets/Plan-Cw1IHH8u.js","./assets/Planner-CkLfBL7c.js","./assets/Plans-D8LtkAgg.js","./assets/PlayBox-Bv1oMmuC.js","./assets/Practical-BXQM3hET.js","./assets/PriceDesk-BZx6slaQ.js","./assets/Pricing-Crpn4AKY.js","./assets/Pricing-XZzTaQ9Z.css","./assets/Ramadan-BqeZGRYq.js","./assets/Readings-Cc_GB0Bj.js","./assets/RecipeImport-CjRTDmQz.js","./assets/RecurringList-0E4uR9XX.js","./assets/Reminders-BMV1vy7E.js","./assets/Samples-nuw8hcZF.js","./assets/ScalarForm-FE_dfEwD.js","./assets/Specialists-C6C8GXwW.js","./assets/Storybook-_B2jJBYI.js","./assets/ToolPage-CmiTK5g-.js","./assets/TripShare-DDGdCyoy.js","./assets/UtilityDesk-BurXuQXk.js","./assets/Validation-Cm_k2_Xs.js","./assets/Vision-D1H_2o8E.js","./assets/WeddingAlbum-BmKBi8CU.js","./assets/Wholesale-BqB_MAR0.js","./assets/Workshop-BFkWcbX4.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-BP3Hyjbg.js","./assets/index-wbNtwOI5.css","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-DtAgSVrm.js","./assets/registry-Deejy3Kf.js","./assets/sharing--4U6q46m.js","./assets/shelf-CZKc0I72.js","./assets/tool-definitions-B78YkCYZ.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/tool-engine-vSSiqXlH.js","./assets/vendor-Dk8-RHi1.js","./fonts/aref-ruqaa-700.woff2","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2","./fonts/el-messiri-500.woff2","./fonts/el-messiri-600.woff2","./fonts/el-messiri-700.woff2"]].flat(),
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
