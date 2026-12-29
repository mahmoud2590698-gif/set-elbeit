// User-facing Arabic: replace technical tokens without changing stored values.
export function plainArabic(text: string): string {
  return String(text ?? '')
    .replace(/MiniSaaS/g, 'سجل محلي')
    .replace(/License Key/gi, 'كود التفعيل')
    .replace(/localStorage/g, 'ذاكرة المتصفح')
    .replace(/IndexedDB/g, 'تخزين المتصفح')
    .replace(/YYYY-MM-DD/g, 'سنة-شهر-يوم')
    .replace(/YYYY-MM/g, 'سنة-شهر')
    .replace(/\bJSON\b/g, 'ملف نصي')
    .replace(/(\d)كجم/g, '$1 كجم')
    .replace(/(\d)كغ/g, '$1 كغ')
    .replace(/(^|[^\u0600-\u06FF])2 شهر(?!ين)/g, '$1شهرين')
    .replace(/لمدة 2 شهر/g, 'لمدة شهرين');
}
