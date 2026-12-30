import React from 'react';
import { createRoot } from 'react-dom/client';
import { FileRouter, Routes, Route } from './ui';
import { ReminderBanner } from './shell/plus/ReminderBanner';
import { HIDDEN_FOR_LAUNCH } from './hidden-launch.mjs';
import './shell/plus/plus.css';
import { App } from './App';
import './style.css';
import './shell/fonts.css';
import './shell/design.css';
import './shell/navigation-overrides.css';
import './shell/refinements.css';
import './shell/themes.css';
import './shell/feminine-ui100.css';
import './shell/soft-ui.css';
import "./shell/daily.css";
import "./shell/sliding.css";
import "./shell/typography.css";

if (!location.hash && location.pathname !== '/' && !location.pathname.endsWith('/') && !location.pathname.endsWith('/index.html') && !/\.[a-z0-9]+$/i.test(location.pathname)) {
  const marker = '/set-elbeit';
  const at = location.pathname.indexOf(marker);
  const base = at >= 0 ? location.pathname.slice(0, at + marker.length) + '/' : '/';
  location.replace(base + '#/not-found');
}

const Guest=React.lazy(()=>import('./shell/plus/WeddingAlbum').then(m=>({default:m.GuestUpload})));

function albumInviteFrom(hash:string){
  return hash.match(/^#\/album\/([a-f0-9]{48})$/)?.[1];
}

function Root(){
  const [hash,setHash]=React.useState(location.hash);
  React.useEffect(()=>{
    const onHash=()=>setHash(location.hash);
    addEventListener('hashchange',onHash);
    return ()=>removeEventListener('hashchange',onHash);
  },[]);
  const albumInvite=albumInviteFrom(hash);
  if(albumInvite)return <React.Suspense fallback={<p>تحميل الألبوم…</p>}><Guest invite={albumInvite}/></React.Suspense>;
  return <><FileRouter><App /></FileRouter><ReminderBanner /></>;
}

createRoot(document.getElementById('root')!).render(<Root />);

// Offline support (MiniSaaS): register the service worker in production
// builds only, after load, and never let a failure reach the user — the
// app works fully without it, it just will not open offline yet.
if ((import.meta as any).env?.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message',event=>{
    const data=event.data;
    if(data?.type==='seb-open-reminder'&&Number.isInteger(data.id))location.hash=(data.id in HIDDEN_FOR_LAUNCH)?'/tools':'/tool/'+data.id;
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* offline mode unavailable; app unaffected */ });
  });
}
import './shell/pilot.css';
