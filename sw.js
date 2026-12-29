// sw.js — ست البيت offline worker.
// Strategy: navigations are network-first (fresh app when online, cached
// shell when offline); static assets are cache-first (Vite fingerprints
// them, so a cached copy can never go stale under the same URL).
// Cache names belong to this registration, including subpath deployments.
const PREFIX = 'seb:' + self.registration.scope + ':';
const VERSION = PREFIX + '6aae3651736c75c8';
const SHELL_CACHE = VERSION + '-shell';
const RUNTIME_CACHE = VERSION + '-runtime';
const PRECACHE = [
  ...[["./assets/Activities-ByHNnKLG.js","./assets/Brief-z2c7xY63.js","./assets/CalendarTools-CpAdiXv6.js","./assets/CareReview-Dd58EZkT.js","./assets/Catalogs-D2M93WT8.js","./assets/Checkup-ByxwIPWV.js","./assets/Daily-DDDsdGVj.js","./assets/EarlyYears-BrEuQyzS.js","./assets/Exchange-CFShGkcB.js","./assets/Expenses-BVBRYC2Y.js","./assets/Family-dPh1oEOP.js","./assets/FamilyBudget-BR8Z-F1B.js","./assets/FamilyReading-BJR_zbjF.js","./assets/FamilyRoom-D2WGyK46.js","./assets/FamilyShelf-u0yNthtQ.js","./assets/FoodGuide-D-mh4EsM.js","./assets/Garden-MyKrB3eM.js","./assets/HealthShelf-BBXaA-YW.js","./assets/HomeCare-BowGyL4M.js","./assets/HomeTrips-bON7aWcA.js","./assets/Household-8_u8n2CN.js","./assets/Illustrations-BQT0GbMI.js","./assets/KidGuides-CXjNSOoF.js","./assets/Kitchen-Du5Hfc4s.js","./assets/Learning-DXQ10bll.js","./assets/Legal-BAtwJqxY.js","./assets/Library-CxRr3rvj.js","./assets/MarketYear-Dq51DiIt.js","./assets/MediaPanel-Ch2EjFXL.js","./assets/MiniSaasPanel-DyiJtHS6.js","./assets/Movement-DJxhZPg3.js","./assets/Nearby-lBjglK6X.js","./assets/Notebook-CBxqGF68.js","./assets/OfficialGuides-R-zidSLI.js","./assets/Paper-C339WVKC.js","./assets/Paperwork-GFfQheBr.js","./assets/PhotoReader-Brt7ZAmE.js","./assets/Plan-D3wMZZfT.js","./assets/Planner-VYye6NQc.js","./assets/Plans-D_JGJ2u4.js","./assets/PlayBox-CjrdEp7T.js","./assets/Practical-CX60h8vA.js","./assets/PriceDesk-DusZjcE7.js","./assets/Pricing-BJRNq_-N.js","./assets/Readings-DW_skNHN.js","./assets/RecipeImport-BbslvwUj.js","./assets/RecurringList-CmOzMP70.js","./assets/Reminders-O7LZcge5.js","./assets/Samples-CvvE64i5.js","./assets/ScalarForm-CLeDX9bE.js","./assets/Specialists-DJ5nnfNz.js","./assets/Storybook-CYOZtWsf.js","./assets/ToolPage-tbL2A1vN.js","./assets/TripShare-sG2FlHUU.js","./assets/UtilityDesk-BuaBudiX.js","./assets/Validation-DFUuOsBH.js","./assets/Vision-9na4h7wt.js","./assets/WeddingAlbum-BWlISBjt.js","./assets/Wholesale-nXHmY89c.js","./assets/Workshop-CZLDwMhc.js","./assets/catalogue-data-BkgZvuTu.js","./assets/crypto-backup-DhZopbaP.js","./assets/hum-Ccmi8Z7c.mp3","./assets/index-AZxGEAm5.css","./assets/index-BwEkrqeA.js","./assets/mediaStore-b2Dz_qls.js","./assets/moon-BMvlRsdH.mp3","./assets/practical-z2SNA_lV.js","./assets/shelf-CTZbDM3j.js","./assets/tool-definitions-D9S_pLdh.js","./assets/tool-engine-DEjyAqSx.js","./assets/tool-engine-recent-DcDUSoXB.js","./assets/vendor-Bvlcdvno.js","./fonts/cairo-arabic-400.woff2","./fonts/cairo-arabic-600.woff2","./fonts/cairo-latin-400.woff2","./fonts/cairo-latin-600.woff2","./fonts/cairo-latin-ext-400.woff2","./fonts/cairo-latin-ext-600.woff2","./ocr-v7.0.0-1/core.js","./ocr-v7.0.0-1/engine.js","./ocr-v7.0.0-1/worker.js"]].flat(),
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
        if (res.status === 200 && ['image','font','style','script'].includes(req.destination) && !/no-store|private/i.test(res.headers.get('Cache-Control')||'')) {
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
