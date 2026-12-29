// Local recognition of clear, printed ISO-style care marks. Review is required.
export const careCodes=['W30','W40','W60','W95','WH','WX','B','BX','D','DL','DX','I110','I150','I200','IX','P','PX'];
const SIZE=64;

function surface(){
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(SIZE,SIZE);
 if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=c.height=SIZE;return c}
 throw Error('قارئ الرسوم يحتاج المتصفح.');
}

export function paintMark(g,code,x,y,s){
 g.save();g.translate(x,y);g.scale(s/100,s/100);
 g.strokeStyle='#111';g.fillStyle='#111';g.lineWidth=7;g.lineCap='round';g.lineJoin='round';
 const wash=code[0]==='W',bleach=code[0]==='B',dry=code[0]==='D',iron=code[0]==='I',pro=code[0]==='P';
 if(wash){
  g.beginPath();g.moveTo(12,28);g.lineTo(20,78);g.quadraticCurveTo(50,92,80,78);g.lineTo(88,28);g.stroke();
  g.beginPath();g.moveTo(18,40);g.quadraticCurveTo(50,52,82,40);g.stroke();
  if(code==='WH'){g.beginPath();g.moveTo(38,58);g.quadraticCurveTo(50,46,62,58);g.stroke()}
  else if(code!=='WX'){g.font='bold 28px sans-serif';g.textAlign='center';g.fillText(code.slice(1),50,70)}
 }
 if(bleach){g.beginPath();g.moveTo(50,14);g.lineTo(86,82);g.lineTo(14,82);g.closePath();g.stroke()}
 if(dry){
  g.strokeRect(16,16,68,68);
  if(code!=='DX'){g.beginPath();g.arc(50,50,18,0,Math.PI*2);g.stroke()}
  if(code==='DL'){g.beginPath();g.arc(50,50,7,0,Math.PI*2);g.fill()}
 }
 if(iron){
  g.beginPath();g.moveTo(18,70);g.lineTo(82,70);g.lineTo(74,38);g.quadraticCurveTo(50,22,26,38);g.closePath();g.stroke();
  const dots=code==='I110'?1:code==='I150'?2:code==='I200'?3:0;
  for(let i=0;i<dots;i++){g.beginPath();g.arc(38+i*12,54,4,0,Math.PI*2);g.fill()}
 }
 if(pro){g.beginPath();g.arc(50,50,32,0,Math.PI*2);g.stroke()}
 if(/X$/.test(code)||code==='WX'||code==='BX'||code==='DX'||code==='IX'||code==='PX'){
  g.beginPath();g.moveTo(22,22);g.lineTo(78,78);g.moveTo(78,22);g.lineTo(22,78);g.stroke();
 }
 g.restore();
}

function raster(code){
 const canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(180,180):document.createElement('canvas');
 canvas.width=canvas.height=180;
 const g=canvas.getContext('2d');
 g.fillStyle='#fff';g.fillRect(0,0,180,180);
 paintMark(g,code,20,20,140);
 const raw=binary(g.getImageData(0,0,180,180)),fat=dilate(raw),box=blobs(fat)[0];
 if(!box)throw Error('تعذر تجهيز قالب '+code);
 return stamp(raw,box);
}

function binary(image){
 const {width:w,height:h,data}=image,out=new Uint8Array(w*h);
 for(let i=0,p=0;i<data.length;i+=4,p++){
  const y=0.2126*data[i]+0.7152*data[i+1]+0.0722*data[i+2];
  out[p]=y<150?1:0;
 }
 return {w,h,bits:out};
}

function dilate(src){
 const {w,h,bits}=src,out=new Uint8Array(bits);
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  if(!bits[y*w+x])continue;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)out[(y+dy)*w+x+dx]=1;
 }
 return {w,h,bits:out};
}

