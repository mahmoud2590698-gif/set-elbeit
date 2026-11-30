// chrome.tsx — shared frame for the product shell: app bar, bottom
// navigation, footer, search box and tool cards.
import React from 'react';
import { ToolMeta } from './registry';

export function navigate(to: string) {
  location.hash = '#' + to;
}

export function Shell({ children, active }: { children: React.ReactNode; active: 'home' | 'tools' | 'favs' | 'plan' | 'none' }) {
  return (
    <div className="seb-shell" lang="ar" dir="rtl">
      <header className="seb-appbar">
        <div className="seb-appbar-in">
          <a className="seb-brand" href="#/">
            <span className="seb-brand-mark" aria-hidden="true">🏠</span>
            ست البيت
          </a>
          <nav aria-label="التنقل الرئيسي">
            <a href="#/" className={active === 'home' ? 'active' : ''}>الرئيسية</a>
            <a href="#/tools" className={active === 'tools' ? 'active' : ''}>الأدوات</a>
            <a href="#/tools?fav=1" className={active === 'favs' ? 'active' : ''}>المفضلة</a>
            <a href="#/plan" className={'seb-nav-wide' + (active === 'plan' ? ' active' : '')}>خطة الألف</a>
          </nav>
        </div>
      </header>
      <main className="seb-main">{children}</main>
      <footer className="seb-footer">
        ست البيت · نماذج أولية تعمل محليًا على جهازك · لا حسابات ولا إرسال ولا مزامنة
      </footer>
      <nav className="seb-bottomnav" aria-label="تنقل سريع">
        <a href="#/" className={active === 'home' ? 'active' : ''} aria-current={active === 'home' ? 'page' : undefined}>
          <span className="seb-nav-icon" aria-hidden="true">🏠</span>الرئيسية
        </a>
        <a href="#/tools" className={active === 'tools' ? 'active' : ''} aria-current={active === 'tools' ? 'page' : undefined}>
          <span className="seb-nav-icon" aria-hidden="true">🛠️</span>الأدوات
        </a>
        <a href="#/tools?fav=1" className={active === 'favs' ? 'active' : ''} aria-current={active === 'favs' ? 'page' : undefined}>
          <span className="seb-nav-icon" aria-hidden="true">❤️</span>المفضلة
        </a>
        <a href="#/plan" className={active === 'plan' ? 'active' : ''} aria-current={active === 'plan' ? 'page' : undefined}>
          <span className="seb-nav-icon" aria-hidden="true">🧭</span>الخطة
        </a>
      </nav>
    </div>
  );
}

export function SearchBox({ initial = '', autoFocus = false, big = false }: { initial?: string; autoFocus?: boolean; big?: boolean }) {
  const [q, setQ] = React.useState(initial);
  function submit(e: React.FormEvent) {
    e.preventDefault();
    navigate('/tools' + (q.trim() ? '?q=' + encodeURIComponent(q.trim()) : ''));
  }
  return (
    <form className="seb-search" role="search" onSubmit={submit} aria-label="البحث في الأدوات">
      <input
        type="search"
        value={q}
        onChange={e => setQ(e.target.value)}
        placeholder="ابحثي باسم الأداة أو رقمها أو موضوعها…"
        aria-label="ابحثي في الأدوات"
        autoFocus={autoFocus}
        style={big ? { fontSize: '1.05rem' } : undefined}
      />
      <button className="seb-go" type="submit">بحث</button>
    </form>
  );
}

export function ToolCard({ tool }: { tool: ToolMeta }) {
  const body = (
    <>
      <span className="seb-tool-id" aria-hidden="true">{tool.id}</span>
      <span>
        <h3>
          {tool.name}
          {tool.extra && <span className="seb-badge extra">إضافة بحثية</span>}
          {tool.built
            ? <span className="seb-badge ready">جاهزة للتجربة</span>
            : <span className="seb-badge todo">لم تنفذ بعد</span>}
        </h3>
        <p>{tool.detail}</p>
      </span>
    </>
  );
  if (!tool.built) {
    return <div className="seb-tool" aria-disabled="true">{body}</div>;
  }
  return <a className="seb-tool built" href={`#/tool/${tool.id}`}>{body}</a>;
}

export function SectionHead({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="seb-section-head">
      <h2>{title}</h2>
      {hint && <span className="seb-hint">{hint}</span>}
    </div>
  );
}
