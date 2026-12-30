import {previewOpen} from './offer';
// packages.ts — ready bundles, per-tool builder prices, and the cap quote.
// All launch prices live here. Checkout stays in preview mode.
import { isFreeTool } from './commercial';

export type ShopCurrency = 'egp' | 'sar' | 'usd';
export type ShopCycle = 'month' | 'year';
export type PackageId = 'kitchen' | 'money' | 'kids' | 'health' | 'home' | 'project' | 'family' | 'full';

export interface ReadyPackage {
  id: PackageId;
  name: string;
  blurb: string;
  sections: number[];
  price: Record<ShopCurrency, Record<ShopCycle, number>>;
}

export const CAP_COPY = {
  sorry: 'معلش، السعر بقى أكبر من الحزمة...',
  wait: 'ثواني...',
  gift: 'مبارك عليكي، تستاهلي! علشانك هنديكي نفس سعر الحزمة 💖',
} as const;

/** Paid tools cost this much each, and only the builder shows that price. */
export const TOOL_UNIT: Record<ShopCurrency, number> = { egp: 9, sar: 2, usd: 0.49 };

export const READY_PACKAGES: ReadyPackage[] = [
  {
    id: 'kitchen',
    name: 'المطبخ والأكل',
    blurb: 'تخطيط الوجبات، الوصفات، المونة، ورمضان.',
    sections: [1, 2, 3, 4, 27],
    price: { egp: { month: 19, year: 79 }, sar: { month: 4, year: 15 }, usd: { month: 0.99, year: 2.99 } },
  },
  {
    id: 'money',
    name: 'الفلوس والميزانية',
    blurb: 'المصروف، الميزانية، التوفير، والعروض.',
    sections: [5, 6, 7, 8, 12, 22],
    price: { egp: { month: 19, year: 79 }, sar: { month: 4, year: 15 }, usd: { month: 0.99, year: 2.99 } },
  },
  {
    id: 'kids',
    name: 'الأولاد والمدرسة',
    blurb: 'المواليد، المدرسة، التربية، والمذاكرة.',
    sections: [9, 10, 11, 13, 14, 15, 16, 43],
    price: { egp: { month: 25, year: 99 }, sar: { month: 5, year: 19 }, usd: { month: 1.29, year: 3.49 } },
  },
  {
    id: 'health',
    name: 'الصحة والأسرة',
    blurb: 'صحة البيت، الأدوية، والحمل، من غير تشخيص.',
    sections: [23, 24, 25, 26, 28, 29, 47],
    price: { egp: { month: 19, year: 79 }, sar: { month: 4, year: 15 }, usd: { month: 0.99, year: 2.99 } },
  },
  {
    id: 'home',
    name: 'ترتيب البيت',
    blurb: 'التنظيف، الغسيل، الدواليب، والصيانة.',
    sections: [17, 18, 19, 20, 21, 49],
    price: { egp: { month: 19, year: 79 }, sar: { month: 4, year: 15 }, usd: { month: 0.99, year: 2.99 } },
  },
  {
    id: 'project',
    name: 'المشروع والبيع',
    blurb: 'الأكل البيتي، الحرف، الطلبات، والتسعير.',
    sections: [35, 36, 37, 38],
    price: { egp: { month: 29, year: 119 }, sar: { month: 6, year: 22 }, usd: { month: 1.49, year: 3.99 } },
  },
  {
    id: 'family',
    name: 'العيلة والمناسبات',
    blurb: 'المواعيد، الهدايا، الجهاز، والقراءة والعبادة.',
    sections: [30, 31, 32, 33, 34, 39, 40, 41, 42, 44, 45, 46, 48, 50],
    price: { egp: { month: 25, year: 99 }, sar: { month: 5, year: 19 }, usd: { month: 1.29, year: 3.49 } },
  },
  {
    id: 'full',
    name: 'البيت كله',
    blurb: 'كل الأقسام الخمسين، وكل الأدوات.',
    sections: Array.from({ length: 50 }, (_, i) => i + 1),
    price: { egp: { month: 29, year: 149 }, sar: { month: 6, year: 29 }, usd: { month: 1.49, year: 4.99 } },
  },
];

export function packageById(id: PackageId): ReadyPackage {
  return READY_PACKAGES.find(p => p.id === id) || READY_PACKAGES[READY_PACKAGES.length - 1];
}

