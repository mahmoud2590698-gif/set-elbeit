import React from 'react';
import { createRoot } from 'react-dom/client';
import { FileRouter, Routes, Route } from './ui';
import { App } from './App';
import { Validation } from './Validation';
import './style.css';
import './shell/fonts.css';
import './shell/design.css';

createRoot(document.getElementById('root')!).render(<FileRouter><App /></FileRouter>);
