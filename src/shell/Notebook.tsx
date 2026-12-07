// Notebook.tsx — "لا تكرريها · استفيدي من أخطائك". Record a mistake by typing
// or by voice, keep the date, and pick a review day. Local to this device.
import React from 'react';
import { Shell, SectionHead } from './chrome';
import { Note, addDays, addNote, deleteNote, getAudio, getNotes, isDue, localDate, markReviewed, putAudio, reviewIcs } from './notebook-store';
import { FREE_LIMITS, useEntitlement } from './commercial';
import { HeroFloralOrnament, SebIcon } from './Icons';

const WHEN: [string, string][] = [['', 'بدون تذكير'], ['1', 'غدًا'], ['3', 'بعد ٣ أيام'], ['7', 'بعد أسبوع'], ['30', 'بعد شهر'], ['custom', 'تاريخ أحدده']];

function fmt(iso: string) {
  try { return new Date(iso).toLocaleDateString('ar-EG-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }); } catch { return iso; }
}

function AudioPlayer({ id }: { id: string }) {
  const [url, setUrl] = React.useState('');
  React.useEffect(() => {
    let u = ''; let alive = true;
    getAudio(id).then(b => { if (alive && b) { u = URL.createObjectURL(b); setUrl(u); } });
    return () => { alive = false; if (u) URL.revokeObjectURL(u); };
  }, [id]);
  return url ? <audio controls src={url} aria-label="الملاحظة الصوتية" style={{ width: '100%' }} /> : <span className="seb-hint">تعذر تحميل التسجيل الصوتي من هذا الجهاز.</span>;
}

export function Notebook() {
  const ent = useEntitlement();
  const [notes, setNotes] = React.useState<Note[]>(getNotes());
  const [what, setWhat] = React.useState('');
  const [lesson, setLesson] = React.useState('');
  const [when, setWhen] = React.useState('3');
  const [custom, setCustom] = React.useState(addDays(7));
  const [status, setStatus] = React.useState('');
  const [rec, setRec] = React.useState<'idle' | 'recording'>('idle');
  const [audio, setAudio] = React.useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = React.useState('');
  const recorder = React.useRef<MediaRecorder | null>(null);
  const stream = React.useRef<MediaStream | null>(null);
  const today = localDate();

  React.useEffect(() => () => { stream.current?.getTracks().forEach(t => t.stop()); }, []);

  async function startRec() {
    setStatus('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setStatus('التسجيل الصوتي غير متاح في هذا المتصفح. اكتبي ملاحظتك بدلًا منه.'); return;
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = s;
      const chunks: Blob[] = [];
      const mr = new MediaRecorder(s);
      mr.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      mr.onstop = () => {
        s.getTracks().forEach(t => t.stop());
        const b = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
        setAudio(b); setAudioUrl(prev => { if (prev) URL.revokeObjectURL(prev); return URL.createObjectURL(b); });
        setRec('idle');
      };
      recorder.current = mr; mr.start(); setRec('recording');
    } catch {
      setStatus('لم يُسمح باستخدام الميكروفون. اسمحي به من إعدادات المتصفح أو اكتبي ملاحظتك.');
    }
  }
  function stopRec() { recorder.current?.state === 'recording' && recorder.current.stop(); }
  function dropAudio() { setAudio(null); setAudioUrl(prev => { if (prev) URL.revokeObjectURL(prev); return ''; }); }

  async function save() {
    if (ent.plan === 'free' && notes.length >= FREE_LIMITS.notebookNotes) {
      setStatus(`وصلتِ إلى الحد المجاني (${FREE_LIMITS.notebookNotes} ملاحظات). افتحي أي باقة مدفوعة لتسجيل ملاحظات وصوتيات بلا حدود.`);
      return;
    }
    if (!what.trim() && !lesson.trim() && !audio) { setStatus('اكتبي ما حدث أو سجلي ملاحظة صوتية أولًا.'); return; }
    const reviewOn = when === '' ? '' : when === 'custom' ? custom : addDays(Number(when));
    const base = { what: what.trim(), lesson: lesson.trim(), reviewOn, hasAudio: false };
    const { note, saved } = addNote({ ...base, hasAudio: !!audio });
    let audioOk = true;
    if (audio) audioOk = await putAudio(note.id, audio);
    if (audio && !audioOk) {
      // keep the text note, but be honest that the voice part was not kept
      const all = getNotes().map(n => (n.id === note.id ? { ...n, hasAudio: false } : n));
      try { localStorage.setItem('seb.notebook.v1', JSON.stringify(all)); } catch { /* ignore */ }
    }
    setNotes(getNotes());
    setWhat(''); setLesson(''); dropAudio();
    setStatus(!saved ? 'تعذر الحفظ على هذا الجهاز (التخزين ممنوع أو ممتلئ). الملاحظة مؤقتة وستضيع عند إغلاق الصفحة.'
      : audio && !audioOk ? 'حُفظ النص، لكن تعذر حفظ التسجيل الصوتي على هذا الجهاز.'
      : 'حُفظت ملاحظتك على هذا الجهاز' + (reviewOn ? `، وموعد مراجعتها ${fmt(reviewOn + 'T00:00:00')}.` : '.'));
  }

  async function remove(id: string) {
    setStatus('جارٍ حذف الملاحظة من هذا الجهاز…');
    const result = await deleteNote(id);
    const current = getNotes();
    const stillPresent = current.some(n => n.id === id);
    setNotes(current);
    if (stillPresent || !result.noteDeleted) {
      setStatus(stillPresent
        ? 'تعذر حذف الملاحظة؛ ما زالت موجودة على هذا الجهاز.'
        : 'تعذر تأكيد حذف الملاحظة. راجعي قائمة الملاحظات قبل الاعتماد على الحذف.');
      return;
    }
    setStatus(result.audioDeleted
      ? 'حُذفت الملاحظة من هذا الجهاز.'
      : 'حُذفت الملاحظة النصية، لكن تعذر تأكيد حذف التسجيل الصوتي من هذا الجهاز.');
  }
  function reviewed(id: string) { markReviewed(id); setNotes(getNotes()); }
  function ics(n: Note) {
    const blob = new Blob([reviewIcs(n)], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'la-tukarriha-review.ics';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  const due = notes.filter(n => isDue(n, today));
  const rest = notes.filter(n => !isDue(n, today));

  const card = (n: Note) => (
    <article key={n.id} className={'seb-card' + (isDue(n, today) ? ' is-due' : n.reviewed ? ' is-reviewed' : '')} data-note={n.id} style={{ padding: 14, display: 'block' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 6 }}>
        <span className="seb-hint">{fmt(n.createdAt)}</span>
        {isDue(n, today) && <span className="seb-badge todo">حان موعد المراجعة</span>}
        {n.reviewed && <span className="seb-badge ready">تمت مراجعتها</span>}
        {n.reviewOn && !n.reviewed && !isDue(n, today) && <span className="seb-badge">مراجعة: {fmt(n.reviewOn + 'T00:00:00')}</span>}
      </div>
      {n.what && <p style={{ margin: '4px 0' }}><b>ما حدث:</b> {n.what}</p>}
      {n.lesson && <p style={{ margin: '4px 0' }}><b>لا تكرريها:</b> {n.lesson}</p>}
      {n.hasAudio && <AudioPlayer id={n.id} />}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
        {n.reviewOn && !n.reviewed && <button className="seb-btn" onClick={() => reviewed(n.id)}>راجعتها</button>}
        {n.reviewOn && <button className="seb-btn" onClick={() => ics(n)}>تذكير في تقويمي</button>}
        <button className="seb-btn" onClick={() => remove(n.id)}>حذف</button>
      </div>
    </article>
  );

  return (
    <Shell active="notebook">
      <section className="seb-hero">
        <HeroFloralOrnament />
        <h1>لا تكرريها</h1>
        <p>استفيدي من أخطائك: سجلي ما حدث بصوتك أو بالكتابة، واختاري يوم مراجعة تعودين فيه إلى الدرس.</p>
      </section>

      <section className="seb-section" aria-label="ملاحظة جديدة">
        <SectionHead title="ملاحظة جديدة" hint={fmt(new Date().toISOString())} />
        <div className="seb-panel" style={{ display: 'grid', gap: 10 }}>
          <label className="set-field">ما الذي حدث؟
            <textarea rows={3} value={what} onChange={e => setWhat(e.target.value)} placeholder="مثال: نسيت موعد دفع الفاتورة فجاءت غرامة." />
          </label>
          <label className="set-field">ما الذي ستفعلينه بدلًا من ذلك؟
            <textarea rows={2} value={lesson} onChange={e => setLesson(e.target.value)} placeholder="مثال: أضع تذكيرًا قبل الموعد بيومين." />
          </label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {rec === 'idle'
              ? <button type="button" className="seb-btn" onClick={startRec}>🎙️ سجلي ملاحظة صوتية</button>
              : <button type="button" className="seb-btn primary seb-rec-live" onClick={stopRec} aria-live="polite">⏹ إيقاف التسجيل</button>}
            {rec === 'recording' && <span role="status">جارٍ التسجيل…</span>}
            {audio && rec === 'idle' && <button type="button" className="seb-btn" onClick={dropAudio}>حذف التسجيل</button>}
          </div>
          {audioUrl && <audio controls src={audioUrl} aria-label="معاينة التسجيل" style={{ width: '100%' }} />}
          <label className="set-field">موعد المراجعة
            <select value={when} onChange={e => setWhen(e.target.value)}>
              {WHEN.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          {when === 'custom' && <input type="date" aria-label="تاريخ المراجعة" min={today} value={custom} onChange={e => setCustom(e.target.value)} />}
          <button className="seb-btn primary" onClick={save}>حفظ الملاحظة</button>
          {ent.plan === 'free' && (
            <p className="seb-hint">
              الباقة المجانية تتيح حتى {FREE_LIMITS.notebookNotes} ملاحظات ({notes.length}/{FREE_LIMITS.notebookNotes}).{' '}
              <a href="#/pricing">ترقية لملاحظات غير محدودة</a>
            </p>
          )}
          {status && <p className="seb-note saved" role="status">{status}</p>}
        </div>
      </section>

      {due.length > 0 && (
        <section className="seb-section" aria-label="حان موعد مراجعتها">
          <SectionHead title="حان موعد مراجعتها" hint={`${due.length}`} />
          <div className="seb-toolgrid">{due.map(card)}</div>
        </section>
      )}

      <section className="seb-section" aria-label="ملاحظاتك">
        <SectionHead title="ملاحظاتك" hint={`${rest.length}`} />
        {rest.length === 0
          ? <div className="seb-empty"><span className="seb-empty-icon" aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', marginInline: 'auto' }}><SebIcon name="notebook" size={32} /></span>لا ملاحظات بعد. أول درس تكتبينه اليوم يوفر عليك تكراره غدًا.</div>
          : <div className="seb-toolgrid">{rest.map(card)}</div>}
      </section>

      <p className="seb-note">
        صدق التخزين: ملاحظاتك وتسجيلاتك الصوتية محفوظة على هذا الجهاز وهذا المتصفح فقط، ولا تُرسل إلى أي مكان ولا توجد مزامنة بين أجهزتك.
        قد يمسحها المتصفح عند تنظيف بيانات الموقع، وعلى جهاز مشترك قد يراها غيرك. التذكير يظهر هنا وفي الرئيسية عند فتح التطبيق فقط، ولا يوجد إشعار في الخلفية؛ لإشعار حقيقي استخدمي زر «تذكير في تقويمي».
      </p>
    </Shell>
  );
}
