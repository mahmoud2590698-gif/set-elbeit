// Legal.tsx — Privacy Policy, Terms & Sensitive-Domain Disclaimers,
// Refund Policy, and Customer Support page required for commercial stores & gateways.
import React from 'react';
import { Shell, SectionHead } from './chrome';
import { COMMERCIAL_CONFIG } from './commercial';
import { HeroFloralOrnament } from './Icons';

export function LegalPage() {
  return (
    <Shell active="none">
      <section className="seb-hero">
        <HeroFloralOrnament />
        <h1>الخصوصية والشروط والدعم</h1>
        <p>كل ما تحتاجين معرفته حول حماية بياناتكِ، حدود استخدام الأدوات، وسياسة الاسترجاع قبل الاشتراك أو الشراء.</p>
      </section>

      <section className="seb-section" aria-label="سياسة الخصوصية">
        <SectionHead title="١. سياسة الخصوصية" />
        <div className="seb-panel">
          <p>
            تعمل أدوات «ست البيت» أساسًا على جهازكِ. عند اختيار قراءة وصف يوتيوب في أداة الوصفات وتفعيل خدمتها، يُرسل معرّف الفيديو إلى خدمة الوصف للتواصل مع يوتيوب. لا يغادر الملف النصي المرفق جهازكِ. لا نجمع حسابات مستخدمات، ولا نرفع مدخلاتكِ المالية أو الأسرية أو الصحية أو تسجيلاتكِ الصوتية إلى أي خادم خارجي.
          </p>
          <p>
            البيانات التي تختارين حفظها تُخزَّن في ذاكرة المتصفح المحلية (<code>localStorage</code> / <code>IndexedDB</code>) أو في ملفات نسخ احتياطي تنزّلينها على جهازكِ. مسح بيانات المتصفح يحذفها ما لم تحتفظي بنسخة احتياطية.
          </p>
        </div>
      </section>

      <section className="seb-section" aria-label="شروط الاستخدام وإخلاء المسؤولية">
        <SectionHead title="٢. شروط الاستخدام وحدود الأدوات" />
        <div className="seb-panel">
          <p>
            الأدوات التنظيمية والحسابية مصممة لمساعدتكِ في ترتيب شؤون البيت والميزانية والدراسة من مدخلاتكِ المكتوبة فقط.
          </p>
          <p>
            الأدوات المصنفة ضمن المجالات الأعلى حساسية (الحمل والولادة #25، صحة المرأة #26، الصحة النفسية #29، الطلاق والحضانة #33، الزكاة والعبادات والقرآن #39–41، ومواعيد الأطباء #47) متاحة مجاناً بصفة إرشادية وتنظيمية خارج الباقات المدفوعة، ولا تُعد بديلاً عن الطبيب أو المحامي أو المستشار المالي أو جهة الإفتاء المعتمدة.
          </p>
        </div>
      </section>

      <section className="seb-section" aria-label="سياسة الاسترجاع">
        <SectionHead title="٣. سياسة الاسترجاع وضمان التجربة" />
        <div className="seb-panel">
          <p>
            نوفّر 45 أداة مجانية دائمة مع «مخطط بيتي» و«لا تكرريها» لتجربة التطبيق بالكامل قبل الشراء. بعد الترقية لأي باقة مدفوعة، يسري ضمان استرجاع خلال 14 يوماً في حال وجود خلل تقني يتعذر حله أو عدم عمل الميزات المعلنة على جهازكِ.
          </p>
        </div>
      </section>

      <section className="seb-section" aria-label="الدعم الفني">
        <SectionHead title="٤. الدعم الفني والتواصل" />
        <div className="seb-panel">
          <p>
            للمساعدة في تفعيل الأكواد أو استعادة النسخ الاحتياطية أو اقتراح تحسينات: تواصلي عبر البريد الإلكتروني{' '}
            <span dir="ltr"><code>{COMMERCIAL_CONFIG.supportEmail}</code></span>.
          </p>
          <div className="seb-actions">
            <a className="seb-btn primary" href="#/pricing">عرض الباقات والتفعيل</a>
            <a className="seb-btn" href="#/tools">العودة إلى الأدوات</a>
          </div>
        </div>
      </section>
    </Shell>
  );
}
