import { SlidingMark } from './SlidingMark';
// chrome.tsx — shared frame for the product shell: app bar, bottom
// navigation, footer, search box and tool cards.
import { PilotBar } from './Pilot';
import React from 'react';
import type { ToolMeta } from './tool-types';
import { SebIcon } from './Icons';
import { isFreeTool, isGuidanceOpenTool, planLabel, requiredPackFor, useEntitlement, visibleToolCount } from './commercial';

const INSTALL_DISMISS_KEY = 'seb.install.dismissed.v1';

// InstallBanner — MiniSaaS install affordance. Appears only when the
// browser actually offers installation (beforeinstallprompt) and the
// app is not already running standalone; dismissing is remembered on
// this device only. No fake button when the browser offers nothing.
export function InstallBanner() {
  const [prompt, setPrompt] = React.useState<any>(null);
  const [gone, setGone] = React.useState(() => {
    try { return localStorage.getItem(INSTALL_DISMISS_KEY) === '1'; } catch { return false; }
  });
  React.useEffect(() => {
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return;
    const onPrompt = (e: any) => { e.preventDefault(); setPrompt(e); };
    const onInstalled = () => setPrompt(null);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);
  if (!prompt || gone) return null;
  function dismiss() {
    setGone(true);
    try { localStorage.setItem(INSTALL_DISMISS_KEY, '1'); } catch { /* storage blocked: banner just hides for this view */ }
  }
  async function install() {
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice && choice.outcome === 'accepted') setPrompt(null); else dismiss();
    } catch { dismiss(); }
  }
  return (
    <div className="seb-install" role="region" aria-label="تثبيت التطبيق">
      <span className="seb-install-icon" aria-hidden="true"><SebIcon name="home" size={26} /></span>
      <div className="seb-install-text">
        <strong>ثبّتي «ست البيت» على شاشتك الرئيسية</strong>
        <span>تفتح كتطبيق، وتشتغل حتى من غير إنترنت، وبياناتك على جهازك.</span>
      </div>
      <button className="seb-btn primary" onClick={install}>تثبيت</button>
      <button className="seb-install-x" onClick={dismiss} aria-label="إغلاق تنبيه التثبيت">✕</button>
    </div>
  );
}

export function navigate(to: string) {
  location.hash = '#' + to;
}

