// PackageShop.tsx — ready packages, a custom tool builder, and a short quiz.
// Per-tool prices appear only inside the builder.
import React from 'react';
import { catViews, tools } from './registry';
import { activatePreview, canPreviewDemo } from './commercial';
import {
  CAP_COPY,
  READY_PACKAGES,
  ShopCurrency,
  ShopCycle,
  formatMoney,
  packageById,
  quoteTools,
  recommendPackage,
  savePackageChoice,
  setPackageGrant,
  toolUnitPrice,
  type PackageId,
  type QuizAnswers,
} from './packages';

type Mode = 'choose' | 'ready' | 'build' | 'quiz';
type CapPhase = 'idle' | 'sorry' | 'wait' | 'gift';

const cats = catViews();
const builtTools = tools.filter(t => t.built);

export function PackageShop({ currency }: { currency: ShopCurrency }) {
  const [mode, setMode] = React.useState<Mode>('choose');
  const [cycle, setCycle] = React.useState<ShopCycle>('year');
  const [openSection, setOpenSection] = React.useState<number | null>(null);
  const [picked, setPicked] = React.useState<number[]>([]);
  const [quiz, setQuiz] = React.useState<Partial<QuizAnswers>>({});
  const [quizStep, setQuizStep] = React.useState(0);
  const [recommended, setRecommended] = React.useState<PackageId | null>(null);
  const [capPhase, setCapPhase] = React.useState<CapPhase>('idle');
  const [savedMsg, setSavedMsg] = React.useState('');
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const selectedTools = builtTools.filter(t => picked.includes(t.id));
  const quote = quoteTools(selectedTools, currency, cycle);

  React.useEffect(() => {
    if (!quote.capped) {
      setCapPhase('idle');
      return;
    }
    setCapPhase('sorry');
    const wait = window.setTimeout(() => setCapPhase('wait'), reduceMotion ? 200 : 900);
    const gift = window.setTimeout(() => setCapPhase('gift'), reduceMotion ? 400 : 1800);
    return () => {
      window.clearTimeout(wait);
      window.clearTimeout(gift);
    };
  }, [quote.capped, quote.raw, quote.packageId, reduceMotion]);

  function toggleTool(id: number) {
    setPicked(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    setSavedMsg('');
  }

  function toggleSection(n: number) {
    const ids = builtTools.filter(t => t.catN === n).map(t => t.id);
    const allOn = ids.every(id => picked.includes(id));
    setPicked(prev => allOn ? prev.filter(id => !ids.includes(id)) : [...new Set([...prev, ...ids])]);
    setSavedMsg('');
  }

  function prefill(id: PackageId) {
    const pack = packageById(id);
    const ids = builtTools.filter(t => pack.sections.includes(t.catN)).map(t => t.id);
    setPicked(ids);
    setRecommended(id);
    setMode('build');
  }

  function checkout(kind: 'ready' | 'custom', packageId: PackageId) {
    const pack = packageById(packageId);
    const sections = kind === 'ready' ? pack.sections : [...new Set(selectedTools.map(t => t.catN))];
    const toolIds = kind === 'ready' ? builtTools.filter(t => pack.sections.includes(t.catN)).map(t => t.id) : picked;
    const total = kind === 'ready' ? pack.price[currency][cycle] : quote.total;
    savePackageChoice({
      kind,
      packageId,
      sections,
      tools: toolIds,
      cycle,
      currency,
      total,
      savedAt: new Date().toISOString(),
    });
    if (canPreviewDemo()) setPackageGrant({ all: packageId === 'full' && kind === 'ready', sections, tools: kind === 'custom' ? toolIds : [] });
    if (canPreviewDemo()) activatePreview(packageId === 'full' && kind === 'ready' ? 'full' : 'free', cycle === 'year' ? 'annual' : 'once');
    setSavedMsg(canPreviewDemo()
      ? 'اتسجل اختيارك على الجهاز. الدفع لسه معاينة، ومفيش بوابة دفع متوصلة.'
      : 'اتسجل اختيارك على الجهاز. انتهت المعاينة ولم يتم أي دفع.');
  }

  const quizDone = quiz.kids && quiz.work && quiz.project && quiz.health;

  return (
    <section className="seb-section seb-shop" aria-label="الباقات الجاهزة والبناء">
      <div className="seb-shop-choices" role="group" aria-label="طريقة الاختيار">
        <button type="button" className={'seb-btn' + (mode === 'ready' ? ' primary' : '')} onClick={() => setMode('ready')}>اختاري حزمة جاهزة</button>
        <button type="button" className={'seb-btn' + (mode === 'build' ? ' primary' : '')} onClick={() => setMode('build')}>ابني حزمتي</button>
        <button type="button" className={'seb-btn' + (mode === 'quiz' ? ' primary' : '')} onClick={() => { setMode('quiz'); setQuizStep(0); }}>رشّحيلي حسب وصفي</button>
      </div>

      <div className="seb-chips" role="group" aria-label="مدة الحزمة">
        <button type="button" className={'seb-chip' + (cycle === 'month' ? ' on' : '')} aria-pressed={cycle === 'month'} onClick={() => setCycle('month')}>شهري</button>
        <button type="button" className={'seb-chip' + (cycle === 'year' ? ' on' : '')} aria-pressed={cycle === 'year'} onClick={() => setCycle('year')}>سنوي</button>
      </div>

      {(mode === 'choose' || mode === 'ready') && (
        <div className="seb-ready-grid" data-ready-packages>
          {READY_PACKAGES.map(pack => (
            <article key={pack.id} className={'seb-panel seb-ready-card' + (pack.id === 'full' ? ' is-featured' : '')}>
              <h2>{pack.name}</h2>
              <p className="seb-hint">{pack.blurb}</p>
              <p className="seb-ready-price"><strong>{formatMoney(pack.price[currency][cycle], currency)}</strong> {cycle === 'year' ? 'سنويًا' : 'شهريًا'}</p>
              <ul className="seb-plan-list">
                {pack.sections.map(n => <li key={n}>{n} · {cats.find(c => c.n === n)?.title || 'قسم'}</li>)}
              </ul>
              <button type="button" className="seb-btn primary" data-ready-checkout={pack.id} onClick={() => checkout('ready', pack.id)}>
                {canPreviewDemo()?'سجّلي الحزمة للمعاينة':'احفظي الاختيار فقط'}
              </button>
            </article>
          ))}
        </div>
      )}

      {mode === 'quiz' && (
        <div className="seb-panel" data-quiz>
          {!quizDone && quizStep === 0 && <QuizAsk title="عندك أولاد؟" options={[['none', 'لا'], ['little', 'صغار'], ['school', 'في المدرسة']]} onPick={v => { setQuiz(q => ({ ...q, kids: v as QuizAnswers['kids'] })); setQuizStep(1); }} />}
          {!quizDone && quizStep === 1 && <QuizAsk title="يومك عامل إزاي؟" options={[['home', 'في البيت'], ['job', 'بشتغل']]} onPick={v => { setQuiz(q => ({ ...q, work: v as QuizAnswers['work'] })); setQuizStep(2); }} />}
          {!quizDone && quizStep === 2 && <QuizAsk title="عندك مشروع بيتي؟" options={[['no', 'لا'], ['yes', 'أيوه']]} onPick={v => { setQuiz(q => ({ ...q, project: v as QuizAnswers['project'] })); setQuizStep(3); }} />}
          {!quizDone && quizStep === 3 && <QuizAsk title="محتاجة متابعة صحة للأسرة؟" options={[['no', 'لا'], ['yes', 'أيوه']]} onPick={v => { setQuiz(q => ({ ...q, health: v as QuizAnswers['health'] })); }} />}
          {quizDone ? <QuizResult answers={quiz as QuizAnswers} onBuild={prefill} /> : null}
        </div>
      )}

      {mode === 'build' && (
        <div className="seb-builder" data-builder>
          {recommended && <p className="seb-note" data-quiz-result>رشّحنا لكِ حزمة «{packageById(recommended).name}» وعبّينا البناء بأدواتها. تقدري تعدّلي.</p>}
          {cats.map(cat => {
            const mine = builtTools.filter(t => t.catN === cat.n);
            const on = mine.length > 0 && mine.every(t => picked.includes(t.id));
            return (
              <article key={cat.n} className="seb-panel seb-build-section">
                <div className="seb-build-head">
                  <button type="button" className={'seb-chip' + (on ? ' on' : '')} aria-pressed={on} onClick={() => toggleSection(cat.n)}>
                    {cat.n} · {cat.title}
                  </button>
                  <button type="button" className="seb-btn" aria-expanded={openSection === cat.n} onClick={() => setOpenSection(openSection === cat.n ? null : cat.n)}>
                    {openSection === cat.n ? 'إخفاء الأدوات' : 'اختاري أدوات'}
                  </button>
                </div>
                {openSection === cat.n && (
                  <ul className="seb-build-tools">
                    {mine.map(tool => (
                      <li key={tool.id}>
                        <label>
                          <input type="checkbox" checked={picked.includes(tool.id)} onChange={() => toggleTool(tool.id)} />
                          <span>{tool.name}</span>
                          <b data-tool-price>{toolUnitPrice(tool.id, currency) === 0 ? 'مجاناً' : formatMoney(toolUnitPrice(tool.id, currency), currency)}</b>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}

          <div className={'seb-cap-moment' + (capPhase === 'gift' && !reduceMotion ? ' is-celebrating' : '')} data-cap-phase={capPhase} aria-live="polite">
            {capPhase === 'sorry' && <p>{CAP_COPY.sorry}</p>}
            {capPhase === 'wait' && <p className="seb-cap-wait"><span className="seb-cap-dots" aria-hidden="true" />{CAP_COPY.wait}</p>}
            {capPhase === 'gift' && (
              <p className="seb-cap-gift">
                {!reduceMotion && (
                  <span className="seb-cap-confetti" aria-hidden="true">
                    <i /><i /><i /><i /><i /><i />
                  </span>
                )}
                {!reduceMotion && <span className="seb-cap-sparkles" aria-hidden="true">✦ ✧ ✦</span>}
                {CAP_COPY.gift}
              </p>
            )}
          </div>

          <div className="seb-build-summary" data-builder-summary>
            <span data-builder-count>{quote.count} أداة</span>
            <strong data-builder-total>{formatMoney(capPhase === 'gift' || !quote.capped ? quote.total : quote.raw, currency)}</strong>
            <button type="button" className="seb-btn primary" data-builder-checkout onClick={() => checkout('custom', quote.packageId)} disabled={!quote.count}>
              {canPreviewDemo()?'سجّلي اختياري للمعاينة':'احفظي الاختيار فقط'}
            </button>
          </div>
        </div>
      )}

      {savedMsg && <p className="seb-note saved" role="status">{savedMsg}</p>}
    </section>
  );
}

function QuizAsk({ title, options, onPick }: { title: string; options: [string, string][]; onPick: (value: string) => void }) {
  return (
    <div>
      <h2>{title}</h2>
      <div className="seb-actions">
        {options.map(([value, label]) => (
          <button key={value} type="button" className="seb-btn" onClick={() => onPick(value)}>{label}</button>
        ))}
      </div>
    </div>
  );
}

function QuizResult({ answers, onBuild }: { answers: QuizAnswers; onBuild: (id: PackageId) => void }) {
  const id = recommendPackage(answers);
  const pack = packageById(id);
  return (
    <div data-quiz-result>
      <p>الحزمة الأقرب لوصفك: {pack.name}</p>
      <button type="button" className="seb-btn primary" onClick={() => onBuild(id)}>عبّي البناء بالحزمة دي</button>
    </div>
  );
}
