// An optional single front-end origin, configured at process startup.
export function frontendOrigin(value){
 if(!value)return '';
 const u=new URL(value);
 const loopback=['localhost','127.0.0.1'].includes(u.hostname);
 if(u.origin!==value||u.hostname.includes('*')||!(u.protocol==='https:'||loopback&&u.protocol==='http:'))
  throw Error('SEB_FRONTEND_ORIGIN must be a single HTTPS origin without a trailing slash');
 return value;
}
export function sameSite(req,allowed){
 const origin=req.headers.origin;
 if(!origin||origin==='null')return false;
 if(allowed&&allowed===origin)return true;
 const url=new URL(origin);
 return origin===url.origin&&['https:','http:'].includes(url.protocol)&&url.host===req.headers.host&&
  ['same-origin',undefined].includes(req.headers['sec-fetch-site']);
}
export function sharingCors(req,res,allowed){
 if(!allowed||!['/api/family-room','/api/album','/api/menu'].includes(req.url))return false;
 res.setHeader('Vary','Origin');
 if(req.headers.origin!==allowed)return false;
 res.setHeader('Access-Control-Allow-Origin',allowed);
 res.setHeader('Access-Control-Expose-Headers','X-Family-Room,X-Album,X-Menu');
 if(req.method!=='OPTIONS')return false;
 res.setHeader('Access-Control-Allow-Methods','HEAD, POST');
 res.setHeader('Access-Control-Allow-Headers','Content-Type,X-Action,X-Key,X-Photo');
 res.setHeader('Access-Control-Max-Age','600');
 res.writeHead(204).end();return true;
}
