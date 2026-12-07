import React from 'react';
import { createRoot } from 'react-dom/client';
import { FileRouter, Routes, Route } from './ui';
import { App } from './App';
import { Validation } from './Validation';
import './style.css';
import './shell/fonts.css';
import './shell/design.css';
import './shell/navigation-overrides.css';
import './shell/refinements.css';
import './shell/themes.css';
import './shell/feminine-ui100.css';

createRoot(document.getElementById('root')!).render(<FileRouter><App /></FileRouter>);

// Offline support (MiniSaaS): register the service worker in production
// builds only, after load, and never let a failure reach the user — the
// app works fully without it, it just will not open offline yet.
if ((import.meta as any).env?.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* offline mode unavailable; app unaffected */ });
  });
}
