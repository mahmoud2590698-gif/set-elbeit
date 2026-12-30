import {OfferBanner} from './OfferBanner';
// Home.tsx — the product front door: search first, featured tools,
// segment packs, favorites, recents, and the 50-category map.
import React from 'react';
import { Shell, SearchBox, ToolCard, SectionHead } from './chrome';
import { getFavorites, getRecents } from './store';
import { SEGMENTS, segmentsOf } from './segments';
import type { ToolMeta } from './tool-types';
import { dueCount } from './notebook-store';
import { SebIcon, SegmentEmblem, HeroFloralOrnament, categoryIconName } from './Icons';
import { PLANS, hasToolAccess, planLabel, useEntitlement, visibleFreeCount } from './commercial';

const daily = [
  [1, 'meal', 'أطبخ إيه؟'],
  [82, 'shopping', 'قايمة السوق'],
  [341, 'homeClean', 'أنضّف إيه؟'],
  [122, 'wallet', 'مصروف اليوم'],
  [123, 'savings', 'ميزانية الشهر'],
  [321, 'family', 'نقسّم الشغل'],
] as const;

const CAT_TONES = ['rose', 'sage', 'gold', 'plum', 'butter'] as const;
const SPOTLIGHT_IDS = [1, 122, 953];

export function Home() {
  const ent = useEntitlement();
  const [catalog, setCatalog] = React.useState<null | {
    built: number; extras: number; tools: ToolMeta[]; cats: { n: number; title: string; total: number; built: number }[];
    toolById: (id: number) => ToolMeta | undefined;
  }>(null);
  React.useEffect(() => {
    let live = true;
    import('./registry').then(reg => {
      if (!live) return;
      setCatalog({
        built: reg.builtCount(),
        extras: reg.extraBuiltCount(),
        tools: reg.tools,
        cats: reg.catViews(),
        toolById: reg.toolById,
      });
    });
    return () => { live = false; };
  }, []);
  const built = catalog?.built ?? 0;
  const extras = catalog?.extras ?? 0;
  const favs = catalog ? getFavorites().map(catalog.toolById).filter(Boolean) as ToolMeta[] : [];
  const recents = catalog ? getRecents().map(catalog.toolById).filter((t): t is ToolMeta => !!t && t.built) : [];
  const spotlight = catalog ? SPOTLIGHT_IDS.map(catalog.toolById).filter((t): t is ToolMeta => !!t && t.built) : [];
  const cats = catalog?.cats ?? [];
  const due = dueCount();

  return (
    <Shell active="home">
      <section className="seb-hero">
        <HeroFloralOrnament />
        <div className="seb-hero-grid">
          <div className="seb-hero-copy">
            <span className="seb-eyebrow">
              <SebIcon name="sparkle" size={14} />
              نسخة تجريبية · {planLabel(ent.plan)}
            </span>
            <h1>ست البيت</h1>
            <p>نبدأ بإيه النهارده؟ اختاري مهمة من تحت، من غير حساب أو تحميل.</p>
            <OfferBanner/>
            <a className="season-link" href="#/ramadan">
              <svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path fill="#ffe3a2" d="M26 4a20 20 0 1 0 17 28A18 18 0 0 1 26 4Z"/><path fill="#fff5dc" d="m34 6 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/></svg>
              <span><strong>تجهيزات رمضان</strong><small>من الفطار والسحور لقايمة السوق</small></span><b aria-hidden="true">←</b>
            </a>
            <nav className="daily-links" aria-label="مهام يومية مجانية">
              {daily.map(([id, icon, text]) => (
                <a key={id} href={`#/tool/${id}`}>
                  <span aria-hidden="true"><SebIcon name={icon} size={30} /></span>
                  {text}
                </a>
              ))}
            </nav>
            <SearchBox big />
          </div>
          <div className="seb-hero-aside">
            <div className="seb-stats">
              <span className="seb-stat"><b>{built + extras}</b>أداة في الدليل</span>
              <span className="seb-stat"><b>{visibleFreeCount()}</b>أداة مجانية للتجربة</span>
              <span className="seb-stat"><b>50</b>قسماً لكل احتياجات البيت</span>
            </div>
          </div>
        </div>
      </section>

      <section className="seb-section" aria-label="أدواتك اليومية">
        <div className="seb-bento-2">
          <a className="seb-cat seb-feature-card is-planner" href="#/planner">
            <span className="seb-cat-icon" aria-hidden="true"><SebIcon name="planner" size={28} /></span>
            <span className="seb-feature-body">
              <h2>ست البيت · مهام البيت في مكان واحد</h2>
              <span className="seb-cat-count">مهام كل غرفة تتكرر وتتصفّر وحدها، مع خطة الأسبوع والمطبخ والمصاريف.</span>
            </span>
          </a>
          <a className="seb-cat seb-feature-card" href="#/notebook">
            <span className="seb-cat-icon" aria-hidden="true"><SebIcon name="notebook" size={28} /></span>
            <span className="seb-feature-body">
              <h2>لا تكرريها · استفيدي من أخطائك</h2>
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
            const mine = (catalog?.tools ?? []).filter(t => segmentsOf(t).includes(x.key));
            const c = { total: mine.length, built: mine.filter(t => t.built).length };
            return (
              <a key={x.key} className="seb-cat" data-seg={x.key} href={`#/tools?aud=${x.key}`}>
                <span className="seb-seg-emblem" aria-hidden="true"><SegmentEmblem seg={x.key} size={40} /></span>
                <h3>{x.title}</h3>
                <span className="seb-cat-count">{x.blurb}</span>
                <span className="seb-cat-count">{c.built} أداة متاحة لمرحلتك</span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="seb-section" aria-label="الباقات والحزم">
        <SectionHead title="باقات ست البيت" hint="للمعاينة فقط أثناء التجربة، الدفع غير متاح" />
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
        <SectionHead title="الأقسام" hint={`${cats.length || 50} قسمًا`} />
        <div className="seb-catgrid">
          {cats.map((c, idx) => (
            <a key={c.n} className="seb-cat" data-tone={CAT_TONES[idx % CAT_TONES.length]} href={`#/tools?cat=${c.n}`}>
              <span className="seb-cat-icon" aria-hidden="true"><SebIcon name={categoryIconName(c.n, c.title)} size={28} /></span>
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
          <a className="seb-chip" href="#/planner">ست البيت</a>
          <a className="seb-chip" href="#/notebook">دفتر لا تكرريها</a>
        </div>
        <p className="seb-note seb-honesty-note">
          المسودات محلية. عند استخدام الغرف والألبوم تصل المشاركات للخادم مؤقتًا. راجعي <a href="#/legal">تفاصيل الخصوصية وخدمات الإنترنت</a>. الأقسام الأعلى حساسية (الصحة والطلاق والزكاة) متاحة مجاناً بصفة إرشادية وتنظيمية فقط وليست بديلاً عن استشارة المختصين.
        </p>
      </section>
    </Shell>
  );
}
