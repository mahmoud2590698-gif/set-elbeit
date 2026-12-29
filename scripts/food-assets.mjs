// Serve the local food model and ONNX Runtime files. Photos never leave the device.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const base='food-v1/';
const assets=new Map([
  ['ort.wasm.min.mjs', resolve('node_modules/onnxruntime-web/dist/ort.wasm.min.mjs')],
  ['ort-wasm-simd-threaded.mjs', resolve('node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs')],
  ['ort-wasm-simd-threaded.wasm', resolve('node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm')],
  ['ort-wasm-simd-threaded.jsep.mjs', resolve('node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.jsep.mjs')],
  ['ort-wasm-simd-threaded.jsep.wasm', resolve('node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.jsep.wasm')]
].map(([key,path])=>[base+key,path]));
const types={onnx:'application/octet-stream',mjs:'text/javascript',wasm:'application/wasm',txt:'text/plain'};
export function foodAssets(){
  return {
    name:'local-food-assets',
    apply:'build',
    buildStart(){for(const [fileName,path] of assets)this.emitFile({type:'asset',fileName,source:readFileSync(path)})}
  };
}
export function foodDev(){
  return {name:'local-food-dev',apply:'serve',configureServer(server){
    server.middlewares.use((req,res,next)=>{
      const key=(req.url||'').slice(1).split('?')[0];
      const path=assets.get(key);
      if(!path)return next();
      res.setHeader('Content-Type', types[key.split('.').pop()]||'application/octet-stream');
      res.end(readFileSync(path));
    });
  }};
}
