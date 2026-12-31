import {previewEnd,previewOpen} from './offer';
// commercial.ts — product tiers, segment packs, entitlements, license activation,
// and configurable checkout links for ست البيت.
// Visible tools work locally on-device; tiers control which packs and
// pro features (encrypted backups, unlimited planner/notebook) are unlocked.
import type { ToolMeta } from './tool-types';
import { segmentsOf } from './segments';
import { HIDDEN_FOR_LAUNCH } from '../hidden-launch.mjs';
import { RETIRED } from '../retired.mjs';
import { grantAllows } from './packages';

export type PlanId = 'free' | 'bride' | 'business' | 'student' | 'full';
export type BillingCycle = 'annual' | 'once';

export interface PlanSpec {
  id: PlanId;
  name: string;
  badge: string;
  tagline: string;
  priceEgp: { annual?: number; once?: number };
  priceUsd: { annual?: string; once?: string };
  highlights: string[];
  recommended?: boolean;
  /** Optional payment checkout URL — replace with your Paymob / Lemon Squeezy / Paylink URL when live */
  checkoutUrl?: string;
}

function publiclyVisible(id: number): boolean {
  return !(id in HIDDEN_FOR_LAUNCH) && !(id in RETIRED);
}

export function visibleFreeToolIds(): number[] {
  return [...FREE_TOOL_IDS].filter(publiclyVisible);
}

export function visibleFreeCount(): number {
  return visibleFreeToolIds().length;
}

export function visibleToolCount(): number {
  // Public catalogue after retired and launch-hidden tools. Kept numeric so the
  // home shell does not download the full catalogue just to print a count.
  return 975;
}

/** Curated free daily tools spanning the catalog so every visitor gets genuine value. Hidden launch tools stay in this set and drop out of the public count until unhidden. */
export const FREE_TOOL_IDS = new Set<number>([
  1, 9, 21, 41, 61, 82, 101, 122, 123, 124,
  143, 166, 181, 201, 222, 241, 262, 281, 301, 321,
  341, 361, 381, 401, 421, 452, 461, 481, 501, 521,
  541, 561, 581, 601, 621, 641, 661, 700, 701, 722,
  741, 761, 847, 953, 967,
]);

export const FREE_LIMITS = {
  plannerRooms: 8,
  plannerTasks: 20,
  notebookNotes: 5,
};

/** Highest-sensitivity categories (health, mental wellbeing, divorce/custody, zakat/worship, doctors)
 * kept free & guidance-only in v1 so commercial tiers focus on practical low-risk tools. */
export const GUIDANCE_OPEN_CATS = new Set<number>([25, 26, 29, 33, 39, 40, 41, 47]);

export function isGuidanceOpenTool(tool: ToolMeta): boolean {
  return GUIDANCE_OPEN_CATS.has(tool.catN);
}

const ENTITLEMENT_KEY = 'seb.entitlement.v1';

export interface EntitlementState {
  plan: PlanId;
  cycle: BillingCycle;
  activatedAt: string;
  licenseCode?: string;
  expiresAt?: number;
  tracked?: boolean;
  isPreview?: boolean;
}

const DEFAULT_STATE: EntitlementState = {
  plan: 'free',
  cycle: 'once',
  activatedAt: '',
};

/** Deterministic FNV-1a signature for offline-verifiable SEB license keys. */
function signPayload(payload: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const salt = 'SET-ELBEIT-2026-LICENSE-V1';
  const s = `${payload}|${salt}`;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(36).toUpperCase().padStart(4, '0').slice(-4);
  const part2 = (h2 >>> 0).toString(36).toUpperCase().padStart(4, '0').slice(-4);
  return `${part1}${part2}`;
}

export function createLicenseKey(plan: Exclude<PlanId, 'free'>, cycle: BillingCycle, tag = '2026'): string {
  const p = plan.toUpperCase();
  const c = cycle === 'annual' ? 'YR' : 'LF';
  const t = tag.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || '2026';
  const payload = `SEB-${p}-${c}-${t}`;
  return `${payload}-${signPayload(payload)}`;
}

