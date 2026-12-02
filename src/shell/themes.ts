// themes.ts: audience themes for a tool page. A tool offers the themes of the segments it serves
// (minors never see adult-only tools' themes because segmentsOf already excludes them).
import React from 'react';
import { ToolMeta } from './registry';
import { SEGMENTS, segmentsOf } from './segments';

const KEY = 'seb-theme';
const THEME_LABEL: Record<string, string> = {
  housewife: 'الأم وربة البيت', prep: 'إعدادي', secondary: 'ثانوي', college: 'جامعة', bride: 'العروس',
};

export function themesFor(meta: ToolMeta): { key: string; label: string; icon: string }[] {
  const mine = segmentsOf(meta);
  return SEGMENTS.filter(s => mine.includes(s.key)).map(s => ({ key: s.key, label: THEME_LABEL[s.key] ?? s.title, icon: s.icon }));
}

export function useTheme(options: { key: string }[]) {
  const stored = (() => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } })();
  const first = options.find(o => o.key === stored)?.key ?? options.find(o => o.key === 'housewife')?.key ?? options[0]?.key ?? 'housewife';
  const [theme, setTheme] = React.useState(first);
  React.useEffect(() => {
    document.documentElement.setAttribute('data-seb-theme', theme);
    return () => { document.documentElement.removeAttribute('data-seb-theme'); };
  }, [theme]);
  function choose(k: string) { setTheme(k); try { localStorage.setItem(KEY, k); } catch { /* theme choice is optional */ } }
  return [theme, choose] as const;
}