export function Shell({ children, active }: { children: React.ReactNode; active: 'home' | 'tools' | 'favs' | 'plan' | 'notebook' | 'planner' | 'pricing' | 'none' }) {
  const ent = useEntitlement();
  return (
    <div className="seb-shell" lang="ar" dir="rtl">
      <header className="seb-appbar">
        <div className="seb-appbar-in">
          <a className="seb-brand" href="#/">
            <span className="seb-brand-mark" aria-hidden="true"><SebIcon name="home" size={20} /></span>
            ست البيت
          </a>
          <a className="seb-appbar-pill" href="#/pricing">
            <SebIcon name="sparkle" size={14} />
            {ent.plan === 'free' ? 'الباقات والتفعيل' : planLabel(ent.plan)}
          </a>
          <nav className="seb-track" aria-label="التنقل الرئيسي">
            <SlidingMark group="main" value={active}/>
            <a aria-current={active === 'home' ? 'page' : undefined} href="#/" className={active === 'home' ? 'active' : ''}><SebIcon name="home" size={18} />الرئيسية</a>
            <a aria-current={active === 'tools' ? 'page' : undefined} href="#/tools" className={active === 'tools' ? 'active' : ''}><SebIcon name="tools" size={18} />الأدوات</a>
            <a aria-current={active === 'favs' ? 'page' : undefined} href="#/tools?fav=1" className={active === 'favs' ? 'active' : ''}><SebIcon name="heart" size={18} />المفضلة</a>
            <a aria-current={active === 'planner' ? 'page' : undefined} href="#/planner" className={'seb-nav-wide' + (active === 'planner' ? ' active' : '')}><SebIcon name="planner" size={18} />ست البيت</a>
            <a aria-current={active === 'notebook' ? 'page' : undefined} href="#/notebook" className={'seb-nav-wide' + (active === 'notebook' ? ' active' : '')}><SebIcon name="notebook" size={18} />لا تكرريها</a>
            <a aria-current={active === 'pricing' ? 'page' : undefined} href="#/pricing" className={'seb-nav-wide' + (active === 'pricing' ? ' active' : '')}><SebIcon name="sparkle" size={18} />الباقات</a>
          </nav>
        </div>
      </header>
      <PilotBar/><main className="seb-main">{children}</main>
      <InstallBanner />
      <footer className="seb-footer">
        ست البيت · {visibleToolCount()} أداة بيتية تعمل محليًا على جهازك بخصوصية تامة ·{' '}
        <a href="#/pricing">الباقات والتفعيل</a> · <a href="#/legal">الخصوصية والشروط</a>
      </footer>
      <nav className="seb-bottomnav seb-track" aria-label="تنقل سريع">
        <SlidingMark group="bottom" value={active}/>
        <a href="#/" className={active === 'home' ? 'active' : ''} aria-current={active === 'home' ? 'page' : undefined}>
          <span className="seb-nav-icon" aria-hidden="true"><SebIcon name="home" size={20} /></span>الرئيسية
        </a>
        <a href="#/tools" className={active === 'tools' ? 'active' : ''} aria-current={active === 'tools' ? 'page' : undefined}>
          <span className="seb-nav-icon" aria-hidden="true"><SebIcon name="tools" size={20} /></span>الأدوات
        </a>
        <a href="#/tools?fav=1" className={active === 'favs' ? 'active' : ''} aria-current={active === 'favs' ? 'page' : undefined}>
          <span className="seb-nav-icon" aria-hidden="true"><SebIcon name="heart" size={20} filled={active === 'favs'} /></span>المفضلة
        </a>
        <a href="#/planner" className={active === 'planner' ? 'active' : ''} aria-current={active === 'planner' ? 'page' : undefined}>
          <span className="seb-nav-icon" aria-hidden="true"><SebIcon name="planner" size={20} /></span>ست البيت
        </a>
        <a href="#/notebook" className={active === 'notebook' ? 'active' : ''} aria-current={active === 'notebook' ? 'page' : undefined}>
          <span className="seb-nav-icon" aria-hidden="true"><SebIcon name="notebook" size={20} /></span>لا تكرريها
        </a>
        <a href="#/pricing" className={active === 'pricing' ? 'active' : ''} aria-current={active === 'pricing' ? 'page' : undefined}>
          <span className="seb-nav-icon" aria-hidden="true"><SebIcon name="sparkle" size={20} /></span>الباقات
        </a>
      </nav>
    </div>
  );
}

