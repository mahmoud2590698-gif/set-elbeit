import {randomBytes,createHash} from 'node:crypto';
import {zipSync} from 'fflate';
import jpeg from 'jpeg-js';

const key=()=>randomBytes(24).toString('hex');
const reject=status=>{throw Object.assign(Error(),{status})};
const MB=1024*1024;
export function albumService(now=Date.now){
 const albums=new Map(),invites=new Map(),limits=new Map();
 let used=0,active=0;
 function drop(a){
  albums.delete(a.owner);invites.delete(a.invite);used-=a.size;
  a.files.clear();a.closed=true;
 }
 function expire(){
  for(const a of albums.values())if(a.until<=now())drop(a);
  for(const [ip,b] of limits)if(b.until<=now())limits.delete(ip);
 }
 setInterval(expire,30000).unref();
 return async(req,res,next)=>{
  if(req.url!=='/api/album')return next();
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Type','application/json');
  if(req.method==='HEAD'){res.setHeader('X-Album','1');res.statusCode=204;res.end();return}
  const send=x=>res.end(JSON.stringify(x));
  if(active>=8){res.statusCode=429;return send({})}
  active++;
  try{
   if(req.method!=='POST'||!req.headers.origin||new URL(req.headers.origin).host!==req.headers.host||
    !['same-origin',undefined].includes(req.headers['sec-fetch-site']))reject(403);
   const op=req.headers['x-action'],secret=req.headers['x-key'];
   expire();
   const ip=req.socket.remoteAddress;
   if(!limits.has(ip)){if(limits.size>=2048)reject(429);limits.set(ip,{until:now()+60000,n:0})}
   if(++limits.get(ip).n>180)reject(429);
   if(op==='create'){
    if(albums.size>=32)reject(429);
    const a={owner:key(),invite:key(),until:now()+3600000,size:0,files:new Map(),closed:false};
    albums.set(a.owner,a);invites.set(a.invite,a);
    return send({owner:a.owner});
   }
   if(op==='upload'){
    const a=invites.get(secret);if(!a||a.closed)reject(410);
    if(req.headers['content-type']!=='image/jpeg')reject(415);
    const parts=[];let n=0;
    for await(const chunk of req){n+=chunk.length;if(n>2*MB)reject(413);parts.push(chunk)}
    if(a.closed||a.until<=now())reject(410);
    const data=Buffer.concat(parts);
    const id=createHash('sha256').update(data).digest('hex');
    if(a.files.has(id))return send({duplicate:true});
    if(a.files.size>=60)reject(413);
    // Decode and re-encode to retain only image pixels, never names, GPS or EXIF.
    const img=jpeg.decode(data,{maxResolutionInMP:3,maxMemoryUsageInMB:96,tolerantDecoding:false});
    const bytes=jpeg.encode({width:img.width,height:img.height,data:img.data},85).data;
    if(a.size+bytes.length>24*MB||used+bytes.length>96*MB)reject(413);
    a.files.set(id,bytes);a.size+=bytes.length;used+=bytes.length;
    return send({ok:true});
   }
   const a=albums.get(secret);if(!a)reject(410);
   if(op==='erase'){drop(a);return send({ok:true})}
   if(op==='close'){a.closed=true;invites.delete(a.invite)}
   if(op==='remove'){
    const id=req.headers['x-photo'],img=a.files.get(id);if(!img)reject(404);
    a.files.delete(id);a.size-=img.length;used-=img.length;
   }
   if(op==='download'){
    if(!a.files.size)reject(404);
    const files=Object.fromEntries([...a.files.values()].map((x,i)=>['photo-'+(i+1)+'.jpg',x]));
    res.setHeader('Content-Type','application/zip');return res.end(zipSync(files,{level:0}));
   }
   if(op==='photo'){
    const img=a.files.get(req.headers['x-photo']);if(!img)reject(404);
    res.setHeader('Content-Type','image/jpeg');return res.end(img);
   }
   if(!['list','close','remove'].includes(op))reject(400);
   send({until:a.until,invite:a.closed?'':a.invite,ids:[...a.files.keys()],size:a.size});
  }catch(e){res.statusCode=e.status||400;send({})}finally{active--}
 };
}
