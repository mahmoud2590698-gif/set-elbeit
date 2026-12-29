// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + '8eba7f3423791cee';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-eUMqGHUq.js","./assets/Brief-Bu9Y9bUb.js","./assets/CalendarTools-BsxPqamH.js","./assets/CareReview-DLRhH7tq.js","./assets/Catalogs-BFfwHssP.js","./assets/Checkup-7F669mOo.js","./assets/Daily-CqEy3hJn.js","./assets/EarlyYears-BYJraUJZ.js","./assets/Exchange-DEkPYDku.js","./assets/Expenses-DXMzEH1Q.js","./assets/Family-WbKLaUr7.js","./assets/FamilyBudget-CKvPx3XL.js","./assets/FamilyReading-BkxlxVwZ.js","./assets/FamilyRoom-p5RO3bC5.js","./assets/FamilyShelf-Btx_ZQBE.js","./assets/FoodGuide-BRbzfXaP.js","./assets/Garden-s5m0KPE0.js","./assets/HealthShelf-BBXaA-YW.js","./assets/HomeCare-BaTgpxAP.js","./assets/HomeTrips-BNeRft5b.js","./assets/Household-C1Tjibc9.js","./assets/Illustrations-BQT0GbMI.js","./assets/KidGuides-CmCyECAR.js","./assets/Kitchen-CWko3NJo.js","./assets/Learning-BvwwxXb6.js","./assets/Legal-D8IznKcc.js","./assets/Library-DmGdZjLu.js","./assets/MarketYear-CLNcxgNg.js","./assets/MediaPanel-rsFnZiCN.js","./assets/MiniSaasPanel-CXpcQjUi.js","./assets/Movement-BkZZhQvi.js","./assets/Nearby-CmOVKAog.js","./assets/Notebook-C-LpPMao.js","./assets/OfficialGuides-R-zidSLI.js","./assets/Paper-CvP6b3P4.js","./assets/Paperwork-GFfQheBr.js","./assets/PhotoReader-CjSJKOVw.js","./assets/Plan-JLbZ7LMy.js","./assets/Planner-DXN4vtDt.js","./assets/Plans-B6KcF3Lz.js","./assets/PlayBox-BSQuWmKT.js","./assets/Practical-CFEsVLJf.js","./assets/PriceDesk-DEypi71A.js","./assets/Pricing-jHbOfS47.js","./assets/Readings-DW_skNHN.js","./assets/RecipeImport-BbslvwUj.js","./assets/RecurringList-a7tnCAnK.js","./assets/Reminders-Zkvexqir.js","./assets/Samples-jLr9BFAt.js","./assets/ScalarForm-CLeDX9bE.js","./assets/Specialists-CBDRBqYe.js","./assets/Storybook-L9Z7w7rz.js","./assets/ToolPage-BCkJp6re.js","./assets/TripShare-sG2FlHUU.js","./assets/UtilityDesk-C6JoszrB.js","./assets/Validation-C9grKo6D.js","./assets/Vision-JcwNMHnL.js","./assets/WeddingAlbum-sULv12t0.js","./assets/Wholesale-C2Wm4qXk.js","./assets/Workshop-DFK7rKK_.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-DoKuquKB.js","./assets/index-nw0K3rnR.css","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-Bm9RBIm3.js","./assets/registry-CFP3icoD.js","./assets/sharing-D-YCI7_l.js","./assets/shelf-CTZbDM3j.js","./assets/tool-definitions-DjDUM9YO.js","./assets/tool-engine-DEjyAqSx.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Bvlcdvno.js","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2"]].flat(),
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
