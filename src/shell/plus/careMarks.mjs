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

function blobs(src,all=false,small=false){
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
  if(small ? (n<5||bw<2||bh<3) : (n<40||bw<12||bh<12||bw>w*0.9&&bh>h*0.9))continue;
  found.push({minx,miny,bw,bh,n});
 }
  if(all)return found;return found.filter((a,i)=>!found.some((b,j)=>j!==i&&a.minx>=b.minx&&a.miny>=b.miny&&a.minx+a.bw<=b.minx+b.bw&&a.miny+a.bh<=b.miny+b.bh&&b.n>a.n));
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

function legacyMarks(image){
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
  const canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas');
  const scale=Math.min(1,1280/Math.max(bitmap.width,bitmap.height));
  canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
  const g=canvas.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,canvas.width,canvas.height);g.drawImage(bitmap,0,0,canvas.width,canvas.height);
  return readCareMarks(g.getImageData(0,0,canvas.width,canvas.height));
 }finally{bitmap.close()}
}

// Estimate local background instead of assuming black ink on white paper.
function contrast({data,width:w,height:h}){
 const stride=w+1,area=new Float64Array(stride*(h+1));
 for(let y=0;y<h;y++){
  let line=0;
  for(let x=0;x<w;x++){
   const p=(y*w+x)*4;
   line+=(data[p]+2*data[p+1]+data[p+2])/4;
   area[(y+1)*stride+x+1]=area[y*stride+x+1]+line;
  }
 }
 function mean(x,y,r){
  const l=Math.max(0,x-r),t=Math.max(0,y-r)*stride,b=Math.min(h,y+r+1)*stride,u=Math.min(w,x+r+1);
  return (area[b+u]-area[b+l]-area[t+u]+area[t+l])*stride/((u-l)*(b-t))
 }
 const diff=new Int16Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)diff[y*w+x]=mean(x,y,Math.max(6,Math.round(Math.min(w,h)/50)))-mean(x,y,1);
 return (sign,cut=24)=>({w,h,bits:Uint8Array.from(diff,v=>v*sign>=cut?1:0)});
}

