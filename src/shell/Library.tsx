import { SlidingMark } from './SlidingMark';
// Library.tsx — the tool directory: live search, category filter,
// free vs pack filter, favorites, entitlement status, and fast DOM pagination.
import React from 'react';
import { Shell, SearchBox, ToolCard, SectionHead, navigate } from './chrome';
import { catViews, searchTools, tools, ToolMeta } from './registry';
import { useHashQuery } from '../ui';
import { getFavorites } from './store';
import { SEGMENTS, segmentsOf } from './segments';
import { SebIcon, SegmentEmblem, categoryIconName } from './Icons';
import { hasToolAccess, isFreeTool, useEntitlement, visibleFreeCount } from './commercial';

type Filter = 'all' | 'free' | 'unlocked' | 'fav';
const PAGE_SIZE = 60;

export function Library() {
  const ent = useEntitlement();
  const query = useHashQuery();
  const q = query.get('q') || '';
  const cat = Number(query.get('cat') || 0);
  const favOnly = query.get('fav') === '1';
  const aud = query.get('aud') || '';
  const activeSeg = SEGMENTS.find(x => x.key === aud);
  const filterFromUrl = (query.get('filter') || '') as Filter;
  const [filter, setFilterState] = React.useState<Filter>(favOnly ? 'fav' : (['free', 'unlocked', 'fav'].includes(filterFromUrl) ? filterFromUrl : 'all'));
  function setFilter(next: Filter) {
    setFilterState(next);
    const params = new URLSearchParams(query);
    if (next === 'all') params.delete('filter'); else params.set('filter', next);
    const qs = params.toString();
    navigate('/tools' + (qs ? '?' + qs : ''));
  }
  React.useEffect(() => {
    const next = favOnly ? 'fav' : (['free', 'unlocked', 'fav'].includes(filterFromUrl) ? filterFromUrl : 'all');
    setFilterState(next);
  }, [favOnly, filterFromUrl]);
  const [limit, setLimit] = React.useState(PAGE_SIZE);
  const cats = catViews();
  const activeCat = cats.find(c => c.n === cat);

  React.useEffect(() => { setLimit(PAGE_SIZE); }, [q, cat, aud, filter]);

  let rows: ToolMeta[] = q ? searchTools(q) : tools;
  if (cat) rows = rows.filter(t => t.catN === cat);
  if (activeSeg) rows = rows.filter(t => segmentsOf(t).includes(activeSeg.key));
  if (filter === 'free') rows = rows.filter(t => isFreeTool(t.id));
  if (filter === 'unlocked') rows = rows.filter(t => hasToolAccess(t, ent.plan));
  if (filter === 'fav') {
    const favs = new Set(getFavorites());
    rows = rows.filter(t => favs.has(t.id));
  }

  const visibleRows = rows.slice(0, limit);
  const remaining = Math.max(0, rows.length - visibleRows.length);
  const hasFilters = !!(q || cat || aud || filter !== 'all');

  function setCat(n: number) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (n) params.set('cat', String(n));
    if (aud) params.set('aud', aud);
    if (filter === 'fav') params.set('fav', '1');
    else if (filter !== 'all') params.set('filter', filter);
    navigate('/tools' + (params.toString() ? '?' + params : ''));
  }

  function setAud(k: string) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (cat) params.set('cat', String(cat));
    if (k && k !== aud) params.set('aud', k);
    if (filter === 'fav') params.set('fav', '1');
    else if (filter !== 'all') params.set('filter', filter);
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

      <div className="seb-chips seb-track" role="group" aria-label="تصفية">
          <SlidingMark group="filter" value={filter}/>
        <button aria-pressed={filter === 'all'} className={'seb-chip' + (filter === 'all' ? ' on' : '')} onClick={() => setFilter('all')}>الكل ({tools.length})</button>
        <button aria-pressed={filter === 'free'} className={'seb-chip' + (filter === 'free' ? ' on' : '')} onClick={() => setFilter('free')}>مجانية ({visibleFreeCount()})</button>
        {ent.plan !== 'free' && (
          <button aria-pressed={filter === 'unlocked'} className={'seb-chip' + (filter === 'unlocked' ? ' on' : '')} onClick={() => setFilter('unlocked')}>المفتوحة في باقتي</button>
        )}
        <button aria-pressed={filter === 'fav'} className={'seb-chip' + (filter === 'fav' ? ' on' : '')} onClick={() => setFilter('fav')}>
          <span className="seb-chip-ico"><SebIcon name="heart" size={16} filled={filter === 'fav'} /></span>
          المفضلة
        </button>
      </div>

      <div className="seb-chips seb-track" role="group" aria-label="لمن الأداة">
          <SlidingMark group="aud" value={aud}/>
        <button aria-pressed={!aud} className={'seb-chip' + (!aud ? ' on' : '')} onClick={() => setAud('')}>للجميع</button>
        {SEGMENTS.map(x => (
          <button key={x.key} data-aud={x.key} aria-pressed={aud === x.key} className={'seb-chip' + (aud === x.key ? ' on' : '')} onClick={() => setAud(x.key)}>
            <span className="seb-chip-ico"><SegmentEmblem seg={x.key} size={22} /></span>
            {x.title}
          </button>
        ))}
      </div>

      <div className="seb-chips seb-track" role="group" aria-label="الأقسام">
          <SlidingMark group="cat" value={cat}/>
        <button aria-pressed={!cat} className={'seb-chip' + (!cat ? ' on' : '')} onClick={() => setCat(0)}>كل الأقسام</button>
        {cats.map(c => (
          <button key={c.n} aria-pressed={cat === c.n} className={'seb-chip' + (cat === c.n ? ' on' : '')} onClick={() => setCat(c.n === cat ? 0 : c.n)}>
            <span className="seb-chip-ico"><SebIcon name={categoryIconName(c.n, c.title)} size={20} /></span>
            {c.title}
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
          <>
            <div className="seb-toolgrid">
              {visibleRows.map(t => <ToolCard key={t.id} tool={t} unlocked={hasToolAccess(t, ent.plan)} />)}
            </div>
            {remaining > 0 && (
              <div className="seb-actions" style={{ justifyContent: 'center', marginTop: 18 }}>
                <button type="button" className="seb-btn" onClick={() => setLimit(l => l + PAGE_SIZE)}>
                  عرض المزيد ({Math.min(PAGE_SIZE, remaining)} من أصل {remaining} متبقية)
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </Shell>
  );
}
