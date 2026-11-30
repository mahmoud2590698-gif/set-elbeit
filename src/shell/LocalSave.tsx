// LocalSave.tsx — optional, explicit on-device save for one tool's inputs.
// Nothing is written until the user presses save. Restore, delete, export
// (JSON download) and import (JSON file) are always visible.
import React from 'react';
import { clearDraft, getDraft, saveDraft, parseDraftText, draftToText } from './store';

export function LocalSave({ id, values, sensitive, onRestore }: {
  id: number; values: Record<string, string>; sensitive: boolean; onRestore: (v: Record<string, string>) => void;
}) {
  const [saved, setSaved] = React.useState(() => getDraft(id));
  const [msg, setMsg] = React.useState('');
  const file = React.useRef<HTMLInputElement>(null);
  const hasInput = Object.values(values).some(v => String(v || '').trim() !== '');

  function save() {
    if (!hasInput) { setMsg('لا يوجد مدخلات لحفظها.'); return; }
    const ok = saveDraft(id, values);
    setSaved(getDraft(id));
    setMsg(ok ? 'حفظت المدخلات على هذا الجهاز فقط. تقدرين تحذفينها في أي وقت من هنا.' : 'تعذر الحفظ: التخزين ممنوع أو ممتلئ. مدخلاتك على الشاشة فقط.');
  }
  function restore() {
    const d = getDraft(id);
    if (!d) { setMsg('لا توجد مدخلات محفوظة لهذه الأداة.'); setSaved(null); return; }
    onRestore(d.inputs);
    setMsg('استعدت المدخلات المحفوظة. راجعيها ثم اضغطي احسبي.');
  }
  function remove() {
    const ok = clearDraft(id);
    setSaved(null);
    setMsg(ok ? 'حذفت المدخلات المحفوظة من هذا الجهاز. النسخ التي نزلتيها باقية عندك.' : 'تعذر الحذف من هذا المتصفح.');
  }
  function exportJson() {
    try {
      const blob = new Blob([draftToText(id, values)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `set-elbeit-${id}-inputs.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setMsg('نزلت نسخة JSON بالمدخلات. احفظيها في مكان خاص.');
    } catch { setMsg('تعذر تجهيز النسخة على هذا المتصفح.'); }
  }
  async function importJson(f: File | undefined) {
    if (!f) return;
    try {
      if (f.size > 65000) throw new Error('الملف أكبر من الحد المسموح');
      const inputs = parseDraftText(await f.text(), id);
      onRestore(inputs);
      setMsg('استعدت المدخلات من الملف. لم يحفظ شيء على الجهاز إلا لو ضغطتِ حفظ.');
    } catch (e: any) { setMsg('الملف غير صالح لهذه الأداة: ' + e.message); }
    if (file.current) file.current.value = '';
  }

  return (
    <section className="seb-save" aria-label="حفظ اختياري على جهازك">
      <h2>حفظ اختياري على جهازك</h2>
      <p className="seb-note">
        {saved
          ? `فيه مدخلات محفوظة على هذا الجهاز (${new Date(saved.savedAt).toLocaleDateString('ar')}).`
          : 'ما تكتبينه لا يحفظ ولا يغادر هذه الصفحة إلا لو ضغطتِ «حفظ على هذا الجهاز».'}
        {' '}ليست خزنة مشفرة ولا مزامنة، وقد يمسحها المتصفح.
        {sensitive && ' الأداة حساسة (صحة أو مال أو أمان): الأفضل أرقام تجريبية أو تنزيل نسخة بدل الحفظ، خصوصًا على جهاز مشترك.'}
      </p>
      <div className="seb-actions">
        <button type="button" className="seb-btn" onClick={save}>حفظ على هذا الجهاز</button>
        <button type="button" className="seb-btn" onClick={restore} disabled={!saved}>استعادة المحفوظ</button>
        <button type="button" className="seb-btn" onClick={remove} disabled={!saved}>حذف المحفوظ</button>
        <button type="button" className="seb-btn" onClick={exportJson}>تنزيل نسخة JSON</button>
        <button type="button" className="seb-btn" onClick={() => file.current?.click()}>استيراد نسخة JSON</button>
        <input ref={file} type="file" accept="application/json,.json" hidden aria-label="استيراد ملف مدخلات" onChange={e => importJson(e.target.files?.[0])} />
      </div>
      <p className="seb-note" role="status">{msg}</p>
    </section>
  );
}