export function formatMoney(amount: number, currency: ShopCurrency): string {
  if (currency === 'egp') return `${trimNum(amount)} ج.م`;
  if (currency === 'sar') return `${trimNum(amount)} ر.س`;
  return `${amount.toFixed(2)}$`;
}

function trimNum(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

export function toolUnitPrice(toolId: number, currency: ShopCurrency): number {
  return isFreeTool(toolId) ? 0 : TOOL_UNIT[currency];
}

export interface QuoteTool { id: number; catN: number }

export interface PackageQuote {
  raw: number;
  total: number;
  capped: boolean;
  packageId: PackageId;
  packageName: string;
  packagePrice: number;
  count: number;
}

/** Smallest ready package that covers every selected section. Full home always covers. */
export function coveringPackage(sectionIds: number[]): ReadyPackage {
  const needed = [...new Set(sectionIds)];
  const full = packageById('full');
  if (!needed.length) return full;
  const fits = READY_PACKAGES.filter(p => p.id !== 'full' && needed.every(n => p.sections.includes(n)));
  if (!fits.length) return full;
  return fits.sort((a, b) => a.price.egp.year - b.price.egp.year)[0];
}

export function quoteTools(selected: QuoteTool[], currency: ShopCurrency, cycle: ShopCycle): PackageQuote {
  const raw = selected.reduce((sum, tool) => sum + toolUnitPrice(tool.id, currency), 0);
  const pack = coveringPackage(selected.map(t => t.catN));
  const packagePrice = pack.price[currency][cycle];
  const capped = selected.length > 0 && raw > packagePrice;
  return {
    raw: roundMoney(raw),
    total: roundMoney(capped ? packagePrice : raw),
    capped,
    packageId: pack.id,
    packageName: pack.name,
    packagePrice,
    count: selected.length,
  };
}

function roundMoney(n: number): number {
  return Math.round(n * 100) / 100;
}

export interface QuizAnswers {
  kids: 'none' | 'little' | 'school';
  work: 'home' | 'job';
  project: 'yes' | 'no';
  health: 'yes' | 'no';
}

export function recommendPackage(answers: QuizAnswers): PackageId {
  if (answers.project === 'yes') return 'project';
  if (answers.kids === 'school' || answers.kids === 'little') return 'kids';
  if (answers.health === 'yes') return 'health';
  if (answers.work === 'job') return 'money';
  return 'kitchen';
}

const CHOICE_KEY = 'seb.package.choice.v1';
const GRANT_KEY = 'seb.package.grant.v1';

export interface PackageChoice {
  kind: 'ready' | 'custom';
  packageId: PackageId;
  sections: number[];
  tools: number[];
  cycle: ShopCycle;
  currency: ShopCurrency;
  total: number;
  savedAt: string;
}

export interface PackageGrant {
  all: boolean;
  sections: number[];
  tools: number[];
}

export function savePackageChoice(choice: PackageChoice): void {
  try { localStorage.setItem(CHOICE_KEY, JSON.stringify(choice)); } catch { /* preview still works without storage */ }
}

export function readPackageChoice(): PackageChoice | null {
  try {
    const raw = localStorage.getItem(CHOICE_KEY);
    return raw ? JSON.parse(raw) as PackageChoice : null;
  } catch {
    return null;
  }
}

export function setPackageGrant(grant: PackageGrant | null): void {
  try {
    if (!grant) localStorage.removeItem(GRANT_KEY);
    else localStorage.setItem(GRANT_KEY, JSON.stringify(grant));
    window.dispatchEvent(new CustomEvent('seb-entitlement-change'));
  } catch { /* ignore */ }
}

export function readPackageGrant(): PackageGrant | null {
  try {
    const raw = localStorage.getItem(GRANT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.sections) || !Array.isArray(parsed.tools)) return null;
    return { all: !!parsed.all, sections: parsed.sections.map(Number), tools: parsed.tools.map(Number) };
  } catch {
    return null;
  }
}

export function grantAllows(tool: { id: number; catN: number }): boolean {
  if (!previewOpen()) return false;
  const grant = readPackageGrant();
  if (!grant) return false;
  if (grant.all) return true;
  return grant.tools.includes(tool.id) || grant.sections.includes(tool.catN);
}
