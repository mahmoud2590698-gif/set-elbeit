// Lane 2: fixed boundary notices for sensitive categories. They add no advice and do not interpret user input.
export const DOMAINS = {
  medical: { cats: [9, 10, 23, 24, 25, 26, 27, 28, 47],
    title: 'حدود صحية',
    lines: ['هذه الأداة تنظم ما تكتبينه أنتِ فقط. لا تشخّص ولا تنصح بدواء أو جرعة أو علاج.', 'القرار الطبي لطبيبك أو الصيدلي. في الطوارئ اتصلي بالإسعاف أو اذهبي لأقرب طوارئ.'] },
  mental: { cats: [29, 34],
    title: 'حدود نفسية وأمان',
    lines: ['هذه الأداة ليست علاجًا ولا تقييمًا نفسيًا.', 'لو أنتِ أو أحد في خطر أو تتعرضين لعنف، اطلبي المساعدة فورًا من الطوارئ أو من شخص قريب تثقين به أو من مختص.'] },
  child_safety: { cats: [15, 14],
    title: 'حدود تربوية',
    lines: ['تنظيم وتسجيل لما تقررينه أنتِ. لا حكم على الطفل ولا تشخيص لسلوكه.', 'لو قلقتِ على صحة طفلك أو سلامته، اسألي طبيبه أو مختصًا.'] },
  religious: { cats: [39, 40, 41],
    title: 'حدود شرعية',
    lines: ['هذه الأداة تسجّل وتحسب من أرقامك فقط، ولا تصدر فتوى ولا حكمًا شرعيًا.', 'في الأحكام والمقادير الشرعية ارجعي لعالم أو جهة إفتاء تثقين بها.'] },
  legal: { cats: [33, 46],
    title: 'حدود قانونية',
    lines: ['هذه الأداة ترتب أوراقك ومواعيدك فقط، وليست استشارة قانونية.', 'الشروط والمدد والرسوم الرسمية تؤخذ من الجهة نفسها أو من محامٍ.'] },
  financial: { cats: [6, 7, 8, 13, 38],
    title: 'حدود مالية',
    lines: ['الأرقام من مدخلاتك أنتِ، والأسعار ليست حية.', 'ليست نصيحة استثمار أو قرضًا. القرارات الكبيرة راجعيها مع مختص أو الجهة المعنية.'] },
};
// Tools outside those categories whose content is still sensitive (curated, reviewed by id).
export const EXTRA = {
  religious: [818, 812, 808, 799, 813, 764, 770],
  medical: [452, 166, 170, 532, 937, 184, 928, 177],
  legal: [154, 642, 643, 645, 660],
};
export function domainsFor(id, catalogueIndex) {
  const cat = catalogueIndex.get(id)?.cat;
  const out = new Set();
  for (const [k, d] of Object.entries(DOMAINS)) if (cat && d.cats.includes(cat)) out.add(k);
  for (const [k, ids] of Object.entries(EXTRA)) if (ids.includes(id)) out.add(k);
  return [...out];
}
export function noticeFor(id, catalogueIndex) {
  return domainsFor(id, catalogueIndex).map(k => ({ domain: k, title: DOMAINS[k].title, lines: DOMAINS[k].lines }));
}
