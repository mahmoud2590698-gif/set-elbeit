from pathlib import Path
p=Path('/downloads/set-elbeit-handoff/project')
defs=r'''{id:1003,fields:[['ceilings','صنف | أعلى سعر كيلو تشترين به (تحددينه)','فراخ | 100\nلحمة | 450','multiline'],['prices','صنف | سعر هذا الأسبوع | كيلو تنوين شراءه','فراخ | 90 | 2\nلحمة | 500 | 1','multiline'],['budget','ميزانية البروتين هذا الأسبوع','300']]},
'''
cases=r'''
 case 1003:{const ce=new Map(table(x.ceilings,2).map(([n,c])=>[n,number(c,'السقف')])),pr=table(x.prices,3).map(([n,p,k])=>({n,p:number(p,'السعر'),k:number(k,'الكيلو')})),bd=number(x.budget,'الميزانية');if(ce.size<1||ce.size>30||pr.length<1||pr.length>30||bd<0||pr.some(v=>v.p<0||v.k<=0))throw new Error('حتى30صنفًا وأرقام صحيحة.');const r=n=>Math.round(n*100)/100;out=['شراء بسقف سعر تحددينه لكل صنف؛ لا نعرف أسعار السوق ولا نتوقعها.'];let tot=0;const skip=[];for(const v of pr){if(!ce.has(v.n)){out.push(`${v.n}: لا سقف مكتوب، قرري أنتِ.`);continue;}const c=ce.get(v.n);if(v.p<=c){const cost=r(v.p*v.k);tot+=cost;out.push(`${v.n}: اشتري، ${v.p} ضمن السقف ${c}، التكلفة ${cost}.`);}else{skip.push(v.n);out.push(`${v.n}: مرري، ${v.p} فوق السقف ${c} بـ${r(v.p-c)}.`);}}tot=r(tot);out.push(`إجمالي المشتريات ${tot} من ${bd}${tot>bd?`، تزيد ${r(tot-bd)} فاحذفي أو قللي كمية`:`، يتبقى ${r(bd-tot)}`}.`);if(skip.length)out.push(`ممرر عنها: ${skip.join('، ')}؛ استعملي بديل بروتين من عندك.`);break;}
'''
f=p/'src/tool-definitions.mjs';s=f.read_text();assert 'id:1003,' not in s;f.write_text(s.replace('export const definitions=[','export const definitions=[\n'+defs,1))
f=p/'src/tool-engine-recent.mjs';s=f.read_text();assert 'case 1003:{' not in s
s=s.replace('export const recentIds=new Set([','export const recentIds=new Set([1003,',1);s=s.replace('default:throw',cases+'default:throw',1);f.write_text(s)
f=p/'src/Workshop.tsx';s=f.read_text()
a="1002:{n:1002,"
assert a in s
s=s.replace(a,"1003:{n:1003,name:'إضافة بحثية: شراء البروتين بسقف سعر',detail:'تحددين أعلى سعر لكل صنف ويقول لك الجدول اشتري أو مرري ضمن ميزانية الأسبوع. مصدر الفكرة: نقاش عام على Reddit (r/mealprep). خارج الألف.'},"+a,1)
f.write_text(s)
