import {offlineShell} from './scripts/offline-shell.mjs';
import {roomsPlugin} from './deploy/rooms/service.mjs';
import {ocrAssets,ocrDev} from './scripts/ocr-assets.mjs';
import {foodAssets,foodDev} from './scripts/food-assets.mjs';
import {defineConfig} from 'vite';
export default defineConfig({plugins:[offlineShell(),roomsPlugin(),ocrAssets(),ocrDev(),foodAssets(),foodDev()],base:'./',build:{rollupOptions:{output:{manualChunks(id){if(id.includes('node_modules'))return 'vendor';if(id.endsWith('/tool-engine-recent.mjs'))return 'tool-engine-recent';if(id.endsWith('/tool-engine.mjs'))return 'tool-engine';if(id.endsWith('/tool-definitions.mjs'))return 'tool-definitions';if(/\/(data|validation-data|vision-data|brief-data|implementation-data)\.ts$/.test(id))return 'catalogue-data';}}}}});
