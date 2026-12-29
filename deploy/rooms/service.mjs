import {menuService} from './menu.mjs';
import {albumService} from './album.mjs';
import {randomBytes} from 'node:crypto';
import {layouts,moderated,entry,clean,watchPlan,watchStatus,watchOk} from '../../src/shell/plus/room-model.mjs';
const token=()=>randomBytes(24).toString('hex');
const deny=(status=400)=>{throw Object.assign(Error('Invalid request'),{status})};
export function roomService(now=Date.now){
 const rooms=new Map(),limits=new Map();
 function expire(){
  for(const [k,r] of rooms)if(r.until<=now())rooms.delete(k);
  for(const [k,r] of limits)if(r.until<=now())limits.delete(k);
 }
 const timer=setInterval(expire,30000);timer.unref();
 function transact(b){
  const {action,id}=b;
  if(!Number.isInteger(id)||!Object.hasOwn(layouts,id))deny();
  if(action==='create'){
   expire();if(rooms.size>=64)deny(429);
   const code=token(),key=token(),name=clean(b.name,24);
   rooms.set(code,{id,until:now()+3600000,owner:key,users:new Map([[key,name]]),rows:[],seq:0,watch:null,ok:{}});
   return {code,key};
  }
  if(typeof b.code!=='string'||b.code.length!==48)deny();
  const r=rooms.get(b.code);
  if(!r||r.id!==id||r.until<=now())deny(404);
  if(action==='join'){
   if(r.users.size>=12)deny(429);
   const name=clean(b.name,24);if([...r.users.values()].includes(name))deny(409);
   const key=token();r.users.set(key,name);return {code:b.code,key};
  }
  if(!r.users.has(b.key))deny(403);
  const host=b.key===r.owner;
  if(action==='leave'){
    if(host)rooms.delete(b.code);else{r.users.delete(b.key);r.rows=r.rows.filter(x=>x.owner!==b.key||!x.pending)}
    return {closed:true};
  }
  if(action==='put'){
   const fields=entry(id,b.subject,b.detail);
   const prev=r.rows.find(x=>x.no===b.no);
   if(b.no!==undefined){
    if(!prev||prev.rev!==b.rev)deny(409);
    if(!host&&prev.owner!==b.key&&id!==584)deny(403);
   }else if(r.rows.length>=100)deny(429);
   const row={...fields,no:prev?.no??++r.seq,rev:(prev?.rev||0)+1,owner:b.key,author:r.users.get(b.key),pending:!host&&moderated.includes(id)};
   if(prev)r.rows[r.rows.indexOf(prev)]=row;else r.rows.push(row);
   if(watchOk[id]&&fields.detail===watchOk[id])r.ok[row.author]=now();
  }else if(action==='watch'){
   if(!watchOk[id]||!host)deny(403);
   const plan=watchPlan(b.person,b.deadline);
   if(![...r.users.values()].includes(plan.person))deny();
   r.watch=plan;
  }else if(action==='remove'||action==='approve'){
   const row=r.rows.find(x=>x.no===b.no);
   if(!row||row.rev!==b.rev)deny(409);
   if(action==='approve'){if(!host)deny(403);row.pending=false;row.rev++}
   else{if(!host&&row.owner!==b.key)deny(403);r.rows=r.rows.filter(x=>x!==row)}
  }else if(action!=='read')deny();
  return {host,until:r.until,people:r.users.size,watch:watchOk[id]?watchStatus(r.watch,r.watch?r.ok[r.watch.person]:0,now()):null,rows:r.rows.filter(x=>host||!x.pending||x.owner===b.key).map(({owner,...x})=>({...x,mine:owner===b.key}))};
 }
 return async(req,res,next)=>{
  if(req.url!=='/api/family-room')return next();
  res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');
  if(req.method==='HEAD'){
   res.setHeader('X-Family-Room','1');res.statusCode=204;res.end();return;
  }
  try{
   if(req.method!=='POST'||req.headers['content-type']!=='application/json'||!req.headers.origin||new URL(req.headers.origin).host!==req.headers.host||!['same-origin',undefined].includes(req.headers['sec-fetch-site']))deny(403);
   const ip=req.socket.remoteAddress;let limit=limits.get(ip);
   if(!limit||limit.until<=now()){if(limits.size>=4096)deny(429);limit={n:0,until:now()+60000};limits.set(ip,limit)}
   if(++limit.n>900)deny(429);
   let n=0;const parts=[];
   for await(const part of req){n+=part.length;if(n>5000)deny(413);parts.push(part)}
   const result=transact(JSON.parse(Buffer.concat(parts).toString()));res.end(JSON.stringify(result));
  }catch(e){res.statusCode=e.status||400;res.end('{}')}
 };
}
export function roomsPlugin(){
 return {name:'private-family-rooms',configurePreviewServer(server){server.middlewares.use(roomService());server.middlewares.use(albumService());server.middlewares.use(menuService())}};
}
