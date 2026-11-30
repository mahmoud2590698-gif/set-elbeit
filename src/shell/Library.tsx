// Library.tsx — the tool directory: live search, category filter,
// favorites, and an honest built/not-built state per tool.
import React from 'react';
import { Shell, SearchBox, ToolCard, SectionHead, navigate } from './chrome';
import { catViews, normalize, searchTools, tools, ToolMeta } from './registry';
import { useHashQuery } from '../ui';
import { getFavorites } from './store';

type Filter = 'all' | 'built' | 'fav';

export function Library() {
  const query = useHashQuery();
  const q = query.get('q') || '';
  const cat = Number(query.get('cat') || 0);
  const favOnly = query.get('fav') === '1';
  const [filter, setFilter] = React.useState<Filter>(favOnly ? 'fav' : 'all');
  const cats = catViews();
  const activeCat = cats.find(c => c.n === cat);

  let rows: ToolMeta[] = q ? searchTools(q) : tools;
  if (cat) rows = rows.filter(t => t.catN === cat);
  if (filter === 'built') rows = rows.filter(t => t.built);
  if (filter === 'fav') {
    const favs = new Set(getFavorites());
    rows = rows.filter(t => favs.has(t.id));
  }

  function setCat(n: number) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (n) params.set('cat', String(n));
    if (filter === 'fav') params.set('fav', '1');
    navigate('/tools' + (params.toString() ? '?' + params : ''));
  }

  return (
    <Shell active={filter === 'fav' ? 'favs' : 'tools'}>
      <section className="seb-section" style={{ marginTop: 0 }}>
        <SearchBox initial={q} autoFocus={!!q} />
      </section>

      <div className="seb-chips" role="group" aria-label="تصفية">
        <button className={'seb-chip' + (filter === 'all' ? ' on' : '')} onClick={() => setFilter('all')}>الكل</button>
        <button className={'seb-chip' + (filter === 'built' ? ' on' : '')} onClick={() => setFilter('built')}>الجاهزة فقط</button>
        <button className={'seb-chip' + (filter === 'fav' ? ' on' : '')} onClick={() => setFilter('fav')}>❤️ المفضلة</button>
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
        <SectionHead
          title={activeCat ? activeCat.title : q ? `نتائج البحث عن «${q}»` : filter === 'fav' ? 'مفضلتك' : 'كل الأدوات'}
          hint={`${rows.length} ${rows.length === 1 ? 'أداة' : 'أداة'}`}
        />
        {rows.length === 0 ? (
          <div className="seb-empty">
            <span className="seb-empty-icon" aria-hidden="true">🔍</span>
            {filter === 'fav'
              ? 'لا مفضلة بعد. افتحي أي أداة واضغطي القلب لتحفظيها هنا.'
              : q
                ? 'لا نتائج مطابقة. جربي كلمة أعم أو رقم الأداة.'
                : 'لا أدوات هنا بعد.'}
          </div>
        ) : (
          <div className="seb-toolgrid">{rows.map(t => <ToolCard key={t.id} tool={t} />)}</div>
        )}
      </section>
    </Shell>
  );
}