export function verifyLicenseKey(raw: string): { valid: boolean; plan?: Exclude<PlanId, 'free'>; cycle?: BillingCycle; normalized?: string; error?: string } {
  const code = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  const m = code.match(/^SEB-(FULL|BRIDE|BUSINESS|STUDENT)-(YR|LF)-([A-Z0-9]{2,6})-([A-Z0-9]{8})$/);
  if (!m) {
    return { valid: false, error: 'صيغة كود التفعيل غير صحيحة. مثال: SEB-FULL-LF-2026-XXXXXXXX' };
  }
  const payload = `SEB-${m[1]}-${m[2]}-${m[3]}`;
  const expected = signPayload(payload);
  if (m[4] !== expected) {
    return { valid: false, error: 'كود التفعيل غير صالح أو غير مكتمل. تأكدي من نسخ الكود كاملاً.' };
  }
  return {
    valid: true,
    plan: m[1].toLowerCase() as Exclude<PlanId, 'free'>,
    cycle: m[2] === 'YR' ? 'annual' : 'once',
    normalized: code,
  };
}

export function getEntitlement(): EntitlementState {
  try {
    const raw = localStorage.getItem(ENTITLEMENT_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    if (parsed?.isPreview && !canPreviewDemo()) return DEFAULT_STATE;
    if (parsed?.expiresAt != null && (!Number.isSafeInteger(parsed.expiresAt) || parsed.expiresAt <= Date.now())) return DEFAULT_STATE;
    if (!parsed || !['free', 'bride', 'business', 'student', 'full'].includes(parsed.plan)) {
      return DEFAULT_STATE;
    }
    return {
      plan: parsed.plan,
      cycle: parsed.cycle === 'annual' ? 'annual' : 'once',
      activatedAt: String(parsed.activatedAt || ''),
      licenseCode: parsed.licenseCode ? String(parsed.licenseCode) : undefined,
      expiresAt: parsed.expiresAt ?? undefined,
      tracked: parsed.tracked === true,
      isPreview: !!parsed.isPreview,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function setEntitlement(next: EntitlementState): boolean {
  try {
    if (next.plan === 'free') {
      localStorage.removeItem(ENTITLEMENT_KEY);
    } else {
      localStorage.setItem(ENTITLEMENT_KEY, JSON.stringify(next));
    }
    window.dispatchEvent(new CustomEvent('seb-entitlement-change'));
    return true;
  } catch {
    return false;
  }
}

export function activateWithCode(code: string): { ok: boolean; state?: EntitlementState; error?: string } {
  const res = verifyLicenseKey(code);
  if (!res.valid || !res.plan || !res.cycle) {
    return { ok: false, error: res.error };
  }
  const state: EntitlementState = {
    plan: res.plan,
    cycle: res.cycle,
    activatedAt: new Date().toISOString(),
    licenseCode: res.normalized,
    isPreview: false,
  };
  if (!setEntitlement(state)) {
    return { ok: false, error: 'تعذر حفظ التفعيل على هذا المتصفح (التخزين ممنوع أو ممتلئ).' };
  }
  return { ok: true, state };
}

export function activatePreview(plan: PlanId, cycle: BillingCycle = 'once'): boolean {
  const current=getEntitlement();
  if (!canPreviewDemo() || (current.plan!=='free' && !current.isPreview)) return false;
  return setEntitlement({
    plan,
    cycle,
    activatedAt: new Date().toISOString(),
    isPreview: plan !== 'free',
  });
}

export function useEntitlement(): EntitlementState {
  const [state, setState] = ReactStateShim();
  return state;
}

import React from 'react';
let checkingCode:string|undefined;
async function refreshPaidAccess(){
  const current=getEntitlement(), code=current.licenseCode;
  const endpoint=(import.meta as any).env?.VITE_LICENSE_API_URL as string|undefined;
  if(!endpoint||!current.tracked||!code||current.isPreview||checkingCode===code||document.hidden)return;
  checkingCode=code;
  try{
    const r=await fetch(endpoint.replace(/\/$/,'')+'/verify',{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code}),
      cache:'no-store',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(8000)
    });
    if(r.status===403 && (await r.json()).valid===false && getEntitlement().licenseCode===code)
      setEntitlement(DEFAULT_STATE);
  }catch{/* Keep the current local grant on transient network failures. */}
  finally{if(checkingCode===code)checkingCode=undefined}
}
function ReactStateShim(): [EntitlementState, React.Dispatch<React.SetStateAction<EntitlementState>>] {
  const [state, setState] = React.useState<EntitlementState>(() => getEntitlement());
  React.useEffect(() => {
    const sync = () => setState({...getEntitlement()});
    let timer:number;
    function check(){
      clearTimeout(timer);
      const now=Date.now(), grant=getEntitlement();
      sync();
      if(grant.tracked)void refreshPaidAccess();
      const left=grant.tracked?Math.min((grant.expiresAt??Infinity)-now,900000):previewEnd-now;
      if(left>0)timer=window.setTimeout(check,Math.min(left,3600000));
    }
    check();
    document.addEventListener('visibilitychange',check);
    window.addEventListener('pageshow',check);
    window.addEventListener('online',check);
    window.addEventListener('seb-entitlement-change', check);
    window.addEventListener('storage', check);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange',check);
      window.removeEventListener('pageshow',check);
      window.removeEventListener('online',check);
      window.removeEventListener('seb-entitlement-change', check);
      window.removeEventListener('storage', check);
    };
  }, []);
  return [state, setState];
}

export function isFreeTool(id: number): boolean {
  return FREE_TOOL_IDS.has(id) && publiclyVisible(id);
}

/** Which packs grant access to a given tool (beyond `full`, which grants all). */
export function requiredPackFor(tool: ToolMeta): Exclude<PlanId, 'free'> {
  if (tool.catN >= 35 && tool.catN <= 38) return 'business';
  const segs = segmentsOf(tool);
  if (segs.includes('bride') && !segs.includes('prep')) return 'bride';
  if (segs.some(s => s === 'prep' || s === 'secondary' || s === 'college')) return 'student';
  return 'full';
}

export function hasToolAccess(tool: ToolMeta, plan: PlanId): boolean {
  if (grantAllows(tool)) return true;
  if (plan === 'full') return true;
  if (isFreeTool(tool.id) || isGuidanceOpenTool(tool)) return true;
  if (plan === 'free') return false;
  if (plan === 'business') return tool.catN >= 35 && tool.catN <= 38;
  const segs = segmentsOf(tool);
  if (plan === 'bride') return segs.includes('bride');
  if (plan === 'student') return segs.includes('prep') || segs.includes('secondary') || segs.includes('college');
  return false;
}

/** Remote verification via Cloudflare Worker (VITE_LICENSE_API_URL).
 * When VITE_LICENSE_API_URL is configured, server verification is strict (no offline bypass
 * so KV revocations cannot be circumvented). Static-only builds without VITE_LICENSE_API_URL
 * verify signed demo/offline keys locally. */
export async function activateWithCodeAsync(code: string): Promise<{ ok: boolean; state?: EntitlementState; error?: string }> {
  const endpoint = (import.meta as any).env?.VITE_LICENSE_API_URL as string | undefined;
  if (endpoint) {
    try {
      const res = await fetch(`${endpoint.replace(/\/$/, '')}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: String(code || '').trim() }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data && data.valid && data.plan) {
        if(data.expiresAt!=null && (!Number.isSafeInteger(data.expiresAt)||data.expiresAt<=Date.now()))
          return {ok:false,error:'انتهت مدة الاشتراك أو تعذّر تأكيد تاريخ انتهائه.'};
        const state: EntitlementState = {
          plan: data.plan,
          cycle: data.cycle === 'annual' ? 'annual' : 'once',
          activatedAt: new Date().toISOString(),
          licenseCode: String(data.normalized || code).trim().toUpperCase(),
          tracked: Object.hasOwn(data,'expiresAt'),
          expiresAt: data.expiresAt ?? undefined,
          isPreview: false,
        };
        if (!setEntitlement(state)) {
          return { ok: false, error: 'تم التحقق من الكود، لكن تعذر حفظ التفعيل على هذا المتصفح.' };
        }
        return { ok: true, state };
      }
      return { ok: false, error: String(data?.error || 'كود التفعيل غير صالح أو ملغى.') };
    } catch {
      return { ok: false, error: 'تعذر الاتصال بخادم التفعيل. تحققي من الإنترنت وحاولي مجدداً.' };
    }
  }
  return activateWithCode(code);
}

export function hasProBackup(plan: PlanId): boolean {
  return plan !== 'free';
}

export function planLabel(plan: PlanId): string {
  return PLANS.find(p => p.id === plan)?.name || 'الباقة المجانية';
}

/** Payment configuration — replace URLs when connecting Paymob, InstaPay, Moyasar, or Lemon Squeezy. */
export const COMMERCIAL_CONFIG = {
  supportEmail: '',
  whatsappNote: 'يمكن ربط بوابات Paymob أو InstaPay أو Lemon Squeezy قبل الإطلاق التجاري.',
  checkoutConfigured: false,
};

export function canPreviewDemo(): boolean {
  const liveFlag = (import.meta as any).env?.VITE_COMMERCIAL_LIVE === '1';
  return previewOpen() && !COMMERCIAL_CONFIG.checkoutConfigured && !liveFlag;
}

const VISIBLE_TOOL_COUNT = visibleToolCount();
const VISIBLE_FREE_COUNT = visibleFreeCount();
// Public pack sizes after retired and launch-hidden tools. Numeric so the home
// shell can render pricing copy without downloading the full catalogue.
const BRIDE_TOOL_COUNT = 460;
const BUSINESS_TOOL_COUNT = 259;
const STUDENT_TOOL_COUNT = 403;

export const PLANS: PlanSpec[] = [
  {
    id: 'free',
    name: 'الباقة المجانية',
    badge: 'للتجربة اليومية',
    tagline: 'جرّبي جودة التطبيق بنفسك قبل دفع أي مبلغ.',
    priceEgp: { once: 0 },
    priceUsd: { once: '0$' },
    highlights: [
      `${VISIBLE_FREE_COUNT} أداة يومية مجانية في كل أقسام البيت والميزانية والأذكار`,
      '«ست البيت» بحد أساسي (حتى 3 غرف و10 مهام)',
      'دفتر «لا تكرريها» بحد 5 ملاحظات محلية',
      'نسخ احتياطي بملف نصي عادي',
    ],
  },
  {
    id: 'bride',
    name: 'باقة العروس',
    badge: `${BRIDE_TOOL_COUNT} أداة متخصصة`,
    tagline: 'تجهيزات الجهاز، ميزانية الفرح، وتنظيم البيت الجديد في مكان واحد.',
    priceEgp: { once: 179 },
    priceUsd: { once: '5.99$' },
    highlights: [
      `فتح جميع أدوات العروس (${BRIDE_TOOL_COUNT} أداة شاملة)`,
      'أقسام الجهاز والخطوبة والفرح والعلاقة وتنظيم البيت والميزانية',
      'ست البيت + دفتر لا تكرريها بلا حدود',
      'نسخ احتياطي مشفّر بكلمة مرور',
    ],
  },
  {
    id: 'business',
    name: 'باقة المشروع البيتي',
    badge: `${BUSINESS_TOOL_COUNT} أداة ربحية`,
    tagline: 'تسعير المنتجات، إدارة الطلبات، وحساب الأرباح بدقة لصاحبة المشروع.',
    priceEgp: { once: 199 },
    priceUsd: { once: '6.99$' },
    highlights: [
      'فتح أقسام المشروع البيتي (35–38) كاملة + الأدوات المجانية',
      'أدوات الأكل البيتي، الحرف والكروشيه، العملاء، والتسعير والأرباح',
      'ست البيت + دفتر لا تكرريها بلا حدود',
      'نسخ احتياطي مشفّر بكلمة مرور',
    ],
  },
  {
    id: 'student',
    name: 'باقة الطالبة',
    badge: 'إعدادي · ثانوي · جامعة',
    tagline: 'تنظيم المذاكرة والامتحانات ومصروف الشهر بسعر طلابي مخفّض.',
    priceEgp: { annual: 79, once: 129 },
    priceUsd: { annual: '2.99$', once: '4.49$' },
    highlights: [
      `فتح أدوات الطالبات في المراحل الثلاث (${STUDENT_TOOL_COUNT} أداة)`,
      'جداول المذاكرة، العد التنازلي للامتحانات، وميزانية الطالبة',
      'ست البيت + دفتر لا تكرريها بلا حدود',
      'نسخ احتياطي مشفّر بكلمة مرور',
    ],
  },
  {
    id: 'full',
    name: 'ست البيت الكاملة',
    badge: `الأكثر توفيراً · ${VISIBLE_TOOL_COUNT} أداة`,
    tagline: 'التطبيق الكامل بكل أقسامه الخمسين وشرائحه الخمس بلا أي قيود.',
    priceEgp: { annual: 149, once: 299 },
    priceUsd: { annual: '4.99$', once: '9.99$' },
    recommended: true,
    highlights: [
      `فتح جميع الأدوات الـ ${VISIBLE_TOOL_COUNT} في كل الـ 50 قسماً`,
      'تفعيل كل المظاهر والشرائح (ربة البيت، العروس، الجامعة، الثانوي، الإعدادي)',
      'ست البيت + دفتر لا تكرريها + التسجيل الصوتي بلا حدود',
      'نسخ احتياطي مشفّر بكلمة مرور + استعادة شاملة لكل بيانات التطبيق',
    ],
  },
];
