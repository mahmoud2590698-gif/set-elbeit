// e2e for tools 373, 350, 42, 68, 346, 639, 136, 628: every audience theme the tool serves, desktop and mobile.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','dist');
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(+(process.env.PORT||4224));
const AR=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٬/g,'').replace(/٫/g,'.');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});let fails=0;const ck=(n,ok)=>{console.log(ok?'PASS':'FAIL',n);if(!ok)fails++};

const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextOcc=(orig,asof)=>{const [y0,m,d]=orig.split('-').map(Number);let y=Number(asof.slice(0,4));let c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<asof){y++;c=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}return [c,y-y0]};
const DI={350:1,42:1,346:1,639:4,136:1,628:3};const BAD={350:'-1',42:'abc',346:'99999',639:'2026-13-45',136:'-5',628:'5000'};const CH={373:2,68:3,346:4,639:4,136:4};const NVM={'تبرع':'تدوير','تدوير':'تبرع','نعم':'لا','لا':'نعم','مجهول':'نعم','استلمنا':'دفعنا','دفعنا':'استلمنا','أنا':'هو','هو':'أنا'};const NV=(id,c)=>NVM[c];
const EXP=(id,rs,o)=>{
 const sm=a=>a.reduce((x,y)=>x+y,0);const R=n=>Math.round(n*100)/100;const uq=a=>[...new Set(a)];const N=Number;
 if(id===373)return ['تبرع','إعادة استخدام','تدوير'].every(k=>{const l=rs.filter(r=>r[1]===k);return o.includes(k+' ('+l.length+'): '+(l.length?l.map(r=>r[0]).join('، '):'لا شيء')+'.')});
 if(id===350){const sh=rs.filter(r=>N(r[1])<N(r[2]));return sh.every(r=>o.includes(r[0]+': عندك '+N(r[1])+' والأقل '+N(r[2])+'، اشتري '+R(N(r[2])-N(r[1]))+'.'))&&o.includes(sh.length+' أصناف ناقصة من '+rs.length+'.')&&(sh.length||o.includes('لا نواقص.'));}
 if(id===42){const low=rs.filter(r=>N(r[1])<N(r[2]));return low.every(r=>o.includes((N(r[1])===0?'خلص':'ناقص')+': '+r[0]+'، الموجود '+N(r[1])+' والحد '+N(r[2])+'، اشتري '+R(N(r[2])-N(r[1]))+' '+r[3]+'.'))&&(low.length?o.includes('قايمة الشراء: '+low.length+' أصناف.'):o.includes('لا نواقص.'));}
 if(id===68){let Y=0;const ok=uq(rs.map(r=>r[0])).every(p=>{const l=rs.filter(r=>r[0]===p),y=l.filter(r=>r[2]==='نعم').length;Y+=y;return o.includes(p+': جاهز '+y+' من '+l.length)});return ok&&o.includes('الإجمالي جاهز '+Y+' من '+rs.length+'.');}
 if(id===346){const ph=['فورًا','خلال يوم','خلال أسبوع'];const ok=ph.every(k=>{const l=rs.filter(r=>r[2]===k),d=l.filter(r=>r[3]==='نعم');return o.includes(k+': تم '+d.length+'، المتبقي '+(l.length-d.length))});const rm=sm(rs.filter(r=>r[3]==='لا').map(r=>N(r[1]))),dm=sm(rs.filter(r=>r[3]==='نعم').map(r=>N(r[1])));return ok&&o.includes('الإجمالي: المتبقي '+rm+'د، المنجز '+dm+'د.');}
 if(id===639)return uq(rs.map(r=>r[0])).every(n=>o.includes(n+': '+rs.filter(r=>r[0]===n).length+' سجلات، استلمنا'))&&o.includes('الإجمالي استلمنا');
 if(id===136){const pm=sm(rs.map(r=>N(r[1]))),am=sm(rs.map(r=>N(r[2]))),me=sm(rs.filter(r=>r[3]==='أنا').map(r=>N(r[2]))),he=sm(rs.filter(r=>r[3]==='هو').map(r=>N(r[2])));return rs.every(r=>o.includes(r[0]+': مخطط '+N(r[1])+'، فعلي '+N(r[2])+' ('))&&rs.every(r=>o.includes('دفع '+(r[3]==='أنا'?'أنتِ':'هو')+'.'))&&o.includes('المجموع: مخطط '+R(pm)+'، فعلي '+R(am)+'. دفعتِ '+R(me)+' ودفع هو '+R(he)+'.');}
 if(id===628){let ok=0,m=0,u=0;rs.forEach(r=>{if(r[2]==='مجهول')u++;else if(N(r[2])>=N(r[3]))ok++;else m++;});return rs.every(r=>r[2]==='مجهول'?o.includes(r[0]+': مجهول، المطلوب '+N(r[3])+'، تحققي منه.'):N(r[2])>=N(r[3])||o.includes(r[0]+': ناقص '+(N(r[3])-N(r[2]))+' (عندك '+N(r[2])+' من '+N(r[3])+').'))&&o.includes('الإجمالي: مكتمل '+ok+'، ناقص '+m+'، مجهول '+u+'.');}
};
for(const id of (process.env.IDS?process.env.IDS.split(",").map(Number):[373,350,42,68,346,639,136,628]))for(const [w,tag] of [[1280,'desktop'],[390,'mobile']]){
 const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async()=>{await p.goto('http://127.0.0.1:'+(process.env.PORT||4224)+'/#/tool/'+id);await p.reload();await p.waitForSelector('.seb-env');};
 const state=()=>p.$$eval('[data-row]',els=>els.map(e=>[...e.querySelectorAll('input,select')].map(i=>i.value)));
 const inp=(r,k)=>`[data-row]:nth-child(${r}) > :nth-child(${k})`;
 await go();const themes=await p.$$eval('[data-theme-btn]',e=>e.map(x=>x.dataset.themeBtn));
 ck(`${id} ${tag} serves ${themes.length} audience themes: ${themes} (0 = single audience, default copy)`,themes.every(t=>['prep','secondary','college','bride','housewife'].includes(t)));
 const heads=new Set();
 for(const t of (themes.length?themes:['default'])){await go();if(t!=='default')await p.click(`[data-theme-btn=${t}]`);heads.add(await p.$eval('.seb-env h2',e=>e.textContent));const T=`${id} ${tag} ${t}`;
  ck(T+' empty: no output no error',!(await p.$('[data-out]'))&&!(await p.$('[data-err]')));
  await p.click('[data-ex]');let o=AR(await p.$eval('[data-out]',e=>e.textContent));
  let rs=await state();
  ck(T+' every example row appears with its own details in engine output',EXP(id,rs,o));
  if(CH[id]){const col=CH[id];const cur=(await state())[0][col-1];const nv=NV(id,cur);
   await p.selectOption(inp(1,col),nv);const after=await state();const o2=AR(await p.$eval('[data-out]',e=>e.textContent));
   ck(T+' choice change updates engine count',EXP(id,after,o2)&&after[0][col-1]===nv);await p.selectOption(inp(1,col),cur);}
  if(id in DI){const di=DI[id]+1;await p.fill(inp(1,di),BAD[id]||'2026-13-45');ck(T+' bad input rejected',!!(await p.$('[data-err]')));
  await p.fill(inp(1,di),rs[0][DI[id]]);ck(T+' fixed input clears error',!(await p.$('[data-err]')));}
  const n=rs.length;await p.click('[data-add]');ck(T+' blank row: no error',!(await p.$('[data-err]'))&&(await state()).length===n+1);
  await p.click(`[data-row]:nth-child(${n+1}) [data-del]`);ck(T+' delete row',(await state()).length===n);
  await p.click('[data-row]:nth-child(1) [data-del]');ck(T+' delete first row keeps output for the rest',(await state()).length===n-1&&!!(await p.$('[data-out]')));
  ck(T+' no overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.screenshot({path:`/tmp/t${id}-${tag}-${t}.png`});}
 ck(`${id} ${tag} per-audience heads`,heads.size===Math.max(1,themes.length));ck(`${id} ${tag} no js errors`,errs.length===0);}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
