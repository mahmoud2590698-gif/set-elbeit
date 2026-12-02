// Lane 2: audience segments. Tags are PROPOSED by category and reviewed rules, not by hand per tool.
// The owner may change any entry. Segments never change, remove or rename an original tool.
export const SEGMENTS = {
  prep: { label: 'طالبات إعدادي', minor: true },
  secondary: { label: 'طالبات ثانوي', minor: true },
  college: { label: 'طالبات جامعة', minor: false },
  bride: { label: 'مقبلات على الزواج', minor: false },
  housewife: { label: 'ربات بيوت', minor: false },
};
// Category ids come from catalogue-original.json (1..50).
const BY_CATEGORY = {
  prep: [11, 28, 29, 36, 40, 41, 42, 44, 48],
  secondary: [11, 28, 29, 36, 40, 41, 42, 43, 44, 45, 48],
  college: [7, 8, 28, 29, 36, 40, 41, 42, 43, 44, 45, 46, 48, 50],
  bride: [3, 5, 6, 7, 8, 26, 27, 28, 29, 31, 32, 36, 39, 40, 41, 42, 44, 46, 48, 50],
};
// Categories about marriage, babies, pregnancy, divorce, women's body health or adult family roles
// are never shown to minors, whatever the keyword rules say.
export const ADULT_ONLY_CATEGORIES = [9, 10, 23, 24, 25, 26, 32, 33, 34, 37, 38];
// Categories that describe the HOUSEHOLD's children (the mother's view). A student is not that person.
const MOTHER_VIEW = [9, 10, 12, 13, 14, 15, 16, 17, 25];
// Per-id corrections after review. Keys are tool ids; values are segment lists to ADD or REMOVE.
export const ADD = {};
export const REMOVE = {
  // Reviewed Dec 2: category-level rules showed child-rearing, postpartum and husband tools to students.
  215: ['prep', 'secondary'],
  543: ['prep', 'secondary', 'college'],
  792: ['prep', 'secondary'],
  802: ['prep', 'secondary'],
  803: ['prep', 'secondary', 'college'],
  812: ['prep', 'secondary'],
  819: ['prep', 'secondary', 'college'],
  843: ['prep', 'secondary'],
  844: ['prep', 'secondary'],
  849: ['prep', 'secondary'],
  850: ['prep', 'secondary'],
  852: ['prep', 'secondary'],
  855: ['prep', 'secondary', 'college'],
  858: ['prep', 'secondary'],
  867: ['prep', 'secondary'],
  878: ['prep', 'secondary'],
  884: ['prep', 'secondary', 'college'],
  892: ['prep', 'secondary', 'college'],
  952: ['prep', 'secondary', 'college'],
};
export function segmentsFor(id, catalogueIndex) {
  const cat = catalogueIndex.get(id)?.cat;
  if (!cat) return [];
  const out = new Set(['housewife']);
  for (const [seg, cats] of Object.entries(BY_CATEGORY)) {
    if (!cats.includes(cat)) continue;
    if (SEGMENTS[seg].minor && (ADULT_ONLY_CATEGORIES.includes(cat) || MOTHER_VIEW.includes(cat))) continue;
    if (!SEGMENTS[seg].minor && MOTHER_VIEW.includes(cat) && seg !== 'bride') continue;
    out.add(seg);
  }
  for (const s of ADD[id] ?? []) out.add(s);
  for (const s of REMOVE[id] ?? []) out.delete(s);
  return Object.keys(SEGMENTS).filter(s => out.has(s));
}
export function segmentCounts(ids, catalogueIndex) {
  const c = Object.fromEntries(Object.keys(SEGMENTS).map(s => [s, 0]));
  for (const id of ids) for (const s of segmentsFor(id, catalogueIndex)) c[s]++;
  return c;
}
