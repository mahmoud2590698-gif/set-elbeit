// LocalSave.tsx — optional, explicit on-device save for one tool's inputs.
// Standard JSON export/import works on all plans; password-encrypted (.sebenc)
// backup is unlocked on paid packs via Web Crypto AES-GCM.
import React from 'react';
import { clearDraft, getDraft, saveDraft, parseDraftText, draftToText } from './store';
import { hasProBackup, useEntitlement } from './commercial';
import { decryptBackupText, encryptBackupText } from './crypto-backup';

export function LocalSave({ id, values, sensitive, onRestore, protectedMode, saveOn = true, onSaveOn }: {
  protectedMode?: boolean;
  id: number; values: Record<string, string>; sensitive: boolean; onRestore: (v: Record<string, string>) => void;
  saveOn?: boolean; onSaveOn?: (on: boolean) => void;
}) {
  const ent = useEntitlement();
  const proBackup = hasProBackup(ent.plan);
  const [saved, setSaved] = React.useState(() => getDraft(id));
  React.useEffect(() => {
    const refresh = () => setSaved(getDraft(id));
    refresh();
    window.addEventListener('seb-draft', refresh);
    return () => window.removeEventListener('seb-draft', refresh);
  }, [id, values]);
  const [msg, setMsg] = React.useState('');
  const [pw, setPw] = React.useState('');
  const [showEnc, setShowEnc] = React.useState(false);
  const file = React.useRef<HTMLInputElement>(null);
  const encFile = React.useRef<HTMLInputElement>(null);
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
      a.href = url; a.download = `set-elbeit-${id}-inputs.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setMsg('نزلت نسخة احتياطية بالمدخلات. احفظيها في مكان خاص.');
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

  async function exportEncrypted() {
    try {
      if (!hasInput) { setMsg('لا توجد مدخلات لتشفيرها.'); return; }
      const enc = await encryptBackupText(draftToText(id, values), pw);
      const blob = new Blob([enc], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `set-elbeit-${id}-encrypted.sebenc`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setMsg('نزّلت النسخة المشفّرة بكلمة مرورك (.sebenc).');
    } catch (e: any) { setMsg(e.message || 'تعذر التشفير.'); }
  }

  async function importEncrypted(f: File | undefined) {
    if (!f) return;
    try {
      if (f.size > 2_000_000) throw new Error('حجم الملف المشفر أكبر من الحد المسموح.');
      const plain = await decryptBackupText(await f.text(), pw);
      const inputs = parseDraftText(plain, id);
      onRestore(inputs);
      setMsg('فككت تشفير الملف واستعدت المدخلات على الشاشة.');
    } catch (e: any) { setMsg(e.message || 'تعذر فك التشفير.'); }
    if (encFile.current) encFile.current.value = '';
  }

  if(protectedMode) return saved?<section className="seb-save">
    <p>توجد مسودة نصية قديمة منفصلة عن الدفتر المقفل.</p>
    <button type="button" className="seb-btn" onClick={()=>{if(confirm('حذف المسودة النصية القديمة فقط؟'))remove()}}>حذف المحفوظ</button>
  </section>:null;
  return (
    <section className="seb-save" aria-label="حفظ اختياري على جهازك">
      <h2>الحفظ على جهازك</h2>
      <p className="seb-note">
        {saveOn
          ? 'الحفظ على هذا الجهاز مفعّل تلقائيًا. المدخلات تبقى في هذا المتصفح لأي شخص يستخدم الجهاز.'
          : 'الحفظ مطفأ. المدخلات تضيع عند إغلاق الصفحة.'}
        {' '}ليست خزنة مشفرة ولا مزامنة، وقد يمسحها المتصفح.
        {sensitive && ' الأداة حساسة (صحة أو مال أو أمان): على جهاز مشترك أوقفي الحفظ أو نزّلي نسخة خاصة.'}
      </p>
      <div className="seb-actions">
        <button type="button" className="seb-btn" onClick={() => onSaveOn?.(!saveOn)}>{saveOn ? 'إيقاف الحفظ على هذا الجهاز' : 'تشغيل الحفظ على هذا الجهاز'}</button>
        <button type="button" className="seb-btn" onClick={save}>حفظ على هذا الجهاز</button>
        <button type="button" className="seb-btn" data-testid="restore-saved" onClick={restore} disabled={!getDraft(id)}>استعادة المحفوظ</button>
        <button type="button" className="seb-btn" data-testid="delete-saved" onClick={remove} disabled={!getDraft(id)}>حذف المحفوظ</button>
        <button type="button" className="seb-btn" onClick={exportJson}>تنزيل نسخة احتياطية</button>
        <button type="button" className="seb-btn" onClick={() => file.current?.click()}>استيراد نسخة احتياطية</button>
        <button type="button" className="seb-btn" onClick={() => setShowEnc(v => !v)}>
          {proBackup ? '🔐 نسخة مشفّرة' : '🔒 نسخة مشفّرة (باقة مدفوعة)'}
        </button>
        <input ref={file} type="file" accept="application/json,.json" hidden aria-label="استيراد ملف مدخلات" onChange={e => importJson(e.target.files?.[0])} />
      </div>
      {showEnc && (
        <div className="seb-enc-box">
          {!proBackup ? (
            <p className="seb-note">
              النسخ الاحتياطي المشفّر بكلمة مرور متاح في الباقات المدفوعة.{' '}
              <a href="#/pricing">عرض الباقات والتفعيل</a>
            </p>
          ) : (
            <>
              <label className="set-field">
                كلمة مرور التشفير (4 أحرف على الأقل)
                <input type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="كلمة مرور حماية الملف" aria-label="كلمة مرور النسخة المشفرة" />
              </label>
              <div className="seb-actions">
                <button type="button" className="seb-btn" onClick={exportEncrypted}>تصدير مشفّر (.sebenc)</button>
                <button type="button" className="seb-btn" onClick={() => encFile.current?.click()}>استيراد مشفّر</button>
                <input ref={encFile} type="file" accept=".sebenc,application/json" hidden aria-label="استيراد ملف مشفر" onChange={e => importEncrypted(e.target.files?.[0])} />
              </div>
            </>
          )}
        </div>
      )}
      <p className="seb-note" role="status">{msg}</p>
    </section>
  );
}
