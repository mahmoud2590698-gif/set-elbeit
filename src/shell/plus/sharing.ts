// Only the site's own deployment config can choose a destination.
// Never accept a host from a guest link, query string or saved draft.
let config:Promise<string>|undefined;
async function loadOrigin(){
 const local=['localhost','127.0.0.1'].includes(location.hostname);
 const res=await fetch(new URL('./sharing.json',location.href),{
  signal:AbortSignal.timeout(4500),credentials:'omit',cache:'no-store',redirect:'error'
 });
 if(!res.ok)throw Error('Sharing configuration missing');
 const {apiOrigin}=await res.json();
  if(apiOrigin===''){
    if(location.hostname.endsWith('.github.io'))throw Error('Sharing not configured');
    return location.origin;
  }
 // GitHub Pages talks to the sharing Worker. Local and Docker keep the Node server on the same origin.
 if(!location.hostname.endsWith('.github.io'))return location.origin;
 const url=new URL(apiOrigin);
 if(apiOrigin!==url.origin||!(url.protocol==='https:'||
   (local&&url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname)))){
  throw Error('Invalid sharing origin');
 }
 return url.origin;
}
export async function sharingFetch(path:'/api/album'|'/api/menu'|'/api/family-room',options:RequestInit){
 config??=loadOrigin().catch(e=>{config=undefined;throw e});
 const base=await config;
 return fetch(base+path,{...options,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store'});
}
