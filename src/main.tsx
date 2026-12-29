import React from 'react';
import { createRoot } from 'react-dom/client';
import { FileRouter, Routes, Route } from './ui';
import { ReminderBanner } from './shell/plus/ReminderBanner';
import { isHiddenForLaunch } from './shell/registry';
import './shell/plus/plus.css';
import { App } from './App';
import { Validation } from './Validation';
import './style.css';
import './shell/fonts.css';
import './shell/design.css';
import './shell/navigation-overrides.css';
import './shell/refinements.css';
import './shell/themes.css';
import './shell/feminine-ui100.css';

const albumInvite=location.hash.match(/^#\/album\/([a-f0-9]{48})$/)?.[1];
const Guest=React.lazy(()=>import('./shell/plus/WeddingAlbum').then(m=>({default:m.GuestUpload})));
createRoot(document.getElementById('root')!).render(albumInvite?<React.Suspense fallback={<p>تحميل الألبوم…</p>}><Guest invite={albumInvite}/></React.Suspense>:<><FileRouter><App /></FileRouter><ReminderBanner /></>);

// Offline support (MiniSaaS): register the service worker in production
// builds only, after load, and never let a failure reach the user — the
// app works fully without it, it just will not open offline yet.
if ((import.meta as any).env?.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message',event=>{
    const data=event.data;
    if(data?.type==='seb-open-reminder'&&Number.isInteger(data.id))location.hash=isHiddenForLaunch(data.id)?'/tools':'/tool/'+data.id;
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* offline mode unavailable; app unaffected */ });
  });
}
