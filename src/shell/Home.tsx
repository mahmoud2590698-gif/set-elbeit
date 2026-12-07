// Home.tsx — the product front door: search first, featured tools,
// favorites, recents, audience segments and the 50-category map.
import React from 'react';
import { Shell, SearchBox, ToolCard, SectionHead } from './chrome';
import { builtCount, catViews, extraBuiltCount, toolById } from './registry';
import { getFavorites, getRecents } from './store';
import { SEGMENTS, segmentCounts } from './segments';
import { dueCount } from './notebook-store';
import { SebIcon, categoryIconName, segmentIconName } from './Icons';

const CAT_TONES = ['rose', 'sage', 'gold', 'plum'] as const;
const SPOTLIGHT_IDS = [1, 122, 953];

export function Home() {
  const built = builtCount();
  const extras = extraBuiltCount();
  const favs = getFavorites().map(toolById).filter(Boolean) as any[];
  const recents = getRecents().map(toolById).filter((t: any) => t && t.built) as any[];
  const spotlight = SPOTLIGHT_IDS.map(toolById).filter((t: any) => t && t.built) as any[];
  const cats = catViews();
  const due = dueCount();

  return (
    <Shell active="home">
      <section className="seb-hero">
        <div className="seb-hero-grid">
          <div className="seb-hero-copy">
            <span className="seb-eyebrow">
              <SebIcon name="sparkle" size={14} />
              مساحتكِ الهادئة لتنظيم البيت والحياة
            </span>
            <h1>ست البيت</h1>
            <p>أدوات بيتية عملية بالعربي، تشتغل على جهازك مباشرة: خططي، سجلي، احسبي، وجهزي نصوصك، بلا حساب ولا إرسال لأي بيانات.</p>
            <SearchBox big />
          </div>
          <div className="seb-hero-aside">
            <div className="seb-stats">
              <span className="seb-stat"><b>{built}</b>أداة جاهزة للتجربة</span>
              <span className="seb-stat"><b>1000</b>الهدف الكامل بأرقامه</span>
              {extras > 0 && <span className="seb-stat"><b>{extras}</b>إضافات بحثية</span>}
            </div>
          </div>
        </div>
      </section>

      <section className="seb-section" aria-label="أدواتك اليومية">
        <div className="seb-bento-2">
          <a className="seb-cat seb-feature-card is-planner" href="#/planner">
            <span className="seb-cat-icon" aria-hidden="true"><SebIcon name="planner" size={24} /></span>
            <span className="seb-feature-body">
              <h3>مخطط بيتي · مهام البيت في مكان واحد</h3>
              <span className="seb-cat-count">مهام كل غرفة تتكرر وتتصفّر وحدها، مع خطة الأسبوع والمطبخ والمصاريف.</span>
            </span>
          </a>
          <a className="seb-cat seb-feature-card" href="#/notebook">
            <span className="seb-cat-icon" aria-hidden="true"><SebIcon name="notebook" size={24} /></span>
            <span className="seb-feature-body">
              <h3>لا تكرريها · استفيدي من أخطائك</h3>
              <span className="seb-cat-count">{due > 0 ? `${due} ملاحظة حان موعد مراجعتها` : 'سجلي درسك بصوتك أو بالكتابة، واختاري يوم المراجعة.'}</span>
            </span>
          </a>
        </div>
      </section>

      {favs.length > 0 && (
        <section className="seb-section" aria-label="المفضلة">
          <SectionHead title="مفضلتك" hint="محفوظة على هذا الجهاز" />
          <div className="seb-toolgrid">{favs.slice(0, 6).map(t => <ToolCard key={t.id} tool={t} />)}</div>
        </section>
      )}

      {recents.length > 0 && (
        <section className="seb-section" aria-label="آخر ما فتحت">
          <SectionHead title="آخر ما فتحتِ" />
          <div className="seb-toolgrid">{recents.slice(0, 3).map(t => <ToolCard key={t.id} tool={t} />)}</div>
        </section>
      )}

      {spotlight.length > 0 && (
        <section className="seb-section" aria-label="جرّبيها الآن">
          <SectionHead title="جرّبيها الآن" hint="أدوات سريعة بضغطة واحدة" />
          <div className="seb-toolgrid">{spotlight.map(t => <ToolCard key={t.id} tool={t} />)}</div>
        </section>
      )}

      <section className="seb-section" aria-label="لمن؟">
        <SectionHead title="مين أنتِ؟ اختاري طريقك" hint="أدوات تناسب مرحلتك" />
        <div className="seb-catgrid">
          {SEGMENTS.map(x => {
            const c = segmentCounts(x.key);
            return (
              <a key={x.key} className="seb-cat" data-seg={x.key} href={`#/tools?aud=${x.key}`}>
                <span className="seb-cat-icon" aria-hidden="true"><SebIcon name={segmentIconName(x.key)} size={24} /></span>
                <h3>{x.title}</h3>
                <span className="seb-cat-count">{x.blurb}</span>
                <span className="seb-cat-count">{c.total} أداة مقترحة، منها {c.built} جاهزة للتجربة</span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="seb-section" aria-label="الأقسام">
        <SectionHead title="الأقسام" hint={`${cats.length} قسمًا`} />
        <div className="seb-catgrid">
          {cats.map((c, idx) => (
            <a key={c.n} className="seb-cat" data-tone={CAT_TONES[idx % CAT_TONES.length]} href={`#/tools?cat=${c.n}`}>
              <span className="seb-cat-icon" aria-hidden="true"><SebIcon name={categoryIconName(c.n, c.title)} size={24} /></span>
              <h3>{c.n} · {c.title}</h3>
              <span className="seb-progress" aria-hidden="true"><i style={{ width: `${c.total ? Math.round((c.built / c.total) * 100) : 0}%` }} /></span>
              <span className="seb-cat-count">{c.built ? `${c.built} جاهزة من ${c.total}` : `${c.total} أفكار، لم تنفذ بعد`}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="seb-section" aria-label="عن المشروع">
        <SectionHead title="عن المشروع" />
        <div className="seb-chips" style={{ flexWrap: 'wrap', overflow: 'visible' }}>
          <a className="seb-chip" href="#/plan">خطة تنفيذ الألف</a>
          <a className="seb-chip" href="#/catalogue">سجل الألف بأرقامها</a>
          <a className="seb-chip" href="#/workshop">الورشة الأصلية</a>
          <a className="seb-chip" href="#/vision">الرؤية</a>
          <a className="seb-chip" href="#/brief">ملخص العمل</a>
          <a className="seb-chip" href="#/validation">البحث السابق</a>
        </div>
        <p className="seb-note seb-honesty-note">
          صدق الحالة: الأدوات المتاحة نماذج أولية تعمل محليًا واختُبرت بالمنطق والواجهة، وليست إصدارًا تجاريًا معتمدًا.
          مدخلاتك محفوظة على جهازك فقط، وقد يمسحها المتصفح؛ على جهاز مشترك قد يراها غيرك.
        </p>
      </section>
    </Shell>
  );
}
