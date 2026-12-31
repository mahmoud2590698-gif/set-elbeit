// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + '0cbb58ab40355c5c';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-C7YwRiTM.js","./assets/Brief-D_o7gjpl.js","./assets/CalendarTools-DnVDjyji.js","./assets/CareReview-2AJhOYo2.js","./assets/Catalogs-Z3DIDpN0.js","./assets/Checkup-DuO0gE56.js","./assets/Daily-ahN7BT8x.js","./assets/EarlyYears-uY1dbk1v.js","./assets/Exchange-WPmnG4_B.js","./assets/Expenses-Df9sKUdx.js","./assets/Family-DZItdAgJ.js","./assets/FamilyBudget-DU8imMXc.js","./assets/FamilyReading-uVpe5YTe.js","./assets/FamilyRoom-cYhhuoce.js","./assets/FamilyShelf-DYdc4HVd.js","./assets/FoodGuide--Tndgjl7.js","./assets/Garden-Bddy8nrB.js","./assets/HealthShelf-Cp9PC0OS.js","./assets/HomeCare-CLpjJbuJ.js","./assets/HomeTrips-CslO396i.js","./assets/Household-CrDXWJ1w.js","./assets/Illustrations-DXortneB.js","./assets/KidGuides-CASD5trJ.js","./assets/Kitchen-BQ5OCpaq.js","./assets/Learning-DW1umzxj.js","./assets/Legal-BvmyFYJu.js","./assets/Library-BUBBZgJl.js","./assets/MarketYear-QeTChTof.js","./assets/MediaPanel-BXb5DRrA.js","./assets/MiniSaasPanel-CekYWNs4.js","./assets/Movement-BwaM_jX_.js","./assets/Nearby-j9ALCL-R.js","./assets/Notebook-1GBB6nyl.js","./assets/OfficialGuides-BHsQY3bw.js","./assets/Paper-B1dhTjK0.js","./assets/Paperwork-CHWK-YYQ.js","./assets/PhotoReader-BjRP4nbn.js","./assets/Plan--IDEgXrQ.js","./assets/Planner-C4iFsE30.js","./assets/Plans-BdzHDPVe.js","./assets/PlayBox-OJnV5JXw.js","./assets/Practical-DSmMd1wg.js","./assets/PriceDesk-9_yH6eIt.js","./assets/Pricing-B4oBheFh.js","./assets/Pricing-XZzTaQ9Z.css","./assets/Ramadan-D_OeKhsW.js","./assets/Readings-Cc_GB0Bj.js","./assets/RecipeImport-CjRTDmQz.js","./assets/RecurringList-DY8FPe7u.js","./assets/Reminders-CrYUGVIY.js","./assets/Samples-Chb36PoB.js","./assets/ScalarForm-FE_dfEwD.js","./assets/Specialists-Cv0WiIRE.js","./assets/Storybook-DF2Gv2fG.js","./assets/ToolPage-B99iqEL1.js","./assets/TripShare-DDGdCyoy.js","./assets/UtilityDesk-B0gjfv0k.js","./assets/Validation-ButrLQcN.js","./assets/Vision-BNWK02--.js","./assets/WeddingAlbum-BmKBi8CU.js","./assets/Wholesale-Ca4769A6.js","./assets/Workshop-VxSLZqFt.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-C2YKwfCu.js","./assets/index-wbNtwOI5.css","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-CBoDcTrX.js","./assets/registry-27W26npn.js","./assets/sharing--4U6q46m.js","./assets/shelf-CZKc0I72.js","./assets/tool-definitions-B78YkCYZ.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/tool-engine-vSSiqXlH.js","./assets/vendor-Dk8-RHi1.js","./fonts/aref-ruqaa-700.woff2","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2","./fonts/el-messiri-500.woff2","./fonts/el-messiri-600.woff2","./fonts/el-messiri-700.woff2"]].flat(),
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
