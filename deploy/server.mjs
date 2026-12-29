import {frontendOrigin,sharingCors} from './rooms/origin.mjs';
import {menuService} from './rooms/menu.mjs';
import {createServer} from 'node:http';
import {readdirSync,createReadStream} from 'node:fs';
import {extname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {roomService} from './rooms/service.mjs';
import {albumService} from './rooms/album.mjs';

const types={json:"application/json",mp3:'audio/mpeg',html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',mjs:'text/javascript',svg:'image/svg+xml',png:'image/png',webp:'image/webp',woff2:'font/woff2',webmanifest:'application/manifest+json',gz:'application/gzip',txt:'text/plain',md:'text/plain',wasm:'application/wasm',onnx:'application/octet-stream'};
export function appServer(frontend=process.env.SEB_FRONTEND_ORIGIN){
 const allowed=frontendOrigin(frontend);
 const root=fileURLToPath(new URL('../dist/',import.meta.url));
 const files=new Map();
 function scan(dir){
  for(const e of readdirSync(join(root,dir),{withFileTypes:true})){
   const path=dir+e.name;
   if(e.isDirectory())scan(path+'/');
   else if(e.isFile()&&Object.hasOwn(types,extname(path).slice(1)))files.set('/'+path,types[extname(path).slice(1)]);
  }
 }
 scan('');
 if(!files.has('/index.html'))throw Error('Run npm run build first');
 const menu=menuService(Date.now,allowed),room=roomService(Date.now,allowed),album=albumService(Date.now,allowed);
 return createServer({requestTimeout:30000},(req,res)=>{
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Frame-Options','DENY');
  if(sharingCors(req,res,allowed))return;
  menu(req,res,()=>room(req,res,()=>album(req,res,()=>{
   let path=req.url.split('?')[0];
   if(path==='/')path='/index.html';
   if(!files.has(path)){
    if(files.has('/404.html')&&['GET','HEAD'].includes(req.method)){
     res.writeHead(404,{'Content-Type':files.get('/404.html'),'Cache-Control':'no-cache'});
     if(req.method==='HEAD')return res.end();
     return createReadStream(join(root,'404.html')).on('error',()=>res.destroy()).pipe(res);
    }
    res.writeHead(404).end();return
   }
   if(!['GET','HEAD'].includes(req.method)){res.writeHead(405).end();return}
   res.setHeader('Content-Type',files.get(path));
   res.setHeader('Cache-Control',path.startsWith('/assets/')?'public,max-age=31536000,immutable':'no-cache');
   if(req.method==='HEAD')return res.end();
   createReadStream(join(root,path)).on('error',()=>res.destroy()).pipe(res);
  })));
 });
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const app=appServer();
 const host=process.env.SEB_BIND||'127.0.0.1';
 app.listen(Number(process.env.PORT||4173),host,()=>console.log('Listening on',host,app.address().port));
}
