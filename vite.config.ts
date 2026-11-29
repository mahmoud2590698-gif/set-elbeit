import {defineConfig} from 'vite';
export default defineConfig({build:{rollupOptions:{output:{manualChunks(id){if(id.includes('node_modules'))return 'vendor';if(id.endsWith('/tool-engine.mjs'))return 'tool-engine';if(id.endsWith('/tool-definitions.mjs'))return 'tool-definitions';if(/\/(data|validation-data|vision-data|brief-data|implementation-data)\.ts$/.test(id))return 'catalogue-data';}}}}});
