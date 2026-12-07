// Library.tsx — the tool directory: live search, category filter,
// free vs pack filter, favorites, and entitlement status per tool.
import React from 'react';
import { Shell, SearchBox, ToolCard, SectionHead, navigate } from './chrome';
import { catViews, searchTools, tools, ToolMeta } from './registry';
import { useHashQuery } from '../ui';
import { getFavorites } from './store';
import { SEGMENTS, segmentsOf } from './segments';
import { SebIcon } from './Icons';
import { FREE_TOOL_IDS, hasToolAccess, isFreeTool, useEntitlement } from './commercial';

type Filter = 'all' | 'free' | 'unlocked' | 'fav';

export function Library() {
  const ent = useEntitlement();
  const query = useHashQuery();
  const q = query.get('q') || '';
  const cat = Number(query.get('cat') || 0);
  const favOnly = query.get('fav') === '1';
  const aud = query.get('aud') || '';
  const activeSeg = SEGMENTS.find(x => x.key === aud);
  const [filter, setFilter] = React.useState<Filter>(favOnly ? 'fav' : 'all');
  const cats = catViews();
  const activeCat = cats.find(c => c.n === cat);

  let rows: ToolMeta[] = q ? searchTools(q) : tools;
  if (cat) rows = rows.filter(t => t.catN === cat);
  if (activeSeg) rows = rows.filter(t => segmentsOf(t).includes(activeSeg.key));
  if (filter === 'free') rows = rows.filter(t => isFreeTool(t.id));
  if (filter === 'unlocked') rows = rows.filter(t => hasToolAccess(t, ent.plan));
  if (filter === 'fav') {
    const favs = new Set(getFavorites());
    rows = rows.filter(t => favs.has(t.id));
  }

  const hasFilters = !!(q || cat || aud || filter !== 'all');

  function setCat(n: number) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (n) params.set('cat', String(n));
    if (aud) params.set('aud', aud);
    if (filter === 'fav') params.set('fav', '1');
    navigate('/tools' + (params.toString() ? '?' + params : ''));
  }

  function setAud(k: string) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (cat) params.set('cat', String(cat));
    if (k && k !== aud) params.set('aud', k);
    if (filter === 'fav') params.set('fav', '1');
    navigate('/tools' + (params.toString() ? '?' + params : ''));
  }

  function clearAll() {
    setFilter('all');
    navigate('/tools');
  }

  return (
    <Shell active={filter === 'fav' ? 'favs' : 'tools'}>
      <section className="seb-section" style={{ marginTop: 0 }}>
        <SearchBox initial={q} autoFocus={!!q} />
      </section>

      <div className="seb-chips" role="group" aria-label="تصفية">
        <button className={'seb-chip' + (filter === 'all' ? ' on' : '')} onClick={() => setFilter('all')}>الكل ({tools.length})</button>
        <button className={'seb-chip' + (filter === 'free' ? ' on' : '')} onClick={() => setFilter('free')}>مجانية ({FREE_TOOL_IDS.size})</button>
        {ent.plan !== 'free' && (
          <button className={'seb-chip' + (filter === 'unlocked' ? ' on' : '')} onClick={() => setFilter('unlocked')}>المفتوحة في باقتي</button>
        )}
        <button className={'seb-chip' + (filter === 'fav' ? ' on' : '')} onClick={() => setFilter('fav')}>❤️ المفضلة</button>
      </div>

      <div className="seb-chips" role="group" aria-label="لمن الأداة">
        <button className={'seb-chip' + (!aud ? ' on' : '')} onClick={() => setAud('')}>للجميع</button>
        {SEGMENTS.map(x => (
          <button key={x.key} data-aud={x.key} className={'seb-chip' + (aud === x.key ? ' on' : '')} onClick={() => setAud(x.key)}>{x.icon} {x.title}</button>
        ))}
      </div>

      <div className="seb-chips" role="group" aria-label="الأقسام">
        <button className={'seb-chip' + (!cat ? ' on' : '')} onClick={() => setCat(0)}>كل الأقسام</button>
        {cats.map(c => (
          <button key={c.n} className={'seb-chip' + (cat === c.n ? ' on' : '')} onClick={() => setCat(c.n === cat ? 0 : c.n)}>
            {c.icon} {c.title}
          </button>
        ))}
      </div>

      <section className="seb-section" style={{ marginTop: 8 }}>
        <div className="seb-lib-bar">
          <SectionHead
            title={activeSeg ? activeSeg.title : activeCat ? activeCat.title : q ? `نتائج البحث عن «${q}»` : filter === 'fav' ? 'مفضلتك' : filter === 'free' ? 'الأدوات المجانية' : 'كل الأدوات'}
            hint={`${rows.length} أداة`}
          />
          {hasFilters && (
            <button type="button" className="seb-chip" onClick={clearAll}>مسح التصفية</button>
          )}
        </div>
        {rows.length === 0 ? (
          <div className="seb-empty">
            <span className="seb-empty-icon" aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', marginInline: 'auto' }}>
              <SebIcon name={filter === 'fav' ? 'heartOutline' : 'search'} size={34} />
            </span>
            <div>
              {filter === 'fav'
                ? 'لا مفضلة بعد. افتحي أي أداة واضغطي القلب لتحفظيها هنا.'
                : q
                  ? 'لا نتائج مطابقة. جربي كلمة أعم أو رقم الأداة.'
                  : 'لا أدوات هنا بعد.'}
            </div>
          </div>
        ) : (
          <div className="seb-toolgrid">
            {rows.map(t => <ToolCard key={t.id} tool={t} unlocked={hasToolAccess(t, ent.plan)} />)}
          </div>
        )}
      </section>
    </Shell>
  );
}