function blobs(src){
 const {w,h,bits}=src,seen=new Uint8Array(bits.length),found=[];
 const qx=new Int32Array(w*h),qy=new Int32Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const start=y*w+x;if(!bits[start]||seen[start])continue;
  let n=0,head=0,minx=x,maxx=x,miny=y,maxy=y;qx[0]=x;qy[0]=y;seen[start]=1;n=1;
  while(head<n){
   const cx=qx[head],cy=qy[head++];
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;
    const i=ny*w+nx;if(!bits[i]||seen[i])continue;
    seen[i]=1;qx[n]=nx;qy[n]=ny;n++;
    if(nx<minx)minx=nx;if(nx>maxx)maxx=nx;if(ny<miny)miny=ny;if(ny>maxy)maxy=ny;
   }
  }
  const bw=maxx-minx+1,bh=maxy-miny+1;
  if(n<40||bw<12||bh<12||bw>w*0.9&&bh>h*0.9)continue;
  found.push({minx,miny,bw,bh,n});
 }
  return found.filter((a,i)=>!found.some((b,j)=>j!==i&&a.minx>=b.minx&&a.miny>=b.miny&&a.minx+a.bw<=b.minx+b.bw&&a.miny+a.bh<=b.miny+b.bh&&b.n>a.n));
}

function stamp(src,box){
 const pad=Math.round(Math.max(box.bw,box.bh)*0.12),side=Math.max(box.bw,box.bh)+pad*2;
 const out=new Uint8Array(SIZE*SIZE);
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
  const sx=Math.min(src.w-1,Math.max(0,Math.round(box.minx-pad+(x+0.5)*side/SIZE)));
  const sy=Math.min(src.h-1,Math.max(0,Math.round(box.miny-pad+(y+0.5)*side/SIZE)));
  out[y*SIZE+x]=src.bits[sy*src.w+sx];
 }
 return out;
}

function score(a,b){
 let hit=0,uni=0;
 for(let i=0;i<a.length;i++){if(a[i]||b[i]){uni++;if(a[i]&&b[i])hit++}}
 return uni?hit/uni:0;
}

let templates;
function models(){
 if(!templates)templates=careCodes.map(code=>({code,bits:raster(code)}));
 return templates;
}

export function readCareMarks(image){
 const raw=binary(image),src=dilate(raw),found=[];
 for(const box of blobs(src)){
  const sample=stamp(raw,box);
  let best='',bestScore=0,second=0;
  for(const model of models()){
   const n=score(sample,model.bits);
   if(n>bestScore){second=bestScore;bestScore=n;best=model.code}
   else if(n>second)second=n;
  }
  if(!best||bestScore<0.55)continue;
  const family=best.replace(/\d+$/,'').replace(/X$/,'').replace(/[HL]$/,'');
  const rivals=models().filter(m=>m.code!==best&&m.code.startsWith(family[0])&&score(sample,m.bits)>bestScore-0.08);
  if(rivals.length){
   const inner=sample.filter((_,i)=>{const x=i%SIZE,y=Math.floor(i/SIZE);return x>16&&x<48&&y>18&&y<50});
   let pick=best,pickScore=-1;
   for(const code of [best,...rivals.map(r=>r.code)]){
    const model=models().find(m=>m.code===code).bits;
    const crop=model.filter((_,i)=>{const x=i%SIZE,y=Math.floor(i/SIZE);return x>16&&x<48&&y>18&&y<50});
    const n=score(inner,crop);if(n>pickScore){pickScore=n;pick=code}
   }
   found.push(pick);
  }else if(bestScore-second>=0.03)found.push(best);
 }
 return [...new Set(found)];
}

export async function marksFromBlob(blob){
 const bitmap=await createImageBitmap(blob);
 try{
  const canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(bitmap.width,bitmap.height):document.createElement('canvas');
  canvas.width=bitmap.width;canvas.height=bitmap.height;
  const g=canvas.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,canvas.width,canvas.height);g.drawImage(bitmap,0,0);
  return readCareMarks(g.getImageData(0,0,canvas.width,canvas.height));
 }finally{bitmap.close()}
}
