export type Fields = Record<string,string>;
export type Attachment = { file: Blob; key: string; caption: string; role: string };
export type Collection = { items: Attachment[]; inputs: Fields };
export const maxBytes = 80 * 1024 * 1024;

// IndexedDB preserves binary files. The text draft and its .json export
// never receive data URLs or transient blob URLs.
export function album(id:number, mode:'save'|'load'|'remove', data?:Collection):Promise<Collection|undefined> {
  return new Promise((resolve,reject)=>{
    if (data && data.items.reduce((n,f)=>n+f.file.size,0)>maxBytes)
      return reject(new Error('إجمالي الملفات يتجاوز ٨٠ ميجابايت.'));
    const req=indexedDB.open('seb.attachments.v1',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('tools');
    req.onerror=()=>reject(req.error);
    req.onblocked=()=>reject(new Error('أغلقي التبويبات الأخرى وأعيدي المحاولة.'));
    req.onsuccess=()=>{
      const db=req.result;
      try {
        const tx=db.transaction('tools',mode==='load'?'readonly':'readwrite');
        const store=tx.objectStore('tools');
        const op=mode==='save'?store.put(data,id):mode==='remove'?store.delete(id):store.get(id);
        tx.oncomplete=()=>{db.close();resolve(mode==='load'?op.result:undefined)};
        tx.onabort=()=>{db.close();reject(tx.error)};
      } catch(e) {db.close();reject(e)}
    };
  });
}

export function download(blob:Blob, name:string) {
  const u=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=u; a.download=name; a.click();
  setTimeout(()=>URL.revokeObjectURL(u),30000);
}

export async function validateFile(file:Blob, kind:'image'|'audio'|'document') {
  if (!file.size || file.size> (kind==='audio'?20:8)*1024*1024) throw Error('الملف فارغ أو أكبر من الحد.');
  if (kind==='audio') {
    if (!/^audio\/(mpeg|webm|mp4|ogg|x-m4a|wav|x-wav|aac)(;|$)/i.test(file.type)) throw Error('اختاري تسجيلًا صوتيًا صالحًا.');
    const u=URL.createObjectURL(file);
    try {
      await new Promise<void>((resolve,reject)=>{
        const a=new Audio();
        const fail=()=>{clearTimeout(timer);reject(Error('لا يمكن تشغيل الملف على هذا الجهاز.'))};
        const timer=setTimeout(fail,8000);
        a.onloadedmetadata=()=>{clearTimeout(timer);resolve()};
        a.onerror=fail;a.src=u;
      });
    } finally { URL.revokeObjectURL(u); }
    return;
  }
  if (kind==='document' && file.type==='application/pdf' && (await file.slice(0,5).text())==='%PDF-') return;
  if (!['image/png','image/jpeg','image/webp'].includes(file.type)) throw Error('اختاري صورة PNG أو JPEG أو WebP.');
  const bm=await createImageBitmap(file);
  try { if (bm.width*bm.height>20_000_000) throw Error('اختاري صورة أصغر من ٢٠ مليون بكسل.'); }
  finally {bm.close()}
}

// Re-encode on canvas to leave image metadata and unrelated fields out of the exported album.
export async function makeAlbum(title:string, items:Attachment[]) {
  if (!items.length || items.length>12) throw Error('اختاري من صورة إلى ١٢ صورة في كل صفحة.');
  await document.fonts.ready;
  const canvas=document.createElement('canvas');
  const w=1080,h=480;
  canvas.width=w; canvas.height=154+items.length*h;
  const c=canvas.getContext('2d');
  if (!c) throw Error('تعذر إنشاء الصورة.');
  c.direction='rtl'; c.textAlign='right';
  c.fillStyle='#fcf6ed';c.fillRect(0,0,w,canvas.height);
  c.fillStyle='#154e45';c.fillRect(0,0,w,130);
  c.fillStyle='white'; c.font='bold 41px Cairo, sans-serif'; c.fillText(title,1024,84,960);
  for (let i=0;i<items.length;i++) {
    const y=154+i*h,item=items[i];
    c.fillStyle='white';c.fillRect(22,y,1036,h-20);
    const img=await createImageBitmap(item.file);
    try{
      const scale=Math.min(490/img.width,420/img.height);
      const iw=img.width*scale,ih=img.height*scale;
      c.drawImage(img,286-iw/2,y+228-ih/2,iw,ih);
    }finally{img.close()}
    c.fillStyle='#8b4936';c.font='bold 26px Cairo, sans-serif';c.fillText(String(i+1).padStart(2,'0'),1015,y+65);
    c.fillStyle='#163e39';c.font='bold 31px Cairo, sans-serif';
    const words=item.caption.split(/\s+/);
    const lines:string[]=[];let line='';
    for (const word of words) {
      if (line && c.measureText(line+' '+word).width>442) {lines.push(line);line=''}
      line+=(line?' ':'')+word;
    }
    if(line)lines.push(line);
    if(lines.length>7)throw Error('اختصري وصف الصورة رقم '+(i+1)+' حتى يظهر كاملًا.');
    lines.forEach((l,k)=>c.fillText(l,1015,y+130+46*k,445));
  }
  return new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('تعذر تنزيل الصورة.')),'image/png'));
}
