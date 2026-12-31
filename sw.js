// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + '74b694315b793203';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-CHMJ6R-o.js","./assets/Brief-d20kP7iv.js","./assets/CalendarTools-fi1Nu79C.js","./assets/CareReview-EAUyRHvY.js","./assets/Catalogs-DMLcUX9y.js","./assets/Checkup-COfBNtsS.js","./assets/Daily-BpWf6HEl.js","./assets/EarlyYears-DukHpNJ0.js","./assets/Exchange-DCSKca71.js","./assets/Expenses-CmNfLYk1.js","./assets/Family-jMZOzZph.js","./assets/FamilyBudget-o7cOM22j.js","./assets/FamilyReading-BaCnBMoM.js","./assets/FamilyRoom-B1DXtn7q.js","./assets/FamilyShelf-CCb6vJEp.js","./assets/FoodGuide-BL_fGS7I.js","./assets/Garden-V2Vrm_iS.js","./assets/HealthShelf-Cp9PC0OS.js","./assets/HomeCare-D_p-vmpY.js","./assets/HomeTrips-DS-Phg8E.js","./assets/Household-CphUWo0m.js","./assets/Illustrations-DXortneB.js","./assets/KidGuides-dwt-ks_5.js","./assets/Kitchen-8ayaT4DZ.js","./assets/Learning-Dya1x_V4.js","./assets/Legal-jEmm7X7x.js","./assets/Library-Bbk_t8YP.js","./assets/MarketYear-C4fTMZYt.js","./assets/MediaPanel-NsI9V2yb.js","./assets/MiniSaasPanel-14z8I3Vi.js","./assets/Movement-dHcriRXW.js","./assets/Nearby-DpAf9Neu.js","./assets/Notebook-D8V2LI3a.js","./assets/OfficialGuides-BHsQY3bw.js","./assets/Paper-qcJQKQu3.js","./assets/Paperwork-CHWK-YYQ.js","./assets/PhotoReader-TtsRRBlJ.js","./assets/Plan-XA9F2NU3.js","./assets/Planner-BQSKrKdh.js","./assets/Plans-Ces0Tu5u.js","./assets/PlayBox-BYcd0WG9.js","./assets/Practical-Cnq2W3v1.js","./assets/PriceDesk-DyYk_m5_.js","./assets/Pricing-JdVAq1Dy.js","./assets/Pricing-XZzTaQ9Z.css","./assets/Ramadan-Eo5sDXPd.js","./assets/Readings-Cc_GB0Bj.js","./assets/RecipeImport-CjRTDmQz.js","./assets/RecurringList-BnRXy_jW.js","./assets/Reminders-B30_xHma.js","./assets/Samples-BnncUpxJ.js","./assets/ScalarForm-FE_dfEwD.js","./assets/Specialists-C6IsZfx-.js","./assets/Storybook-DFK-2eKT.js","./assets/ToolPage-Cai2Y54j.js","./assets/TripShare-DDGdCyoy.js","./assets/UtilityDesk-CwSIafdM.js","./assets/Validation-Dgd9bm9u.js","./assets/Vision-jw0I2r36.js","./assets/WeddingAlbum-BmKBi8CU.js","./assets/Wholesale-CZ6Lxuo1.js","./assets/Workshop-CFDaPLOK.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-eISNO538.js","./assets/index-wbNtwOI5.css","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-Bo36tlwZ.js","./assets/registry-palW9md-.js","./assets/sharing--4U6q46m.js","./assets/shelf-CZKc0I72.js","./assets/tool-definitions-B78YkCYZ.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/tool-engine-vSSiqXlH.js","./assets/vendor-Dk8-RHi1.js","./fonts/aref-ruqaa-700.woff2","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2","./fonts/el-messiri-500.woff2","./fonts/el-messiri-600.woff2","./fonts/el-messiri-700.woff2"]].flat(),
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
