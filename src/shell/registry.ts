// registry.ts — one catalog view over the 1000 ideas, the built engine
// definitions and the research extras. Display metadata only; the engine
// stays the source of truth for what a tool does.
import { cats } from '../data';
import { definitions } from '../tool-definitions.mjs';
import { EXTRAS } from './tool-meta';
import { RETIRED } from '../retired.mjs';
import { HIDDEN_FOR_LAUNCH } from '../hidden-launch.mjs';
import { displayDetail, displayName } from './display-copy';
import { plainArabic } from './plain-arabic';
import type { ToolMeta } from './tool-types';

export type { ToolMeta };

const MARKER = /^[●◐○]\s*/;

const builtIds = new Set<number>((definitions as any[]).map(d => d.id));

const byId = new Map<number, ToolMeta>();

for (const c of cats as any[]) {
  for (const i of c.ideas as any[]) {
    const name = String(i.name);
    const m = name.match(MARKER);
    byId.set(i.n, {
      id: i.n,
      name: plainArabic(displayName(i.n, name.replace(MARKER, ''))),
      marker: m ? m[0].trim() : '',
      detail: plainArabic(displayDetail(i.n, String(i.detail))),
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
    name: plainArabic(displayName(raw.n, String(raw.name).replace(/^إضافة بحثية:\s*/, ''))),
    marker: '',
    detail: plainArabic(displayDetail(raw.n, String(raw.detail).replace(/\s*مصدر الفكرة:.*$/, '').replace(/\s*خارج الألف\.?$/, ''))),
    catN: 0,
    catTitle: 'إضافات بحثية خارج الألف',
    built: builtIds.has(raw.n),
    extra: true,
  });
}

function withheldFromPublic(id: number): boolean {
  return id in RETIRED || id in HIDDEN_FOR_LAUNCH;
}

export function isHiddenForLaunch(id: number): boolean {
  return id in HIDDEN_FOR_LAUNCH;
}

export const tools: ToolMeta[] = [...byId.values()].filter(t => !withheldFromPublic(t.id)).sort((a, b) => a.id - b.id);

export function toolById(id: number): ToolMeta | undefined {
  return withheldFromPublic(id) ? undefined : byId.get(id);
}

export function builtCount(): number {
  return tools.filter(t => t.built && !t.extra).length;
}

export function extraBuiltCount(): number {
  return tools.filter(t => t.built && t.extra).length;
}

export interface CatView { n: number; title: string; evidence: string; total: number; built: number; icon: string }

const ICON_RULES: [RegExp, string][] = [
  [/جمال|عناية|شعر|بشرة|مظهر/, '🌸'],
  [/نبات|حيوان|قطة|قطط|أليفة/, '🌿'],
  [/مواليد|رضاعة|رضيع/, '🍼'],
  [/صحة|دواء|طبيب|حمل|ولادة|نفاس|تطعيم|معامل|أدوية/, '🩺'],
  [/وجبات|أكل|مطبخ|وصفات|فريزر|تسوق|مشتريات|بقالة|رمضان|ضيافة|عزومات|تغذية|دايت/, '🍽️'],
  [/ميزانية|فواتير|مصروف|مال|ديون|ادخار|جمعية|أسعار|عروض|توفير|تسعير|زكاة|صدقات/, '👛'],
  [/مدرسة|واجب|تعليم|مذاكرة|دروس|لغات|قراءة/, '📖'],
  [/طفل|أطفال|تربية|شاشات|فراغ|سلوك/, '🧸'],
  [/تنظيف|ترتيب|غسيل|بقع|دواليب|تخزين|فرش/, '✨'],
  [/صيانة|فنيون|مرافق|عدادات/, '🛠️'],
  [/ملابس|خزانة|خياطة|كروشيه|حرف/, '🧵'],
  [/زواج|جهاز|خطوبة|فرح/, '💍'],
  [/سفر|مصيف|رحلات|انتقال|عفش/, '🧳'],
  [/ذكر|دعاء|قرآن|صلاة|عبادة|عبادات/, '🌙'],
  [/لياقة|رياضة|نفسية|تفريغ|انفصال/, '🌷'],
  [/مشروع|طلبات|عملاء|شغل|عمل/, '💼'],
  [/أوراق|مستندات|وثائق|حكومية/, '🗂️'],
  [/مواعيد|تقويم|وقت|تنظيم/, '🗓️'],
  [/علاقات|زوج|أسرة|عائلة|والدين|كبار السن/, '🏡'],
  [/هدايا|مناسبات|صلة الرحم/, '🎁'],
  [/مشاوير|مواصلات|توصيل|سيارة/, '🚗'],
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
