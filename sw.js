// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + '8bcc3b716ddc1532';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-BfK53okm.js","./assets/Brief-DocNWvEm.js","./assets/CalendarTools-DZF2V5tR.js","./assets/CareReview-B0M7KHvR.js","./assets/Catalogs-Dh-Feikn.js","./assets/Checkup-BplS4Emu.js","./assets/Daily-B6jToyHl.js","./assets/EarlyYears-CnHwpVxs.js","./assets/Exchange-Ngd0xmA3.js","./assets/Expenses-D3CaAzGz.js","./assets/Family-C74uFaH4.js","./assets/FamilyBudget-BaRNdray.js","./assets/FamilyReading-CNQMrZVW.js","./assets/FamilyRoom-CfrU8zNx.js","./assets/FamilyShelf-DPr5TQDg.js","./assets/FoodGuide-By6PnynK.js","./assets/Garden-BO5V2mqb.js","./assets/HealthShelf-Cp9PC0OS.js","./assets/HomeCare-C6Amh5Af.js","./assets/HomeTrips-r1H7Z-TX.js","./assets/Household-CwO004m7.js","./assets/Illustrations-BYLL1daV.js","./assets/KidGuides-Bvf1EZzf.js","./assets/Kitchen-vJkP8zCP.js","./assets/Learning-CD5o__B9.js","./assets/Legal-DjOx6NmW.js","./assets/Library-luGLJ-dM.js","./assets/MarketYear-B3tmJPZ3.js","./assets/MediaPanel-B4S2NGMm.js","./assets/MiniSaasPanel-D8mqst2X.js","./assets/Movement-BdzmAVcB.js","./assets/Nearby-DnLYsfJX.js","./assets/Notebook-B8qFfg5A.js","./assets/OfficialGuides-BHsQY3bw.js","./assets/Paper-CC63xS8G.js","./assets/Paperwork-Ck9pzAjY.js","./assets/PhotoReader-Dqe_Kl3z.js","./assets/Plan-DoE4DBRl.js","./assets/Planner-D8uEz_lh.js","./assets/Plans-Bc6JMXFk.js","./assets/PlayBox-CVBM8N43.js","./assets/Practical-br70iv1L.js","./assets/PriceDesk-QTJ1L4cd.js","./assets/Pricing-XZzTaQ9Z.css","./assets/Pricing-oklvizs1.js","./assets/Readings-BvB8kNpF.js","./assets/RecipeImport-CjRTDmQz.js","./assets/RecurringList-_o3jIzYQ.js","./assets/Reminders-5dDQB_67.js","./assets/Samples-vcXJtGP8.js","./assets/ScalarForm-Dpztewkw.js","./assets/Specialists-CXYIllIQ.js","./assets/Storybook-B9r87Gy_.js","./assets/ToolPage-CkVE9RPd.js","./assets/TripShare-DDGdCyoy.js","./assets/UtilityDesk-lVn53Eni.js","./assets/Validation-TSBs6-Tj.js","./assets/Vision-BMWmZpoS.js","./assets/WeddingAlbum-BmKBi8CU.js","./assets/Wholesale-Vhcl1YVS.js","./assets/Workshop-ZYX57vf8.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-2MRjgp9C.css","./assets/index-irWOyLLM.js","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-Dv6BaP3B.js","./assets/registry-CnYojPpY.js","./assets/sharing--4U6q46m.js","./assets/shelf-DzfdPrq3.js","./assets/tool-definitions-B78YkCYZ.js","./assets/tool-engine-D2TLNKt8.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Dk8-RHi1.js","./fonts/aref-ruqaa-700.woff2","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2","./fonts/el-messiri-500.woff2","./fonts/el-messiri-600.woff2","./fonts/el-messiri-700.woff2"]].flat(),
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
