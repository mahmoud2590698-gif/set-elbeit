import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';

// Version the offline shell with the exact output, including lazy tool chunks.
export function offlineShell(){
 return {name:'seb-offline-shell',apply:'build',async writeBundle(options,bundle){
   const dir=resolve(options.dir||'dist');
   const files=Object.keys(bundle).filter(p=>/\.(js|css|mp3)$/.test(p));
   for(const font of await readdir(resolve(dir,'fonts')))if(font.endsWith('.woff2'))files.push('fonts/'+font);
   const assets=files.sort().map(p=>'./'+p);
   const source=await readFile('public/sw.js','utf8');
   const hash=createHash('sha256').update(source).update(JSON.stringify(assets));
   for(const path of ['index.html','manifest.webmanifest',...files.filter(p=>p.startsWith('fonts/'))]){
     hash.update(await readFile(resolve(dir,path)));
   }
   const revision=hash.digest('hex').slice(0,16);
   const worker=source.replace('/* REVISION */',revision).replace('/* BUILT_ASSETS */',JSON.stringify(assets));
   await writeFile(resolve(dir,'sw.js'),worker);
 }};
}
