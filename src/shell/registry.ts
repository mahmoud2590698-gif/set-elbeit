// registry.ts — one catalog view over the 1000 ideas, the built engine
// definitions and the research extras. Display metadata only; the engine
// stays the source of truth for what a tool does.
import { cats } from '../data';
import { definitions } from '../tool-engine.mjs';
import { EXTRAS } from './tool-meta';
import { RETIRED } from '../retired.mjs';

export interface ToolMeta {
  id: number;
  name: string;          // cleaned display name (evidence marker stripped)
  marker: string;        // ● ◐ ○ or '' for research extras
  detail: string;
  catN: number;          // 0 for research extras outside the 1000
  catTitle: string;
  built: boolean;
  extra: boolean;        // research addition outside the original 1000
}

const MARKER = /^[●◐○]\s*/;

const builtIds = new Set<number>((definitions as any[]).map(d => d.id));

const byId = new Map<number, ToolMeta>();

for (const c of cats as any[]) {
  for (const i of c.ideas as any[]) {
    const name = String(i.name);
    const m = name.match(MARKER);
    byId.set(i.n, {
      id: i.n,
      name: name.replace(MARKER, ''),
      marker: m ? m[0].trim() : '',
      detail: String(i.detail),
      catN: c.n,
      catTitle: String(c.title),
      built: builtIds.has(i.n),
      extra: false,
    });
  }
}

for (const raw of Object.values(EXTRAS) as any[]) {
  byId.set(raw.n, {
    id: raw.n,
    name: String(raw.name).replace(/^إضافة بحثية:\s*/, ''),
    marker: '',
    detail: String(raw.detail),
    catN: 0,
    catTitle: 'إضافات بحثية خارج الألف',
    built: builtIds.has(raw.n),
    extra: true,
  });
}

export const tools: ToolMeta[] = [...byId.values()].filter(t => !(t.id in RETIRED)).sort((a, b) => a.id - b.id);

export function toolById(id: number): ToolMeta | undefined {
  return id in RETIRED ? undefined : byId.get(id);
}

export function builtCount(): number {
  return tools.filter(t => t.built && !t.extra).length;
}

export function extraBuiltCount(): number {
  return tools.filter(t => t.built && t.extra).length;
}

export interface CatView { n: number; title: string; evidence: string; total: number; built: number; icon: string }

const ICON_RULES: [RegExp, string][] = [
  [/وجبات|أكل|مطبخ|وصفات|فريزر|تسوق|مشتريات|بقالة/, '🍽️'],
  [/رضيع|طفل|أطفال|عيال|مدرسة|واجب|تعليم|حضانة/, '🎒'],
  [/صحة|دواء|طبيب|حمل|ولادة|نفاس|تطعيم/, '🩺'],
  [/تنظيف|ترتيب|غسيل|بيت|منزل|صيانة/, '🧹'],
  [/ملابس|خزانة|خياطة/, '👗'],
  [/ميزانية|فواتير|مصروف|مال|ديون|ادخار|جمعية/, '💰'],
  [/سفر|رحلة|انتقال|عفش/, '🧳'],
  [/ذكر|دعاء|قرآن|صلاة|عبادة/, '📿'],
  [/نبات|زراعة|حديقة/, '🌱'],
  [/حيوان|قطة|قطط/, '🐈'],
  [/جمال|عناية|شعر|بشرة/, '💆‍♀️'],
  [/مشروع|شغل|عمل|حرف|بيع/, '🧵'],
  [/أوراق|مستندات|وثائق/, '🗂️'],
  [/مواعيد|تقويم|وقت|تنظيم يوم/, '🗓️'],
  [/علاقات|زوج|أسرة|عائلة|جيران/, '🤝'],
  [/هدايا|مناسبات|عزومات/, '🎁'],
  [/سيارة|مشاوير|مواصلات/, '🚗'],
  [/تقنية|هاتف|تطبيقات/, '📱'],
];

export function catIcon(title: string): string {
  for (const [re, icon] of ICON_RULES) if (re.test(title)) return icon;
  return '✨';
}

export function catViews(): CatView[] {
  return (cats as any[]).map(c => {
    const mine = tools.filter(t => t.catN === c.n);
    return { n: c.n, title: String(c.title), evidence: String(c.evidence || ''), total: mine.length, built: mine.filter(t => t.built).length, icon: catIcon(String(c.title)) };
  });
}

// Arabic-tolerant normalization for search: unifies alef forms, strips
// diacritics and tatweel, folds ة into ه, Eastern digits into Western.
export function normalize(s: string): string {
  return String(s)
    .replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 1632))
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[\u064B-\u0652\u0670]/g, '')
    .replace(/ـ/g, '')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .trim();
}

export function searchTools(query: string): ToolMeta[] {
  const q = normalize(query);
  if (!q) return [];
  const asNum = Number(q);
  return tools.filter(t => {
    if (Number.isInteger(asNum) && t.id === asNum) return true;
    const hay = normalize(`${t.name} ${t.detail} ${t.catTitle}`);
    return q.split(/\s+/).every(word => hay.includes(word));
  });
}
