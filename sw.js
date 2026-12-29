// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + 'b013adda8576626b';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const RUNTIME_ASSETS = ["./assets/hum-Ccmi8Z7c.mp3","./assets/moon-BMvlRsdH.mp3","./ocr-v7.0.0-1/LICENSE.md","./ocr-v7.0.0-1/ara.traineddata.gz","./ocr-v7.0.0-1/core-license.txt","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/eng.traineddata.gz","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/tesseract.min.js.LICENSE.txt","./ocr-v7.0.0-1/worker.js","./ocr-v7.0.0-1/worker.min.js.LICENSE.txt"];
const PRECACHE = [
  ...[["./assets/Activities-BjA4CXPQ.js","./assets/Brief-cbm1cVQX.js","./assets/CalendarTools-B6TqAurD.js","./assets/CareReview-BDaPePtK.js","./assets/Catalogs-DnkqXpRP.js","./assets/Checkup-DilOuoCg.js","./assets/Daily-BPkLJTXU.js","./assets/EarlyYears-COC1kH77.js","./assets/Exchange-C4CSgxyX.js","./assets/Expenses-B1EGt1Cz.js","./assets/Family-IQQ9WQ3n.js","./assets/FamilyBudget-BuRyU-bV.js","./assets/FamilyReading-QGGYICQn.js","./assets/FamilyRoom-QDwb_tbg.js","./assets/FamilyShelf-7g75klSI.js","./assets/FoodGuide-DG4e5cFN.js","./assets/Garden-BPFm2aHp.js","./assets/HealthShelf-BBXaA-YW.js","./assets/HomeCare-DqPMnxZV.js","./assets/HomeTrips-YPf_cix4.js","./assets/Household-DBhqzBUX.js","./assets/Illustrations-BQT0GbMI.js","./assets/KidGuides-BxTd2xr1.js","./assets/Kitchen-BTpnTH_p.js","./assets/Learning-DDGymFZr.js","./assets/Legal-DJ3eRj5X.js","./assets/Library-BgWWN2at.js","./assets/MarketYear-zSQ90gwq.js","./assets/MediaPanel-QYehzNZS.js","./assets/MiniSaasPanel-B7CBJlCb.js","./assets/Movement-CxJohVLG.js","./assets/Nearby-BFHIYNGB.js","./assets/Notebook-EFoKSaXO.js","./assets/OfficialGuides-R-zidSLI.js","./assets/Paper-DKmE385Z.js","./assets/Paperwork-GFfQheBr.js","./assets/PhotoReader-Cz4QDEgP.js","./assets/Plan-zLwMyDPF.js","./assets/Planner-Dc6BeZ0X.js","./assets/Plans-CZtjkcNz.js","./assets/PlayBox-a-emdDsS.js","./assets/Practical-NdgkSbCI.js","./assets/PriceDesk-D0rwtt2n.js","./assets/Pricing-C65eYHFY.js","./assets/Readings-DW_skNHN.js","./assets/RecipeImport-BbslvwUj.js","./assets/RecurringList-C5EIk4iu.js","./assets/Reminders-D0ZUZ34k.js","./assets/Samples-CjrSQ9yO.js","./assets/ScalarForm-CLeDX9bE.js","./assets/Specialists-BzgyhFMX.js","./assets/Storybook-DHXjcI7V.js","./assets/ToolPage-g8v-5-RB.js","./assets/TripShare-sG2FlHUU.js","./assets/UtilityDesk-B2ZHyjdp.js","./assets/Validation-B_rmqfTV.js","./assets/Vision-DXeBvyVO.js","./assets/WeddingAlbum-BLa8RFZX.js","./assets/Wholesale-DH2mYiZR.js","./assets/Workshop-cSX3m8n0.js","./assets/careWorker-DMnD9Eb1.js","./assets/catalogue-data-DJAzwIES.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-B-4hzAFC.js","./assets/index-nw0K3rnR.css","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-xu2MNY9Q.js","./assets/registry-BQNPgpOp.js","./assets/sharing--4U6q46m.js","./assets/shelf-CTZbDM3j.js","./assets/tool-definitions-DjDUM9YO.js","./assets/tool-engine-DEjyAqSx.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Bvlcdvno.js","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2"]].flat(),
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