export function SearchBox({ initial = '', autoFocus = false, big = false }: { initial?: string; autoFocus?: boolean; big?: boolean }) {
  const [q, setQ] = React.useState(initial);
  const [open, setOpen] = React.useState(false);
  const [hi, setHi] = React.useState(-1);
  const trimmed = q.trim();
  // Instant results: computed on every keystroke from the local registry —
  // no network, no debounce needed at this catalog size.
  const [matches, setMatches] = React.useState<ToolMeta[]>([]);
  React.useEffect(() => {
    let live = true;
    if (!trimmed) { setMatches([]); return; }
    import('./registry').then(mod => { if (live) setMatches(mod.searchTools(trimmed)); });
    return () => { live = false; };
  }, [trimmed]);
  const ready = matches.filter(t => t.built);
  const suggestions = ready.slice(0, 6);
  const showList = open && trimmed.length > 0;

  function goResults() {
    setOpen(false);
    navigate('/tools' + (trimmed ? '?q=' + encodeURIComponent(trimmed) : ''));
  }
  function goTool(id: number) {
    setOpen(false);
    navigate('/tool/' + id);
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (showList && hi >= 0 && hi < suggestions.length) { goTool(suggestions[hi].id); return; }
    goResults();
  }
  function onKeyDown(e: React.KeyboardEvent) {
    if (!showList) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi(h => Math.min(h + 1, suggestions.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi(h => Math.max(h - 1, -1)); }
    else if (e.key === 'Escape') { setOpen(false); setHi(-1); }
  }
  return (
    <div className="seb-search-wrap">
      <form className="seb-search" role="search" onSubmit={submit} aria-label="البحث في الأدوات">
        <span className="seb-search-ico" aria-hidden="true"><SebIcon name="search" size={18} /></span>
        <input
          type="search"
          value={q}
          onChange={e => { setQ(e.target.value); setOpen(true); setHi(-1); }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          onKeyDown={onKeyDown}
          placeholder="ابحثي باسم الأداة أو رقمها…"
          aria-label="ابحثي في الأدوات"
          role="combobox"
          aria-expanded={showList}
          aria-autocomplete="list"
          aria-controls="seb-suggest-list"
          autoFocus={autoFocus}
          style={big ? { fontSize: '1.05rem' } : undefined}
        />
        <button className="seb-go" type="submit">بحث</button>
      </form>
      {showList && (
        <div className="seb-suggest" id="seb-suggest-list" role="listbox" aria-label="نتائج فورية">
          {suggestions.length === 0 ? (
            <p className="seb-suggest-empty">
              {matches.length > 0
                ? 'لا أدوات جاهزة مطابقة بعد — النتائج موجودة كأفكار لم تنفذ.'
                : 'لا نتائج مطابقة. جربي كلمة أعم أو رقم الأداة.'}
            </p>
          ) : (
            suggestions.map((t, i) => (
              <button
                key={t.id}
                type="button"
                role="option"
                aria-selected={i === hi}
                className={'seb-suggest-item' + (i === hi ? ' hi' : '')}
                onMouseDown={e => { e.preventDefault(); goTool(t.id); }}
                onMouseEnter={() => setHi(i)}
              >
                <span className="seb-suggest-name">{t.name}</span>
                <span className="seb-suggest-cat">{t.catTitle}</span>
              </button>
            ))
          )}
          {matches.length > 0 && (
            <button type="button" className="seb-suggest-all" onMouseDown={e => { e.preventDefault(); goResults(); }}>
              عرض كل النتائج ({matches.length})
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function ToolCard({ tool, unlocked = true }: { tool: ToolMeta; unlocked?: boolean }) {
  const free = isFreeTool(tool.id);
  const guidance = !free && isGuidanceOpenTool(tool);
  const pack = requiredPackFor(tool);
  const packText = pack === 'bride' ? 'العروس' : pack === 'business' ? 'المشروع البيتي' : pack === 'student' ? 'الطالبة' : 'الكاملة';
  const body = (
    <>
      <span className="seb-tool-id" aria-hidden="true">{tool.id}</span>
      <span>
        <h3>
          {tool.name}
          {tool.extra && <span className="seb-badge extra">إضافة بحثية</span>}
          {free && <span className="seb-badge free">مجانية</span>}
          {guidance && <span className="seb-badge guidance">إرشادية مفتوحة</span>}
          {!free && !guidance && !unlocked && <span className="seb-badge lock">🔒 {packText}</span>}
          {tool.built
            ? <span className="seb-tool-ready-dot" title="جاهزة للتجربة" aria-hidden="true" />
            : <span className="seb-badge todo">لم تنفذ بعد</span>}
        </h3>
        <p>{tool.detail}</p>
      </span>
    </>
  );
  if (!tool.built) {
    return <div className="seb-tool" aria-disabled="true">{body}</div>;
  }
  return <a className={'seb-tool built' + (!unlocked ? ' is-locked' : '')} href={`#/tool/${tool.id}`}>{body}</a>;
}

export function SectionHead({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="seb-section-head">
      <h2>{title}</h2>
      {hint && <span className="seb-hint">{hint}</span>}
    </div>
  );
}
