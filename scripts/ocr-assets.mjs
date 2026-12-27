// Vite build and dev use the same pinned worker, core, and language files.
// No OCR image, text or model request goes to a third-party host.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const base='ocr-v7.0.0-1/';
const assets=new Map(Object.entries({
  'engine.js':'tesseract.js/dist/tesseract.esm.min.js',
  'worker.js':'tesseract.js/dist/worker.min.js',
  'core.js':'tesseract.js-core/tesseract-core-lstm.wasm.js',
  'ara.traineddata.gz':'@tesseract.js-data/ara/4.0.0_best_int/ara.traineddata.gz',
  'eng.traineddata.gz':'@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz',
  'LICENSE.md':'tesseract.js/LICENSE.md',
  'core-license.txt':'tesseract.js-core/LICENSE',
  'tesseract.min.js.LICENSE.txt':'tesseract.js/dist/tesseract.min.js.LICENSE.txt',
  'worker.min.js.LICENSE.txt':'tesseract.js/dist/worker.min.js.LICENSE.txt'
}).map(([key,value])=>[base+key,resolve('node_modules',value)]));
export function ocrAssets(){
  return {
    name:'local-ocr-assets',
    apply:'build',
    buildStart(){for(const [fileName,path] of assets)this.emitFile({type:'asset',fileName,source:readFileSync(path)})}
  };
}
export function ocrDev(){
  return {name:'local-ocr-dev',apply:'serve',configureServer(server){
    server.middlewares.use((req,res,next)=>{
      const key=(req.url||'').slice(1).split('?')[0];
      const path=assets.get(key);
      if(!path)return next();
      res.setHeader('Content-Type',key.endsWith('.js')?'text/javascript':key.endsWith('.gz')?'application/gzip':'text/plain');
      res.end(readFileSync(path));
    });
  }};
}
