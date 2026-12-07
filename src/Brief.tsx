import React from 'react';
import { Shell } from './shell/chrome';
import { FileCard,Header,Text,Paragraph,Closing,Link,TextLink } from './ui';
import { briefParagraphs } from './brief-data';
export function Brief(){return <Shell active="plan"><FileCard lang="ar" dir="rtl"><Header title="ملخص للوكيل المساعد" fact="ست البيت • هدف تنفيذ كامل، بحدود واضحة" intro="نص مستقل يمكنك تمريره للمساعد الذي تختاره. لا يتضمن بياناتك الشخصية أو صلاحيات حسابات، ولا يغير خصوصية هذا الملف."/><Text><Paragraph><Link to="/vision">الرؤية الكاملة</Link> · <Link to="/">الألف فكرة</Link></Paragraph>{briefParagraphs.map((p,i)=><Paragraph key={i}>{p.split('\n').map((l,j)=><React.Fragment key={j}>{j>0&&<br/>}{l.startsWith('https://')?<span dir="ltr"><TextLink href={l}>{l}</TextLink></span>:l}</React.Fragment>)}</Paragraph>)}</Text><Closing>لم يُرسل هذا الملخص إلى أي طرف. مشاركة هذا الملف الخاص ليست مفعلة للمساعد تلقائيًا.</Closing></FileCard></Shell>}
