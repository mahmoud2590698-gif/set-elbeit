import {randomBytes} from 'node:crypto';
const key=()=>randomBytes(24).toString('hex');
const week=7*86400000;
export function menuService(now=Date.now){
 const boxes=new Map(),limits=new Map();
 function expire(){
  for(const [k,b] of boxes)if(b.until<=now())boxes.delete(k);
  for(const [k,v] of limits)if(v.until<=now())limits.delete(k);
 }
 setInterval(expire,30000).unref();
 return async(req,res,next)=>{
  if(req.url!=='/api/menu')return next();
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Type','application/json');
  const send=(status,data={})=>{res.statusCode=status;res.end(JSON.stringify(data))};
  if(req.method==='HEAD'){res.setHeader('X-Menu','1');return send(204)}
  try{
   if(req.method!=='POST'||req.headers['content-type']!=='application/json'||!req.headers.origin||new URL(req.headers.origin).host!==req.headers.host||!['same-origin',undefined].includes(req.headers['sec-fetch-site']))return send(403);
   const ip=req.socket.remoteAddress;
   let limit=limits.get(ip);
   if(!limit||limit.until<=now()){
    expire();if(limits.size>=2048)return send(429);
    limit={n:0,until:now()+60000};limits.set(ip,limit);
   }
   if(++limit.n>300)return send(429);
   let size=0;const chunks=[];
   for await(const c of req){size+=c.length;if(size>2048)return send(413);chunks.push(c)}
   const {op,until,count,invite,owner,items}=JSON.parse(Buffer.concat(chunks).toString());
   if(op==='create'){
    if(!Number.isInteger(until)||until<=now()||until>now()+week||!Number.isInteger(count)||count<1||count>30)return send(400);
    if(boxes.size>=4096)return send(429);
    const invite=key(),owner=key();
    boxes.set(invite,{owner,count,until});return send(200,{owner,invite});
   }
   const box=boxes.get(invite);
   if(!box||box.until<=now())return send(410);
   if(op==='submit'){
    if(box.items)return send(409);
    if(!Array.isArray(items)||items.length!==box.count||!items.some(Boolean)||items.some(q=>!Number.isInteger(q)||q<0||q>1000))return send(400);
    box.items=items;return send(200);
   }
   if(op!=='read'||owner!==box.owner)return send(403);
   return send(200,{items:box.items||null});
  }catch{return send(400)}
 };
}
