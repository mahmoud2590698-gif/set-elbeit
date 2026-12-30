// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + '253e9a85549ac298';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-D6UiFa9J.js","./assets/Brief-30ZKntGc.js","./assets/CalendarTools-Bys7cKFn.js","./assets/CareReview-CGNsiJF2.js","./assets/Catalogs-SxBoeqVd.js","./assets/Checkup-BTTY-90x.js","./assets/Daily-B5V1q9I7.js","./assets/EarlyYears-BNBmhfh-.js","./assets/Exchange-DVvVCOQ9.js","./assets/Expenses-CRcPSlWM.js","./assets/Family-1Q_FTGQ9.js","./assets/FamilyBudget-B6QWYgW_.js","./assets/FamilyReading-CHl7NEZ0.js","./assets/FamilyRoom-M-SQzPUI.js","./assets/FamilyShelf-Dtdz0JFi.js","./assets/FoodGuide-pS5Gvx07.js","./assets/Garden-BPKhImFu.js","./assets/HealthShelf-Cp9PC0OS.js","./assets/HomeCare-BkiMtS0M.js","./assets/HomeTrips-DaM9w4MM.js","./assets/Household-BNXsHRtb.js","./assets/Illustrations-BYLL1daV.js","./assets/KidGuides-CeG4T1ya.js","./assets/Kitchen-CEWKJL9c.js","./assets/Learning-jY2pbo5r.js","./assets/Legal-Bn5rnTCs.js","./assets/Library-Cg45Ekvk.js","./assets/MarketYear-EXKuBo5g.js","./assets/MediaPanel-gnXxCt6-.js","./assets/MiniSaasPanel-B_6y2sWz.js","./assets/Movement-CBNgg6kM.js","./assets/Nearby-Byce6V9I.js","./assets/Notebook-DmrdIzt6.js","./assets/OfficialGuides-BHsQY3bw.js","./assets/Paper-CP6GoR4x.js","./assets/Paperwork-Ck9pzAjY.js","./assets/PhotoReader-wze8wxnG.js","./assets/Plan-Cu6zje4Y.js","./assets/Planner-U098Pw0o.js","./assets/Plans-BMLjQilU.js","./assets/PlayBox-B3YOZGnO.js","./assets/Practical-B2OhMV2M.js","./assets/PriceDesk-BNWAyQzB.js","./assets/Pricing-Bged3FY6.js","./assets/Pricing-XZzTaQ9Z.css","./assets/Ramadan-C78pkDB9.js","./assets/Readings-BvB8kNpF.js","./assets/RecipeImport-CjRTDmQz.js","./assets/RecurringList-CwyWc1NP.js","./assets/Reminders-ByNWXB0T.js","./assets/Samples-DjwjgTde.js","./assets/ScalarForm-Dpztewkw.js","./assets/Specialists-B8JWUI1a.js","./assets/Storybook-w0fTXL5R.js","./assets/ToolPage-tc1IIhnm.js","./assets/TripShare-DDGdCyoy.js","./assets/UtilityDesk-CWJ_tbOv.js","./assets/Validation-CSAiDn4u.js","./assets/Vision-BtZtSDQi.js","./assets/WeddingAlbum-BmKBi8CU.js","./assets/Wholesale-MtOo0HhV.js","./assets/Workshop-BB4Ydg9u.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-BS3rHyVF.js","./assets/index-wbNtwOI5.css","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-Died4E-S.js","./assets/registry-B3THf7GD.js","./assets/sharing--4U6q46m.js","./assets/shelf-DzfdPrq3.js","./assets/tool-definitions-B78YkCYZ.js","./assets/tool-engine-D2TLNKt8.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Dk8-RHi1.js","./fonts/aref-ruqaa-700.woff2","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2","./fonts/el-messiri-500.woff2","./fonts/el-messiri-600.woff2","./fonts/el-messiri-700.woff2"]].flat(),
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