// Shape descriptors for common printed variants. Normalize each component
// after deskewing, retaining detached strokes (dots, letters and numbers).
const grid=22;
function descriptor(points,angle,skew){
 const cos=Math.cos(angle),sin=Math.sin(angle);
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
 const xy=new Float32Array(points.length);
 for(let i=0;i<points.length;i+=2){
  const y=points[i+1]*cos-points[i]*sin,x=points[i]*cos+points[i+1]*sin-y*skew;
  xy[i]=x;xy[i+1]=y;
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
 }
 const a=new Float32Array(grid*grid);
 for(let i=0;i<xy.length;i+=2){
  const x=1+(xy[i]-left)*18/(right-left),y=1+(xy[i+1]-top)*18/(bottom-top);
  const j=Math.floor(y)*grid+Math.floor(x),u=x%1,v=y%1;
  a[j]+=(1-u)*(1-v);a[j+1]+=u*(1-v);a[j+grid]+=(1-u)*v;a[j+grid+1]+=u*v;
 }
 let sum=0;
 for(let j=0;j<a.length;j++){sum+=a[j];a[j]=Math.sqrt(a[j])}
 const k=1/Math.sqrt(sum);
 for(let j=0;j<a.length;j++)a[j]*=k;
 return a;
}
function pixels(layer,box){
 const points=[];
 for(let y=0;y<box.bh;y++)for(let x=0;x<box.bw;x++)
  if(layer.bits[(box.miny+y)*layer.w+x+box.minx])points.push(x,y);
 return points;
}
function printModels(){
 const paths={
  striped:'M50 6L94 94H6Z M24 94L60 26 M45 94L70 48',
  dryer:'M5 5H95V95H5Z M50 17A33 33 0 1 1 49.9 17 M50 46A4 4 0 1 1 49.9 46',
  circle:'M50 5A45 45 0 1 1 49.9 5 M6 44Q25 59 50 44T94 44 M23 27H77',
  P:'M50 5 A45 45 0 1 1 49.9 5 M38 77V25H54C78 25 78 53 54 53H38',
  BX:'M50 9 L92 87 H8Z M4 22L96 94 M96 22L4 94',
  DX:'M5 5H95V95H5Z M50 7 A43 43 0 1 1 49.9 7 M5 5L95 95 M5 95L95 5',
  WX:'M6 15L18 90H82L94 15 M8 34Q20 25 29 34T50 34T71 34T92 34 M8 5L92 95 M8 95L92 5',
  WH:'M5 39L19 92H81L95 39 M5 41 Q17 34 28 41T50 41T72 41T95 41 M40 5Q40 13 26 28V59H34V36V73H44V50V77H54V50V76H64V49V68H73V29L60 5',
  I110:'M37 11H84L94 88H6 Q21 46 43 46H88 M54 65h1',
 };
 const bank=[];
 for(const [name,path] of Object.entries(paths).concat([['I110','M12 11H80L96 89H5 Q3 47 24 47H86'],
  ['I110','M8 11H75L94 89H5 Q7 42 28 42H86'],
  ['WH','M5 38L18 91H82L95 38 M36 5Q20 15 26 48L34 47V70H44V38V70H54V38V70H64V40V70H74L66 6'],
  ['BX','M50 6 L94 94H6Z M6 7L94 95 M70 6L21 95'],['BX','M50 6L94 94H6Z M5 5L95 95 M95 5L5 95 M43 5L60 95'],
  ['BX','M50 7 L93 93H7Z M5 5L95 95 M95 5L5 95'],['BX','M38 6V22L8 92H92L62 22V6 M6 7L94 93M94 7L6 93'],['I150',paths.I110.split(' M54')[0]],['WH',paths.WH.replace('M40 5Q40 13 26 28','M40 16Q40 13 26 28')],...['30','40','60','95'].map(t=>['W'+t,'M5 15L19 85H81L95 15 M6 23 Q17 14 28 23T50 23T72 23T94 23'])])){
  const c=surface(),g=c.getContext('2d');g.scale(0.64,0.64);
  g.fillStyle='white';g.fillRect(0,0,100,100);g.fillStyle='black';g.lineWidth=4;g.stroke(new Path2D(path));
  if(name.startsWith('I')){
   for(const x of name==='I110'?[path.startsWith('M37')?57:49]:[47,67]){g.beginPath();g.arc(x,66,6,0,Math.PI*2);g.fill()}
  }
  if(/^W\d/.test(name)){g.font='bold 36px sans-serif';g.textAlign='center';g.fillText(name.slice(1),48,68)}
  const raw=binary(g.getImageData(0,0,64,64));
  bank.push({name,vec:descriptor(pixels(raw,{minx:0,miny:0,bw:64,bh:64}),0,0)});
 }
 return bank;
}
let prints;
function detect(image,cut,layer=contrast(image)){
 const candidates=[];
 prints??=printModels();
 for(const sign of [1,-1]){
  const src=layer(sign,cut);
  let budget=48;
  for(const box of blobs(src,true).sort((a,b)=>b.bw*b.bh-a.bw*a.bh)){
   const {minx:x,miny:y,bw:w,bh:h,n}=box;
   if(Math.min(w,h)<Math.max(22,Math.min(src.w,src.h)*.038)||w/h<.65||w/h>1.85||n<w*h*.10||n>w*h*.56||w*h>src.w*src.h*.4||w*h>160000)continue;
   if(!--budget)break;
   const points=pixels(src,box);
   const scores={},angles={};
   for(let deg=-30;deg<=30;deg+=5)for(const skew of [-.48,-.24,0,.24]){
    const a=descriptor(points,deg*Math.PI/180,skew);
    for(const {name,vec} of prints){
     let s=0;for(let i=0;i<a.length;i++)s+=a[i]*vec[i];
     if(!scores[name]||s>scores[name]){scores[name]=s;angles[name]=[deg,skew]}
    }
   }
   const [[code,score],[alt,second]]=Object.entries(scores).sort((a,b)=>b[1]-a[1]);
   candidates.push({angle:angles[code],code,score,alt,second,x,y,w,h,sign});
  }
 }
 return candidates.sort((a,b)=>b.score-a.score);
}
function inside(src,r){
 const {x,y,w,h}=r,bits=new Uint8Array(w*h);
 for(let i=0;i<h;i++)bits.set(src.bits.subarray((i+y)*src.w+x,(i+y)*src.w+x+w),i*w);
 return {w,h,bits};
}
let digitBank;
function numeral(src,box){
 if(!digitBank){
  digitBank=[];
  for(const font of ['sans-serif','bold sans-serif','serif'])for(const digit of '3469'){
   const c=surface(),g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,64,64);
   g.fillStyle='black';g.font=font.replace(/(sans-serif|serif)$/,'54px $1');g.fillText(digit,6,53);
   const a=binary(g.getImageData(0,0,64,64));
   digitBank.push([digit,descriptor(pixels(a,{minx:0,miny:0,bw:64,bh:64}),0,0)]);
  }
 }
 const points=pixels(src,box),scores={};
 for(const skew of [-.3,0,.3]){
  const a=descriptor(points,0,skew);
  for(const [digit,v] of digitBank){
   let s=0;for(let j=0;j<a.length;j++)s+=a[j]*v[j];
   scores[digit]=Math.max(scores[digit]||0,s);
  }
 }
 return Object.entries(scores).sort((a,b)=>b[1]-a[1])[0];
}
function details(r,src){
 const {w,h}=r,parts=blobs(src,true,true);
 if(/^W\d/.test(r.code)){
  const digits=parts.filter(b=>b.bh>h*.21&&b.bh<h*.53&&b.bw>w*.06&&b.bw<w*.32&&b.minx>w*.14&&b.miny>h*.15&&b.miny+b.bh<h*.84).sort((a,b)=>a.minx-b.minx);
  if(digits.length<2)return '';
  const [d,s]=numeral(src,digits[0]);
  return s>.69?'W'+d+(d==='9'?'5':'0'):'';
 }
 if(r.code.startsWith('I')){
  const dots=parts.filter(b=>b.bw/w>.06&&b.bw/w<.24&&b.bh/h>.07&&b.bh/h<.24&&b.miny/h>.42&&b.miny/h<.8&&b.minx/w>.18&&b.minx/w<.78);
  return dots.length===1&&r.code==='I110'||dots.length===2&&r.code==='I150'?r.code:'';
 }
 return r.code;
}
function printed(image){
 const layer=contrast(image),all=[];
 for(const cut of [14,26,38]){
  const masks=[layer(-1),null,layer(1)];
  for(const r of detect(image,cut,layer)){
   if(!careCodes.includes(r.code)||r.score<.71)continue;
   const code=details(r,inside(masks[r.sign+1],r));
   if(code)all.push({...r,code});
  }
 }
 // Require another distinct, aligned mark of comparable size and polarity.
 const hits=all.filter(r=>{
  if(r.score<.775&&!(r.code.startsWith('I')||r.sign<0&&r.code==='WH'))return false;
  if(r.code==='P'&&r.score-r.second<.025)return false;
  return all.some(b=>{
   if(b.sign!==r.sign||b.code[0]===r.code[0]||b.score<.775)return false;
   const dx=Math.abs(r.x+r.w/2-b.x-b.w/2),dy=Math.abs(r.y+r.h/2-b.y-b.h/2);
   const d=Math.hypot(dx,dy),size=(r.w+b.w)/2;
   return r.w/b.w>.55&&r.w/b.w<1.8&&d>size*.72&&d<size*4.2&&Math.min(dx,dy)<d*.51;
  })
 });
 const polarity=hits.reduce((s,r)=>s+r.sign*r.score,0);
 const sorted=hits.filter(r=>r.sign*polarity>0).sort((a,b)=>b.score-a.score),seen=new Set();
 return sorted.filter(r=>{
  if(seen.has(r.code[0]))return false;
  seen.add(r.code[0]);return true;
 });
}

export function readCareMarks(image){
 // The original high-contrast icon path is useful for scans and screenshots.
 const legacy=legacyMarks(image);
 if(legacy.length)return legacy;
 return printed(image).map(r=>r.code);
}
