import {OfferBanner} from './OfferBanner';
import { SlidingMark } from './SlidingMark';
// Pricing.tsx — commercial storefront, segment-pack landing views,
// license key activation, preview mode, and encrypted full-app backup.
import React from 'react';
import { Shell, SectionHead } from './chrome';
import {
  BillingCycle,
  PLANS,
  PlanId,
  activatePreview,
  activateWithCodeAsync,
  canPreviewDemo,
  createLicenseKey,
  hasProBackup,
  planLabel,
  setEntitlement,
  useEntitlement,
  visibleFreeCount,
  visibleToolCount,
} from './commercial';
import {
  collectFullBackupPayload,
  decryptBackupText,
  encryptBackupText,
  restoreFullBackupPayload,
} from './crypto-backup';
import { useHashQuery } from '../ui';
import { SebIcon, HeroFloralOrnament } from './Icons';
import { PackageShop } from './PackageShop';
import './packages.css';

export function PricingPage() {
  const query = useHashQuery();
  const focusPack = (query.get('pack') || '') as PlanId | '';
  const ent = useEntitlement();

  const [currency, setCurrency] = React.useState<'egp' | 'sar' | 'usd'>('egp');
  const [cycle, setCycle] = React.useState<BillingCycle>('once');
  const [code, setCode] = React.useState('');
  const [actMsg, setActMsg] = React.useState('');
  const [actErr, setActErr] = React.useState('');

  // Encrypted backup state
  const [pw, setPw] = React.useState('');
  const [bkMsg, setBkMsg] = React.useState('');
  const [bkErr, setBkErr] = React.useState('');
  const restoreFile = React.useRef<HTMLInputElement>(null);

  const focusedPlan = PLANS.find(p => p.id === focusPack);

  async function submitKey(e: React.FormEvent) {
    e.preventDefault();
    setActErr('');
    setActMsg('');
    const res = await activateWithCodeAsync(code);
    if (!res.ok || !res.state) {
      setActErr(res.error || 'تعذر التحقق من الكود.');
      return;
    }
    setCode('');
    setActMsg(`تم تفعيل ${planLabel(res.state.plan)} على هذا الجهاز بنجاح.`);
  }

  React.useEffect(()=>{ if(!canPreviewDemo())setActMsg(''); },[ent.isPreview]);
  function trySampleKey(plan: Exclude<PlanId, 'free'>) {
    const k = createLicenseKey(plan, cycle, '2026');
    setCode(k);
    setActErr('');
    setActMsg('');
  }

  function selectPreview(plan: PlanId) {
    if (!activatePreview(plan,cycle)) { setActErr('تعذّر فتح المعاينة. تأكدي من صلاحية العرض والتخزين أو وجود باقة مفعّلة.'); return; }
    setActErr('');
    setActMsg(
      plan === 'free'
        ? 'تمت العودة إلى الباقة المجانية.'
        : `تعملين الآن بوضع المعاينة المحلية لـ «${planLabel(plan)}».`,
    );
  }

  async function downloadEncrypted() {
    setBkErr('');
    setBkMsg('');
    try {
      const payload = collectFullBackupPayload();
      const enc = await encryptBackupText(payload, pw);
      const blob = new Blob([enc], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `set-elbeit-backup-${new Date().toISOString().slice(0, 10)}.sebenc`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setBkMsg('نزّلت النسخة المشفّرة بكلمة مرورك (.sebenc). احفظيها في مكان آمن.');
    } catch (e: any) {
      setBkErr(e.message || 'تعذر تجهيز النسخة المشفرة.');
    }
  }

  async function handleRestore(f?: File) {
    setBkErr('');
    setBkMsg('');
    if (!f) return;
    try {
      if (f.size > 2_000_000) throw new Error('حجم الملف المشفّر أكبر من الحد المسموح.');
      const text = await f.text();
      const plain = await decryptBackupText(text, pw);
      const count = restoreFullBackupPayload(plain);
      setBkMsg(`تم فك التشفير واستعادة ${count} سجل بيانات إلى هذا المتصفح.`);
    } catch (e: any) {
      setBkErr(e.message || 'تعذر فك تشفير النسخة.');
    } finally {
      if (restoreFile.current) restoreFile.current.value = '';
    }
  }

  return (
    <Shell active="pricing">
      <section className="seb-hero">
        <HeroFloralOrnament />
        <span className="seb-eyebrow">
          <SebIcon name="sparkle" size={14} />
          الدفع غير متاح والأسعار للعرض فقط
        </span>
        <OfferBanner pricing/>
            <h1>{focusedPlan ? focusedPlan.name : 'باقات ست البيت والتفعيل'}</h1>
        <p>
          {focusedPlan
            ? focusedPlan.tagline
            : `ابدئي بـ ${visibleFreeCount()} أداة مجانية وست البيت ولا تكرريها، ثم افتحي الباقة التي تناسب مرحلتك أو كل الـ ${visibleToolCount()} أداة بدفعة واحدة أو اشتراك سنوي رمزي.`}
        </p>
        <div className="seb-stats" style={{ marginTop: 14 }}>
          <span className="seb-stat">
            <b>{planLabel(ent.plan)}</b>
            {ent.isPreview ? 'معاينة مؤقتة، وليست باقة مدفوعة' : ent.plan === 'free' ? 'الباقة الحالية' : 'مفعّلة على هذا الجهاز'}
          </span>
          <span className="seb-stat"><b>{visibleToolCount()}</b>أداة مكتملة تعمل محلياً</span>
          <span className="seb-stat"><b>{visibleFreeCount()}</b>أداة مجانية للتجربة الفورية</span>
        </div>
      </section>

      <PackageShop currency={currency} />

      <section className="seb-section" aria-label="اختيارات العرض">
        <div className="seb-lib-bar">
          <div className="seb-chips seb-track" role="group" aria-label="دورة الدفع">
          <SlidingMark group="cycle" value={cycle}/>
            <button type="button" aria-pressed={cycle === 'once'} className={'seb-chip' + (cycle === 'once' ? ' on' : '')} onClick={() => setCycle('once')}>
              دفعة واحدة (مدى الحياة)
            </button>
            <button type="button" aria-pressed={cycle === 'annual'} className={'seb-chip' + (cycle === 'annual' ? ' on' : '')} onClick={() => setCycle('annual')}>
              اشتراك سنوي رمزي
            </button>
          </div>
          <div className="seb-chips seb-track" role="group" aria-label="العملة">
          <SlidingMark group="currency" value={currency}/>
            <button type="button" aria-pressed={currency === 'egp'} className={'seb-chip' + (currency === 'egp' ? ' on' : '')} onClick={() => setCurrency('egp')}>
              جنيه مصري (ج.م)
            </button>
            <button type="button" aria-pressed={currency === 'sar'} className={'seb-chip' + (currency === 'sar' ? ' on' : '')} onClick={() => setCurrency('sar')}>
              ريال سعودي (ر.س)
            </button>
            <button type="button" aria-pressed={currency === 'usd'} className={'seb-chip' + (currency === 'usd' ? ' on' : '')} onClick={() => setCurrency('usd')}>
              دولار ($)
            </button>
          </div>
        </div>

        <div className="seb-pricing-grid">
          {PLANS.map(p => {
            const isCurrent = ent.plan === p.id;
            const isFocused = focusPack === p.id;
            const hasCyclePrice = cycle === 'annual' && p.priceEgp.annual !== undefined;
            const egpVal = hasCyclePrice ? p.priceEgp.annual : p.priceEgp.once;
            const usdVal = cycle === 'annual' && p.priceUsd.annual ? p.priceUsd.annual : p.priceUsd.once;
            const periodLabel = p.id === 'free' ? 'مجاناً للأبد' : hasCyclePrice ? 'سنوياً' : 'دفعة واحدة · مدى الحياة';

            return (
              <article
                key={p.id}
                className={'seb-panel seb-plan-card' + (p.recommended ? ' is-featured' : '') + (isFocused ? ' is-focused' : '')}
              >
                <div className="seb-plan-top">
                  <span className={'seb-badge' + (p.recommended ? ' extra' : isCurrent ? ' ready' : '')}>{p.badge}</span>
                  {isCurrent && <span className="seb-badge ready">{ent.isPreview && p.id !== 'free' ? 'معاينة مؤقتة' : 'باقتكِ الحالية'}</span>}
                </div>
                <h2>{p.name}</h2>
                <p className="seb-hint">{p.tagline}</p>
                <div className="seb-plan-price">
                  <strong>{currency === 'egp' ? (egpVal === 0 ? 'مجاناً' : `${egpVal} ج.م`) : currency === 'sar' ? (egpVal === 0 ? 'مجاناً' : `${Math.max(1, Math.round(Number(egpVal || 0) / 5))} ر.س`) : usdVal}</strong>
                  <span>{periodLabel}</span>
                </div>
                <ul className="seb-plan-list">
                  {p.highlights.map(h => <li key={h}>{h}</li>)}
                </ul>
                <div className="seb-actions" style={{ marginTop: 'auto', paddingTop: 12 }}>
                  {p.id === 'free' ? (
                    <a className="seb-btn" href="#/tools">تصفحي الـ {visibleFreeCount()} أداة المجانية</a>
                  ) : (
                    <>
                      {p.checkoutUrl ? (
                        <a className="seb-btn primary" href={p.checkoutUrl} target="_blank" rel="noopener noreferrer">
                          اشتركي الآن
                        </a>
                      ) : canPreviewDemo() ? (
                        <button
                          type="button"
                          className={'seb-btn' + (p.recommended ? ' primary' : '')}
                          onClick={() => selectPreview(p.id)}
                        >
                          <span data-testid={p.recommended ? 'preview-full' : 'preview-pack'}>{isCurrent ? 'معاينة مؤقتة مفتوحة' : 'فتح معاينة مؤقتة'}</span>
                        </button>
                      ) : (
                        <span className="seb-hint">رابط الدفع قيد الإعداد.</span>
                      )}
                      {canPreviewDemo() && (
                        <button type="button" className="seb-btn" onClick={() => trySampleKey(p.id as Exclude<PlanId, 'free'>)}>
                          تجهيز كود للمراجعة
                        </button>
                      )}
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        {canPreviewDemo() && (
          <p className="seb-note seb-honesty-note">
            ملاحظة الشفافية التجارية: هذه نسخة معاينة متكاملة قبل ربط بوابة الدفع الإلكتروني. يمكنكِ تجربة أي باقة عبر «تفعيل معاينة الباقة» أو تجربة أكواد التفعيل أدناه للاطلاع على كامل التجربة.
          </p>
        )}
      </section>

      <section className="seb-section" aria-label="تفعيل كود الاشتراك">
        <SectionHead title="تفعيل كود الباقة" hint="يدخل الكود ويحفظ التفعيل على جهازكِ" />
        <form className="seb-panel" onSubmit={submitKey}>
          <label className="set-field">
            كود التفعيل
            <input
              dir="ltr"
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="SEB-FULL-LF-2026-XXXXXXXX"
              aria-label="كود التفعيل"
            />
          </label>
          <div className="seb-actions">
            <button type="submit" className="seb-btn primary">فعّلي الكود الآن</button>
            {ent.plan !== 'free' && (
              <button
                type="button"
                className="seb-btn"
                onClick={() => { setEntitlement({ plan: 'free', cycle: 'once', activatedAt: '' }); setActMsg('تم إلغاء التفعيل والعودة للباقة المجانية.'); }}
              >
                العودة للباقة المجانية
              </button>
            )}
          </div>
          {actErr && <p className="seb-note danger" role="alert">{actErr}</p>}
          {actMsg && <p className="seb-note saved" role="status">{actMsg}</p>}
        </form>
      </section>

      <section className="seb-section" aria-label="النسخ الاحتياطي المشفر">
        <SectionHead title="النسخ الاحتياطي المشفّر الشامل" hint="تشفير محلي AES-256 بكلمة مروركِ" />
        <div className="seb-panel">
          <p className="seb-hint">
            يجمع هذا الخيار كل بياناتكِ المحفوظة (المفضلة، ست البيت، لا تكرريها، ومسودات الأدوات) في ملف واحد مشفّر بكلمة مرور على جهازكِ دون رفع أي بيانات لأي خادم.
          </p>
          {!hasProBackup(ent.plan) ? (
            <p className="seb-note">
              النسخ الاحتياطي المشفّر متاح ضمن الباقات المدفوعة (أو فعّلي المعاينة أعلاه لتجربته فوراً).
            </p>
          ) : (
            <>
              <label className="set-field">
                كلمة مرور التشفير وفك التشفير (6 أحرف على الأقل)
                <input
                  type="password"
                  value={pw}
                  onChange={e => setPw(e.target.value)}
                  placeholder="أدخلي كلمة مرور تحفظينها جيداً"
                  aria-label="كلمة مرور النسخ المشفر"
                />
              </label>
              <div className="seb-actions">
                <button type="button" className="seb-btn primary" onClick={downloadEncrypted}>
                  تنزيل نسخة مشفّرة (.sebenc)
                </button>
                <button type="button" className="seb-btn" onClick={() => restoreFile.current?.click()}>
                  استعادة من ملف مشفّر
                </button>
                <input
                  ref={restoreFile}
                  type="file"
                  accept=".sebenc,application/json"
                  hidden
                  aria-label="اختيار ملف نسخة مشفرة"
                  onChange={e => handleRestore(e.target.files?.[0])}
                />
              </div>
              {bkErr && <p className="seb-note danger" role="alert">{bkErr}</p>}
              {bkMsg && <p className="seb-note saved" role="status">{bkMsg}</p>}
            </>
          )}
        </div>
      </section>
    </Shell>
  );
}
