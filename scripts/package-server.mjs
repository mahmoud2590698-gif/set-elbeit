// Ship the tested static output with the server. No credentials, source maps,
// dev dependencies, test fixtures or local configuration files are copied.
import {readFile,writeFile,readdir,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {build} from 'esbuild';
import {zipSync,strToU8} from 'fflate';
import {join,relative,sep} from 'node:path';
const result=await build({entryPoints:['deploy/server.mjs'],platform:'node',format:'esm',bundle:true,
 target:'node22',write:false,banner:{js:"import {createRequire as sebRequire} from 'node:module';const require=sebRequire(import.meta.url);"}});
execFileSync(process.execPath,['--input-type=module','--check'],{input:result.outputFiles[0].contents});
const files={'deploy/server.mjs':result.outputFiles[0].contents};
for(const file of await readdir('dist',{recursive:true,withFileTypes:true})){
 if(!file.isFile()||file.name.endsWith('.map')||file.name.startsWith('.'))continue;
 const name=join(file.parentPath,file.name);
 files[relative('.',name).split(sep).join('/')]=await readFile(name);
}
if(!files['dist/index.html']||!files['dist/sharing.json'])throw Error('Build the app first');
for(const name of ['fflate','jpeg-js','react','react-dom','scheduler']){
 files['licenses/'+name+'.txt']=await readFile('node_modules/'+name+'/LICENSE');
}
files['START.cmd']=strToU8('@echo off\r\ncd /d "%~dp0"\r\nnode deploy/server.mjs\r\npause\r\n');
files['README.md']=await readFile('deploy/PORTABLE.md');
files['Dockerfile']=strToU8('FROM node:24-bookworm-slim\nWORKDIR /app\nCOPY deploy ./deploy\nCOPY dist ./dist\nCOPY licenses ./licenses\nENV SEB_BIND=0.0.0.0 PORT=4173\nEXPOSE 4173\nUSER node\nCMD ["node","deploy/server.mjs"]\n');
await mkdir('qa/output',{recursive:true});
await writeFile('qa/output/set-elbeit-server.zip',zipSync(files,{level:4}));
console.log('Packaged',Object.keys(files).length,'files');
