// Home.tsx — the product front door: search first, featured tools,
// segment packs, favorites, recents, and the 50-category map.
import React from 'react';
import { Shell, SearchBox, ToolCard, SectionHead } from './chrome';
import { builtCount, catViews, extraBuiltCount, toolById } from './registry';
import { getFavorites, getRecents } from './store';
import { SEGMENTS, segmentCounts } from './segments';
import { dueCount } from './notebook-store';
import { SebIcon, SegmentEmblem, HeroFloralOrnament, categoryIconName } from './Icons';
import { PLANS, hasToolAccess, planLabel, useEntitlement, visibleFreeCount } from './commercial';

const CAT_TONES = ['rose', 'sage', 'gold', 'plum'] as const;
const SPOTLIGHT_IDS = [1, 122, 953];

export function Home() {
  const ent = useEntitlement();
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
        <HeroFloralOrnament />
        <div className="seb-hero-grid">
          <div className="seb-hero-copy">
            <span className="seb-eyebrow">
              <SebIcon name="sparkle" size={14} />
              مساحتكِ الهادئة لتنظيم البيت والحياة · {planLabel(ent.plan)}
            </span>
            <h1>ست البيت</h1>
            <p>أدوات بيتية عملية بالعربي، تشتغل على جهازك مباشرة: خططي، سجلي، احسبي، وجهزي نصوصك، بلا حساب، مع مشاركة اختيارية.</p>
            <SearchBox big />
          </div>
          <div className="seb-hero-aside">
            <div className="seb-stats">
              <span className="seb-stat"><b>{built + extras}</b>أداة مكتملة تعمل محلياً</span>
              <span className="seb-stat"><b>{visibleFreeCount()}</b>أداة مجانية للتجربة</span>
              <span className="seb-stat"><b>50</b>قسماً لكل احتياجات البيت</span>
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
          <div className="seb-toolgrid">
            {favs.slice(0, 6).map(t => <ToolCard key={t.id} tool={t} unlocked={hasToolAccess(t, ent.plan)} />)}
          </div>
        </section>
      )}

      {recents.length > 0 && (
        <section className="seb-section" aria-label="آخر ما فتحت">
          <SectionHead title="آخر ما فتحتِ" />
          <div className="seb-toolgrid">
            {recents.slice(0, 3).map(t => <ToolCard key={t.id} tool={t} unlocked={hasToolAccess(t, ent.plan)} />)}
          </div>
        </section>
      )}

      {spotlight.length > 0 && (
        <section className="seb-section" aria-label="جرّبيها الآن">
          <SectionHead title="جرّبيها الآن" hint="أدوات مجانية سريعة بضغطة واحدة" />
          <div className="seb-toolgrid">
            {spotlight.map(t => <ToolCard key={t.id} tool={t} unlocked={hasToolAccess(t, ent.plan)} />)}
          </div>
        </section>
      )}

      <section className="seb-section" aria-label="لمن؟">
        <SectionHead title="مين أنتِ؟ اختاري طريقك" hint="أدوات تناسب مرحلتك" />
        <div className="seb-catgrid">
          {SEGMENTS.map(x => {
            const c = segmentCounts(x.key);
            return (
              <a key={x.key} className="seb-cat" data-seg={x.key} href={`#/tools?aud=${x.key}`}>
                <span className="seb-seg-emblem" aria-hidden="true"><SegmentEmblem seg={x.key} size={62} /></span>
                <h3>{x.title}</h3>
                <span className="seb-cat-count">{x.blurb}</span>
                <span className="seb-cat-count">{c.built} أداة متاحة لمرحلتك</span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="seb-section" aria-label="الباقات والحزم">
        <SectionHead title="باقات ست البيت" hint="ابدئي مجاناً ثم اختاري ما يناسب احتياجكِ" />
        <div className="seb-pack-grid">
          {PLANS.filter(p => p.id !== 'free').map(p => (
            <a key={p.id} className={'seb-cat seb-pack-mini' + (p.recommended ? ' is-featured' : '')} href={`#/pricing?pack=${p.id}`}>
              <span className={'seb-badge' + (p.recommended ? ' extra' : '')}>{p.badge}</span>
              <h3>{p.name}</h3>
              <span className="seb-cat-count">{p.tagline}</span>
              <strong className="seb-pack-price">
                {p.priceEgp.annual ? `من ${p.priceEgp.annual} ج.م/سنة أو ${p.priceEgp.once} ج.م مدى الحياة` : `${p.priceEgp.once} ج.م دفعة واحدة`}
              </strong>
            </a>
          ))}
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
              <span className="seb-cat-count">{c.built} أداة متاحة</span>
            </a>
          ))}
        </div>
      </section>

      <section className="seb-section" aria-label="عن ست البيت">
        <SectionHead title="الثقة والخصوصية والدعم" />
        <div className="seb-chips" style={{ flexWrap: 'wrap', overflow: 'visible' }}>
          <a className="seb-chip" href="#/pricing">الباقات والتفعيل</a>
          <a className="seb-chip" href="#/legal">الخصوصية والشروط والاسترجاع</a>
          <a className="seb-chip" href="#/tools">تصفحي كل الأدوات</a>
          <a className="seb-chip" href="#/planner">مخطط بيتي</a>
          <a className="seb-chip" href="#/notebook">دفتر لا تكرريها</a>
        </div>
        <p className="seb-note seb-honesty-note">
          المسودات محلية. عند استخدام الغرف والألبوم تصل المشاركات للخادم مؤقتًا. راجعي <a href="#/legal">تفاصيل الخصوصية وخدمات الإنترنت</a>. الأقسام الأعلى حساسية (الصحة والطلاق والزكاة) متاحة مجاناً بصفة إرشادية وتنظيمية فقط وليست بديلاً عن استشارة المختصين.
        </p>
      </section>
    </Shell>
  );
}
