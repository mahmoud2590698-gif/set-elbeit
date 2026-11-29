import assert from 'node:assert/strict';
import {journalPage,parseListTemplates,roomChecklist,clothingPalette,parseAchievements,activityCandidates,run,number,definitions,makeBedtimeStory,flashPairs,swapMealDays,renewalCalendar,drawSavingsOrder,parseDesigns} from './src/tool-engine.mjs';
const results=[];function test(name,fn){try{fn();results.push({name,passed:true});}catch(e){results.push({name,passed:false,error:e.message});}}
const defaults=id=>Object.fromEntries(definitions.find(d=>d.id===id).fields.map(([k,,v])=>[k,v]));
for(const d of definitions){test(`example-${d.id}`,()=>{const out=run(d.id,defaults(d.id));assert.ok(out.length);assert.ok(out.every(v=>typeof v==='string'&&!v.includes('NaN')&&!v.includes('Infinity')));});test(`missing-${d.id}`,()=>assert.throws(()=>run(d.id,{})));}
test('arabic-decimals',()=>assert.equal(number('١٢٫٥'),12.5));test('eastern-arabic',()=>assert.equal(number('۱۲.۵'),12.5));for(const bad of ['', '-1','Infinity','1e3','1,000','12x','١٢,٣','1000000000001'])test(`reject-${bad}`,()=>assert.throws(()=>number(bad)));
test('budget-exact',()=>assert.match(run(121,{income:'100',items:'أ | 30\nب | 70'}).at(-1),/٠٫٠٠/));test('budget-overrun',()=>assert.match(run(121,{income:'10',items:'أ | 30'}).at(-1),/عجز/));test('budget-repeated-labels-allowed',()=>assert.match(run(121,{income:'100',items:'أ | 30\nأ | 40'}).at(-1),/٣٠٫٠٠/));
test('daily-divide-by-zero',()=>assert.throws(()=>run(122,{remaining:'10',days:'0'})));test('fractional-days-rejected',()=>assert.throws(()=>run(122,{remaining:'10',days:'1.5'})));test('daily-exact',()=>assert.match(run(122,{remaining:'2100',days:'14'})[1],/١٥٠٫٠٠/));
test('compare-three-lines',()=>assert.equal(run(128,defaults(128)).length,3));test('compare-duplicate-category-summed',()=>assert.match(run(128,{previous:'أ | 5\nأ | 5',current:'أ | 20'})[1],/١٠٫٠٠/));test('income-lower-than-baseline',()=>assert.match(run(130,{incomes:'10\n20',current:'5'})[1],/أقل/));test('month-close-no-bank',()=>assert.match(run(132,defaults(132)).at(-1),/لم يتم تحويل/));test('month-close-deficit',()=>assert.match(run(132,{income:'1',items:'أ | 2'})[1],/عجز/));test('annual-zero-months',()=>assert.throws(()=>run(134,{items:'أ | 10',months:'0'})));test('purchase-deposit-too-large',()=>assert.throws(()=>run(139,{...defaults(139),deposit:'99999'})));test('purchase-correct-total',()=>assert.match(run(139,defaults(139))[1],/١٤٬٠٠٠٫٠٠/));
test('recipe-correct-total',()=>assert.match(run(681,defaults(681))[3],/١١٠٫٠٠/));test('recipe-correct-unit',()=>assert.match(run(681,defaults(681))[3],/١١٫٠٠/));test('recipe-zero-pack',()=>assert.throws(()=>run(681,{...defaults(681),ingredients:'أ | 2 | 0 | 3'})));test('recipe-zero-output',()=>assert.throws(()=>run(681,{...defaults(681),servings:'0'})));test('recipe-zero-cost-valid',()=>assert.match(run(681,{...defaults(681),ingredients:'أ | 0 | 1 | 0',hours:'0',packaging:'0',overhead:'0'})[2],/٠٫٠٠/));test('markup-not-margin',()=>assert.match(run(681,defaults(681))[4],/٢٠٫٠٠/));
test('order-paid-over-total',()=>assert.throws(()=>run(726,{...defaults(726),paid:'201'})));test('order-remaining',()=>assert.match(run(726,defaults(726))[0],/١٥٠٫٠٠/));test('status-allowlist',()=>assert.throws(()=>run(727,{...defaults(727),status:'شحن تلقائي'})));test('status-optional-note',()=>assert.equal(run(727,defaults(727)).length,1));test('unknown-not-placeholder',()=>assert.throws(()=>run(1001,{})));

test('family-grouped-sum',()=>{const r=run(127,defaults(127));assert.match(r[0],/١٥٠٫٠٠/);assert.match(r[0],/٤٢٫٨٦/);assert.match(r.at(-1),/٣٥٠٫٠٠/)});
test('family-zero-no-nan',()=>assert.match(run(127,{expenses:'أ | ب | 0'})[0],/٠٫٠٠٪/));
test('family-empty-person',()=>assert.throws(()=>run(127,{expenses:' | ب | 2'})));
test('subscriptions-monthly',()=>assert.match(run(135,defaults(135))[2],/٤٠٠٫٠٠/));
test('subscriptions-annual',()=>assert.match(run(135,defaults(135))[2],/٤٬٨٠٠٫٠٠/));
test('subscriptions-zero-cycle',()=>assert.throws(()=>run(135,{subscriptions:'أ | 100 | 0'})));
test('subscriptions-fraction-cycle',()=>assert.throws(()=>run(135,{subscriptions:'أ | 100 | 1.5'})));
test('subscriptions-limit',()=>assert.throws(()=>run(135,{subscriptions:'أ | 100 | 121'})));
test('challenge-goal',()=>assert.match(run(142,defaults(142))[0],/١٣٬٧٨٠٫٠٠/));
test('challenge-saved',()=>assert.match(run(142,defaults(142))[1],/١٠٠٫٠٠/));
test('challenge-week52',()=>assert.match(run(142,{step:'10',completed:'52'})[2],/اكتمل/));
test('challenge-zero-completed',()=>assert.match(run(142,{step:'10',completed:'0'})[2],/التالي 1/));
test('challenge-53-invalid',()=>assert.throws(()=>run(142,{step:'10',completed:'53'})));
test('challenge-fraction-invalid',()=>assert.throws(()=>run(142,{step:'10',completed:'1.5'})));
test('challenge-zero-step-invalid',()=>assert.throws(()=>run(142,{step:'0',completed:'0'})));
test('challenge-52-distinct-weeks',()=>assert.equal(run(142,defaults(142)).length,55));
test('choices-total',()=>assert.match(run(148,defaults(148)).at(-1),/٥٨٠٫٠٠/));
test('choices-more-expensive',()=>assert.match(run(148,{choices:'أ | 10 | 20 | 2'})[0],/إضافية ٢٠٫٠٠/));
test('choices-zero-times-invalid',()=>assert.throws(()=>run(148,{choices:'أ | 10 | 0 | 0'})));
test('gold-cost-total',()=>assert.match(run(152,defaults(152))[2],/٣٨٬٠٠٠٫٠٠/));
test('gold-weight-total',()=>assert.match(run(152,defaults(152))[2],/٨٫٠٠/));
test('gold-no-purity-conversion',()=>assert.match(run(152,defaults(152))[3],/ليست وزن ذهب خالص/));
test('gold-zero-weight',()=>assert.throws(()=>run(152,{gold:'أ | 0 | 10'})));
test('gold-no-negative-price',()=>assert.throws(()=>run(152,{gold:'أ | 3 | -10'})));
test('tiny-positive-divisor-rejected',()=>assert.throws(()=>run(681,{...defaults(681),ingredients:'أ | 1 | 0.'+'0'.repeat(300)+'1 | 1'})));
test('installment-remaining',()=>assert.match(run(124,defaults(124))[1],/٤٬٥٠٠٫٠٠/));
test('installment-complete',()=>assert.match(run(124,defaults(124))[0],/مكتمل/));
test('installment-paid-integer',()=>assert.throws(()=>run(124,{...defaults(124),obligations:'أ | 10 | 1.5 | 5 | 2026-12-01'})));
test('installment-paid-too-many',()=>assert.throws(()=>run(124,{...defaults(124),obligations:'أ | 2 | 3 | 5 | 2026-12-01'})));
test('installment-zero-payment',()=>assert.throws(()=>run(124,{...defaults(124),obligations:'أ | 2 | 0 | 0 | 2026-12-01'})));
test('installment-due-order',()=>assert.match(run(124,defaults(124))[0],/أثاث/));
test('installment-review-due',()=>assert.match(run(124,{...defaults(124),asof:'2026-12-01'})[1],/في تاريخ المراجعة/));
test('debt-separate-directions',()=>{const o=run(133,defaults(133));assert.match(o[2],/٨٠٠٫٠٠/);assert.match(o[2],/٤٠٠٫٠٠/)});
test('debt-overpaid',()=>assert.throws(()=>run(133,{...defaults(133),debts:'أ | لي | 1 | 2 | 2026-12-01'})));
test('debt-direction-allowlist',()=>assert.throws(()=>run(133,{...defaults(133),debts:'أ | له | 1 | 0 | 2026-12-01'})));
test('debt-past',()=>assert.match(run(133,defaults(133))[0],/مضى/));
test('debt-paid-zero',()=>assert.match(run(133,{...defaults(133),debts:'أ | لي | 1 | 1 | 2026-12-01'})[0],/مسدد بالكامل/));
for(const day of ['2026-02-30','2025-02-29','23/11/2026','2026-13-01','2026-00-01'])test('invalid-calendar-'+day,()=>assert.throws(()=>run(124,{...defaults(124),asof:day})));
test('leap-year-valid',()=>assert.ok(run(124,{...defaults(124),asof:'2024-02-29'}).length));
test('pocket-exact',()=>assert.match(run(125,defaults(125))[0],/متاح آخر ٢٠٫٠٠/));
test('pocket-zero',()=>assert.match(run(125,{children:'أ | 0 | 0 | 0'})[0],/٠٫٠٠٪/));
test('pocket-overdraft',()=>assert.throws(()=>run(125,{children:'أ | 100 | 80 | 30'})));
test('pocket-empty-name',()=>assert.throws(()=>run(125,{children:' | 1 | 0 | 0'})));
test('surprises-balance',()=>assert.match(run(126,defaults(126))[2],/٨٠٠٫٠٠/));
test('surprises-deficit',()=>assert.match(run(126,{opening:'1',added:'0',surprises:'أ | 2'}).at(-1),/تتجاوز/));
test('surprises-negative',()=>assert.throws(()=>run(126,{...defaults(126),added:'-1'})));
test('goal-history-not-double',()=>assert.match(run(129,defaults(129))[4],/6 شهر/));
test('goal-last-installment',()=>assert.match(run(129,{...defaults(129),target:'11000'})[4],/٥٠٠٫٠٠/));
test('goal-covered',()=>assert.match(run(129,{...defaults(129),target:'2000'})[4],/مغطى/));
test('goal-invalid-history',()=>assert.throws(()=>run(129,{...defaults(129),saved:'1'})));
test('goal-no-infinite-zero-rate',()=>assert.throws(()=>run(129,{...defaults(129),monthly:'0'})));
test('goal-bounded-output',()=>assert.throws(()=>run(129,{...defaults(129),monthly:'1'})));
test('challenge-stock-accounted',()=>assert.match(run(137,defaults(137))[3],/٦٠٠٫٠٠/));
test('challenge-cash-vs-cost',()=>assert.match(run(137,defaults(137))[2],/٩٠٠٫٠٠/));
test('challenge-not-done',()=>assert.match(run(137,{...defaults(137),days:'3'})[1],/غير مكتمل/));
test('challenge-seven-only',()=>assert.throws(()=>run(137,{...defaults(137),days:'8'})));
test('challenge-days-integer',()=>assert.throws(()=>run(137,{...defaults(137),days:'2.5'})));
test('setup-no-double-paid',()=>assert.match(run(138,defaults(138))[4],/٦٥٬٠٠٠٫٠٠/));
test('setup-available-after-reserve',()=>assert.match(run(138,defaults(138))[5],/٢٥٬٠٠٠٫٠٠/));
test('setup-paid-over-total',()=>assert.throws(()=>run(138,{...defaults(138),setup:'أ | ب | 1 | 2'})));
test('setup-deficit',()=>assert.match(run(138,{...defaults(138),available:'0'})[5],/عجز/));
test('emergency-three-months',()=>assert.match(run(149,defaults(149))[0],/١٨٬٠٠٠٫٠٠/));
test('emergency-time',()=>assert.match(run(149,defaults(149))[1],/30 شهر/));
test('emergency-covered',()=>assert.match(run(149,{...defaults(149),saved:'20000'})[1],/مغطى/));
test('emergency-zero-essential',()=>assert.throws(()=>run(149,{...defaults(149),essential:'0'})));
test('school-four-months',()=>assert.match(run(150,defaults(150))[3],/٣٬٠٠٠٫٠٠/));
test('school-time-over-no-div-zero',()=>assert.match(run(150,{...defaults(150),completed:'6'})[3],/عجز/));
test('school-covered-at-six',()=>assert.match(run(150,{...defaults(150),completed:'6',saved:'15000'})[3],/مغطاة/));
test('school-seven-rejected',()=>assert.throws(()=>run(150,{...defaults(150),completed:'7'})));
test('annual-savings-real',()=>assert.match(run(153,defaults(153))[3],/٣٬٢٠٠٫٠٠/));
test('annual-negative-not-savings',()=>assert.match(run(153,{year:'2026',successes:'أ | 10 | 20'})[2],/لا نصفه/));
test('annual-invalid-year',()=>assert.throws(()=>run(153,{...defaults(153),year:'2026.5'})));
test('annual-zero-cost',()=>assert.match(run(153,{year:'2026',successes:'أ | 0 | 0'})[2],/لا فرق/));
test('supply-25days',()=>assert.match(run(47,defaults(47))[0],/٢٥٫٠٠/));
test('supply-one-short',()=>assert.match(run(47,defaults(47))[1],/نقص تقديري ١٫٠٠/));
test('supply-zero-stock',()=>assert.match(run(47,{...defaults(47),quantity:'0'})[0],/٠٫٠٠ يوم/));
test('supply-zero-rate-rejected',()=>assert.throws(()=>run(47,{...defaults(47),daily:'0'})));
test('runout-15days',()=>assert.match(run(50,defaults(50))[1],/١٥٫٠٠/));
test('runout-zero-used-rejected',()=>assert.throws(()=>run(50,{...defaults(50),used:'0'})));
test('runout-fraction-days-rejected',()=>assert.throws(()=>run(50,{...defaults(50),period:'1.5'})));
test('bulk-unit-cheap-not-recommend-overcap',()=>{const o=run(52,defaults(52));assert.match(o[0],/يتجاوز/);assert.match(o.at(-2),/كيس صغير/)});
test('bulk-total-vs-unit',()=>assert.match(run(52,{offers:'كبير | 36 | 3\nصغير | 13 | 1',needed:'1',capacity:'3'}).at(-2),/صغير/));
test('bulk-capacity-no-feasible',()=>assert.match(run(52,{...defaults(52),capacity:'1'}).at(-2),/لا عرض/));
test('bulk-zero-pack-reject',()=>assert.throws(()=>run(52,{...defaults(52),offers:'أ | 1 | 0'})));
test('waste-cost50',()=>assert.match(run(60,defaults(60))[0],/٥٠٫٠٠/));
test('waste-zero-no-nan',()=>assert.match(run(60,{waste:'أ | 0 | 1'})[1],/٠٫٠٠٪/));
test('waste-highest-first',()=>assert.match(run(60,defaults(60))[1],/خضار/));
test('price-history-average',()=>assert.match(run(83,defaults(83))[0],/٤٢٫٠٠/));
test('price-history-diff',()=>assert.match(run(83,defaults(83))[1],/أعلى من المتوسط ٣٫٠٠/));
test('price-history-zero-baseline',()=>assert.throws(()=>run(83,{...defaults(83),history:'0'})));
test('trip-total370',()=>assert.match(run(84,defaults(84))[2],/٣٧٠٫٠٠/));
test('trip-deficit',()=>assert.match(run(84,{...defaults(84),cash:'100'})[3],/تتجاوز/));
test('offer-only-one-no-bundle',()=>assert.match(run(87,{...defaults(87),count:'1'})[3],/الخصم المئوي أقل/));
test('offer-four-units',()=>assert.match(run(87,defaults(87))[1],/٣٠٠٫٠٠/));
test('offer-four-discount',()=>assert.match(run(87,defaults(87))[2],/٢٨٠٫٠٠/));
test('offer-three-bundle-wins',()=>assert.match(run(87,{...defaults(87),count:'3'})[3],/عرض المجموعة أقل/));
test('offer-invalid-discount',()=>assert.throws(()=>run(87,{...defaults(87),percent:'101'})));
test('offer-invalid-paid',()=>assert.throws(()=>run(87,{...defaults(87),charged:'4'})));
test('offer-zero-group',()=>assert.throws(()=>run(87,{...defaults(87),bundle:'0'})));
test('cart-paid-only-deducted',()=>assert.match(run(96,defaults(96))[2],/٨٨٠٫٠٠/));
test('cart-after-all',()=>assert.match(run(96,defaults(96))[3],/٦٨٠٫٠٠/));
test('cart-bad-state',()=>assert.throws(()=>run(96,{...defaults(96),cart:'أ | 1 | 3 | مجهول'})));
test('unit-grams-to-kg',()=>assert.match(run(104,defaults(104))[2],/١٢٠٫٠٠/));
test('unit-weight-volume-separated',()=>{const o=run(104,{packages:'أ | 10 | 100 | جم\nب | 10 | 100 | مل'});assert.equal(o.filter(v=>v.startsWith('مقارنة')).length,2)});
test('unit-unknown-rejected',()=>assert.throws(()=>run(104,{packages:'أ | 10 | 1 | كوب'})));
test('unit-zero-rejected',()=>assert.throws(()=>run(104,{packages:'أ | 10 | 0 | جم'})));
test('fake-discount-real10',()=>assert.match(run(107,defaults(107))[1],/١٠٫٠٠٪/));
test('fake-discount-ad40',()=>assert.match(run(107,defaults(107))[0],/٤٠٫٠٠٪/));
test('fake-discount-price-increased',()=>assert.match(run(107,{...defaults(107),offer:'110'})[2],/أعلى/));
test('delivery-total520',()=>assert.match(run(118,defaults(118))[0],/٥٢٠٫٠٠/));
test('delivery-store540',()=>assert.match(run(118,defaults(118))[1],/٥٤٠٫٠٠/));
test('delivery-reject-over-discount',()=>assert.throws(()=>run(118,{...defaults(118),discount:'551'})));
test('inflation-basket-base400',()=>assert.match(run(119,defaults(119))[2],/٤٠٠٫٠٠/));
test('inflation-basket-now465',()=>assert.match(run(119,defaults(119))[2],/٤٦٥٫٠٠/));
test('inflation-index11625',()=>assert.match(run(119,defaults(119))[3],/١١٦٫٢٥/));
test('inflation-zero-base-rejected',()=>assert.throws(()=>run(119,{basket:'أ | 1 | 0 | 2'})));

test('menu-combine-exact-only',()=>{const o=run(9,defaults(9));assert.match(o.find(v=>v.includes('كجم')),/٢٫٠٠/);assert.match(o.find(v=>v.includes('جم.')&&!v.includes('كجم')),/٥٠٠٫٠٠/)});
test('menu-separate-sections',()=>assert.equal(run(9,{ingredients:'أ | خ | ط | 1 | جم\nب | ب | ط | 2 | جم'}).length,3));
test('menu-empty-unit',()=>assert.throws(()=>run(9,{ingredients:'أ | خ | ط | 1 | '})));
test('menu-wrong-shape',()=>assert.throws(()=>run(9,{ingredients:'أ | خ | ط | 1'})));
test('menu-zero-rejected',()=>assert.throws(()=>run(9,{ingredients:'أ | خ | ط | 0 | جم'})));
test('scale-two-half',()=>assert.match(run(18,defaults(18))[1],/١٬٠٠٠٫٠٠/));
test('scale-down-no-rounding',()=>assert.match(run(18,{base:'4',people:'1',ingredients:'بيضة | 1 | حبة'})[1],/٠٫٢٥/));
test('scale-zero-person',()=>assert.throws(()=>run(18,{...defaults(18),people:'0'})));
test('scale-fraction-person',()=>assert.throws(()=>run(18,{...defaults(18),people:'1.5'})));
test('scale-empty-unit',()=>assert.throws(()=>run(18,{...defaults(18),ingredients:'أ | 1 | '})));
test('recipe-match-ready-first',()=>assert.match(run(23,defaults(23))[0],/^عدس بالأرز: كل/));
test('recipe-match-exact-not-substring',()=>assert.match(run(23,{pantry:'أرز',recipes:'أ | أرز بسمتي'})[0],/ينقص 1/));
test('recipe-match-duplicates-once',()=>assert.match(run(23,{pantry:'أرز',recipes:'أ | أرز، أرز'})[0],/1 من 1/));
test('recipe-match-empty-token',()=>assert.throws(()=>run(23,{pantry:'أرز',recipes:'أ | أرز، '})));
test('recipe-match-missing-list',()=>assert.match(run(23,{pantry:'أرز',recipes:'أ | أرز، عدس'})[0],/ينقص 1: عدس/));
test('five-filter-excludes-six',()=>{const o=run(27,{recipes:'أ | أ،ب،ج،د،هـ،و | خطوة\nب | أ،ب | خطوة'});assert.match(o[0],/^ب /);assert.match(o[1],/استُبعد 1/)});
test('five-filter-none',()=>assert.match(run(27,{recipes:'أ | أ،ب،ج،د،هـ،و | خطوة'})[0],/لا وصفة/));
test('five-missing-step',()=>assert.throws(()=>run(27,{recipes:'أ | أرز | '})));
test('five-includes-oil-water',()=>assert.match(run(27,{recipes:'أ | أرز، ماء، زيت، ملح، بصل | خطوة'})[0],/5 مكونات/));
test('recipe-card-numbered',()=>assert.match(run(39,defaults(39))[3],/1\./));
test('recipe-card-includes-source',()=>assert.match(run(39,defaults(39))[4],/عائلية/));
test('recipe-card-zero-serves',()=>assert.throws(()=>run(39,{...defaults(39),serves:'0'})));
test('recipe-card-missing-source',()=>assert.throws(()=>run(39,{...defaults(39),note:''})));
test('potluck-share',()=>assert.match(run(73,defaults(73))[3],/١٥٠٫٠٠/));
test('potluck-credit300',()=>assert.match(run(73,defaults(73))[4],/يسترد ١٥٠٫٠٠/));
test('potluck-zero-payer',()=>assert.match(run(73,defaults(73))[6],/عليه ١٥٠٫٠٠/));
test('potluck-unregistered',()=>assert.throws(()=>run(73,{households:'أ\nب',dishes:'ج | صنف | 1'})));
test('potluck-duplicate',()=>assert.throws(()=>run(73,{households:'أ\nأ',dishes:'أ | صنف | 1'})));
test('potluck-negative',()=>assert.throws(()=>run(73,{households:'أ\nب',dishes:'أ | صنف | -1'})));
test('stores-merge-multiple-sections',()=>assert.equal(run(82,{stores:'خ | سوق\nب | سوق',list:'خ | أ | 1 | كجم\nب | ب | 1 | كجم'}).filter(v=>v==='محل سوق:').length,1));
test('stores-unknown-section',()=>assert.throws(()=>run(82,{stores:'خ | سوق',list:'ب | أ | 1 | كجم'})));
test('stores-duplicate-section',()=>assert.throws(()=>run(82,{stores:'خ | سوق\nخ | آخر',list:'خ | أ | 1 | كجم'})));
test('stores-missing-shop',()=>assert.throws(()=>run(82,{stores:'خ | ',list:'خ | أ | 1 | كجم'})));
test('aisle-sorted',()=>assert.match(run(86,defaults(86))[0],/^خضار/));
test('aisle-unknown-last',()=>assert.match(run(86,{aisles:'ب',list:'أ | صنف | 1 | حبة\nب | صنف2 | 1 | حبة'})[1],/غير محدد/));
test('aisle-stable-order',()=>assert.match(run(86,{aisles:'ب',list:'ب | أول | 1 | حبة\nب | ثان | 1 | حبة'})[0],/أول/));
test('aisle-duplicate-order',()=>assert.throws(()=>run(86,{aisles:'ب\nب',list:'ب | صنف | 1 | حبة'})));
test('aisle-zero-qty',()=>assert.throws(()=>run(86,{aisles:'ب',list:'ب | صنف | 0 | حبة'})));


test('meals-no-adjacent',()=>{const a=run(4,defaults(4)).slice(0,-1).map(v=>v.split(': ')[1]);assert.equal(a.length,7);for(let i=1;i<a.length;i++)assert.notEqual(a[i],a[i-1]);});
test('meals-preserve-counts',()=>{const a=run(4,defaults(4));assert.equal(a.filter(v=>v.endsWith('فول.')).length,3);assert.equal(a.filter(v=>v.endsWith('عدس.')).length,2);});
test('meals-impossible-truthful',()=>assert.match(run(4,{meals:'أ | 4\nب | 1'})[0],/لا ترتيب/));
test('meals-one-day',()=>assert.equal(run(4,{meals:'أ | 1'}).length,2));
test('meals-empty-schedule',()=>assert.throws(()=>run(4,{meals:'أ | 0'})));
test('meals-too-long',()=>assert.throws(()=>run(4,{meals:'أ | 32'})));
test('meals-duplicate',()=>assert.throws(()=>run(4,{meals:'أ | 1\nأ | 1'})));
test('meals-fraction',()=>assert.throws(()=>run(4,{meals:'أ | 1.5'})));
test('meals-exhaustive-small',()=>{for(let a=0;a<=6;a++)for(let b=0;b<=6;b++)for(let c=0;c<=6;c++){const n=a+b+c;if(!n)continue;const o=run(4,{meals:`أ | ${a}\nب | ${b}\nج | ${c}`});if(Math.max(a,b,c)>Math.ceil(n/2)){assert.match(o[0],/لا ترتيب/);continue;}const rows=o.slice(0,-1).map(v=>v.split(': ')[1]);assert.equal(rows.length,n);for(let i=1;i<n;i++)assert.notEqual(rows[i],rows[i-1]);assert.equal(rows.filter(v=>v==='أ.').length,a);assert.equal(rows.filter(v=>v==='ب.').length,b);assert.equal(rows.filter(v=>v==='ج.').length,c);}});
test('bills-default-target',()=>assert.match(run(69,defaults(69))[0],/1 ورقة فئة 100 \+ 1 ورقة فئة 50 \+ 1 ورقة فئة 20/));
test('bills-not-greedy',()=>assert.match(run(69,{cash:'4 | 1\n3 | 2',people:'أ | 6'})[0],/2 ورقة فئة 3/));
test('bills-no-double-spend',()=>{const a=run(69,{cash:'10 | 1',people:'أ | 10\nب | 10'});assert.match(a[0],/جهزي/);assert.match(a[1],/لا توليفة/)});
test('bills-impossible-no-deduct',()=>{const a=run(69,{cash:'10 | 1',people:'أ | 9\nب | 10'});assert.match(a[0],/لا توليفة/);assert.match(a[1],/جهزي/)});
test('bills-zero',()=>assert.match(run(69,{cash:'10 | 1',people:'أ | 0'})[0],/دون أوراق/));
test('bills-duplicate-denom',()=>assert.throws(()=>run(69,{cash:'10 | 1\n10 | 1',people:'أ | 10'})));
test('bills-too-many',()=>assert.throws(()=>run(69,{cash:'10 | 200\n20 | 1',people:'أ | 10'})));
test('bills-big-target',()=>assert.throws(()=>run(69,{cash:'10 | 1',people:'أ | 10001'})));
test('bills-duplicate-person',()=>assert.throws(()=>run(69,{cash:'10 | 1',people:'أ | 10\nأ | 10'})));
test('split-shared-creditor',()=>assert.match(run(90,defaults(90)).join('\n'),/فرد ب يسدد ١٠٠٫٠٠ إلى فرد أ/));
test('split-shared-other-debtor',()=>assert.match(run(90,defaults(90)).join('\n'),/فرد ج يسدد ١٠٠٫٠٠ إلى فرد أ/));
test('split-not-yet-excluded',()=>assert.match(run(90,defaults(90))[5],/٦٠٠٫٠٠/));
test('split-mismatched-paid',()=>assert.throws(()=>run(90,{...defaults(90),people:'فرد أ | 200 | 399\nفرد ب | 200 | 100\nفرد ج | 200 | 100'})));
test('split-mismatched-shares',()=>assert.throws(()=>run(90,{...defaults(90),people:'فرد أ | 100 | 400\nفرد ب | 200 | 100\nفرد ج | 200 | 100'})));
test('split-unknown-buyer',()=>assert.throws(()=>run(90,{people:'أ | 10 | 10',purchases:'ب | صنف | 1 | 10 | تم'})));
test('split-wrong-state',()=>assert.throws(()=>run(90,{people:'أ | 10 | 10',purchases:'أ | صنف | 1 | 10 | دفع'})));
test('stores-total-includes-trip',()=>assert.match(run(102,defaults(102))[0],/محل أ: السلة والمشوار ٢٠٠٫٠٠/));
test('stores-tie-displayed',()=>assert.match(run(102,defaults(102)).at(-2),/محل أ، محل ب/));
test('stores-missing-not-zero',()=>assert.match(run(102,defaults(102))[2],/مستبعد/));
test('stores-no-complete',()=>assert.match(run(102,{needed:'أ | 1',prices:'س | ب | 0',trips:'س | 0'}).at(-2),/لا محل/));
test('stores-zero-price-allowed',()=>assert.match(run(102,{needed:'أ | 1',prices:'س | أ | 0',trips:'س | 0'})[0],/٠٫٠٠/));
test('stores-duplicate-price',()=>assert.throws(()=>run(102,{needed:'أ | 1',prices:'س | أ | 1\nس | أ | 2',trips:'س | 0'})));
test('stores-no-trip',()=>assert.throws(()=>run(102,{needed:'أ | 1',prices:'س | أ | 1',trips:'ص | 0'})));
test('stores-duplicate-need',()=>assert.throws(()=>run(102,{needed:'أ | 1\nأ | 2',prices:'س | أ | 1',trips:'س | 0'})));


test('grade-total-weighted',()=>assert.match(run(217,defaults(217))[3],/٨٧٫٥٠٪/));
test('grade-unweighted-distinct',()=>assert.match(run(217,{grades:'أ | 10 | 10\nب | 0 | 90'})[2],/١٠٫٠٠٪/));
test('grade-simple-mean',()=>assert.match(run(217,{grades:'أ | 10 | 10\nب | 0 | 90'})[3],/٥٠٫٠٠٪/));
test('grade-over-max',()=>assert.throws(()=>run(217,{grades:'أ | 11 | 10'})));
test('grade-zero-max',()=>assert.throws(()=>run(217,{grades:'أ | 0 | 0'})));
test('grade-duplicate',()=>assert.throws(()=>run(217,{grades:'أ | 1 | 10\nأ | 1 | 10'})));
test('school-rank-weights',()=>assert.match(run(212,defaults(212))[0],/مدرسة أ: ٥٠٫٠٠/));
test('school-rank-missing-excluded',()=>assert.match(run(212,{...defaults(212),schools:defaults(212).schools+'\nمدرسة ج | رسوم | 1'})[0],/مستبعد/));
test('school-rank-identical',()=>{const o=run(212,{criteria:'أ | 100 | أعلى',schools:'س | أ | 1\nص | أ | 1'});assert.match(o[0],/١٠٠٫٠٠/);assert.match(o[1],/١٠٠٫٠٠/)});
test('school-rank-less-good',()=>assert.match(run(212,{criteria:'أ | 100 | أقل',schools:'س | أ | 1\nص | أ | 2'})[0],/^س: ١٠٠٫٠٠/));
test('school-rank-more-good',()=>assert.match(run(212,{criteria:'أ | 100 | أعلى',schools:'س | أ | 1\nص | أ | 2'})[0],/^ص: ١٠٠٫٠٠/));
test('school-rank-wrong-weights',()=>assert.throws(()=>run(212,{criteria:'أ | 99 | أعلى',schools:'س | أ | 1\nص | أ | 2'})));
test('school-rank-unknown-criterion',()=>assert.throws(()=>run(212,{criteria:'أ | 100 | أعلى',schools:'س | ب | 1\nص | أ | 2'})));
test('school-rank-duplicate-value',()=>assert.throws(()=>run(212,{criteria:'أ | 100 | أعلى',schools:'س | أ | 1\nس | أ | 2\nص | أ | 2'})));
test('jars-default',()=>assert.match(run(224,defaults(224))[0],/٦٠٫٠٠/));
test('jars-no-lost-unit',()=>{const a=run(224,{amount:'1',spend:'34',save:'33',give:'33',quantum:'1'});assert.match(a[0],/١٫٠٠/);assert.match(a[1],/٠٫٠٠/)});
test('jars-largest-remainder',()=>{const a=run(224,{amount:'2',spend:'34',save:'33',give:'33',quantum:'1'});assert.match(a[0],/١٫٠٠/);assert.match(a[1],/١٫٠٠/);assert.match(a[2],/٠٫٠٠/)});
test('jars-sum-property',()=>{for(let amount=0;amount<=100;amount++){const a=run(224,{amount:String(amount),spend:'33.3',save:'33.3',give:'33.4',quantum:'1'});const n=a.slice(0,3).map(s=>Number(s.match(/\((\d+) وحدة/)[1]));assert.equal(n.reduce((x,y)=>x+y,0),amount)}});
test('jars-indivisible',()=>assert.throws(()=>run(224,{...defaults(224),amount:'10.5',quantum:'1'})));
test('jars-percent-sum',()=>assert.throws(()=>run(224,{...defaults(224),give:'20'})));
test('jars-zero',()=>assert.match(run(224,{...defaults(224),amount:'0'})[3],/٠٫٠٠/));
test('reward-default-first',()=>assert.match(run(233,defaults(233))[0],/استحقت ٥٠٫٠٠/));
test('reward-no-invented-second',()=>assert.match(run(233,defaults(233))[1],/لم يتحقق/));
test('reward-total',()=>assert.match(run(233,defaults(233))[2],/٥٠٫٠٠/));
test('reward-equal-threshold',()=>assert.match(run(233,{rules:'أ | 80 | 10',grades:'أ | 8 | 10'})[0],/استحقت/));
test('reward-missing-grade',()=>assert.match(run(233,{rules:'أ | 80 | 10\nب | 80 | 10',grades:'أ | 8 | 10'})[1],/لا درجة/));
test('reward-no-rule',()=>assert.throws(()=>run(233,{rules:'أ | 80 | 10',grades:'ب | 8 | 10'})));
test('reward-over-max',()=>assert.throws(()=>run(233,{rules:'أ | 80 | 10',grades:'أ | 11 | 10'})));
test('reward-over-percent',()=>assert.throws(()=>run(233,{rules:'أ | 101 | 10',grades:'أ | 8 | 10'})));
test('school-cost-repeat',()=>assert.match(run(235,defaults(235))[7],/٣٠٬٠٠٠٫٠٠/));
test('school-cost-other',()=>assert.match(run(235,defaults(235))[6],/٢٩٬٧٠٠٫٠٠/));
test('school-cost-zero-cycle',()=>assert.throws(()=>run(235,{schools:'أ | ب | 10 | 0'})));
test('school-cost-too-many-cycles',()=>assert.throws(()=>run(235,{schools:'أ | ب | 10 | 367'})));

test('jars-subcent-rejected',()=>assert.throws(()=>run(224,{...defaults(224),quantum:'0.001'})));

test('menu-seven-days',()=>assert.equal(run(1,defaults(1)).length,8));
test('menu-selected-favorite',()=>assert.match(run(1,defaults(1))[0],/^السبت: فول/));
test('menu-incomplete-day',()=>assert.throws(()=>run(1,{favorites:'أ',plan:'أ\nأ\nأ\nأ\nأ\nأ\n'})));
test('menu-six-days',()=>assert.throws(()=>run(1,{favorites:'أ',plan:Array(6).fill('أ').join('\n')})));
test('menu-eight-days',()=>assert.throws(()=>run(1,{favorites:'أ',plan:Array(8).fill('أ').join('\n')})));
test('menu-deleted-favorite',()=>assert.throws(()=>run(1,{...defaults(1),favorites:'عدس'})));
test('menu-swap-immutable',()=>{const a=Array.from({length:7},(_,i)=>String(i)),b=swapMealDays(a,0,6);assert.equal(a[0],'0');assert.equal(b[0],'6');assert.equal(b[6],'0');assert.equal(b[1],'1')});
test('menu-swap-identity',()=>{const a=Array(7).fill('أ');assert.deepEqual(swapMealDays(a,1,1),a)});
test('menu-swap-outside',()=>assert.throws(()=>swapMealDays(Array(7),0,7)));
test('menu-swap-bad-length',()=>assert.throws(()=>swapMealDays(Array(6),0,1)));


test('bag-dedupe-pen',()=>assert.equal(run(204,defaults(204)).filter(v=>v==='☐ قلم').length,1));
test('bag-only-requested-day',()=>assert.ok(!run(204,defaults(204)).some(v=>v.includes('كتاب علوم'))));
test('bag-missing-day-not-holiday',()=>assert.throws(()=>run(204,{...defaults(204),day:'الجمعة'})));
test('bag-empty-tools',()=>assert.throws(()=>run(204,{...defaults(204),schedule:'الأحد | عربي | '})));
test('exam-remaining-days',()=>assert.match(run(205,defaults(205))[0],/3 أيام/));
test('exam-all-units-once',()=>{const o=run(205,{asof:'2026-11-23',exams:'أ | 2026-11-25 | واحد، اثنين، ثلاثة'});assert.equal(o.filter(v=>v.includes('واحد')).length,1);assert.equal(o.filter(v=>v.includes('ثلاثة')).length,1)});
test('exam-no-examday-task',()=>assert.ok(!run(205,defaults(205)).some(v=>v.startsWith('2026-11-26، عربي'))));
test('exam-today',()=>assert.match(run(205,{asof:'2026-11-23',exams:'أ | 2026-11-23 | وحدة'})[0],/الامتحان اليوم/));
test('exam-past',()=>assert.match(run(205,{asof:'2026-11-23',exams:'أ | 2026-11-22 | وحدة'})[0],/مضى/));
test('exam-invalid-day',()=>assert.throws(()=>run(205,{asof:'2026-02-30',exams:'أ | 2026-12-01 | وحدة'})));
test('exam-bounded-plan',()=>assert.throws(()=>run(205,{asof:'2026-11-23',exams:'أ | 2028-12-01 | وحدة'})));
test('exam-leap-year',()=>assert.match(run(205,{asof:'2028-02-28',exams:'أ | 2028-03-01 | أ، ب'})[0],/2 أيام/));
test('activity-overlap',()=>assert.match(run(209,defaults(209)).join('\n'),/تعارض: طفل أ/));
test('activity-no-cross-child-conflict',()=>assert.equal(run(209,defaults(209)).filter(v=>v.startsWith('تعارض:')).length,1));
test('activity-buffer',()=>assert.match(run(209,{activities:'أ | ب | 2026-11-24 | 10:00 | 11:00\nأ | ج | 2026-11-24 | 11:05 | 12:00',buffer:'10'}).join('\n'),/انتقال غير كاف/));
test('activity-exact-boundary',()=>assert.match(run(209,{activities:'أ | ب | 2026-11-24 | 10:00 | 11:00\nأ | ج | 2026-11-24 | 11:10 | 12:00',buffer:'10'}).at(-2),/لا تعارض/));
test('activity-no-buffer-adjacent',()=>assert.match(run(209,{activities:'أ | ب | 2026-11-24 | 10:00 | 11:00\nأ | ج | 2026-11-24 | 11:00 | 12:00',buffer:'0'}).at(-2),/لا تعارض/));
test('activity-invalid-clock',()=>assert.throws(()=>run(209,{activities:'أ | ب | 2026-11-24 | 25:00 | 26:00',buffer:'0'})));
test('activity-overnight-rejected',()=>assert.throws(()=>run(209,{activities:'أ | ب | 2026-11-24 | 23:00 | 01:00',buffer:'0'})));
test('activity-other-day-no-conflict',()=>assert.match(run(209,{activities:'أ | ب | 2026-11-24 | 10:00 | 11:00\nأ | ج | 2026-11-25 | 10:00 | 11:00',buffer:'10'}).at(-2),/لا تعارض/));


test('progress-after-mean',()=>assert.match(run(246,defaults(246))[0],/٨٠٫٠٠٪/));
test('progress-percent-points',()=>assert.match(run(246,defaults(246))[0],/ارتفاع ٣٠٫٠٠ نقطة/));
test('progress-reverse-dates',()=>assert.throws(()=>run(246,{exams:'أ | ب | قبل | 2026-11-02 | 1 | 2\nأ | ب | بعد | 2026-11-01 | 1 | 2'})));
test('progress-same-day',()=>assert.throws(()=>run(246,{exams:'أ | ب | قبل | 2026-11-01 | 1 | 2\nأ | ب | بعد | 2026-11-01 | 1 | 2'})));
test('progress-no-before-not-zero',()=>assert.match(run(246,{exams:'أ | ب | بعد | 2026-11-01 | 1 | 2'})[0],/لا مقارنة/));
test('progress-deterioration',()=>assert.match(run(246,{exams:'أ | ب | قبل | 2026-11-01 | 2 | 2\nأ | ب | بعد | 2026-11-02 | 1 | 2'})[0],/انخفاض ٥٠٫٠٠/));
test('progress-over-max',()=>assert.throws(()=>run(246,{exams:'أ | ب | قبل | 2026-11-01 | 3 | 2'})));
test('progress-zero-max',()=>assert.throws(()=>run(246,{exams:'أ | ب | قبل | 2026-11-01 | 0 | 0'})));
test('progress-invalid-period',()=>assert.throws(()=>run(246,{exams:'أ | ب | أثناء | 2026-11-01 | 1 | 2'})));
test('center-travel-included',()=>assert.match(run(252,defaults(252))[0],/١٬١٢٠٫٠٠/));
test('center-travel-time',()=>assert.match(run(252,defaults(252))[0],/الانتقال ٨٫٠٠ ساعة/));
test('center-all-time',()=>assert.match(run(252,defaults(252))[0],/٢٠٫٠٠ ساعة/));
test('center-home-1440',()=>assert.match(run(252,defaults(252))[1],/١٬٤٤٠٫٠٠/));
test('center-one-not-comparison',()=>assert.throws(()=>run(252,{options:'أ | 1 | 1 | 1 | 1 | 1'})));
test('center-overbound',()=>assert.throws(()=>run(252,{options:'أ | 1 | 101 | 1 | 1 | 1\nب | 1 | 1 | 1 | 1 | 1'})));
test('center-duplicate',()=>assert.throws(()=>run(252,{options:'أ | 1 | 1 | 1 | 1 | 1\nأ | 1 | 1 | 1 | 1 | 1'})));
test('tutor-prepay',()=>assert.match(run(253,defaults(253))[0],/رصيد مقدم ٢٠٠٫٠٠، يغطي 2 حصة/));
test('tutor-arrears',()=>assert.match(run(253,defaults(253))[1],/عليك متأخر ١٠٠٫٠٠/));
test('tutor-partial-credit',()=>assert.match(run(253,{tutors:'أ | 100 | 250',sessions:'أ | 2026-11-01 | 1'})[0],/يغطي 1 حصة كاملة ويبقى ٥٠٫٠٠/));
test('tutor-duplicate-day',()=>assert.throws(()=>run(253,{tutors:'أ | 100 | 250',sessions:'أ | 2026-11-01 | 1\nأ | 2026-11-01 | 1'})));
test('tutor-unknown',()=>assert.throws(()=>run(253,{tutors:'أ | 100 | 250',sessions:'ب | 2026-11-01 | 1'})));
test('tutor-zero-fee',()=>assert.throws(()=>run(253,{tutors:'أ | 0 | 250',sessions:'أ | 2026-11-01 | 1'})));
test('tutor-invalid-date',()=>assert.throws(()=>run(253,{tutors:'أ | 100 | 250',sessions:'أ | 2026-02-30 | 1'})));
test('screen-used150',()=>assert.match(run(281,defaults(281))[0],/مستخدم 150 دقيقة/));
test('screen-left270',()=>assert.match(run(281,defaults(281))[0],/متبق 270/));
test('screen-exceed',()=>assert.match(run(281,{children:'أ | 1',usage:'أ | السبت | 2'})[0],/تجاوز 1/));
test('screen-unrecorded-not-invented',()=>assert.match(run(281,{children:'أ | 1\nب | 2',usage:'أ | السبت | 0'})[1],/أيام مسجلة 0 من7/));
test('screen-repeat-day',()=>assert.throws(()=>run(281,{children:'أ | 1',usage:'أ | السبت | 1\nأ | السبت | 1'})));
test('screen-invalid-day',()=>assert.throws(()=>run(281,{children:'أ | 1',usage:'أ | السبت1 | 1'})));
test('screen-over-day',()=>assert.throws(()=>run(281,{children:'أ | 1',usage:'أ | السبت | 1441'})));
test('screen-over-week',()=>assert.throws(()=>run(281,{children:'أ | 10081',usage:'أ | السبت | 0'})));
test('screen-unknown-child',()=>assert.throws(()=>run(281,{children:'أ | 1',usage:'ب | السبت | 1'})));


test('homework-tomorrow-count',()=>assert.match(run(202,defaults(202))[1],/1 واجبات/));
test('homework-past-due',()=>assert.ok(run(202,defaults(202)).some(v=>v.includes('متأخر'))));
test('homework-completed',()=>assert.ok(run(202,defaults(202)).some(v=>v.includes('☑')&&v.includes('اتعمل'))));
test('homework-year-rollover',()=>assert.match(run(202,{asof:'2026-12-31',tasks:'أ | ب | ج | 2027-01-01 | باق'})[1],/1 واجبات/));
test('homework-done-tomorrow-not-pending',()=>assert.match(run(202,{asof:'2026-12-31',tasks:'أ | ب | ج | 2027-01-01 | تم'})[1],/0 واجبات/));
for(const [name,tasks] of [['date','أ | ب | ج | 2026-02-30 | باق'],['state','أ | ب | ج | 2026-11-23 | نعم'],['subject','أ | | ج | 2026-11-23 | باق'],['task','أ | ب | | 2026-11-23 | باق'],['child',' | ب | ج | 2026-11-23 | باق'],['columns','أ | ب | ج | 2026-11-23']])test('homework-reject-'+name,()=>assert.throws(()=>run(202,{asof:'2026-11-23',tasks})));
test('homework-sort-date',()=>assert.match(run(202,{asof:'2026-11-23',tasks:'أ | ب | آخر | 2026-12-01 | باق\nأ | ب | أول | 2026-11-01 | باق'})[2],/أول/));
test('homework-limit',()=>assert.throws(()=>run(202,{asof:'2026-11-23',tasks:Array(101).fill('أ | ب | ج | 2026-11-23 | باق').join('\n')})));
test('habit-example-nine',()=>assert.match(run(269,defaults(269))[1],/منجز 9 من 23/));
test('habit-longest',()=>assert.match(run(269,defaults(269))[2],/أطول سلسلة داخل هذا الشهر 4/));
test('habit-zero-allowed',()=>assert.match(run(269,{habit:'أ',month:'2026-02',asof:'2026-02-01',completed:''})[1],/منجز 0 من 1/));
test('habit-leap-month',()=>assert.match(run(269,{habit:'أ',month:'2028-02',asof:'2028-03-04',completed:'29'})[1],/الشهر 29/));
test('habit-end-month-capped',()=>assert.match(run(269,{habit:'أ',month:'2026-02',asof:'2026-03-01',completed:'28'})[1],/منجز 1 من 28/));
for(const [name,values] of [['month',{month:'2026-13'}],['monthformat',{month:'2026-2'}],['past',{asof:'2026-10-31'}],['future',{completed:'24'}],['duplicate',{completed:'2,2'}],['negative',{completed:'-1'}],['zero',{completed:'0'}],['fraction',{completed:'1.5'}],['empty-element',{completed:'1,'}],['invalid-asof',{asof:'2026-11-31'}]])test('habit-reject-'+name,()=>assert.throws(()=>run(269,{...defaults(269),...values})));
for(let year=2024;year<=2028;year++)for(let month=1;month<=12;month++){const m=year+'-'+String(month).padStart(2,'0'),days=new Date(Date.UTC(year,month,0)).getUTCDate();test('habit-calendar-all-'+m,()=>{const result=run(269,{habit:'أ',month:m,asof:m+'-'+days,completed:Array.from({length:days},(_,i)=>i+1).join(',')});assert.ok(result[1].includes(`منجز ${days} من ${days}`));assert.ok(result[2].includes(`الشهر ${days} أيام`));});}

test('quotes-complete-a-cheaper',()=>assert.ok(run(408,defaults(408)).at(-2).includes('عرض أ')));
test('quotes-incomplete-excluded',()=>assert.ok(run(408,defaults(408)).some(v=>v.includes('عرض ج: مستبعد'))));
test('quotes-cost-extras',()=>assert.ok(run(408,defaults(408)).some(v=>v.includes('٤٢٠٫٠٠'))));
test('quotes-extra-scope-excluded',()=>assert.ok(run(408,{...defaults(408),quotes:defaults(408).quotes+'\nعرض أ | إضافي | 1'}).some(v=>v.includes('عرض أ: مستبعد'))));
test('quotes-fees-not-zero-invented',()=>assert.ok(run(408,{...defaults(408),extras:'عرض أ | 0\nعرض ج | 0'}).some(v=>v.includes('عرض ب: مستبعد'))));
test('quotes-no-comparison-when-only-one',()=>assert.ok(run(408,{...defaults(408),quotes:'عرض أ | تغيير حنفية | 100\nعرض ب | تغيير حنفية | 100',extras:'عرض أ | 0\nعرض ب | 0'}).at(-2).includes('لا يوجد عرضان')));
for(const [name,values] of [['duplicate-scope',{scope:'أ\nأ'}],['duplicate-item',{quotes:defaults(408).quotes+'\nعرض أ | تركيب فلتر | 0'}],['unknown-extra',{extras:defaults(408).extras+'\nغريب | 0'}],['negative',{quotes:defaults(408).quotes.replace('250','-1')}],['one-offer',{quotes:'عرض أ | تغيير حنفية | 1'}]])test('quotes-reject-'+name,()=>assert.throws(()=>run(408,{...defaults(408),...values})));
test('warranty-today',()=>assert.match(run(419,defaults(419))[0],/تاريخ الانتهاء اليوم/));
test('warranty-expired',()=>assert.match(run(419,{asof:'2026-11-24',devices:'أ | 2024-11-23 | 2026-11-23 | 12345'})[0],/انتهى منذ 1/));
test('warranty-future',()=>assert.match(run(419,{asof:'2026-11-24',devices:'أ | 2027-11-23 | 2028-11-23 | 12345'})[0],/لم يبدأ/));
test('warranty-leap-day',()=>assert.match(run(419,{asof:'2028-02-28',devices:'أ | 2027-01-01 | 2028-03-01 | 12345'})[0],/بعد 2 يومًا/));
for(const [name,devices] of [['reverse','أ | 2027-01-01 | 2026-01-01 | 12345'],['invalid-date','أ | 2026-02-30 | 2027-01-01 | 12345'],['phone-url','أ | 2026-01-01 | 2027-01-01 | https://test.invalid'],['blank-phone','أ | 2026-01-01 | 2027-01-01 | '],['duplicate','أ | 2026-01-01 | 2027-01-01 | 12345\nأ | 2026-01-01 | 2027-01-01 | 12345']])test('warranty-reject-'+name,()=>assert.throws(()=>run(419,{asof:'2026-11-24',devices})));
test('energy-kwh',()=>assert.match(run(425,defaults(425)).at(-2),/٤٠٫٨٠/));
test('energy-cost',()=>assert.match(run(425,defaults(425)).at(-2),/٦١٫٢٠/));
test('energy-zero-hours',()=>assert.match(run(425,{appliances:'أ | 1 | 100 | 0 | 30',tariff:'2',fixed:'5'}).at(-2),/= ٥٫٠٠/));
test('energy-1000w-one-hour',()=>assert.match(run(425,{appliances:'أ | 1 | 1000 | 1 | 1',tariff:'2',fixed:'5'}).at(-2),/= ٧٫٠٠/));
for(const [name,appliances] of [['overhours','أ | 1 | 100 | 25 | 30'],['overdays','أ | 1 | 100 | 1 | 32'],['zerodays','أ | 1 | 100 | 1 | 0'],['zero-count','أ | 0 | 100 | 1 | 30'],['fraction-count','أ | 1.5 | 100 | 1 | 30'],['negative-watts','أ | 1 | -1 | 1 | 30']])test('energy-reject-'+name,()=>assert.throws(()=>run(425,{appliances,tariff:'2',fixed:'5'})));

test('bill-difference150',()=>assert.match(run(423,defaults(423))[1],/فرق الفاتورة ١٥٠٫٠٠/));
test('bill-quantity75-residual75',()=>{const r=run(423,defaults(423))[2];assert.equal((r.match(/٧٥٫٠٠/g)||[]).length,2);assert.match(r,/مجموعهما ١٥٠٫٠٠/)});
test('bill-decrease-negative',()=>assert.match(run(423,{...defaults(423),current:'2026-11 | 100 | 100'})[1],/-٢٠٠٫٠٠/));
for(const [name,values] of [['duplicate',{history:'2026-08 | 1 | 1\n2026-08 | 1 | 1'}],['future',{history:'2026-12 | 1 | 1\n2026-08 | 1 | 1'}],['current-many',{current:'2026-11 | 1 | 1\n2026-12 | 1 | 1'}],['zero',{current:'2026-11 | 0 | 1'}],['badmonth',{current:'2026-13 | 1 | 1'}],['one',{history:'2026-08 | 1 | 1'}]])test('bill-reject-'+name,()=>assert.throws(()=>run(423,{...defaults(423),...values})));
test('meter-equal-residual',()=>{const r=run(439,defaults(439));assert.match(r[1],/٧٢٥٫٠٠/);assert.match(r[2],/٨٧٥٫٠٠/);assert.match(r[3],/١٬٦٠٠٫٠٠/)});
test('meter-proportional',()=>assert.match(run(439,{...defaults(439),residual:'نسبي'})[1],/٧١٦٫٦٧/));
test('meter-zero-submeters-equal-valid',()=>assert.match(run(439,{...defaults(439),homes:'أ | 0\nب | 0'})[1],/٨٠٠٫٠٠/));
test('meter-zero-bill',()=>assert.match(run(439,{...defaults(439),fixed:'0',variable:'0'})[1],/٠٫٠٠/));
test('meter-cent-remainder-conserved',()=>{const r=run(439,{main:'3',variable:'0.01',fixed:'0.01',homes:'أ | 1\nب | 1\nج | 1',residual:'متساوي'});assert.match(r[1],/٠٫٠١/);assert.match(r[2],/٠٫٠١/);assert.match(r[3],/٠٫٠٠/);assert.match(r[4],/٠٫٠٢/)});
for(const [name,values] of [['over',{main:'1'}],['zero-main',{main:'0'}],['duplicate',{homes:'أ | 1\nأ | 1'}],['one',{homes:'أ | 1'}],['ratio-zero',{homes:'أ | 0\nب | 0',residual:'نسبي'}],['unknownmode',{residual:'عادل'}],['precision',{variable:'1.001'}]])test('meter-reject-'+name,()=>assert.throws(()=>run(439,{...defaults(439),...values})));

test('auction-lowest-wins',()=>assert.ok(run(340,defaults(340)).some(v=>v.includes('المواعين: فرد ب مقابل 4'))));
test('auction-tie-unassigned',()=>assert.ok(run(340,defaults(340)).some(v=>v.includes('ترتيب المدخل: تعادل'))));
test('auction-no-bid-unassigned',()=>assert.ok(run(340,defaults(340)).some(v=>v.includes('القمامة: بلا عرض'))));
test('auction-potential-only',()=>assert.ok(run(340,defaults(340)).some(v=>v.includes('فرد ب: 1 مهام مسندة، 4 نقاط محتملة'))));
test('auction-zero-valid',()=>assert.ok(run(340,{tasks:'أ',bids:'ب | أ | 0'}).some(v=>v.includes('مقابل 0 نقاط'))));
test('auction-multiple-tasks-summed',()=>assert.ok(run(340,{tasks:'أ\nب',bids:'ج | أ | 2\nج | ب | 3'}).some(v=>v.includes('2 مهام مسندة، 5 نقاط'))));
for(const [name,values] of [['duplicate-task',{tasks:'أ\nأ'}],['unknown-task',{bids:'أ | غريب | 1'}],['duplicate-bid',{bids:'أ | المواعين | 1\nأ | المواعين | 2'}],['negative',{bids:'أ | المواعين | -1'}],['fraction',{bids:'أ | المواعين | 1.5'}],['over',{bids:'أ | المواعين | 1000001'}]])test('auction-reject-'+name,()=>assert.throws(()=>run(340,{...defaults(340),...values})));
test('time-median-17point5',()=>assert.match(run(334,defaults(334))[0],/وسيط الزمن ١٧٫٥٠/));
test('time-ratio-1point75',()=>assert.match(run(334,defaults(334))[0],/إلى المقدر ١٫٧٥/));
test('time-total53',()=>assert.match(run(334,defaults(334)).at(-2),/فعلي ٥٣٫٠٠/));
test('time-odd-median',()=>assert.match(run(334,{records:'أ | 10 | 5\nأ | 10 | 1\nأ | 10 | 100'})[0],/وسيط الزمن ٥٫٠٠/));
test('time-zero-actual',()=>assert.match(run(334,{records:'أ | 10 | 0'})[0],/معامل الفعلي إلى المقدر ٠٫٠٠/));
for(const [name,records] of [['zero-plan','أ | 0 | 1'],['negative','أ | 1 | -1'],['over-plan','أ | 1441 | 1'],['over-actual','أ | 1 | 1441'],['missing','أ | 1 | ']])test('time-reject-'+name,()=>assert.throws(()=>run(334,{records})));

test('rotation-first-week',()=>assert.match(run(321,defaults(321))[1],/فرد أ/));
test('rotation-next-week',()=>assert.match(run(321,{...defaults(321),week:'2'})[1],/فرد ب/));
test('rotation-cycle',()=>assert.match(run(321,{...defaults(321),week:'4'})[1],/فرد أ/));
test('rotation-ten-assignments',()=>assert.equal(run(321,defaults(321)).filter(v=>/دقيقة\.$/.test(v)).length,10));
test('rotation-count-balance',()=>{const r=run(321,defaults(321));assert.ok(r.some(v=>v.includes('فرد أ: 4 تنفيذات')));assert.ok(r.some(v=>v.includes('فرد ب: 3 تنفيذات')))});
for(const [name,values] of [['one-person',{people:'أ'}],['duplicate-person',{people:'أ\nأ'}],['week-zero',{week:'0'}],['repeats-over',{tasks:'أ | 8 | 1'}],['zero-minutes',{tasks:'أ | 1 | 0'}],['duplicate-task',{tasks:'أ | 1 | 1\nأ | 1 | 1'}]])test('rotation-reject-'+name,()=>assert.throws(()=>run(321,{...defaults(321),...values})));
test('heavy-all-three',()=>assert.equal(run(358,defaults(358)).filter(v=>v.includes('متبق من السعة')).length,3));
test('heavy-no-two-per-day',()=>assert.match(run(358,{days:'السبت | 1000',tasks:'أ | 1\nب | 1'})[0],/لا يوجد توزيع/));
test('heavy-capacity-infeasible',()=>assert.match(run(358,{days:'السبت | 60\nالأحد | 60',tasks:'أ | 61'})[0],/لا يوجد توزيع/));
test('heavy-skip-small-day',()=>assert.match(run(358,{days:'السبت | 30\nالأحد | 60',tasks:'أ | 50'})[1],/أ، ٥٠٫٠٠/));
test('heavy-one-exact',()=>assert.match(run(358,{days:'السبت | 50',tasks:'أ | 50'})[0],/متبق من السعة ٠٫٠٠/));
for(const [name,values] of [['unknown-day',{days:'غدا | 100'}],['duplicate-day',{days:'السبت | 100\nالسبت | 100'}],['duplicate-task',{tasks:'أ | 1\nأ | 1'}],['zero-time',{tasks:'أ | 0'}],['over-capacity',{days:'السبت | 1441'}]])test('heavy-reject-'+name,()=>assert.throws(()=>run(358,{...defaults(358),...values})));

test('last-latest-not-last-row',()=>assert.match(run(359,{...defaults(359),events:'غسيل الستائر | 2026-11-01\nغسيل الستائر | 2026-10-01'})[0],/2026-11-01/));
test('last-days22',()=>assert.match(run(359,defaults(359))[0],/منذ 22/));
test('last-unknown-not-zero',()=>assert.match(run(359,defaults(359))[2],/لا تنفيذ مسجل/));
test('last-today-zero',()=>assert.match(run(359,{...defaults(359),events:'غسيل الستائر | 2026-11-23'})[0],/منذ 0/));
for(const [name,values] of [['duplicate-task',{tasks:'أ\nأ'}],['unknown-task',{events:'أ | 2026-11-01'}],['future',{events:'غسيل الستائر | 2026-11-24'}],['invalid',{events:'غسيل الستائر | 2026-02-30'}],['duplicate-event',{events:'غسيل الستائر | 2026-11-01\nغسيل الستائر | 2026-11-01'}]])test('last-reject-'+name,()=>assert.throws(()=>run(359,{...defaults(359),...values})));
test('wardrobe-net-plus1',()=>assert.match(run(384,defaults(384))[1],/حالي 7\. متبقي خروج 1/));
test('wardrobe-net-less1',()=>assert.match(run(384,defaults(384))[2],/حالي 3\. لا زيادة/));
test('wardrobe-date-sorted',()=>assert.match(run(384,{initial:'أ | 0',events:'2026-11-02 | أ | خارج | 1\n2026-11-01 | أ | داخل | 1'})[1],/حالي 0/));
test('wardrobe-zero-initial',()=>assert.match(run(384,{initial:'أ | 0',events:'2026-11-01 | أ | داخل | 1'})[1],/حالي 1/));
for(const [name,values] of [['duplicate-initial',{initial:'أ | 1\nأ | 1'}],['unknown',{events:'2026-11-01 | أ | داخل | 1'}],['negative-balance',{events:'2026-11-01 | طرح | خارج | 7'}],['same-day-order',{initial:'أ | 0',events:'2026-11-01 | أ | خارج | 1\n2026-11-01 | أ | داخل | 1'}],['zero-event',{events:'2026-11-01 | طرح | داخل | 0'}],['fraction',{events:'2026-11-01 | طرح | داخل | 1.5'}],['state',{events:'2026-11-01 | طرح | جديد | 1'}]])test('wardrobe-reject-'+name,()=>assert.throws(()=>run(384,{...defaults(384),...values})));

test('prep-backwards-same-day',()=>assert.ok(run(63,defaults(63)).some(v=>v.includes('2026-11-27 16:15'))));
test('prep-two-days',()=>assert.ok(run(63,defaults(63)).some(v=>v.includes('2026-11-25 17:30'))));
test('prep-order-preserved',()=>{const r=run(63,defaults(63));assert.ok(r.findIndex(v=>v.startsWith('تجهيز صنف أ'))<r.findIndex(v=>v.startsWith('تجهيز صنف ب')))});
test('prep-year-rollover',()=>assert.ok(run(63,{serve:'2027-01-01 12:00',buffer:'0',tasks:'أ | 60 | 2'}).some(v=>v.includes('2026-12-30 11:00'))));
for(const [name,values] of [['overflow',{serve:'2026-11-27 00:30',buffer:'15',tasks:'أ | 30 | 0'}],['badtime',{serve:'2026-11-27 24:00'}],['baddate',{serve:'2026-02-30 12:00'}],['badformat',{serve:'2026-11-27T12:00'}],['overdays',{tasks:'أ | 30 | 3'}],['duplicate',{tasks:'أ | 30 | 0\nأ | 30 | 1'}],['zerominutes',{tasks:'أ | 0 | 0'}]])test('prep-reject-'+name,()=>assert.throws(()=>run(63,{...defaults(63),...values})));
test('guest-repeat-warning',()=>assert.match(run(66,defaults(66))[0],/تحذير تكرار/));
test('guest-not-yet',()=>assert.match(run(66,defaults(66))[2],/لم يثبت/));
test('guest-cancelled-not-counted',()=>assert.doesNotMatch(run(66,{people:'أ',events:'2026-11-01 | أ | ملغي\n2026-11-02 | أ | مؤكد'})[0],/تحذير تكرار/));
test('guest-cancelled-still-in-history',()=>assert.ok(run(66,{people:'أ',events:'2026-11-01 | أ | ملغي'}).some(v=>v.includes('2026-11-01: أ، ملغي'))));
for(const [name,values] of [['duplicate-people',{people:'أ\nأ'}],['duplicate-event',{events:'2026-11-01 | بيت أ | مخطط\n2026-11-01 | بيت أ | مؤكد'}],['unknown',{events:'2026-11-01 | أ | مخطط'}],['state',{events:'2026-11-01 | بيت أ | اتبعت'}],['date',{events:'2026-11-31 | بيت أ | مخطط'}]])test('guest-reject-'+name,()=>assert.throws(()=>run(66,{...defaults(66),...values})));

test('conversion-cup-grams-scaled',()=>assert.match(run(24,defaults(24))[0],/٥٧٦٫٠٠ جرام/));
test('conversion-volume-no-density',()=>assert.match(run(24,{...defaults(24),from:'ملعقة كبيرة',to:'ملعقة صغيرة',amount:'1',original:'1',target:'1',density:''})[0],/٣٫٠٠ ملعقة صغيرة/));
test('conversion-grams-volume',()=>assert.match(run(24,{...defaults(24),from:'جرام',to:'مل',amount:'120',original:'1',target:'1',density:'0.6'})[0],/٢٠٠٫٠٠ مل/));
test('conversion-grams-same-no-density',()=>assert.match(run(24,{...defaults(24),from:'جرام',to:'جرام',density:''})[0],/٤٫٠٠ جرام/));
test('conversion-custom-cup',()=>assert.match(run(24,{...defaults(24),from:'كوب',to:'مل',amount:'1',original:'1',target:'1',cup:'250'})[0],/٢٥٠٫٠٠ مل/));
test('conversion-zero-quantity',()=>assert.match(run(24,{...defaults(24),amount:'0'})[0],/٠٫٠٠ جرام/));
for(const [name,values] of [['unit',{from:'كيلو'}],['density-zero',{density:'0'}],['density-missing',{density:''}],['zero-portions',{original:'0'}],['negative',{amount:'-1'}],['cup-over',{cup:'2001'}]])test('conversion-reject-'+name,()=>assert.throws(()=>run(24,{...defaults(24),...values})));
test('menu-three-distinct',()=>{const r=run(78,defaults(78)).filter(v=>/^قائمة /.test(v));assert.equal(r.length,3);assert.equal(new Set(r).size,3)});
test('menu-best-total290',()=>assert.match(run(78,defaults(78))[1],/٢٩٠٫٠٠/));
test('menu-no-budget',()=>assert.ok(run(78,{...defaults(78),budget:'0'}).some(v=>v.includes('لا قائمة كاملة'))));
test('menu-one-not-three-fake',()=>assert.ok(run(78,{...defaults(78),dishes:'رئيسي | أ | 1\nجانبي | ب | 1\nسلطة | ج | 1'}).some(v=>v.includes('وجدنا 1 فقط'))));
for(const [name,values] of [['duplicate',{dishes:'رئيسي | أ | 1\nجانبي | أ | 1\nسلطة | ج | 1'}],['missing-kind',{dishes:'رئيسي | أ | 1\nجانبي | ب | 1'}],['unknown-kind',{dishes:'حلو | أ | 1'}],['zero-guests',{guests:'0'}],['fraction-guests',{guests:'1.5'}],['negative-cost',{dishes:'رئيسي | أ | -1\nجانبي | ب | 1\nسلطة | ج | 1'}]])test('menu-reject-'+name,()=>assert.throws(()=>run(78,{...defaults(78),...values})));

test('yarn-base320',()=>assert.match(run(706,defaults(706)).at(-3),/الأساسي ٣٢٠٫٠٠/));
test('yarn-target352',()=>assert.match(run(706,defaults(706)).at(-3),/الاحتياط ٣٥٢٫٠٠/));
test('yarn-four-balls',()=>assert.match(run(706,defaults(706)).at(-2),/تحتاجين 4 لفات/));
test('yarn-stock-enough',()=>assert.match(run(706,{...defaults(706),stock:'400'}).at(-2),/تحتاجين 0 لفات/));
test('yarn-exact-one-ball',()=>assert.match(run(706,{...defaults(706),panels:'أ | 10 | 10 | 20',overage:'0',stock:'0'}).at(-2),/تحتاجين 1 لفات/));
for(const [name,values] of [['zero-sample',{samplewidth:'0'}],['zero-weight',{samplegrams:'0'}],['zero-ball',{ballgrams:'0'}],['overage',{overage:'101'}],['fraction-count',{panels:'أ | 10 | 10 | 1.5'}],['negative-stock',{stock:'-1'}]])test('yarn-reject-'+name,()=>assert.throws(()=>run(706,{...defaults(706),...values})));
test('hourly-contribution330',()=>assert.match(run(720,defaults(720))[0],/٣٣٠٫٠٠/));
test('hourly-all-time5point5',()=>assert.match(run(720,defaults(720))[1],/٥٫٥٠ ساعة/));
test('hourly-60-real-not-hour-average',()=>assert.match(run(720,defaults(720))[1],/محسوبة ٦٠٫٠٠/));
test('hourly-negative',()=>assert.match(run(720,{pieces:'أ | x | 0 | 100 | 60 | 0'})[1],/قيمة سالبة/));
test('hourly-zero-revenue-cost',()=>assert.match(run(720,{pieces:'أ | x | 0 | 0 | 0 | 60'})[1],/محسوبة ٠٫٠٠/));
for(const [name,pieces] of [['duplicate','أ | x | 1 | 1 | 1 | 1\nب | x | 1 | 1 | 1 | 1'],['zero-time','أ | x | 1 | 1 | 0 | 0'],['negative-cost','أ | x | 1 | -1 | 1 | 1'],['over-time','أ | x | 1 | 1 | 100001 | 0']])test('hourly-reject-'+name,()=>assert.throws(()=>run(720,{pieces})));

test('reading-remaining504',()=>assert.match(run(801,defaults(801))[0],/متبق 504/));
test('reading-excludes-completed',()=>assert.match(run(801,defaults(801))[1],/صفحات 101 إلى/));
test('reading-last604',()=>assert.ok(run(801,defaults(801)).some(v=>v.includes('إلى 604'))));
test('reading-weekday-only',()=>{const r=run(801,{...defaults(801),start:'2026-11-23',end:'2026-11-29',days:'الجمعة'});assert.match(r[1],/2026-11-27/);assert.equal(r.length,3)});
test('reading-complete',()=>assert.match(run(801,{...defaults(801),completed:'604'})[0],/أنجزتِ/));
test('reading-first-offset',()=>assert.match(run(801,{...defaults(801),first:'50',last:'51',completed:'0',start:'2026-11-23',end:'2026-11-23'})[1],/صفحات 50 إلى 51/));
for(const [name,values] of [['reversed',{first:'5',last:'1'}],['completed-outside',{completed:'999'}],['endbefore',{end:'2026-11-01'}],['no-selected-day',{start:'2026-11-23',end:'2026-11-23',days:'الجمعة'}],['duplicate-days',{days:'الجمعة،الجمعة'}],['bad-day',{days:'غدا'}]])test('reading-reject-'+name,()=>assert.throws(()=>run(801,{...defaults(801),...values})));
test('spaced-oldest-before-new',()=>{const r=run(820,defaults(820));assert.match(r[1],/وحدة أ/);assert.match(r[1],/وحدة ج/)});
test('spaced-every-two-days',()=>{const r=run(820,{start:'2026-11-24',horizon:'5',capacity:'1',records:'أ | جديد | 2'});assert.match(r[1],/أ \(جديد/);assert.match(r[2],/لا وحدات/);assert.match(r[3],/أ \(مراجعة/);assert.match(r[5],/أ \(مراجعة/)});
test('spaced-backlog-visible',()=>assert.match(run(820,{start:'2026-11-24',horizon:'1',capacity:'1',records:'أ | جديد | 2\nب | جديد | 2'})[1],/متبقي 1 وحدات/));
test('spaced-backlog-final',()=>assert.match(run(820,{start:'2026-11-24',horizon:'1',capacity:'1',records:'أ | جديد | 2\nب | جديد | 2'}).at(-2),/متبقي 1/));
test('spaced-last-review-not-immediately-due',()=>assert.match(run(820,{start:'2026-11-24',horizon:'1',capacity:'1',records:'أ | 2026-11-24 | 2'})[1],/لا وحدات/));
for(const [name,values] of [['zero-interval',{records:'أ | جديد | 0'}],['future-last',{records:'أ | 2026-11-25 | 2'}],['duplicate',{records:'أ | جديد | 2\nأ | جديد | 3'}],['bad-date',{records:'أ | 2026-02-30 | 2'}],['zero-capacity',{capacity:'0'}],['overhorizon',{horizon:'61'}]])test('spaced-reject-'+name,()=>assert.throws(()=>run(820,{...defaults(820),...values})));

test('emergency-eligibility-and-capacity',()=>{const r=run(336,defaults(336));assert.ok(r.some(v=>v.includes('المدخل: من فرد أ إلى فرد ب')));assert.ok(r.some(v=>v.includes('المواعين: من فرد أ إلى فرد ج')))});
test('emergency-unaffected-unchanged',()=>assert.ok(run(336,defaults(336)).some(v=>v.includes('ترتيب الرف: يبقى مع فرد ب'))));
test('emergency-infeasible-no-partial',()=>{const r=run(336,{...defaults(336),people:'فرد ب | 10\nفرد ج | 10'});assert.ok(r.some(v=>v.includes('لا يوجد توزيع كامل')));assert.ok(!r.some(v=>v.includes(': من فرد أ إلى')))});
test('emergency-no-affected',()=>assert.ok(run(336,{...defaults(336),absent:'فرد آخر'}).some(v=>v.includes('لا مهام مسجلة'))));
test('emergency-backtracking-required',()=>{const r=run(336,{absent:'أ',people:'ب | 6\nج | 4',tasks:'س | أ | 4 | ب،ج\nص | أ | 6 | ب،ج'});assert.ok(r.some(v=>v.includes('س: من أ إلى ج')));assert.ok(r.some(v=>v.includes('ص: من أ إلى ب')))});
for(const [name,values] of [['duplicate-people',{people:'ب | 1\nب | 2'}],['absent-among-alternatives',{people:'فرد أ | 100'}],['unknown-eligible',{tasks:'أ | فرد أ | 1 | مجهول'}],['duplicate-eligible',{tasks:'أ | فرد أ | 1 | فرد ب،فرد ب'}],['duplicate-task',{tasks:'أ | فرد أ | 1 | فرد ب\nأ | فرد أ | 1 | فرد ج'}],['zero-duration',{tasks:'أ | فرد أ | 0 | فرد ب'}],['negative-capacity',{people:'فرد ب | -1'}]])test('emergency-reject-'+name,()=>assert.throws(()=>run(336,{...defaults(336),...values})));
// Exhaustive tiny two-person capacities and two freely eligible tasks: compare feasibility to all4 assignments.
for(let a=0;a<=4;a++)for(let b=0;b<=4;b++)for(let t=1;t<=3;t++)for(let u=1;u<=3;u++)test(`emergency-enumeration-${a}-${b}-${t}-${u}`,()=>{const expected=(t+u<=a)||(t+u<=b)||(t<=a&&u<=b)||(u<=a&&t<=b),r=run(336,{absent:'أ',people:`ب | ${a}\nج | ${b}`,tasks:`س | أ | ${t} | ب،ج\nص | أ | ${u} | ب،ج`});assert.equal(r.some(v=>v.startsWith('س: من')),expected)});

test('weekly-bought-one-of3',()=>assert.match(run(85,defaults(85)).at(-2),/مكتمل 1 من 3/));
test('weekly-template-independent',()=>assert.match(run(85,{template:'أ | 1 | وحدة',current:'[["ب","2","كجم","باق"]]'})[1],/ب: 2 كجم/));
test('weekly-duplicate-lines-visible',()=>assert.equal(run(85,{template:'أ | 1 | وحدة',current:'[["أ","1","وحدة","باق"],["أ","2","وحدة","تم"]]'}).length,5));
for(const [name,values] of [['no-clone',{current:''}],['badjson',{current:'{}'}],['empty',{current:'[]'}],['badshape',{current:'[["أ","1","وحدة"]]'}],['zero',{current:'[["أ","0","وحدة","باق"]]'}],['state',{current:'[["أ","1","وحدة","نعم"]]'}],['number-not-string',{current:'[["أ",1,"وحدة","تم"]]'}],['bad-template',{template:'أ | 0 | وحدة'}]])test('weekly-reject-'+name,()=>assert.throws(()=>run(85,{...defaults(85),...values})));

test('setup-mandatory-preserved',()=>assert.ok(run(99,defaults(99)).some(v=>v.startsWith('☑ ضمن الخطة سرير'))));
test('setup-best18points',()=>assert.match(run(99,defaults(99)).at(-2),/المختار 18/));
test('setup-best-total9200',()=>assert.match(run(99,defaults(99)).at(-2),/٩٬٢٠٠٫٠٠/));
test('setup-required-over-budget-no-optional',()=>{const r=run(99,{...defaults(99),budget:'1'});assert.equal(r.length,2);assert.match(r[1],/لم نحذف/)});
test('setup-tie-cheaper',()=>assert.ok(run(99,{budget:'10',items:'أ | 1 | 8 | اختياري | 5\nب | 1 | 6 | اختياري | 5'}).some(v=>v.startsWith('☑ ضمن الخطة ب'))));
test('setup-count-cost-multiplied',()=>assert.match(run(99,{budget:'10',items:'أ | 2 | 5 | لازم الآن | 1'}).at(-2),/١٠٫٠٠/));
test('setup-zero-cost-optional',()=>assert.match(run(99,{budget:'0',items:'أ | 1 | 0 | اختياري | 5'}).at(-2),/المختار 5/));
for(const [name,values] of [['duplicate',{items:'أ | 1 | 1 | لازم الآن | 1\nأ | 1 | 1 | اختياري | 1'}],['zero-count',{items:'أ | 0 | 1 | لازم الآن | 1'}],['zero-points',{items:'أ | 1 | 1 | اختياري | 0'}],['precision',{budget:'1.001'}],['state',{items:'أ | 1 | 1 | مهم | 1'}]])test('setup-reject-'+name,()=>assert.throws(()=>run(99,{...defaults(99),...values})));
for(const unit of ['__proto__','constructor','toString'])test('conversion-reject-inherited-unit-'+unit,()=>assert.throws(()=>run(24,{...defaults(24),from:unit})));
for(let budget=0;budget<=8;budget++)for(let a=0;a<=4;a++)for(let b=0;b<=4;b++)test(`setup-small-enumeration-${budget}-${a}-${b}`,()=>{const expected=Math.max(0,a<=budget?2:0,b<=budget?3:0,a+b<=budget?5:0),r=run(99,{budget:String(budget),items:`أ | 1 | ${a} | اختياري | 2\nب | 1 | ${b} | اختياري | 3`});assert.ok(r.at(-2).includes(`المختار ${expected}`))});

test('watch-match80',()=>assert.ok(run(95,defaults(95)).some(v=>v.includes('إجماليها ٨٠٫٠٠'))));
test('watch-old-excluded',()=>assert.ok(run(95,defaults(95)).some(v=>v.includes('سعر قديم'))));
test('watch-missing-not-zero',()=>assert.ok(run(95,defaults(95)).some(v=>v.includes('سعر غير مسجل'))));
test('watch-over-budget-visible',()=>assert.ok(run(95,{...defaults(95),budget:'1'}).at(-2).includes('تجاوز')));
test('watch-exact-age-allowed',()=>assert.ok(run(95,{...defaults(95),watch:'أ | 1 | 5 | 5 | 2026-11-16'}).some(v=>v.includes('يطابق الحد'))));
for(const [name,values] of [['future',{watch:'أ | 1 | 5 | 4 | 2026-11-24'}],['half-missing',{watch:'أ | 1 | 5 | ناقص | 2026-11-22'}],['duplicate',{watch:'أ | 1 | 5 | 4 | 2026-11-22\nأ | 1 | 5 | 4 | 2026-11-22'}],['zero-count',{watch:'أ | 0 | 5 | 4 | 2026-11-22'}]])test('watch-reject-'+name,()=>assert.throws(()=>run(95,{...defaults(95),...values})));
test('forgotten-lemons-two',()=>assert.match(run(100,defaults(100))[1],/ليمون: أضيف بعد المشوار 2/));
test('forgotten-current-excluded',()=>assert.ok(run(100,{...defaults(100),current:'ليمون'}).some(v=>v.includes('لا تذكير مطابق'))));
test('forgotten-planned-not-omission',()=>assert.ok(run(100,{...defaults(100),history:'2026-11-01 | أ | مخطط\n2026-11-08 | أ | مخطط',threshold:'1'}).some(v=>v.includes('لا تذكير مطابق'))));
for(const [name,values] of [['duplicate',{history:'2026-11-01 | أ | مخطط\n2026-11-01 | أ | إضافة بعد المشوار'}],['state',{history:'2026-11-01 | أ | نسيت'}],['date',{history:'2026-11-31 | أ | مخطط'}],['zero',{threshold:'0'}]])test('forgotten-reject-'+name,()=>assert.throws(()=>run(100,{...defaults(100),...values})));

test('deliveries-two-batches',()=>assert.match(run(724,defaults(724)).at(-2),/الجاهز 2/));
test('deliveries-common11to12',()=>assert.ok(run(724,defaults(724)).some(v=>v.includes('A1، A2')&&v.includes('11:00 إلى 12:00'))));
test('deliveries-not-ready-excluded',()=>assert.ok(!run(724,defaults(724)).filter(v=>v.startsWith('مجموعة تنسيق')).some(v=>v.includes('A4'))));
test('deliveries-adjacent-touching-common',()=>assert.match(run(724,{deliveries:'A | 2026-11-25 | أ | 10:00 | 11:00 | جاهز\nB | 2026-11-25 | أ | 11:00 | 12:00 | جاهز'}).at(-2),/الجاهز 1/));
test('deliveries-overlap-chain-not-one',()=>assert.match(run(724,{deliveries:'A | 2026-11-25 | أ | 10:00 | 11:00 | جاهز\nB | 2026-11-25 | أ | 10:30 | 12:00 | جاهز\nC | 2026-11-25 | أ | 11:30 | 13:00 | جاهز'}).at(-2),/الجاهز 2/));
test('deliveries-separate-days',()=>assert.match(run(724,{deliveries:'A | 2026-11-25 | أ | 10:00 | 11:00 | جاهز\nB | 2026-11-26 | أ | 10:00 | 11:00 | جاهز'}).at(-2),/الجاهز 2/));
test('deliveries-none-ready',()=>assert.match(run(724,{deliveries:'A | 2026-11-25 | أ | 10:00 | 11:00 | اتسلم'}).at(-2),/الجاهز 0/));
for(const [name,deliveries] of [['overnight','A | 2026-11-25 | أ | 23:00 | 01:00 | جاهز'],['badtime','A | 2026-11-25 | أ | 24:00 | 24:00 | جاهز'],['date','A | 2026-11-31 | أ | 10:00 | 11:00 | جاهز'],['state','A | 2026-11-25 | أ | 10:00 | 11:00 | مرسل'],['duplicate','A | 2026-11-25 | أ | 10:00 | 11:00 | جاهز\nA | 2026-11-26 | أ | 10:00 | 11:00 | جاهز']])test('deliveries-reject-'+name,()=>assert.throws(()=>run(724,{deliveries})));

test('discount-floor136point85',()=>assert.match(run(745,defaults(745))[1],/١٣٦٫٨٥/));
test('discount-max63point15',()=>assert.match(run(745,defaults(745))[2],/٦٣٫١٥/));
test('discount-no-room',()=>assert.match(run(745,{...defaults(745),price:'100'})[2],/لا مساحة/));
test('discount-zero-cost-floor0',()=>assert.match(run(745,{price:'1',cost:'0',fee:'0',fixed:'0',target:'0'})[1],/٠٫٠٠/));
for(const [name,values] of [['fee100',{fee:'100'}],['negative',{cost:'-1'}],['price0',{price:'0'}]])test('discount-reject-'+name,()=>assert.throws(()=>run(745,{...defaults(745),...values})));
test('break-even17batches',()=>assert.ok(run(748,defaults(748)).some(v=>v.includes('17 دفعات'))));
test('break-even-surplus60',()=>assert.ok(run(748,defaults(748)).some(v=>v.includes('فائض بعد الثابت ٦٠٫٠٠'))));
test('break-even-capacity',()=>assert.ok(run(748,{...defaults(748),capacity:'16'}).some(v=>v.includes('يتجاوز السعة'))));
test('break-even-no-positive-contribution',()=>assert.ok(run(748,{fixed:'0',capacity:'0',mix:'أ | 1 | 10 | 11'}).some(v=>v.includes('لا نقطة تعادل'))));
test('break-even-zero-fixed',()=>assert.ok(run(748,{...defaults(748),fixed:'0'}).some(v=>v.includes('0 دفعات'))));
for(const [name,values] of [['duplicate',{mix:'أ | 1 | 2 | 1\nأ | 1 | 2 | 1'}],['zerounits',{mix:'أ | 0 | 2 | 1'}],['fraction',{mix:'أ | 1.5 | 2 | 1'}]])test('break-even-reject-'+name,()=>assert.throws(()=>run(748,{...defaults(748),...values})));
test('gold-pure12point5',()=>assert.match(run(778,defaults(778)).at(-2),/١٢٫٥٠ جرام/));
test('gold-value50000',()=>assert.match(run(778,defaults(778)).at(-2),/٥٠٬٠٠٠٫٠٠/));
test('gold-after49000',()=>assert.match(run(778,defaults(778)).at(-2),/٤٩٬٠٠٠٫٠٠/));
test('gold-24-fullweight',()=>assert.match(run(778,{gold:'أ | 1 | 24',price:'1',deduction:'0'})[0],/١٫٠٠ جرام/));
for(const [name,values] of [['karat',{gold:'أ | 1 | 22'}],['weight0',{gold:'أ | 0 | 18'}],['duplicate',{gold:'أ | 1 | 18\nأ | 1 | 21'}],['discount101',{deduction:'101'}]])test('gold-reject-'+name,()=>assert.throws(()=>run(778,{...defaults(778),...values})));

test('reprice-cost140to160',()=>{const r=run(747,defaults(747))[1];assert.match(r,/السابقة ١٤٠٫٠٠/);assert.match(r,/الجديدة ١٦٠٫٠٠/)});
test('reprice-margin-not-markup',()=>assert.match(run(747,defaults(747))[2],/٢٢٨٫٥٨/));
test('reprice-all-dependent-products',()=>assert.equal(run(747,defaults(747)).filter(v=>v.includes('التكلفة السابقة')).length,2));
test('reprice-unused-visible',()=>assert.ok(run(747,{...defaults(747),materials:defaults(747).materials+'\nزائد | حبة | 1 | 2'}).some(v=>v.includes('غير مستخدمة'))));
for(const [name,values] of [['unknown-material',{recipes:'حقيبة | غريب | 1'}],['unknown-product',{recipes:'غريب | خيط | 1'}],['duplicate-material',{materials:'أ | جرام | 1 | 2\nأ | جرام | 1 | 2'}],['duplicate-recipe',{recipes:defaults(747).recipes+'\nحقيبة | خيط | 1'}],['missing-recipe',{recipes:'حقيبة | خيط | 1'}],['zero-amount',{recipes:'حقيبة | خيط | 0'}],['margin100',{margin:'100'}]])test('reprice-reject-'+name,()=>assert.throws(()=>run(747,{...defaults(747),...values})));
test('product-surplus-ranking',()=>assert.match(run(744,defaults(744))[1],/^صنف أ:/));
test('product-surplus300',()=>assert.match(run(744,defaults(744))[1],/فائض ٣٠٠٫٠٠/));
test('product-zero-sales-undefined-margin',()=>assert.ok(run(744,defaults(744)).some(v=>v.includes('غير معرف لعدم وجود مبيعات')&&v.includes('-٥٠٫٠٠'))));
test('product-total450',()=>assert.match(run(744,defaults(744)).at(-2),/٤٥٠٫٠٠/));
for(const [name,products] of [['duplicate','أ | 1 | 1 | 1 | 1\nأ | 1 | 1 | 1 | 1'],['fraction','أ | 1.5 | 1 | 1 | 1'],['negative','أ | 1 | 1 | -1 | 1'],['missing','أ | 1 | 1 | 1 | ']])test('product-reject-'+name,()=>assert.throws(()=>run(744,{products})));

test('laundry-pending1',()=>assert.match(run(371,defaults(371))[1],/متبق لدى المحل 1/));
test('laundry-cost170',()=>assert.match(run(371,defaults(371))[1],/١٧٠٫٠٠/));
test('laundry-unpaid70',()=>assert.match(run(371,defaults(371))[1],/٧٠٫٠٠/));
test('laundry-overdue1',()=>assert.match(run(371,defaults(371))[1],/منذ 1 يومًا/));
test('laundry-overpaid-review',()=>assert.match(run(371,{...defaults(371),batches:defaults(371).batches.replace('| 100','| 200')})[1],/دفع زائد/));
test('laundry-fullyreceived-not-overdue',()=>assert.match(run(371,{asof:'2026-11-23',batches:'أ | ب | 2026-11-01 | 2026-11-10 | 0',pieces:'أ | قميص | 1 | 10 | 1'})[1],/مستلمة بالكامل/));
for(const [name,values] of [['unknown-batch',{pieces:'مجهول | قميص | 1 | 1 | 0'}],['too-received',{pieces:'A1 | قميص | 1 | 1 | 2'}],['zero-sent',{pieces:'A1 | قميص | 0 | 1 | 0'}],['future-sent',{batches:'A1 | محل | 2026-11-24 | غير محدد | 0'}],['due-before',{batches:'A1 | محل | 2026-11-22 | 2026-11-21 | 0'}],['missing-pieces',{batches:defaults(371).batches+'\nC1 | محل | 2026-11-20 | غير محدد | 0'}]])test('laundry-reject-'+name,()=>assert.throws(()=>run(371,{...defaults(371),...values})));
test('duplicate-prevention-extra2',()=>assert.match(run(382,defaults(382))[2],/2 قطع فوق الفجوة/));
test('duplicate-prevention-temporary-gap',()=>assert.ok(run(382,defaults(382)).some(v=>v.includes('1 قطع سببها الغياب المؤقت'))));
test('duplicate-prevention-unknown-not-zero',()=>assert.match(run(382,{...defaults(382),plan:'غريب | 1 | 1'})[1],/لا نفترض رصيده صفرًا/));
test('duplicate-prevention-zero-stock-explicit',()=>assert.match(run(382,{stock:'أ | 0 | 0 | 0',plan:'أ | 2 | 2'})[1],/فجوة حالية 2/));
for(const [name,values] of [['overlap',{stock:'أ | 1 | 1 | 1'}],['duplicate-stock',{stock:'أ | 1 | 0 | 0\nأ | 1 | 0 | 0'}],['duplicate-plan',{plan:'طرحة سوداء | 1 | 1\nطرحة سوداء | 1 | 1'}],['fraction',{stock:'أ | 1.5 | 0 | 0'}]])test('duplicate-prevention-reject-'+name,()=>assert.throws(()=>run(382,{...defaults(382),...values})));

test('screen-challenge-matched-days',()=>assert.match(run(296,defaults(296))[1],/2 أيام متناظرة، مجموعها 220 ثم 190/));
test('screen-challenge-not-whole-week',()=>assert.match(run(296,defaults(296))[1],/مقارنة جزئية/));
test('screen-challenge-increase',()=>assert.match(run(296,defaults(296))[2],/زيادة 20 دقيقة/));
test('screen-challenge-missing-not-zero',()=>assert.match(run(296,{...defaults(296),logs:'فرد أ | 2026-11-09 | 20'})[1],/لا أيام متناظرة/));
test('screen-challenge-zero-rate',()=>assert.match(run(296,{...defaults(296),logs:'فرد أ | 2026-11-09 | 0\nفرد أ | 2026-11-16 | 10'})[1],/غير معرفة/));
for(const [name,logs] of [['duplicate','فرد أ | 2026-11-09 | 1\nفرد أ | 2026-11-09 | 2'],['too-many','فرد أ | 2026-11-09 | 1441'],['unknown','غريب | 2026-11-09 | 1'],['outside','فرد أ | 2026-11-08 | 1'],['fraction','فرد أ | 2026-11-09 | 1.5']])test('screen-challenge-reject-'+name,()=>assert.throws(()=>run(296,{...defaults(296),logs})));
test('reading-challenge-partial',()=>assert.match(run(308,defaults(308))[1],/1 كتاب مكتمل من هدف 2/));
test('reading-challenge-earned',()=>assert.match(run(308,defaults(308))[4],/تحقق الهدف المسجل/));
test('reading-challenge-outside-month',()=>assert.match(run(308,{...defaults(308),books:'قارئ أ | X | كتاب | 2026-10-10'})[1],/0 كتاب مكتمل/));
test('reading-challenge-unlogged-reader',()=>assert.match(run(308,{...defaults(308),books:'قارئ أ | X | كتاب | باق'})[3],/0 كتاب مكتمل/));
for(const [name,values] of [['duplicate',{books:'قارئ أ | X | كتاب | باق\nقارئ أ | X | كتاب | 2026-11-10'}],['unknown',{books:'غريب | X | كتاب | باق'}],['month',{month:'2026-13'}],['invalid-date',{books:'قارئ أ | X | كتاب | 2026-02-30'}],['zero-target',{goals:'قارئ أ | 0 | قصة'}]])test('reading-challenge-reject-'+name,()=>assert.throws(()=>run(308,{...defaults(308),...values})));

test('queue-first-spans-days',()=>assert.match(run(728,defaults(728))[1],/بدء تقديري 2026-11-24 وانتهاء تقديري 2026-11-25/));
test('queue-second-completes',()=>assert.match(run(728,defaults(728))[2],/انتهاء تقديري 2026-11-26/));
test('queue-last-overflow',()=>assert.match(run(728,defaults(728))[3],/بقي 2 من 5/));
test('queue-no-overtaking',()=>assert.match(run(728,{...defaults(728),queue:'A | 100\nB | 1'})[2],/طلب سابق/));
test('queue-dates-sorted',()=>assert.match(run(728,{...defaults(728),days:'2026-11-25 | 0\n2026-11-24 | 0',queue:'A | 1'})[1],/بدء تقديري 2026-11-24/));
for(const [name,values] of [['duplicate-day',{days:'2026-11-24 | 0\n2026-11-24 | 0'}],['over-cap',{days:'2026-11-24 | 5'}],['zero-cap',{capacity:'0'}],['zero-effort',{queue:'A | 0'}],['duplicate-order',{queue:'A | 1\nA | 1'}]])test('queue-reject-'+name,()=>assert.throws(()=>run(728,{...defaults(728),...values})));
test('driver-week-unpaid40',()=>assert.match(run(738,defaults(738))[1],/٤٠٫٠٠/));
test('driver-week-overpaid5',()=>assert.match(run(738,defaults(738))[2],/زيادة دفع للمراجعة ٥٫٠٠/));
test('driver-week-canceled-fee-included',()=>assert.match(run(738,defaults(738))[2],/١٠٫٠٠/));
for(const [name,values] of [['outside',{trips:'2026-11-30 | T | مندوب أ | مكتمل | 1'}],['duplicate-trip',{trips:'2026-11-23 | T | أ | مكتمل | 1\n2026-11-24 | T | ب | مكتمل | 2'}],['missing-paid',{paid:'مندوب أ | 0'}],['unknown-paid',{paid:'غريب | 0'}],['fractional-cent',{paid:'مندوب أ | 0.001\nمندوب ب | 0'}],['pending',{trips:'2026-11-23 | T | مندوب أ | جاري | 1'}]])test('driver-week-reject-'+name,()=>assert.throws(()=>run(738,{...defaults(738),...values})));

test('care-cost-exemption-reimbursement',()=>assert.match(run(469,defaults(469))[3],/وزن 0، نصيب ٠٫٠٠، دفع ٥٠٫٠٠، يسترد ٥٠٫٠٠/));
test('care-cost-weight-two',()=>assert.match(run(469,defaults(469))[1],/نصيب ١٠٠٫٠٠/));
test('care-cost-weight-one',()=>assert.match(run(469,defaults(469))[2],/عليه ٥٠٫٠٠/));
test('care-cost-settlement',()=>assert.match(run(469,defaults(469))[4],/فرد ب إلى فرد ج مبلغ ٥٠٫٠٠/));
test('care-cost-one-cent-conserved',()=>{const out=run(469,{members:'أ | 1\nب | 1\nج | 1',costs:'X | انتقال | أ | 0.01'});assert.equal(out.filter(s=>s.includes('نصيب ٠٫٠١')).length,1);assert.equal(out.filter(s=>s.includes('نصيب ٠٫٠٠')).length,2);});
for(const [name,v] of [['zero-weights',{members:'أ | 0\nب | 0'}],['unknown-payer',{costs:'X | انتقال | غريب | 1'}],['duplicate-receipt',{costs:'X | انتقال | فرد أ | 1\nX | انتقال | فرد ب | 1'}],['fraction-cent',{costs:'X | انتقال | فرد أ | 1.001'}]])test('care-cost-reject-'+name,()=>assert.throws(()=>run(469,{...defaults(469),...v})));
test('escort-search-backtracks',()=>{const r=run(466,defaults(466));assert.match(r.find(s=>s.startsWith('V1:')),/فرد ب/);assert.match(r.find(s=>s.startsWith('V2:')),/فرد أ/);});
test('escort-no-partial-output',()=>{const r=run(466,{...defaults(466),availability:'فرد أ | 2026-11-24 | 08:00 | 15:00'});assert.equal(r.length,1);assert.match(r[0],/لا توزيع كامل/);});
test('escort-exact-gap-valid',()=>assert.ok(run(466,{buffer:'30',visits:'A | 2026-11-24 | 09:00 | 10:00 | أ\nB | 2026-11-24 | 10:30 | 11:30 | أ',availability:'أ | 2026-11-24 | 08:00 | 12:00'}).length>1));
test('escort-short-gap-invalid',()=>assert.match(run(466,{buffer:'31',visits:'A | 2026-11-24 | 09:00 | 10:00 | أ\nB | 2026-11-24 | 10:30 | 11:30 | أ',availability:'أ | 2026-11-24 | 08:00 | 12:00'})[0],/لا توزيع كامل/));
for(const [name,v] of [['invalid-time',{visits:'A | 2026-11-24 | 25:00 | 26:00 | أ'}],['duplicate-id',{visits:'A | 2026-11-24 | 09:00 | 10:00 | أ\nA | 2026-11-24 | 11:00 | 12:00 | أ'}],['backward',{availability:'أ | 2026-11-24 | 12:00 | 08:00'}]])test('escort-reject-'+name,()=>assert.throws(()=>run(466,{...defaults(466),...v})));

for(let amount=0;amount<=25;amount++)for(let a=0;a<=3;a++)for(let b=0;b<=3;b++){if(a+b===0)continue;test(`care-cost-cent-conservation-${amount}-${a}-${b}`,()=>{const r=run(469,{members:`أ | ${a}\nب | ${b}`,costs:`X | انتقال | أ | ${(amount/100).toFixed(2)}`});const parse=v=>Number(v.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace('٫','.').replace(/٬/g,''));const shares=r.slice(1,3).map(v=>Math.round(parse(v.match(/نصيب ([٠-٩٫٬]+)/)[1])*100));assert.equal(shares[0]+shares[1],amount);if(a===0)assert.equal(shares[0],0);if(b===0)assert.equal(shares[1],0);});}
for(let m1=1;m1<=3;m1++)for(let m2=1;m2<=3;m2++)for(let m3=1;m3<=3;m3++)for(let overlap=0;overlap<=1;overlap++){test(`escort-brute-${m1}-${m2}-${m3}-${overlap}`,()=>{const masks=[m1,m2,m3],start=overlap?[540,570,600]:[540,600,660],end=start.map(v=>v+60),fmt=v=>`${String(Math.floor(v/60)).padStart(2,'0')}:${String(v%60).padStart(2,'0')}`;let feasible=false;for(let choices=0;choices<8;choices++){const assigned=[choices&1,(choices>>1)&1,(choices>>2)&1];let ok=true;for(let i=0;i<3;i++){if(!(masks[i]&(1<<assigned[i])))ok=false;for(let j=0;j<i;j++)if(assigned[i]===assigned[j]&&start[i]<end[j]&&start[j]<end[i])ok=false;}if(ok)feasible=true;}const r=run(466,{buffer:'0',visits:masks.map((m,i)=>`V${i} | 2026-11-24 | ${fmt(start[i])} | ${fmt(end[i])} | ${[m&1?'أ':'',m&2?'ب':''].filter(Boolean).join('،')}`).join('\n'),availability:'أ | 2026-11-24 | 08:00 | 15:00\nب | 2026-11-24 | 08:00 | 15:00'});assert.equal(!r[0].startsWith('لا توزيع'),feasible);});}

test('ad-check-four-classes',()=>assert.match(run(872,defaults(872)).at(-2),/4 فئات/));
test('ad-check-arabic-diacritics',()=>assert.ok(run(872,{ad:'رِبْحٌ سَرِيعٌ'}).some(s=>s.includes('نتيجة بلا جهد'))));
test('ad-check-alef-normalization',()=>assert.ok(run(872,{ad:'آخِر فُرصة'}).some(s=>s.includes('ضغط زمني'))));
test('ad-check-guarantee-arabic-digits',()=>assert.ok(run(872,{ad:'مضمون ١٠٠٪'}).some(s=>s.includes('ضمان مطلق'))));
test('ad-check-normal-text-no-verdict',()=>{const r=run(872,{ad:'كرسي خشب أزرق السعر 100'});assert.match(r.at(-2),/0 فئات/);assert.match(r.at(-2),/لا يثبت سلامة/);});
test('ad-check-negation-not-understood',()=>{const r=run(872,{ad:'ليس هناك ربح سريع'});assert.ok(r.some(s=>s.includes('نتيجة بلا جهد')));assert.match(r.at(-2),/قد تكون منفية/);});
test('ad-check-one-category-not-repeated',()=>assert.equal(run(872,{ad:'ربح سريع بلا مجهود وأنت نايم'}).filter(s=>s.startsWith('نتيجة بلا جهد:')).length,1));
test('ad-check-no-link-fetch',()=>assert.match(run(872,{ad:'https://example.invalid/secret'})[0],/لا يفحص بائعًا أو رابطًا/));
test('ad-check-medical-review-no-advice',()=>assert.ok(run(872,{ad:'علاج نهائي لكل مرض'}).some(s=>s.includes('لا توقفي علاجًا موصوفًا'))));
test('ad-check-bounded-text',()=>assert.throws(()=>run(872,{ad:'أ'.repeat(1001)})));

test('archive-default-two',()=>assert.match(run(869,defaults(869))[0],/المعروض 2/));
test('archive-title-search',()=>assert.match(run(869,{...defaults(869),query:'أول'})[0],/المعروض 1/));
test('archive-note-search',()=>assert.match(run(869,{...defaults(869),query:'مثال فقط'})[0],/المعروض 1/));
test('archive-topic-filter',()=>assert.match(run(869,{...defaults(869),topic:'تعلم'})[0],/المعروض 1/));
test('archive-filters-intersect',()=>assert.match(run(869,{...defaults(869),topic:'تعلم',query:'أول'})[0],/المعروض 0/));
test('archive-empty-valid',()=>assert.match(run(869,{archive:'[]',query:'',topic:'الكل'})[0],/الأرشيف 0/));
for(const url of ['http://example.com','javascript:alert(1)','data:text/html,x','https://user:password@example.com','https://localhost','not a url'])test('archive-reject-url-'+url,()=>assert.throws(()=>run(869,{...defaults(869),archive:JSON.stringify([{title:'أ',topic:'ب',note:'',url}])})));
test('archive-reject-fragment-duplicate',()=>assert.throws(()=>run(869,{...defaults(869),archive:JSON.stringify([{title:'أ',topic:'ب',note:'',url:'https://example.com/a#one'},{title:'ج',topic:'ب',note:'',url:'https://example.com/a#two'}])})));
test('archive-reject-extra-field',()=>assert.throws(()=>run(869,{...defaults(869),archive:'[{"title":"أ","topic":"ب","note":"","url":"https://example.com","extra":1}]'})));
test('archive-reject-unknown-topic',()=>assert.throws(()=>run(869,{...defaults(869),topic:'غير موجود'})));

test('workflow-waits-dependency',()=>assert.ok(run(906,defaults(906)).some(s=>s.includes('تنتظر: B.'))));
test('workflow-ready-after-complete',()=>assert.match(run(906,{...defaults(906),steps:'A | أولى | لا | مكتمل | 2026-11-20 | لا\nB | ثانية | A | لم يبدأ | 2026-11-21 | لا'})[2],/جاهزة للبدء/));
test('workflow-explicit-stop-not-ready',()=>{const r=run(906,{...defaults(906),steps:'A | أولى | لا | متوقف | 2026-11-20 | سبب'});assert.match(r[1],/توقف مصرح به/);assert.match(r[2],/0 جاهزة/);});
for(const [name,steps] of [['cycle','A | أولى | B | لم يبدأ | 2026-11-20 | لا\nB | ثانية | A | لم يبدأ | 2026-11-20 | لا'],['unknown','A | أولى | B | لم يبدأ | 2026-11-20 | لا'],['premature','A | أولى | لا | لم يبدأ | 2026-11-20 | لا\nB | ثانية | A | جاري | 2026-11-20 | لا'],['future','A | أولى | لا | لم يبدأ | 2026-11-24 | لا'],['duplicate','A | أولى | لا | لم يبدأ | 2026-11-20 | لا\nA | ثانية | لا | لم يبدأ | 2026-11-20 | لا']])test('workflow-reject-'+name,()=>assert.throws(()=>run(906,{...defaults(906),steps})));
test('fees-unknown-prevents-enough',()=>assert.ok(run(908,defaults(908)).some(s=>s.includes('لا نستنتج كفاية المال'))));
test('fees-confirmed-total',()=>assert.ok(run(908,defaults(908)).some(s=>s.includes('رسوم مؤكدة ٥٠٠٫٠٠'))));
test('fees-range-548-572',()=>assert.ok(run(908,defaults(908)).some(s=>s.includes('٥٤٨٫٠٠')&&s.includes('٥٧٢٫٠٠'))));
test('fees-insufficient-low',()=>assert.match(run(908,{fees:'أ | 2 | تقديري | 10 | 20',available:'15'}).at(-2),/أقل من الحد الأدنى/));
test('fees-between',()=>assert.match(run(908,{fees:'أ | 2 | تقديري | 10 | 20',available:'30'}).at(-2),/لا الأعلى/));
test('fees-enough',()=>assert.match(run(908,{fees:'أ | 2 | تقديري | 10 | 20',available:'40'}).at(-2),/يغطي الحد الأعلى/));
for(const [name,fees] of [['reversed','أ | 1 | تقديري | 20 | 10'],['not-fixed-confirmed','أ | 1 | مؤكد | 10 | 20'],['unknown-not-zero','أ | 1 | مجهول | 1 | 1'],['fraction-cent','أ | 1 | مؤكد | 0.001 | 0.001'],['zero-qty','أ | 0 | مؤكد | 1 | 1']])test('fees-reject-'+name,()=>assert.throws(()=>run(908,{...defaults(908),fees})));

test('planting-observed-germination',()=>assert.ok(run(970,defaults(970)).some(s=>s.includes('بعد 7 يومًا من البدء'))));
test('planting-two-harvests',()=>assert.ok(run(970,defaults(970)).some(s=>s.startsWith('2 أحداث حصاد'))));
test('planting-absence-not-failure',()=>assert.ok(run(970,defaults(970)).some(s=>s.includes('لا نفترض غيابه فعليًا'))));
test('planting-sorts-first',()=>{const r=run(970,{...defaults(970),events:'P1 | 2026-10-10 | إنبات | ثاني\nP1 | 2026-10-08 | إنبات | أول'});assert.ok(r.some(s=>s.includes('أول إنبات مسجل 2026-10-08')));});
for(const [name,v] of [['unknown',{events:'غريب | 2026-11-01 | ملاحظة | نص'}],['before-start',{events:'P1 | 2026-09-30 | إنبات | نص'}],['future',{events:'P1 | 2026-11-24 | حصاد | نص'}],['duplicate',{events:'P1 | 2026-10-08 | إنبات | نص\nP1 | 2026-10-08 | إنبات | نص'}],['duplicate-planting',{plantings:'P1 | أ | 2026-11-01\nP1 | ب | 2026-11-01'}],['unknown-stage',{events:'P1 | 2026-10-08 | تشخيص | نص'}]])test('planting-reject-'+name,()=>assert.throws(()=>run(970,{...defaults(970),...v})));

test('fault-log-repeat-not-same-diagnosis',()=>assert.ok(run(404,defaults(404)).some(s=>s.includes('2 بلاغات')&&s.includes('لا نستنتج أنه العطل نفسه'))));
test('fault-log-open-age8',()=>assert.ok(run(404,defaults(404)).some(s=>s.includes('مفتوح منذ 8 يومًا'))));
test('fault-log-total700',()=>assert.match(run(404,defaults(404)).at(-1),/٧٠٠٫٠٠/));
for(const [name,faults] of [['duplicate','A | جهاز | عرض | 2026-11-01 | مفتوح | لا | لا | 0\nA | جهاز | عرض | 2026-11-01 | مفتوح | لا | لا | 0'],['open-closed','A | جهاز | عرض | 2026-11-01 | مفتوح | 2026-11-02 | لا | 0'],['repaired-no-date','A | جهاز | عرض | 2026-11-01 | أصلح | لا | لا | 0'],['backward','A | جهاز | عرض | 2026-11-02 | أصلح | 2026-11-01 | لا | 0'],['future','A | جهاز | عرض | 2026-11-24 | مفتوح | لا | لا | 0'],['fraction-cent','A | جهاز | عرض | 2026-11-01 | مفتوح | لا | لا | 0.001']])test('fault-log-reject-'+name,()=>assert.throws(()=>run(404,{...defaults(404),faults})));
test('maintenance-latest-actual-resets',()=>assert.ok(run(403,defaults(403)).some(s=>s.includes('2026-12-01، بعد 8 يومًا'))));
test('maintenance-unknown-not-overdue',()=>assert.ok(run(403,defaults(403)).some(s=>s.includes('مجهول، لا موعد محسوب'))));
test('maintenance-overdue53minus30',()=>assert.ok(run(403,{...defaults(403),completed:''}).some(s=>s.includes('متأخر 23 يومًا'))));
test('maintenance-older-actual-not-reset',()=>assert.ok(run(403,{...defaults(403),completed:'M1 | 2026-09-01'}).some(s=>s.includes('آخر تنفيذ 2026-10-01'))));
test('maintenance-leapyear-days',()=>assert.ok(run(403,{asof:'2028-02-29',tasks:'M | جهاز | إجراء | 1 | 2028-02-28',completed:''}).some(s=>s.includes('الموعد الحسابي 2028-02-29، في تاريخ'))));
for(const [name,v] of [['unknown-ref',{completed:'X | 2026-11-01'}],['future',{completed:'M1 | 2026-11-24'}],['zero-gap',{tasks:'M | جهاز | إجراء | 0 | مجهول'}],['duplicate-event',{completed:'M1 | 2026-11-01\nM1 | 2026-11-01'}]])test('maintenance-reject-'+name,()=>assert.throws(()=>run(403,{...defaults(403),...v})));

test('season-cleaning-complete',()=>assert.ok(run(342,defaults(342)).some(s=>s.includes('D، مراجعة صناديق'))));
test('season-cleaning-dependency-strict',()=>assert.match(run(342,{start:'2026-11-24',weeks:'10',tasks:'A | مهمة أ | 1 | لا\nB | مهمة ب | 1 | A'})[0],/لا خطة كاملة/));
test('season-cleaning-backtrack-pack',()=>assert.ok(run(342,{start:'2026-11-24',weeks:'3\n2',tasks:'A | مهمة أ | 2 | لا\nB | مهمة ب | 3 | لا'}).some(s=>s.includes('B، مهمة ب'))));
for(const [name,v] of [['cycle',{tasks:'A | أ | 1 | B\nB | ب | 1 | A'}],['unknown',{tasks:'A | أ | 1 | B'}],['fraction-hours',{tasks:'A | أ | 1.5 | لا'}],['excess-capacity',{weeks:'41'}]])test('season-cleaning-reject-'+name,()=>assert.throws(()=>run(342,{...defaults(342),...v})));
for(let c1=0;c1<=4;c1++)for(let c2=0;c2<=4;c2++)for(let a=1;a<=3;a++)for(let b=1;b<=3;b++)for(let dependency=0;dependency<=1;dependency++)test(`season-cleaning-enumerated-${c1}-${c2}-${a}-${b}-${dependency}`,()=>{let feasible=false;for(let wa=0;wa<2;wa++)for(let wb=0;wb<2;wb++){const u=[0,0];u[wa]+=a;u[wb]+=b;if(u[0]<=c1&&u[1]<=c2&&(!dependency||wa<wb))feasible=true;}const r=run(342,{start:'2026-11-24',weeks:`${c1}\n${c2}`,tasks:`A | أ | ${a} | لا\nB | ب | ${b} | ${dependency?'A':'لا'}`});assert.equal(!r[0].startsWith('لا خطة'),feasible);});

test('route-minimum45',()=>assert.match(run(900,defaults(900))[0],/45 دقيقة/));
test('route-all-stops-once',()=>assert.equal(run(900,defaults(900)).filter(s=>/^\d+\./.test(s)).length,4));
test('route-missing-not-zero',()=>assert.throws(()=>run(900,{...defaults(900),travel:defaults(900).travel.split('\n').slice(1).join('\n')})));
test('route-no-symmetric-inference',()=>assert.throws(()=>run(900,{...defaults(900),travel:'بيت | سوق | 10'})));
test('route-different-end',()=>assert.match(run(900,{start:'أ',end:'ج',stops:'ب | منطقة',travel:'أ | ب | 5\nأ | ج | 99\nب | ج | 7'})[0],/12 دقيقة/));
test('transport-dominated',()=>assert.match(run(882,defaults(882))[3],/بديل أ/));
test('transport-minima-distinct',()=>{const r=run(882,defaults(882)).at(-2);assert.match(r,/الأقل أجرة: بديل ب/);assert.match(r,/الأقل زمنًا: بديل أ/);});
test('transport-neither-within-both',()=>assert.match(run(882,{...defaults(882),budget:'10'}).at(-2),/لا بديل يحقق/));
test('transport-time-60-equals-limit',()=>assert.match(run(882,defaults(882))[2],/داخل الحدين/));
for(let seed=0;seed<30;seed++)test(`route-exhaustive-${seed}`,()=>{const names=['أ','ب','ج','د'],cost=(i,j)=>((i*17+j*7+seed*11+i*j*seed)%19)+1,travel=[];for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(i!==j)travel.push(`${i===4?'بيت':names[i]} | ${j===4?'بيت':names[j]} | ${cost(i,j)}`);let best=Infinity;function perm(a,p=[]){if(!a.length){let total=cost(4,p[0])+cost(p.at(-1),4);for(let i=1;i<p.length;i++)total+=cost(p[i-1],p[i]);best=Math.min(best,total);return;}for(const n of a)perm(a.filter(v=>v!==n),[...p,n]);}perm([0,1,2,3]);const r=run(900,{start:'بيت',end:'بيت',stops:names.map(n=>`${n} | منطقة`).join('\n'),travel:travel.join('\n')});assert.match(r[0],new RegExp(` ${best} دقيقة`));});

test('car-either-threshold-time-first',()=>assert.match(run(887,defaults(887))[1],/بلغ حد المراجعة/));
test('car-mileage-remains3000',()=>assert.match(run(887,defaults(887))[1],/متبق ٣٬٠٠٠٫٠٠/));
test('car-neither-threshold',()=>assert.match(run(887,defaults(887))[2],/لم يبلغ/));
test('car-exact-mileage-due',()=>assert.match(run(887,{...defaults(887),mileage:'45000'})[2],/بلغ حد المراجعة/));
test('car-papers-not-legal-status',()=>assert.match(run(887,defaults(887))[3],/لا نتحقق من سريان/));
for(const [name,v] of [['backward-mileage',{mileage:'100'}],['future-service',{service:'أ | 100 | 2026-11-24 | 100 | 0'}],['no-threshold',{service:'أ | 100 | 2026-11-20 | 0 | 0'}]])test('car-reject-'+name,()=>assert.throws(()=>run(887,{...defaults(887),...v})));
test('shipment-latest-not-entry-order',()=>{const r=run(894,{...defaults(894),events:defaults(894).events.split('\n').reverse().join('\n')});assert.match(r[1],/تعذر التسليم/);});
test('shipment-window-passed1',()=>assert.match(run(894,defaults(894))[2],/مضت منذ 1 يومًا/));
test('shipment-before-window',()=>assert.match(run(894,defaults(894))[4],/قبل نافذة/));
test('shipment-delivered-not-overdue',()=>assert.match(run(894,{...defaults(894),events:defaults(894).events+'\nP1 | 2026-11-23 | سلمت'})[2],/لا تذكير تأخر/));
for(const [name,v] of [['future-event',{events:'P1 | 2026-11-24 | شحنت'}],['same-day-ambiguous',{events:'P1 | 2026-11-20 | شحنت\nP1 | 2026-11-20 | سلمت'}],['after-terminal',{events:'P1 | 2026-11-20 | سلمت\nP1 | 2026-11-21 | شحنت'}],['unknown',{events:'X | 2026-11-20 | شحنت'}],['missing-event',{events:'P1 | 2026-11-20 | شحنت'}]])test('shipment-reject-'+name,()=>assert.throws(()=>run(894,{...defaults(894),...v})));

test('night-coverage-eight',()=>assert.equal(run(671,defaults(671)).filter(v=>v.startsWith('الفترة ')).length,8));
test('night-cross-midnight',()=>assert.ok(run(671,defaults(671)).some(s=>s.includes('2026-11-24 00:00'))));
test('night-no-partial',()=>{const r=run(671,{...defaults(671),people:'أ | 1 | 8 | 1 | 1\nب | 1 | 8 | 1 | 1'});assert.equal(r.length,1);assert.match(r[0],/لا تغطية كاملة/);});
test('night-zero-capacity-excluded',()=>{const r=run(671,{start:'2026-11-23 22:00',length:'60',blocks:'2',people:'أ | 1 | 2 | 0 | 2\nب | 1 | 2 | 2 | 2'});assert.ok(r.some(s=>s==='أ: 0 فترات، 0 دقيقة، من حد 0 دقيقة وافق عليها.'));});
for(let a=0;a<=4;a++)for(let b=0;b<=4;b++)for(let chain=1;chain<=2;chain++)test(`night-brute-${a}-${b}-${chain}`,()=>{let possible=false;for(let bits=0;bits<16;bits++){let ca=0,cb=0,streak=0,last=-1,ok=true;for(let i=0;i<4;i++){const j=(bits>>i)&1;if(j)cb++;else ca++;streak=j===last?streak+1:1;last=j;if(streak>chain)ok=false;}if(ca<=a&&cb<=b&&ok)possible=true;}const r=run(671,{start:'2026-11-23 22:00',length:'60',blocks:'4',people:`أ | 1 | 4 | ${a} | ${chain}\nب | 1 | 4 | ${b} | ${chain}`});assert.equal(!r[0].startsWith('لا تغطية'),possible);});
for(const [name,v] of [['bad-clock',{start:'2026-11-23 25:00'}],['bad-block',{length:'45'}],['too-long',{blocks:'12',length:'120'}],['bad-availability',{people:'أ | 4 | 1 | 4 | 2\nب | 1 | 8 | 4 | 2'}]])test('night-reject-'+name,()=>assert.throws(()=>run(671,{...defaults(671),...v})));

test('quiz-score3',()=>assert.match(run(306,defaults(306))[1],/3\/3 نقاط/));
test('quiz-score1',()=>assert.match(run(306,defaults(306))[2],/1\/3 نقاط/));
test('quiz-winner-complete',()=>assert.match(run(306,defaults(306))[3],/أعلى مجموع مسجل 3: فريق أ/));
test('quiz-incomplete-no-winner',()=>{const r=run(306,{...defaults(306),answers:'{"أ":{},"ب":{"Q1":1,"Q2":0}}'});assert.match(r[3],/لا إعلان فائز/);assert.match(r[1],/غير المجابة ليست خاطئة/);});
test('quiz-tie',()=>assert.match(run(306,{...defaults(306),answers:'{"أ":{"Q1":1,"Q2":0},"ب":{"Q1":1,"Q2":0}}'})[3],/تعادل/));
for(const [name,answers] of [['unknown-question','{"أ":{"X":0}}'],['out-of-range','{"أ":{"Q1":3}}'],['fraction','{"أ":{"Q1":0.5}}'],['empty-teams','{}'],['array','[]']])test('quiz-reject-'+name,()=>assert.throws(()=>run(306,{...defaults(306),answers})));
test('quiz-reject-duplicate-question',()=>{const q=JSON.parse(defaults(306).questions);assert.throws(()=>run(306,{...defaults(306),questions:JSON.stringify([q[0],q[0]])}));});
test('quiz-prototype-key-safe',()=>{const q=[{id:'__proto__',prompt:'تجربة',options:['أ','ب'],correct:1,points:1}];assert.match(run(306,{questions:JSON.stringify(q),answers:'{"فريق":{"__proto__":1}}'})[1],/1\/1 نقاط/);});

test('worksheet-count',()=>assert.equal(run(316,defaults(316)).filter(v=>v.includes('= ____')).length,12));
test('worksheet-key-hidden',()=>assert.ok(!run(316,defaults(316)).some(v=>v.startsWith('مفتاح الإجابة ظاهر'))));
test('worksheet-key-explicit',()=>assert.ok(run(316,{...defaults(316),key:'نعم'}).some(v=>v.startsWith('مفتاح الإجابة ظاهر'))));
test('worksheet-reproducible',()=>assert.deepEqual(run(316,defaults(316)),run(316,defaults(316))));
test('worksheet-seed-varies',()=>assert.notDeepEqual(run(316,defaults(316)).slice(1,13),run(316,{...defaults(316),seed:'2'}).slice(1,13)));
for(let seed=1;seed<=20;seed++)for(const operation of ['جمع','طرح'])test(`worksheet-range-${seed}-${operation}`,()=>{const rows=run(316,{...defaults(316),seed:String(seed),operation,key:'نعم'}).filter(v=>v.includes('= ____'));const unique=new Set(rows.map(v=>v.replace(/^\d+\. /,'')));assert.equal(unique.size,rows.length);for(const row of rows){const [,a,op,b]=row.match(/^\d+\. (\d+) ([+−]) (\d+)/);const answer=op==='+'?Number(a)+Number(b):Number(a)-Number(b);assert.ok(answer>=0&&answer<=20);}});
for(const [name,v] of [['invalid-operation',{operation:'ضرب'}],['too-many',{count:'21'}],['not-enough-unique',{max:'1',count:'20'}],['zero-seed',{seed:'0'}]])test('worksheet-reject-'+name,()=>assert.throws(()=>run(316,{...defaults(316),...v})));

test('collection-partial50',()=>assert.match(run(723,defaults(723))[1],/متبق ٥٠٫٠٠/));
test('collection-overdue',()=>assert.match(run(723,defaults(723))[1],/بعد الموعد المدخل/));
test('collection-canceled-refund20',()=>assert.match(run(723,defaults(723))[3],/رد مطلوب للمراجعة ٢٠٫٠٠/));
test('collection-no-cross-order-offset',()=>{const r=run(723,{...defaults(723),payments:defaults(723).payments+'\nT5 | A2 | 2026-11-23 | قبض | 150'});assert.ok(r.some(s=>s.includes('متبق بطلباته ٥٠٫٠٠، وزيادة قبض منفصلة ٥٠٫٠٠')));});
test('collection-sorted-dates',()=>assert.deepEqual(run(723,defaults(723)),run(723,{...defaults(723),payments:defaults(723).payments.split('\n').reverse().join('\n')})));
for(const [name,v] of [['refund-before-payment',{payments:'X | A1 | 2026-11-17 | رد | 1'}],['future',{payments:'X | A1 | 2026-11-24 | قبض | 1'}],['unknown-order',{payments:'X | Z | 2026-11-20 | قبض | 1'}],['duplicate',{payments:'X | A1 | 2026-11-20 | قبض | 1\nX | A2 | 2026-11-20 | قبض | 1'}],['fraction-cent',{payments:'X | A1 | 2026-11-20 | قبض | 1.001'}],['canceled-nonzero',{orders:'A1 | أ | 1 | 2026-11-20 | ملغي'}]])test('collection-reject-'+name,()=>assert.throws(()=>run(723,{...defaults(723),...v})));

test('material-order1-covered',()=>assert.match(run(703,defaults(703))[1],/A1: مغطى بالكامل/));
test('material-order2-short',()=>assert.match(run(703,defaults(703))[2],/A2: غير مغطى بالكامل/));
test('material-no-partial-consume',()=>assert.ok(run(703,defaults(703)).some(s=>s.includes('قماش أ:')&&s.includes('متاح لم يخصص ٤.'))));
test('material-overall-shortage200',()=>assert.ok(run(703,defaults(703)).some(s=>s.includes('خيط أ:')&&s.includes('نقص تغطية الكل ٢٠٠'))));
test('material-priority-applied',()=>assert.match(run(703,{...defaults(703),priority:'A2\nA1'})[1],/A2: مغطى بالكامل/));
test('material-milliquantities-exact',()=>assert.match(run(703,{stock:'أ | وحدة | 0.003 | 0 | 0',priority:'X\nY',needs:'X | أ | وحدة | 0.001\nY | أ | وحدة | 0.002'})[2],/مغطى بالكامل/));
for(const [name,v] of [['unit',{needs:'A1 | خيط أ | كجم | 1'}],['reserved',{stock:'خيط أ | جرام | 10 | 8 | 5'}],['duplicate',{needs:'A1 | خيط أ | جرام | 1\nA1 | خيط أ | جرام | 1'}],['unknown',{needs:'Z | خيط أ | جرام | 1'}],['precision',{needs:'A1 | خيط أ | جرام | 0.0001'}]])test('material-reject-'+name,()=>assert.throws(()=>run(703,{...defaults(703),...v})));

test('ship-cost75',()=>assert.match(run(712,defaults(712))[1],/إجمالي ٧٥٫٠٠/));
test('ship-bill2000',()=>assert.match(run(712,defaults(712))[1],/محاسب 2000 جرام/));
test('ship-volume-dominates',()=>assert.match(run(712,{...defaults(712),height:'30'})[1],/محاسب 4000 جرام/));
test('ship-increment-ceiling',()=>assert.match(run(712,{...defaults(712),weight:'2001'})[1],/محاسب 2500 جرام، 2 وحدات/));
test('ship-first-kg-only',()=>assert.match(run(712,{...defaults(712),weight:'1',length:'1',width:'1',height:'1'})[1],/0 وحدات/));
test('ship-exclude-overweight',()=>assert.match(run(712,{...defaults(712),weight:'100000'}).at(-2),/لا عرض داخل/));
test('ship-cheapest60b',()=>assert.match(run(712,defaults(712)).at(-2),/عرض ب، ٧٠٫٠٠/));
for(const [name,v] of [['zero-step',{offers:'أ | 5000 | 0 | 10000 | 50 | 10 | 0'}],['fraction-gram',{weight:'2000.5'}],['fraction-cent',{packing:'10.001'}],['zero-dimension',{length:'0'}]])test('ship-reject-'+name,()=>assert.throws(()=>run(712,{...defaults(712),...v})));
for(let grams=1;grams<=3001;grams+=100)test(`ship-boundary-${grams}`,()=>{const r=run(712,{...defaults(712),length:'1',width:'1',height:'1',weight:String(grams)})[1];const bill=Math.ceil(grams/500)*500;assert.match(r,new RegExp(`محاسب ${bill} جرام`));const extras=Math.max(0,Math.ceil((bill-1000)/1000));assert.match(r,new RegExp(`${extras} وحدات`));});

const cosmetic=(row,asof='2026-11-23')=>run(945,{asof,products:row});
test('cosmetic-default-expired',()=>assert.match(run(945,defaults(945))[1],/2026-07-31.*تجاوز/));
test('cosmetic-unopened-no-pao',()=>assert.match(run(945,defaults(945))[2],/بعد الفتح غير محسوب/));
test('cosmetic-all-unknown',()=>assert.match(run(945,defaults(945))[3],/لا حد تاريخ قابل للحساب/));
test('cosmetic-leap-clamp',()=>assert.match(cosmetic('A | X | مفتوح | 2024-01-31 | 1 | مجهول','2024-02-29')[1],/2024-02-29.*بلغ الحد/));
test('cosmetic-nonleap-clamp',()=>assert.match(cosmetic('A | X | مفتوح | 2025-01-31 | 1 | مجهول')[1],/2025-02-28/));
test('cosmetic-year-wrap',()=>assert.match(cosmetic('A | X | مفتوح | 2025-11-30 | 3 | مجهول')[1],/2026-02-28/));
test('cosmetic-printed-earlier',()=>assert.match(cosmetic('A | X | مفتوح | 2026-01-01 | 12 | 2026-06-01')[1],/الأسبق 2026-06-01/));
test('cosmetic-open-unknown-printed-known',()=>assert.match(cosmetic('A | X | مفتوح | مجهول | 12 | 2026-11-24')[1],/باق 1 يوم.*تاريخ الفتح/));
for(const row of ['A | X | مفتوح | 2026-11-24 | 12 | مجهول','A | X | مفتوح | 2026-02-30 | 12 | مجهول','A | X | مفتوح | 2026-01-02 | 12 | 2026-01-01','A | X | غير مفتوح | مجهول | 12 | مجهول','A | X | مفتوح | 2026-01-01 | 0 | مجهول','A | X | مفتوح | 2026-01-01 | 121 | مجهول','A | X | مفتوح | 2026-01-01 | 1.5 | مجهول','A | X | غير مفتوح | لا | مجهول | 2026-11','A | X | مجهول | لا | مجهول | مجهول','A | X | غير مفتوح | لا | مجهول | مجهول\nA | Y | غير مفتوح | لا | مجهول | مجهول'])test('cosmetic-reject-'+row,()=>assert.throws(()=>cosmetic(row)));
for(let month=1;month<=12;month++)for(const duration of [1,2,6,12,24])test(`cosmetic-calendar-${month}-${duration}`,()=>{const open=`2024-${String(month).padStart(2,'0')}-28`,r=cosmetic(`A | X | مفتوح | ${open} | ${duration} | مجهول`,'2026-12-31');const absolute=2024*12+month-1+duration,expected=`${Math.floor(absolute/12)}-${String(absolute%12+1).padStart(2,'0')}-28`;assert.match(r[1],new RegExp('بعد الفتح '+expected));});
test('cosmetic-small-year',()=>assert.match(cosmetic('A | X | مفتوح | 0099-01-31 | 1 | مجهول','0099-02-28')[1],/0099-02-28.*بلغ الحد/));

test('usage-balance20',()=>assert.match(run(954,defaults(954))[1],/رصيد ٢٠٫٠٠/));
test('usage-rate1',()=>assert.match(run(954,defaults(954))[2],/١٫٠٠.*٣٠٫٠٠٪.*٢٠٫٠٠ يوم/));
test('usage-sort-stable',()=>assert.deepEqual(run(954,{...defaults(954),logs:defaults(954).logs.split('\n').reverse().join('\n')}),run(954,defaults(954))));
test('usage-add-before-spend',()=>assert.match(run(954,{...defaults(954),logs:'A | 2026-11-01 | إضافة | 10\nA | 2026-11-01 | استخدام | 40'})[1],/رصيد ٠٫٠٠/));
test('usage-no-events-product',()=>assert.match(run(954,{...defaults(954),logs:'B | 2026-11-01 | إضافة | 1'})[2],/لا مدة نفاد/));
for(const patch of [{end:'2026-10-31'},{end:'2028-01-01'},{logs:'A | 2026-10-31 | استخدام | 1'},{logs:'C | 2026-11-01 | استخدام | 1'},{logs:'A | 2026-11-01 | استخدام | 31'},{logs:'A | 2026-11-01 | استخدام | 0'},{logs:'A | 2026-11-01 | استخدام | 0.0001'},{logs:'A | 2026-11-01 | نوع | 1'},{products:'A | أ | مل | 1\nA | ب | جرام | 1'}])test('usage-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(954,{...defaults(954),...patch})));
for(let used=1;used<=30;used++)test('usage-conservation-'+used,()=>assert.match(run(954,{...defaults(954),logs:`A | 2026-11-01 | استخدام | ${used}`})[1],new RegExp('رصيد '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(30-used))));
test('usage-milli-visible',()=>assert.match(run(954,{...defaults(954),logs:'A | 2026-11-01 | استخدام | 0.001'})[1],/٠٫٠٠١/));

test('packing-person3not21',()=>assert.match(run(1000,defaults(1000))[1],/طقم يومي: 3/));
test('packing-child-age',()=>assert.match(run(1000,defaults(1000))[2],/نشاط طفل: 1/));
test('packing-adult-no-child',()=>assert.doesNotMatch(run(1000,defaults(1000))[1],/نشاط طفل/));
test('packing-shared-not-times-people',()=>assert.match(run(1000,defaults(1000))[3],/كيس ملابس: 2/));
test('packing-total6',()=>assert.match(run(1000,defaults(1000))[4],/طقم يومي: 6/));
test('packing-city-no-beach',()=>assert.doesNotMatch(run(1000,{...defaults(1000),type:'مدينة'})[4],/منشفة بحر/));
test('packing-no-wash7',()=>assert.match(run(1000,{...defaults(1000),wash:'0'})[1],/طقم يومي: 7/));
test('packing-longwash-capped7',()=>assert.match(run(1000,{...defaults(1000),wash:'60'})[1],/طقم يومي: 7/));
test('packing-per-day',()=>assert.match(run(1000,{...defaults(1000),rules:'كيس | لكل فرد | كل | 0 | 120 | لليوم | 2'})[4],/كيس: 28/));
test('packing-no-rules-match-explicit',()=>assert.match(run(1000,{...defaults(1000),rules:'شيء | لكل فرد | تخييم | 0 | 120 | للرحلة | 1'})[4],/لا شيء/));
for(const patch of [{days:'0'},{days:'61'},{wash:'1.5'},{type:'طيران'},{people:'أ | 121'},{people:'أ | 1\nأ | 2'},{rules:'أ | لكل فرد | كل | 5 | 2 | للرحلة | 1'},{rules:'أ | مشترك | كل | 5 | 12 | للرحلة | 1'},{rules:'أ | لكل فرد | كل | 0 | 120 | للرحلة | 0'}])test('packing-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(1000,{...defaults(1000),...patch})));
for(let d=1;d<=60;d++)test('packing-cycle-'+d,()=>assert.match(run(1000,{...defaults(1000),days:String(d),wash:'3'})[4],new RegExp('طقم يومي: '+2*Math.min(3,d))));

test('price-history-even-median',()=>assert.match(run(48,defaults(48))[1],/وسيط 2 مشاهدات ٤٢٫٥/));
test('price-history-last',()=>assert.match(run(48,defaults(48))[1],/آخر شراء 2026-11-01 بسعر ٤٥/));
test('price-history-lower',()=>assert.match(run(48,defaults(48))[2],/أقل ١٠٫٥٩٪.*٤٥٫٠٠ أقل/));
test('price-history-higher',()=>assert.match(run(48,defaults(48))[4],/أعلى.*مشاهدة واحدة/));
test('price-history-order-independent',()=>assert.deepEqual(run(48,{...defaults(48),history:defaults(48).history.split('\n').reverse().join('\n')}),run(48,defaults(48))));
test('price-history-odd-median',()=>assert.match(run(48,{...defaults(48),history:defaults(48).history+'\nأرز أ | كجم | 2026-09-01 | 1 | 100'})[1],/وسيط 3 مشاهدات ٤٥/));
for(const patch of [{history:'أ | كجم | 2026-11-23 | 1 | 10'},{history:'أ | كجم | 2026-11-24 | 1 | 10'},{history:'أ | كجم | 2026-10-01 | 0 | 10'},{offers:'أرز أ | لتر | 1 | 10'},{offers:'مجهول | كجم | 1 | 10'},{offers:'أرز أ | كجم | 1 | 0'},{history:'أ | كجم | 2026-10-01 | 1 | 10\nأ | لتر | 2026-10-02 | 1 | 10'},{history:'أ | كجم | 2026-10-01 | 1 | 10\nأ | كجم | 2026-10-01 | 1 | 20'}])test('price-history-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(48,{...defaults(48),...patch})));
for(let n=1;n<=20;n++)test('price-history-unit-invariant-'+n,()=>{const r=run(48,{asof:'2026-11-23',history:'أ | كجم | 2026-11-01 | 1 | 10',offers:`أ | كجم | ${n} | ${n*10}`});assert.match(r[2],/مساو ٠٫٠٠٪/);});

test('points-earned5-spent5',()=>assert.match(run(326,defaults(326))[4],/مكتسب 5.*مستبدل 5، رصيد 0/));
test('points-opening2',()=>assert.match(run(326,defaults(326))[6],/افتتاحي 2.*رصيد 2/));
test('points-not-order-people',()=>assert.match(run(326,defaults(326))[0],/لا ترتيب أشخاص/));
test('points-reward-affordable',()=>assert.match(run(326,{...defaults(326),events:'E1 | فرد أ | إكمال | T1 | 1'})[3],/اختيار لعبة \(3\)/));
for(const patch of [{members:'أ | 1.5'},{tasks:'T1 | أ | 0'},{rewards:'R1 | أ | 0'},{events:'E1 | فرد أ | استبدال | R1 | 1'},{events:'E1 | مجهول | إكمال | T1 | 1'},{events:'E1 | فرد أ | إكمال | R1 | 1'},{events:'E1 | فرد أ | إكمال | T1 | 1\nE1 | فرد أ | إكمال | T2 | 2'},{events:'E1 | فرد أ | إكمال | T1 | 1\nE2 | فرد أ | إكمال | T1 | 1'},{events:'E1 | فرد أ | استبدال | R1 | 1\nE2 | فرد أ | إكمال | T1 | 1\nE3 | فرد أ | إكمال | T2 | 1'}])test('points-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(326,{...defaults(326),...patch})));
for(let opening=0;opening<=20;opening++)test('points-conservation-'+opening,()=>{const r=run(326,{...defaults(326),members:`فرد أ | ${opening}`,events:'E1 | فرد أ | إكمال | T1 | 1\nE2 | فرد أ | استبدال | R2 | 1'});assert.match(r[3],new RegExp(`افتتاحي ${opening}، مكتسب 3 من 1 وقائع، مستبدل 3، رصيد ${opening}`));});

test('rotation-previous-excluded',()=>assert.match(run(323,defaults(323))[1],/المواعين الأسبوعية ← فرد ب.*إخراج فرز ← فرد ج/));
test('rotation-dates',()=>assert.match(run(323,defaults(323))[4],/2026-12-15/));
test('rotation-no-partial',()=>assert.match(run(323,{...defaults(323),tasks:'أ | فرد أ | فرد أ'})[1],/لا خطة/));
test('rotation-oneweek-oneeligible',()=>assert.match(run(323,{...defaults(323),weeks:'1',tasks:'أ | فرد أ | لا'})[1],/أ ← فرد أ/));
test('rotation-twoweek-oneeligible-fails',()=>assert.match(run(323,{...defaults(323),tasks:'أ | فرد أ | لا'})[1],/لا خطة/));
for(const patch of [{weeks:'13'},{people:'أ\nأ'},{tasks:'أ | مجهول | لا'},{tasks:'أ | فرد أ،فرد أ | لا'},{tasks:'أ | فرد أ | مجهول'}])test('rotation-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(323,{...defaults(323),...patch})));
for(let a=1;a<=7;a++)for(let b=1;b<=7;b++)test(`rotation-exhaustive-${a}-${b}`,()=>{const names=['أ','ب','ج'],eligible=mask=>names.filter((_,i)=>mask&(1<<i)),A=eligible(a),B=eligible(b);const assignments=[];for(const x of A)for(const y of B)if(x!==y)assignments.push([x,y]);const possible=assignments.some(p=>assignments.some(q=>p.every((v,i)=>v!==q[i])));const r=run(323,{start:'2026-11-24',weeks:'3',people:names.join('\n'),tasks:`م1 | ${A.join('،')} | لا\nم2 | ${B.join('،')} | لا`});assert.equal(!r[1].includes('لا خطة'),possible);if(possible){let previous=null;for(const line of r.slice(1,4)){const match=[...line.matchAll(/← ([أبج])/g)].map(m=>m[1]);assert.equal(new Set(match).size,2);assert.ok(A.includes(match[0])&&B.includes(match[1]));if(previous)assert.ok(match.every((v,i)=>v!==previous[i]));previous=match;}}});
test('rotation-date-overflow',()=>assert.throws(()=>run(323,{...defaults(323),start:'9999-12-31'})));

test('baking-flour-short500',()=>assert.match(run(77,defaults(77))[1],/مطلوب ٢٬٥٠٠ جرام.*نقص ٥٠٠/));
test('baking-no-shortfat',()=>assert.match(run(77,defaults(77))[2],/نقص ٠/));
test('baking-last-partialbatch',()=>assert.match(run(77,defaults(77))[6],/دفعة 3: 1 صواني.*فرن من 110 إلى 135.*165/));
test('baking-time165',()=>assert.match(run(77,defaults(77)).at(-2),/آخر دفعة 165 دقيقة/));
test('baking-ceil-milli',()=>assert.match(run(77,{...defaults(77),base:'3',target:'1',ingredients:'أ | جرام | 1 | 0'})[1],/مطلوب ٠٫٣٣٤/));
for(const patch of [{base:'0'},{capacity:'0'},{target:'101'},{prep:'0'},{bake:'1.5'},{cool:'1441'},{ingredients:'أ | مل | 0 | 1'},{ingredients:'أ | مل | 1 | 0.0001'},{ingredients:'أ | مل | 1 | 0\nأ | مل | 1 | 0'}])test('baking-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(77,{...defaults(77),...patch})));
for(let target=1;target<=30;target++)for(const capacity of [1,2,3,5])test(`baking-pans-${target}-${capacity}`,()=>{const r=run(77,{...defaults(77),target:String(target),capacity:String(capacity)}),rows=r.filter(x=>x.startsWith('دفعة ')),sum=rows.reduce((s,v)=>s+Number(v.match(/: (\d+) صواني/)[1]),0);assert.equal(sum,target);assert.equal(rows.length,Math.ceil(target/capacity));assert.ok(rows.every(v=>Number(v.match(/: (\d+) صواني/)[1])<=capacity));});

test('meals-plan4800',()=>assert.match(run(67,defaults(67)).at(-2),/٤٬٨٠٠٫٠٠.*متاح بعد الخطة ٢٠٠٫٠٠/));
test('meals-partial5',()=>assert.match(run(67,defaults(67))[1],/مجهز غير مثبت التسليم 5.*يوم سابق/));
test('meals-no-carry',()=>assert.match(run(67,defaults(67))[2],/مخطط 40، مجهز 20، تسليم مسجل 0/));
test('meals-future-noexecute',()=>assert.match(run(67,defaults(67))[3],/يوم قادم/));
test('meals-budget-deficit',()=>assert.match(run(67,{...defaults(67),budget:'4000'}).at(-2),/تجاوز ٨٠٠٫٠٠/));
for(const patch of [{days:'2026-11-22 | 0 | 1 | 1'},{days:'2026-11-22 | 1.5 | 1 | 1'},{events:'E1 | 2026-11-24 | تجهيز | 1'},{events:'E1 | 2026-11-22 | تسليم | 1'},{events:'E1 | 2026-11-22 | تجهيز | 51'},{events:'E1 | 2026-11-21 | تجهيز | 1'},{events:'E1 | 2026-11-22 | تجهيز | 1\nE1 | 2026-11-22 | تجهيز | 1'},{budget:'1.001'}])test('meals-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(67,{...defaults(67),...patch})));
for(let prepared=1;prepared<=20;prepared++)for(const delivered of [0,prepared])test(`meals-conserve-${prepared}-${delivered}`,()=>{const events=`E1 | 2026-11-22 | تجهيز | ${prepared}`+(delivered?`\nE2 | 2026-11-22 | تسليم | ${delivered}`:'');const r=run(67,{...defaults(67),events});assert.match(r[1],new RegExp(`متبق للتجهيز ${50-prepared}، مجهز غير مثبت التسليم ${prepared-delivered}`));});

test('house-report-actual-not-assigned',()=>assert.match(run(329,defaults(329))[2],/أنجز بالسجل هذا الأسبوع 2.*معلومة 25، و1 إكمالات وقتها مجهول/));
test('house-report-extra',()=>assert.match(run(329,defaults(329))[1],/هذا الأسبوع 1 منها 1 إضافية/));
test('house-report-missing-not-proof',()=>assert.match(run(329,defaults(329))[6],/لا إكمال مسجل/));
test('house-report-late',()=>assert.match(run(329,defaults(329))[5],/بعد الموعد/));
test('house-report-outside-week',()=>{const r=run(329,{...defaults(329),done:'D1 | P1 | فرد أ | 2026-11-23 | 10 | لا'});assert.match(r[1],/هذا الأسبوع 0/);assert.match(r.at(-2),/خارج أسبوع/);});
for(const patch of [{asof:'2026-11-15'},{planned:'P1 | أ | فرد أ | 2026-11-23 | 1'},{done:'D1 | P1 | فرد أ | 2026-11-24 | 1 | لا'},{done:'D1 | P1 | فرد أ | 2026-11-16 | 0 | لا'},{done:'D1 | مجهول | فرد أ | 2026-11-16 | 1 | لا'},{done:'D1 | إضافي | فرد أ | 2026-11-16 | 1 | لا'},{done:'D1 | P1 | فرد أ | 2026-11-16 | 1 | لا\nD2 | P1 | فرد ب | 2026-11-17 | 1 | لا'},{people:'أ\nأ'}])test('house-report-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(329,{...defaults(329),...patch})));
for(let minutes=1;minutes<=30;minutes++)test('house-report-known-minutes-'+minutes,()=>assert.match(run(329,{...defaults(329),done:`D1 | P1 | فرد ج | 2026-11-16 | ${minutes} | لا`})[3],new RegExp(`معلومة ${minutes}، و0`)));

test('help-gap24',()=>assert.match(run(339,defaults(339))[0],/فجوة.*٢٤٫٠٠ ساعة/));
test('help-cost880',()=>assert.match(run(339,defaults(339))[1],/تكلفة ٨٨٠٫٠٠، تكلفة الساعة.*٥٥٫٠٠/));
test('help-reject-half-coverage',()=>assert.match(run(339,defaults(339)).at(-2),/لا عرض يغطي/));
test('help-eligible-more-budget',()=>assert.match(run(339,{...defaults(339),budget:'2000'}).at(-2),/اشتراك ج/));
test('help-no-gap-no-recommendation',()=>assert.match(run(339,{...defaults(339),internal:'12'}).at(-2),/لا فجوة عددية/));
for(const patch of [{weeks:'0'},{weeks:'54'},{need:'168.01'},{internal:'0.001'},{offers:'أ | 0 | 1 | 1 | 0 | 0'},{offers:'أ | 1 | 0 | 1 | 0 | 0'},{offers:'أ | 1 | 1 | 1.001 | 0 | 0'},{offers:'أ | 1 | 1 | 1 | 0 | 0\nأ | 1 | 1 | 2 | 0 | 0'}])test('help-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(339,{...defaults(339),...patch})));
for(let visits=1;visits<=30;visits++)test('help-fees-'+visits,()=>{const r=run(339,{...defaults(339),offers:`أ | ${visits} | 2 | 10 | 5 | 3`}),expected=new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(visits*13+5);assert.match(r[1],new RegExp('تكلفة '+expected));});

test('literacy-last-not-first',()=>assert.match(run(850,defaults(850))[1],/آخر ملاحظة 2026-11-20: مستقل، السابقة 2026-11-10: بمساعدة/));
test('literacy-separate-skill',()=>assert.match(run(850,defaults(850))[3],/كتابة: بلا ملاحظات/));
test('literacy-summary',()=>assert.match(run(850,defaults(850))[4],/مستقل 1، بمساعدة 1، لم يلاحظ 0، بلا سجل 1/));
test('literacy-order-independent',()=>assert.deepEqual(run(850,{...defaults(850),observations:defaults(850).observations.split('\n').reverse().join('\n')}),run(850,defaults(850))));
test('literacy-unobserved-not-fail',()=>assert.match(run(850,{...defaults(850),observations:'L1 | 2026-11-20 | لم يلاحظ | لا'})[4],/لم يلاحظ 1، بلا سجل 2/));
for(const patch of [{targets:'A | كلمة | قراءة | أ\nA | كلمة | كتابة | أ'},{targets:'A | كلمة | قراءة | أ\nB | كلمة | قراءة | أ'},{targets:'A | رقم | قراءة | 1'},{observations:'L1 | 2026-11-24 | مستقل | لا'},{observations:'A | 2026-11-20 | مستقل | لا'},{observations:'L1 | 2026-11-20 | متأخر | لا'},{observations:'L1 | 2026-11-20 | مستقل | لا\nL1 | 2026-11-20 | بمساعدة | لا'}])test('literacy-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(850,{...defaults(850),...patch})));
for(const first of ['مستقل','بمساعدة','لم يلاحظ'])for(const last of ['مستقل','بمساعدة','لم يلاحظ'])test('literacy-latest-'+first+'-'+last,()=>assert.match(run(850,{...defaults(850),observations:`L1 | 2026-11-20 | ${last} | لا\nL1 | 2026-11-10 | ${first} | لا`})[1],new RegExp(`آخر ملاحظة 2026-11-20: ${last}`)));

test('outage-union180-not210',()=>assert.match(run(413,defaults(413)).at(-3),/١٨٠٫٠٠/));
test('outage-two-components',()=>assert.match(run(413,defaults(413))[0],/إلى 2 فترات/));
test('outage-longest120',()=>assert.match(run(413,defaults(413)).at(-3),/أطول فترة متصلة ١٢٠٫٠٠/));
test('outage-clip',()=>assert.match(run(413,{...defaults(413),events:'N1 | 2026-10-31 23:00 | 2026-11-01 01:00 | عرض'})[1],/60 دقيقة/));
test('outage-adjacent-merged',()=>assert.match(run(413,{...defaults(413),events:'N1 | 2026-11-02 10:00 | 2026-11-02 11:00 | أ\nN2 | 2026-11-02 11:00 | 2026-11-02 12:00 | ب'})[0],/إلى 1 فترات.*0 سجلات تداخلت/));
for(const patch of [{end:'2026-11-01 00:00'},{events:'N1 | 2026-11-02 24:00 | مستمر | أ'},{events:'N1 | 2026-11-02 11:00 | 2026-11-02 10:00 | أ'},{events:'N1 | 2026-11-08 00:00 | مستمر | أ'},{events:'N1 | 2026-10-30 00:00 | 2026-10-31 00:00 | أ'},{events:'N1 | 2026-11-02 10:00 | مستمر | أ\nN1 | 2026-11-02 11:00 | مستمر | ب'}])test('outage-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(413,{...defaults(413),...patch})));
for(let a=0;a<6;a++)for(let b=a+1;b<=6;b++)for(let c=0;c<6;c++)for(let d=c+1;d<=6;d++)test(`outage-union-${a}-${b}-${c}-${d}`,()=>{const t=n=>'2026-11-02 10:'+String(n*5).padStart(2,'0'),events=`A | ${t(a)} | ${t(b)} | أ\nB | ${t(c)} | ${t(d)} | ب`,r=run(413,{...defaults(413),events}),expected=(b-a+d-c-Math.max(0,Math.min(b,d)-Math.max(a,c)))*5;assert.match(r.at(-3),new RegExp('دون تكرار '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(expected)));});

test('flash-pairs3',()=>assert.equal(flashPairs(defaults(860)).length,3));
test('flash-words-notchanged',()=>assert.equal(flashPairs({pairs:'أ | ب\nج | د'})[0].word,'أ'));
for(const pairs of ['أ | ب','أ | ب\nأ | د','أ | ب\nج | ب','أ | \nج | د','أ | ب | ج\nد | هـ',Array.from({length:13},(_,i)=>'أ'+i+' | ب'+i).join('\n'),'أ'.repeat(81)+' | ب\nج | د'])test('flash-reject-'+pairs,()=>assert.throws(()=>flashPairs({pairs})));
for(let n=2;n<=12;n++)test('flash-size-'+n,()=>{const r=flashPairs({pairs:Array.from({length:n},(_,i)=>'كلمة'+i+' | معنى'+i).join('\n')});assert.equal(r.length,n);assert.equal(new Set(r.map(v=>v.id)).size,n);});

test('pet-startup-firstmonth',()=>assert.match(run(974,defaults(974))[1],/2026-11.*دوري ٢٠٠٫٠٠ وتأسيس ٧٠٠٫٠٠.*٩٠٠٫٠٠/));
test('pet-quarter-first2',()=>assert.match(run(974,defaults(974))[2],/2026-12.*٥٠٠٫٠٠/));
test('pet-year-wrap',()=>assert.match(run(974,defaults(974))[3],/2027-01/));
test('pet-total4300',()=>assert.match(run(974,defaults(974)).at(-2),/إجمالي ٤٬٣٠٠٫٠٠/));
test('pet-annual-first12-once',()=>assert.match(run(974,{...defaults(974),recurring:'أ | 1200 | 12 | 12'}).at(-2),/دوري لأول12 شهرًا ١٬٢٠٠٫٠٠/));
for(const patch of [{start:'2026-13'},{start:'9999-01'},{budget:'0.001'},{recurring:'أ | 1 | 0 | 1'},{recurring:'أ | 1 | 1 | 13'},{recurring:'أ | 1 | 1.5 | 1'},{initial:'أ | 1',recurring:'أ | 1 | 1 | 1'}])test('pet-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(974,{...defaults(974),...patch})));
for(let interval=1;interval<=12;interval++)for(let first=1;first<=12;first++)test(`pet-count-${interval}-${first}`,()=>{const r=run(974,{...defaults(974),recurring:`أ | 1 | ${interval} | ${first}`}),count=Math.floor((12-first)/interval)+1;assert.match(r.at(-2),new RegExp('دوري لأول12 شهرًا '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(count)));});

test('trip-personnights-equal6',()=>assert.match(run(998,defaults(998))[1],/أسرة أ ٦٠٠٫٠٠ \(وزن 6\).*أسرة ب ٦٠٠٫٠٠ \(وزن 6\)/));
test('trip-personshares40-60',()=>assert.match(run(998,defaults(998))[2],/أسرة أ ٤٠٫٠٠.*أسرة ب ٦٠٫٠٠/));
test('trip-settlement660',()=>assert.match(run(998,defaults(998)).at(-2),/أسرة ب إلى أسرة أ: ٦٦٠٫٠٠/));
test('trip-cent-conservation',()=>assert.match(run(998,{...defaults(998),costs:'C | س | أسرة أ | 0.01 | أسرة أ،أسرة ب | بالتساوي'})[1],/أسرة أ ٠٫٠١.*أسرة ب ٠٫٠٠.*مجموع ٠٫٠١/));
for(const patch of [{families:'أ | 1 | 2026-12-01 | 2026-12-01'},{families:'أ | 31 | 2026-12-01 | 2026-12-02'},{costs:'C | س | أسرة أ | 1.001 | أسرة أ | بالتساوي'},{costs:'C | س | مجهول | 1 | أسرة أ | بالتساوي'},{costs:'C | س | أسرة أ | 1 | أسرة أ،أسرة أ | بالتساوي'},{costs:'C | س | أسرة أ | 1 | مجهول | بالتساوي'},{costs:'C | س | أسرة أ | 1 | أسرة أ | قاعدة'}])test('trip-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(998,{...defaults(998),...patch})));
for(let cents=0;cents<=100;cents++)test('trip-preserve-cents-'+cents,()=>{const r=run(998,{...defaults(998),costs:`C | س | أسرة أ | ${(cents/100).toFixed(2)} | أسرة أ،أسرة ب | بالتساوي`});const a=Math.ceil(cents/2),b=Math.floor(cents/2),format=v=>new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(v/100);assert.ok(r[1].includes('أسرة أ '+format(a)));assert.ok(r[1].includes('أسرة ب '+format(b)));});

test('mobile-plan140',()=>assert.match(run(431,defaults(431))[1],/بيانات 1 وإضافات دقائق 1.*١٤٠٫٠٠/));
test('mobile-plan-c-excluded',()=>assert.match(run(431,defaults(431))[3],/مستبعد/));
test('mobile-plan-cheapestA',()=>assert.match(run(431,defaults(431)).at(-2),/باقة أ/));
test('mobile-plan-budget-none',()=>assert.match(run(431,{...defaults(431),budget:'100'}).at(-2),/لا باقة/));
test('mobile-no-demand-noadds',()=>assert.match(run(431,{...defaults(431),data:'0',calls:'0'})[1],/بيانات 0 وإضافات دقائق 0/));
for(const patch of [{calls:'0.5'},{data:'1.0001'},{plans:'أ | 1 | 1 | 1 | 0 | 1 | 0 | 0 | 0'},{plans:'أ | 1.001 | 1 | 1 | 0 | 0 | 0 | 0 | 0'},{plans:'أ | 1 | 1 | 1 | 0 | 0 | 1.5 | 1 | 0'}])test('mobile-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(431,{...defaults(431),...patch})));
for(let data=20;data<=40;data++)test('mobile-whole-packs-'+data,()=>assert.match(run(431,{...defaults(431),data:String(data)})[1],new RegExp('إضافات بيانات '+Math.ceil((data-20)/5))));

test('power-plans-all3',()=>assert.equal(run(427,defaults(427)).length,6));
test('power-infeasible-no-partial',()=>{const r=run(427,{limit:'100',jobs:'أ | 101 | 15 | 09:00 | 10:00'});assert.equal(r.length,2);assert.match(r[1],/لا جدول/);});
for(const patch of [{limit:'0'},{jobs:'أ | 10 | 10 | 09:00 | 10:00'},{jobs:'أ | 10 | 15 | 09:01 | 10:00'},{jobs:'أ | 10 | 15 | 23:00 | 01:00'},{jobs:'أ | 10 | 15 | 09:00 | 16:00'},{jobs:'أ | 10 | 15 | 09:00 | 10:00\nأ | 10 | 15 | 09:00 | 10:00'}])test('power-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(427,{...defaults(427),...patch})));
for(let a=1;a<=4;a++)for(let b=1;b<=4;b++)for(let limit=1;limit<=6;limit++)test(`power-brute-${a}-${b}-${limit}`,()=>{let possible=false;for(let x=0;x<=2;x++)for(let y=0;y<=2;y++){const load=Array(4).fill(0);for(let t=x;t<x+2;t++)load[t]+=a;for(let t=y;t<y+2;t++)load[t]+=b;if(Math.max(...load)<=limit)possible=true;}const r=run(427,{limit:String(limit),jobs:`أ | ${a} | 30 | 09:00 | 10:00\nب | ${b} | 30 | 09:00 | 10:00`});assert.equal(r.length>2,possible);});

test('gift-cash300-not800',()=>assert.match(run(614,defaults(614)).at(-3),/رصيد ٣٠٠٫٠٠/));
test('gift-funding-gap200',()=>assert.match(run(614,defaults(614)).at(-3),/نقص تمويل محصل ٢٠٠٫٠٠/));
test('gift-remaining500',()=>assert.match(run(614,defaults(614)).at(-2),/بعد المصروف ٥٠٠٫٠٠/));
test('gift-refund-counted',()=>assert.match(run(614,{...defaults(614),events:'E1 | مساهمة | فرد أ | 600 | أ\nE2 | رد | فرد أ | 100 | ب'}).at(-3),/صافي مقبوض ٥٠٠٫٠٠/));
for(const patch of [{target:'0'},{events:'E1 | مصروف | صندوق | 1 | أ'},{events:'E1 | رد | فرد أ | 1 | أ'},{events:'E1 | مساهمة | مجهول | 1 | أ'},{events:'E1 | مساهمة | فرد أ | 1.001 | أ'},{events:'E1 | مساهمة | فرد أ | 1 | أ\nE1 | مساهمة | فرد ب | 1 | ب'},{events:'E1 | مساهمة | فرد أ | 100 | أ\nE2 | مصروف | صندوق | 100 | ب\nE3 | رد | فرد أ | 1 | ج'}])test('gift-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(614,{...defaults(614),...patch})));
for(let spent=0;spent<=30;spent++)test('gift-conserve-'+spent,()=>{const events='E1 | مساهمة | فرد أ | 30 | أ'+(spent?`\nE2 | مصروف | صندوق | ${spent} | ب`:''),r=run(614,{...defaults(614),events}),expected=new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(30-spent);assert.match(r.at(-3),new RegExp('رصيد '+expected));});

test('contract-weighted66',()=>assert.match(run(417,defaults(417)).at(-2),/٦٦٫٦٧٪/));
test('contract-due1000',()=>assert.match(run(417,defaults(417)).at(-2),/حل موعده وشرطه المسجل ١٬٠٠٠٫٠٠/));
test('contract-unaccepted-blocks',()=>assert.match(run(417,{...defaults(417),stages:defaults(417).stages.replace('مقبول','يحتاج مراجعة')}).at(-2),/حل موعده وشرطه المسجل ٠٫٠٠/));
test('contract-refund-updates',()=>assert.match(run(417,{...defaults(417),payments:defaults(417).payments+'\nP3 | I2 | 2026-11-22 | رد | 100'}).at(-2),/صافي مدفوع ٩٠٠٫٠٠/));
for(const patch of [{stages:'A | أ | 1000 | 99 | مقبول'},{instalments:'I1 | 1 | مقدم | 2026-11-01'},{payments:'P1 | I1 | 2026-11-01 | رد | 1'},{payments:'P1 | I1 | 2026-11-01 | دفع | 501'},{payments:'P1 | I1 | 2026-11-24 | دفع | 1'},{payments:'P1 | I1 | 2026-11-01 | دفع | 1\nP1 | I1 | 2026-11-02 | دفع | 1'}])test('contract-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(417,{...defaults(417),...patch})));
for(let p=0;p<=100;p+=5)test('contract-weight-'+p,()=>{const stages=`A | أ | 1000 | ${p} | لم يراجع\nB | ب | 2000 | ${p} | لم يراجع`,r=run(417,{...defaults(417),stages}),expected=new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(p);assert.match(r.at(-2),new RegExp('المراحل '+expected+'٪'));});

test('prepaid-first-spend70',()=>assert.match(run(426,defaults(426))[1],/نقص مالي محسوب ٧٠٫٠٠/));
test('prepaid-weighted6-5',()=>assert.match(run(426,defaults(426)).at(-3),/متوسط مرجح بالأيام ٦٫٥٠/));
test('prepaid-last-window',()=>assert.match(run(426,{...defaults(426),window:'1'}).at(-3),/متوسط مرجح بالأيام ٦٫٠٠/));
test('prepaid-topup-on-reading-nextperiod',()=>{const r=run(426,{...defaults(426),observations:'2026-11-01 | 100\n2026-11-11 | 50\n2026-11-21 | 100',topups:'T1 | 2026-11-11 | 100'});assert.match(r[1],/شحن صاف ٠٫٠٠/);assert.match(r[2],/شحن صاف ١٠٠٫٠٠/);});
test('prepaid-zero-rate-no-estimate',()=>assert.match(run(426,{...defaults(426),observations:'2026-11-01 | 100\n2026-11-11 | 100',topups:'لا'}).at(-2),/لا مدة رصيد/));
for(const patch of [{window:'13'},{observations:'2026-11-01 | 100'},{observations:'2026-11-01 | 100\n2026-11-01 | 50'},{topups:'T1 | 2026-11-21 | 1'},{topups:'T1 | 2026-10-31 | 1'},{topups:'لا'},{topups:'T1 | 2026-11-05 | 1.001'}])test('prepaid-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(426,{...defaults(426),...patch})));
for(let days=1;days<=20;days++)test('prepaid-timeweight-'+days,()=>{const end=new Date(Date.UTC(2026,10,1+days)).toISOString().slice(0,10),r=run(426,{window:'1',observations:`2026-11-01 | 100\n${end} | 80`,topups:'لا'});assert.match(r.at(-3),new RegExp('متوسط مرجح بالأيام '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(20/days)));});

test('meter-difference250',()=>assert.match(run(421,defaults(421))[2],/فرق ٢٥٠.*31 أيام/));
test('meter-no-readingzero',()=>assert.match(run(421,defaults(421)).at(-2),/لا فرق قابل للحساب/));
test('meter-order-independent',()=>assert.deepEqual(run(421,{...defaults(421),readings:defaults(421).readings.split('\n').reverse().join('\n')}),run(421,defaults(421))));
test('meter-fall-not-rollover',()=>{const r=run(421,{meters:'E1 | وحدة',readings:'E1 | 2026-11-01 | 999\nE1 | 2026-11-02 | 1\nE1 | 2026-11-03 | 3'});assert.match(r[2],/فترة غير قابلة للحساب/);assert.match(r.at(-2),/مجموع فروق 1 فترات.*٢.*عبر 1 أيام/);});
for(const patch of [{readings:'X | 2026-11-01 | 1'},{readings:'E1 | 2026-11-01 | 1\nE1 | 2026-11-01 | 2'},{readings:'E1 | 2026-11-01 | 0.0001'},{meters:'E1 | أ\nE1 | ب'}])test('meter-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(421,{...defaults(421),...patch})));
for(let diff=0;diff<=30;diff++)test('meter-diff-'+diff,()=>assert.match(run(421,{meters:'E1 | وحدة',readings:`E1 | 2026-11-01 | 100\nE1 | 2026-11-11 | ${100+diff}`})[2],new RegExp('فرق '+new Intl.NumberFormat('ar-EG',{maximumFractionDigits:3}).format(diff))));

test('label-energy160',()=>assert.match(run(870,defaults(870))[1],/لكميتك ١٦٠ كيلو سعر حراري، لكل العبوة ١٬٠٠٠/));
test('label-sodium120',()=>assert.match(run(870,defaults(870))[4],/لكميتك ١٢٠ مجم/));
test('label-unknown-notzero',()=>assert.match(run(870,defaults(870))[5],/مجهول.*لا يحسب صفرًا/));
test('label-ml-notgrams',()=>assert.match(run(870,{...defaults(870),unit:'مل'})[0],/لكل ١٠٠ مل/));
for(const patch of [{unit:'كجم'},{basis:'0'},{portion:'251'},{package:'0'},{nutrients:'أ | جرام | 1\nأ | مجم | 2'},{nutrients:'أ | نسبة | 1'},{nutrients:'أ | جرام | 0.0001'}])test('label-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(870,{...defaults(870),...patch})));
for(let portion=1;portion<=50;portion++)test('label-scale-'+portion,()=>assert.match(run(870,{...defaults(870),portion:String(portion)})[1],new RegExp('لكميتك '+new Intl.NumberFormat('ar-EG',{maximumFractionDigits:3}).format(portion*4)+' كيلو سعر حراري')));

test('reduce-top-current',()=>assert.match(run(436,defaults(436)).at(-4),/جهاز أ، جهاز ب، جهاز ج/));
test('reduce-top-savings-not-current',()=>assert.match(run(436,defaults(436)).at(-3),/جهاز أ، جهاز ب، جهاز د/));
test('reduce-total67-5',()=>assert.match(run(436,defaults(436)).at(-2),/وفر افتراضي ٦٧٫٥٠/));
test('reduce-zero-rate',()=>assert.match(run(436,{...defaults(436),rate:'0'}).at(-2),/وفر افتراضي ٠٫٠٠/));
for(const patch of [{days:'367'},{rate:'1001'},{devices:'أ | 1 | 100 | 2 | 3'},{devices:'أ | 0 | 100 | 2 | 1'},{devices:'أ | 1 | 100 | 25 | 1'},{devices:'أ | 1 | 0 | 2 | 1'},{devices:'أ | 1 | 100 | 2 | 1\nأ | 1 | 100 | 2 | 1'}])test('reduce-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(436,{...defaults(436),...patch})));
for(let h=0;h<=24;h++)test('reduce-scenario-'+h,()=>{const r=run(436,{days:'10',rate:'1',devices:`أ | 1 | 1000 | 24 | ${h}`}),expected=new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format((24-h)*10);assert.match(r.at(-2),new RegExp('وفر افتراضي '+expected));});

test('feast-incomplete-excluded',()=>assert.match(run(80,defaults(80))[3],/1 سجلات كمية مكتملة.*حضور 10.*مثال حسابي لـ12 ضيوف: ١٤٫٤.*استبعد 1/));
test('feast-absent-dish-not-zero',()=>assert.match(run(80,defaults(80))[4],/حضور 10.*مثال حسابي لـ12 ضيوف: ٩٦٠/));
test('feast-only-unknown-nocalc',()=>assert.match(run(80,{...defaults(80),dishes:'F1 | أ | جرام | 10 | 0 | 1'}).at(-2),/لا كمية للعزومة القادمة/));
test('feast-weighted-not-mean',()=>assert.match(run(80,{...defaults(80),dishes:'F1 | أ | حصة | 10 | 0 | 0\nF2 | أ | حصة | 40 | 0 | 0'}).at(-2),/حضور 30.*مثال حسابي لـ12 ضيوف: ٢٠/));
for(const patch of [{next:'0'},{dishes:'F1 | أ | جرام | 10 | 9 | 2'},{dishes:'X | أ | جرام | 10 | 0 | 0'},{dishes:'F1 | أ | جرام | 10 | 0 | 0\nF1 | أ | جرام | 10 | 0 | 0'},{dishes:'F1 | أ | جرام | 10 | 0 | 0\nF2 | أ | مل | 10 | 0 | 0'},{feasts:'F1 | 2026-11-01 | 0'}])test('feast-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(80,{...defaults(80),...patch})));
for(let guests=1;guests<=30;guests++)test('feast-extrapolation-'+guests,()=>assert.match(run(80,{...defaults(80),next:String(guests),dishes:'F1 | أ | حصة | 10 | 0 | 0'}).at(-2),new RegExp('ضيوف: '+new Intl.NumberFormat('ar-EG',{maximumFractionDigits:3}).format(guests)+' حصة')));

test('education-shared100-200',()=>assert.match(run(228,defaults(228))[3],/متعلم أ ١٠٠٫٠٠.*متعلم ب ٢٠٠٫٠٠/));
test('education-total1700',()=>assert.match(run(228,defaults(228)).at(-2),/السنة ١٬٧٠٠٫٠٠، مدفوع ١٬٠٥٠٫٠٠/));
test('education-childA1100',()=>assert.match(run(228,defaults(228))[4],/تكلفة منسوبة ١٬١٠٠٫٠٠، مدفوع منسوب ٥٥٠٫٠٠/));
test('education-refund',()=>assert.match(run(228,{...defaults(228),payments:defaults(228).payments+'\nP4 | C1 | 2026-11-01 | رد | 100'}).at(-2),/مدفوع ٩٥٠٫٠٠/));
for(const patch of [{until:'2028-01-01'},{children:'أ\nأ'},{payments:'P1 | C1 | 2026-08-31 | دفع | 1'},{payments:'P1 | C1 | 2026-09-01 | رد | 1'},{payments:'P1 | C1 | 2026-09-01 | دفع | 1001'},{costs:'C1 | مشترك | انتقال | أ | 1 | 0،0'},{costs:'C1 | مشترك | انتقال | أ | 1 | 1'},{costs:'C1 | متعلم أ | مدرسة | أ | 1 | 1،0'}])test('education-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(228,{...defaults(228),...patch})));
for(let cents=1;cents<=30;cents++)test('education-cents-'+cents,()=>{const amount=(cents/100).toFixed(2),r=run(228,{...defaults(228),costs:`C1 | مشترك | انتقال | أ | ${amount} | 1،1`,payments:`P1 | C1 | 2026-09-01 | دفع | ${amount}`}),f=v=>new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(v/100);assert.match(r[1],new RegExp('متعلم أ '+f(Math.ceil(cents/2))));assert.match(r[1],new RegExp('متعلم ب '+f(Math.floor(cents/2))));});

for(let total=1;total<=20;total++)for(let paid=1;paid<=total;paid++)test(`education-partial-rounded-${total}-${paid}`,()=>{const r=run(228,{...defaults(228),children:'أ\nب\nج',costs:`C1 | مشترك | انتقال | أ | ${(total/100).toFixed(2)} | 1،3،3`,payments:`P1 | C1 | 2026-09-01 | دفع | ${(paid/100).toFixed(2)}`});assert.ok(r.every(v=>!v.includes('غير مدفوع -')));});

test('story-words-count',()=>{const t=makeBedtimeStory(defaults(852));assert.equal(t.words,t.paragraphs.join(' ').split(/\s+/).length);assert.equal(t.minutes,Math.ceil(t.words/90));});
test('story-older-longer',()=>assert.ok(makeBedtimeStory({...defaults(852),age:'7'}).words>makeBedtimeStory(defaults(852)).words));
for(const value of ['شجاعة','صدق'])for(const scene of ['حديقة','مكتبة','شرفة'])for(const age of ['4','6','7','10'])test(`story-variant-${value}-${scene}-${age}`,()=>{const t=makeBedtimeStory({...defaults(852),name:'بطل',value,scene,age});assert.ok(t.paragraphs.join(' ').includes('بطل'));assert.ok(!t.paragraphs.join(' ').includes('undefined'));assert.ok(t.words>150);assert.equal(t.paragraphs.length,Number(age)>=7?6:5);});
for(const patch of [{age:'3'},{age:'11'},{age:'6.5'},{speed:'59'},{name:'<اسم>'},{name:'أ'.repeat(21)},{value:'قيمة مجهولة'},{scene:'شارع'}])test('story-reject-'+JSON.stringify(patch),()=>assert.throws(()=>makeBedtimeStory({...defaults(852),...patch})));

test('technician-specialty-filter',()=>assert.ok(run(401,defaults(401)).every(v=>!v.includes('T2'))));
test('technician-unknown-not0',()=>assert.match(run(401,defaults(401))[1],/٢٠٠٫٠٠ من 1 زيارات، 1 تكاليف مجهولة/));
test('technician-latest-date',()=>assert.match(run(401,defaults(401))[1],/أحدث تاريخ 2026-11-01/));
test('technician-all',()=>assert.ok(run(401,{...defaults(401),trade:'الكل'}).some(v=>v.includes('T2'))));
test('technician-unrecorded-no-trust',()=>assert.ok(run(401,{...defaults(401),trade:'الكل',people:defaults(401).people+'\nT3 | نجارة | حي ج'}).some(v=>v.includes('لا زيارات، لا خبرة'))));
test('technician-no-match',()=>assert.match(run(401,{...defaults(401),trade:'مجهول'})[1],/لا أسماء مطابقة/));
for(const patch of [{people:'T1 | أ | ب\nT1 | أ | ج'},{visits:'V1 | X | 2026-11-01 | أ | 1 | لم يراجع'},{visits:'V1 | T1 | 2026-11-01 | أ | 1.001 | لم يراجع'},{visits:'V1 | T1 | 2026-11-01 | أ | 1 | ممتاز'},{visits:'V1 | T1 | 2026-11-01 | أ | 1 | لم يراجع\nV1 | T1 | 2026-11-02 | ب | 1 | لم يراجع'}])test('technician-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(401,{...defaults(401),...patch})));

test('laundry-bin-full',()=>assert.match(run(362,defaults(362))[1],/B1، B3، وزن 5000/));
test('laundry-separate-category',()=>assert.match(run(362,defaults(362))[3],/فئة ب.*B4/));
test('laundry-overflow-explicit',()=>assert.ok(run(362,{...defaults(362),days:'2026-11-24 | 1'}).some(v=>v.includes('باق 2'))));
test('laundry-zero-days-allowed',()=>assert.ok(run(362,{...defaults(362),days:'2026-11-24 | 0'}).some(v=>v.includes('خصص 0، باق 3'))));
for(const patch of [{capacity:'0'},{bags:'B | أ | 5001'},{bags:'B | أ | 1.5'},{bags:'B | أ | 1\nB | ب | 1'},{days:'2026-11-24 | 1\n2026-12-01 | 1'},{days:'2026-11-24 | 1.5'},{days:'2026-11-24 | 1\n2026-11-24 | 1'}])test('laundry-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(362,{...defaults(362),...patch})));
for(let count=1;count<=30;count++)test('laundry-conserve-'+count,()=>{const r=run(362,{capacity:'100',bags:Array.from({length:count},(_,i)=>'B'+i+' | أ | '+((i%7+1)*10)).join('\n'),days:'2026-11-24 | 10\n2026-11-25 | 10\n2026-11-26 | 10'}),rows=r.filter(v=>/دورة \d+:/.test(v)),weights=rows.map(v=>Number(v.match(/وزن (\d+) جرام/)[1]));assert.equal(weights.reduce((a,b)=>a+b,0),Array.from({length:count},(_,i)=>(i%7+1)*10).reduce((a,b)=>a+b,0));assert.ok(weights.every(w=>w<=100));for(let i=0;i<count;i++)assert.equal(rows.filter(v=>new RegExp('(?:مجموعات |، )B'+i+'(?:،|$)').test(v)).length,1);});

test('uniform-example-ready-before-use',()=>assert.ok(run(367,defaults(367)).some(v=>v.includes('متعلم ب، مطلوب 1، متاح استخدم 1، عجز 0'))));
test('uniform-gap-explicit',()=>assert.ok(run(367,{...defaults(367),washes:'لا'}).some(v=>v.includes('متعلم ب، مطلوب 1، متاح استخدم 0، عجز 1'))));
test('uniform-outside-return-pending',()=>assert.ok(run(367,{...defaults(367),washes:'W1 | متعلم أ | 2026-11-24 | 2 | 2026-12-10'}).some(v=>v.includes('ختام متعلم أ: نظيف 0، متسخ 1، قيد العودة 2، إجمالي 3'))));
for(const patch of [{end:'2026-12-08'},{stock:'أ | 1 | 2'},{stock:'أ | 2 | 1.5'},{school:'متعلم أ | 2026-11-24 | 1\nمتعلم أ | 2026-11-24 | 1'},{school:'غير معروف | 2026-11-24 | 1'},{washes:'W | متعلم أ | 2026-11-24 | 3 | 2026-11-25'},{washes:'W | متعلم أ | 2026-11-24 | 1 | 2026-11-24'},{washes:'W | متعلم أ | 2026-11-24 | 1 | 2027-01-01'}])test('uniform-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(367,{...defaults(367),...patch})));
for(let total=1;total<=10;total++)for(let clean=0;clean<=total;clean++)test('uniform-conserve-'+total+'-'+clean,()=>{const r=run(367,{start:'2026-11-24',end:'2026-11-26',stock:'أ | '+total+' | '+clean,school:'أ | 2026-11-26 | 1\nأ | 2026-11-24 | 1\nأ | 2026-11-25 | 1',washes:'لا'});assert.ok(r.includes(`ختام أ: نظيف ${Math.max(0,clean-3)}، متسخ ${total-Math.max(0,clean-3)}، قيد العودة 0، إجمالي ${total}، مجموع العجز عبر الأيام ${Math.max(0,3-clean)}.`));});

test('wardrobe-gap-not-total',()=>assert.ok(run(372,defaults(372)).some(v=>v.includes('هدفك 3، فرق نقص مناسب صالح 1'))));
test('wardrobe-unknown-not-ready',()=>assert.ok(run(372,defaults(372)).some(v=>v.includes('هدفك 2، فرق نقص مناسب صالح 2'))));
test('wardrobe-otherseason-priority',()=>assert.ok(run(372,{...defaults(372),season:'صيف'}).some(v=>v.includes('خارج الموسم 2'))));
test('wardrobe-unplanned-category-no-judgment',()=>assert.ok(run(372,{...defaults(372),items:defaults(372).items+'\nC5 | فرد أ | معطف | كل | مناسب | صالح | 1'}).includes('لا هدف لهذه الفئة، لا نحكم بنقص أو زيادة.')));
for(const patch of [{season:'كل'},{needs:'أ | قميص | 1\nأ | قميص | 2'},{needs:'أ | قميص | 1.5'},{items:'C | غير معروف | بنطال | كل | مناسب | صالح | 1'},{items:'C | فرد أ | بنطال | كل | مناسب | صالح | 0'},{items:'C | فرد أ | بنطال | كل | مجهول | صالح | 1'},{items:'C | فرد أ | بنطال | كل | مناسب | صالح | 1\nC | فرد أ | بنطال | كل | مناسب | صالح | 1'}])test('wardrobe-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(372,{...defaults(372),...patch})));
for(const season of ['صيف','شتاء','انتقالي','كل'])for(const fit of ['مناسب','واسع','ضيق','غير مجرب'])for(const status of ['صالح','إصلاح','مستبعد'])test('wardrobe-exclusive-'+season+fit+status,()=>{const r=run(372,{season:'شتاء',needs:'أ | قميص | 2',items:`C | أ | قميص | ${season} | ${fit} | ${status} | 3`})[1];const values=[...r.matchAll(/(?:مناسب صالح|واسع|ضيق|غير مجرب|إصلاح|مستبعد|خارج الموسم) (\d+)/g)].map(v=>+v[1]);assert.equal(values.length,7);assert.equal(values.reduce((a,b)=>a+b,0),3);const index=season!=='شتاء'&&season!=='كل'?6:status==='مستبعد'?5:status==='إصلاح'?4:fit==='واسع'?1:fit==='ضيق'?2:fit==='غير مجرب'?3:0;assert.equal(values[index],3);});

test('toy-rotation-period-inclusive',()=>assert.ok(run(399,defaults(399)).some(v=>v.includes('2026-11-24 إلى 2026-12-07 شاملًا: عرض مجموعة 1'))));
test('toy-rotation-repeat',()=>assert.ok(run(399,defaults(399)).some(v=>v.includes('2027-01-05 إلى 2027-01-18 شاملًا: عرض مجموعة 1'))));
test('toy-rotation-no-fixed-in-group',()=>assert.ok(run(399,defaults(399)).slice(1,4).every(v=>!v.includes('T7')&&!v.includes('T8'))));
for(const patch of [{groups:'1'},{groups:'7'},{periods:'13'},{groups:'6',toys:'T | أ | ف | تدوير'},{toys:'T | أ | ف | تدوير\nT | ب | ف | تدوير'},{toys:'T | أ | ف | مجهول'}])test('toy-rotation-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(399,{...defaults(399),...patch})));
for(let n=2;n<=30;n++)for(let g=2;g<=Math.min(6,n);g++)test('toy-rotation-conserve-balance-'+n+'-'+g,()=>{const toys=Array.from({length:n},(_,i)=>`T${i} | لعبة${i} | ف${i%3} | تدوير`).join('\n'),r=run(399,{start:'2026-11-24',groups:String(g),periods:'1',toys}),rows=r.slice(1,g+1);for(let i=0;i<n;i++)assert.equal(rows.filter(v=>v.includes('T'+i+' /')).length,1);for(let cat=0;cat<3;cat++){const counts=rows.map(v=>(v.match(new RegExp(' / ف'+cat+'(?:،|\\.)','g'))||[]).length);assert.equal(counts.reduce((a,b)=>a+b,0),Array.from({length:n},(_,i)=>i%3).filter(v=>v===cat).length);assert.ok(Math.max(...counts)-Math.min(...counts)<=1);}assert.ok(rows.every(v=>!v.includes(': 0 ألعاب')));});

const moneyForTest=n=>new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n);
test('dryclean-example-cash-and-time',()=>{const r=run(379,defaults(379));assert.ok(r.some(v=>v.includes(moneyForTest(220))));assert.ok(r.some(v=>v.includes('إجمالي نقدي مباشر '+moneyForTest(172))));assert.ok(r.some(v=>v.includes('إجمالي خطتك مع الوقت '+moneyForTest(187))));});
for(const patch of [{travel:'0.001'},{garments:'G | 1 | 10 | غير معروف'},{allocation:'G1 | B1 | 6\nG2 | دراي | 2'},{allocation:'G1 | B1 | 5\nG2 | B1 | 2'},{allocation:'G1 | X | 5\nG2 | دراي | 2'},{allocation:'G1 | دراي | 5\nG2 | دراي | 2'},{batches:'دراي | 1 | 1 | 1 | 1 | 1'}])test('dryclean-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(379,{...defaults(379),...patch})));
for(let n=1;n<=20;n++)for(let dry=0;dry<=n;dry++)test('dryclean-allocation-'+n+'-'+dry,()=>{const home=n-dry,r=run(379,{travel:'2',hour:'60',garments:`G | ${n} | 10 | بيتي مسموح`,batches:home?'B | 1 | 2 | 3 | 4 | 30':'لا',allocation:[home?`G | B | ${home}`:'',dry?`G | دراي | ${dry}`:''].filter(Boolean).join('\n')}),cash=(home?10:0)+dry*10+(dry?2:0);assert.ok(r.some(v=>v.includes('إجمالي نقدي مباشر '+moneyForTest(cash))));assert.ok(r.some(v=>v.includes('إجمالي خطتك مع الوقت '+moneyForTest(cash+(home?30:0)))));});

test('gathering-count-unique-occasion',()=>assert.ok(run(591,defaults(591)).some(v=>v.includes('أسرة أ: حضور 2، تجمعات بمساهمة مسجلة 2، حلو 2'))));
test('gathering-mostrecent-date',()=>assert.ok(run(591,defaults(591)).some(v=>v.includes('أسرة أ: 2 من 2 تجمعات حضرتها، أحدث حلو 2026-11-01'))));
test('gathering-zero-not-absence',()=>assert.ok(run(591,{...defaults(591),contributions:'لا'}).some(v=>v.includes('لا مساهمات مسجلة لهذا التجمع، لا يعني أن أحدًا لم يساهم'))));
for(const patch of [{asof:'2026-10-01'},{people:'أ\nأ'},{category:'مال'},{gatherings:'F | 2026-11-01 | أسرة أ،أسرة أ'},{contributions:'C | F1 | أسرة ج | حلو | بند'},{contributions:'C | F1 | أسرة أ | مال | بند'},{contributions:'C | F1 | أسرة أ | حلو | بند\nC | F1 | أسرة ب | أكل | بند'}])test('gathering-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(591,{...defaults(591),...patch})));
for(let events=1;events<=12;events++)for(let repeated=1;repeated<=5;repeated++)test('gathering-dedup-'+events+'-'+repeated,()=>{const gatherings=Array.from({length:events},(_,i)=>`F${i} | 2026-11-${String(i+1).padStart(2,'0')} | أ،ب`).join('\n'),contributions=Array.from({length:events*repeated},(_,i)=>`C${i} | F${Math.floor(i/repeated)} | أ | حلو | بند`).join('\n'),r=run(591,{asof:'2026-11-23',people:'أ\nب',gatherings,contributions,category:'حلو'});assert.ok(r.some(v=>v.includes(`أ: حضور ${events}، تجمعات بمساهمة مسجلة ${events}، حلو ${events}`)));assert.ok(r.some(v=>v.includes(`ب: حضور ${events}، تجمعات بمساهمة مسجلة 0`)));});

test('coverage-example-gap',()=>assert.ok(run(600,defaults(600)).some(v=>v.includes('زمن به أي عجز 120 دقيقة، فجوة بالغ-دقيقة 120'))));
test('coverage-overlapping-availability-counts-once',()=>assert.ok(run(600,{...defaults(600),available:defaults(600).available+'\nبالغ أ | 2026-11-24 08:00 | 2026-11-24 14:00'}).some(v=>v.includes('زمن به أي عجز 120 دقيقة'))));
test('coverage-two-missing-not-one',()=>assert.ok(run(600,{...defaults(600),needs:'N | 2026-11-24 09:00 | 2026-11-24 10:00 | 3',work:'لا'}).some(v=>v.includes('زمن به أي عجز 60 دقيقة، فجوة بالغ-دقيقة 120'))));
for(const patch of [{adults:'أ\nأ'},{work:'بالغ ج | 2026-11-24 10:00 | 2026-11-24 11:00'},{needs:'N | 2026-11-24 09:00 | 2026-11-24 10:00 | 1\nM | 2026-11-24 09:30 | 2026-11-24 11:00 | 1'},{needs:'N | 2026-11-24 09:00 | 2026-11-24 10:00 | 5'},{available:'بالغ أ | 2026-11-24 24:00 | 2026-11-25 01:00'},{available:'بالغ أ | 2026-11-24 10:00 | 2026-11-24 09:00'}])test('coverage-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(600,{...defaults(600),...patch})));
for(let a=0;a<4;a++)for(let b=a+1;b<=4;b++)for(let w=0;w<4;w++)for(let z=w+1;z<=4;z++)test('coverage-brute-'+[a,b,w,z],()=>{const t=h=>'2026-11-24 '+String(h).padStart(2,'0')+':00',r=run(600,{start:'2026-11-24',adults:'أ',available:`أ | ${t(a)} | ${t(b)}`,work:`أ | ${t(w)} | ${t(z)}`,needs:`N | ${t(0)} | ${t(4)} | 1`});let missing=0;for(let hour=0;hour<4;hour++)if(!(hour>=a&&hour<b&&!(hour>=w&&hour<z)))missing+=60;assert.ok(r.some(v=>v.includes(`زمن به أي عجز ${missing} دقيقة، فجوة بالغ-دقيقة ${missing}`)));});

test('family-poll-unknown-not-no',()=>assert.ok(run(582,defaults(582)).some(v=>v.includes('نعم 1، لا 1، ربما 0، بلا رد 1'))));
test('family-poll-maybe-not-yes',()=>assert.ok(run(582,defaults(582)).some(v=>v.includes('لا اختيار عليه نعم من الجميع'))));
test('family-poll-multiple-unanimous-no-autochoose',()=>assert.ok(run(582,{...defaults(582),votes:['S1','S2'].flatMap(id=>['أسرة أ','أسرة ب','أسرة ج'].map(n=>id+' | '+n+' | نعم')).join('\n')}).some(v=>v.includes('اختيارات عليها نعم من الجميع كما نقلتِ: S1، S2'))));
for(const patch of [{people:'أ\nأ'},{slots:'S | 2026-11-27 | 20:00 | 19:00'},{slots:'S | 2026-11-27 | 24:00 | 23:00'},{votes:'S1 | أسرة د | نعم'},{votes:'S1 | أسرة أ | موافق'},{votes:'S1 | أسرة أ | نعم\nS1 | أسرة أ | لا'}])test('family-poll-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(582,{...defaults(582),...patch})));
for(let code=0;code<64;code++)test('family-poll-fourstates-'+code,()=>{const values=['نعم','لا','ربما',null],states=[values[code%4],values[Math.floor(code/4)%4],values[Math.floor(code/16)%4]],names=['أ','ب','ج'],rows=states.map((v,i)=>v?'S | '+names[i]+' | '+v:'').filter(Boolean),r=run(582,{timezone:'توقيت واحد',people:names.join('\n'),slots:'S | 2026-11-27 | 10:00 | 11:00',votes:rows.length?rows.join('\n'):'لا ردود'});assert.ok(r.some(v=>v.includes(`نعم ${states.filter(v=>v==='نعم').length}، لا ${states.filter(v=>v==='لا').length}، ربما ${states.filter(v=>v==='ربما').length}، بلا رد ${states.filter(v=>v===null).length}`)));assert.equal(r.some(v=>v.startsWith('اختيارات عليها نعم')),states.every(v=>v==='نعم'));});

test('request-review-future-deferral-excluded',()=>assert.ok(run(599,defaults(599)).some(v=>v.includes('أجندة اليوم 2 طلبًا'))));
test('request-review-due-deferral-included-unknown',()=>assert.ok(run(599,{...defaults(599),review:'2026-11-25'}).some(v=>v.includes('أجندة اليوم 3 طلبًا، مجموع تقديرات معروفة '+moneyForTest(600)+'، مجهول 1'))));
test('request-review-close-removes',()=>assert.ok(run(599,{...defaults(599),decisions:'D | R1 | 2026-11-20 | مغلق | لا | انتهى'}).some(v=>v.includes('أجندة اليوم 2 طلبًا'))));
for(const patch of [{requests:'R | أ | 2026-11-25 | لعبة | طلب | 1'},{requests:'R | أ | 2026-11-01 | لعبة | طلب | 0.001'},{decisions:'D | R1 | 2026-11-10 | مؤجل | 2026-11-10 | لا'},{decisions:'D | R1 | 2026-11-10 | تم | لا | تم\nE | R1 | 2026-11-11 | قرار نقاش | لا | عاد'},{decisions:'D | R1 | 2026-10-31 | تم | لا | تم'},{decisions:'D | R1 | 2026-11-10 | قرار نقاش | 2026-11-20 | لا'}])test('request-review-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(599,{...defaults(599),...patch})));
for(let due=1;due<=28;due++)test('request-review-due-boundary-'+due,()=>{const r=run(599,{review:'2026-11-20',budget:'0',requests:'R | أ | 2026-11-01 | لعبة | طلب | مجهول',decisions:`D | R | 2026-11-01 | مؤجل | 2026-11-${String(due+1).padStart(2,'0')} | لاحقًا`});assert.ok(r.some(v=>v.includes('أجندة اليوم '+(due+1<=20?1:0)+' طلبًا')));});

test('backward-criticalpath',()=>{const r=run(627,defaults(627));assert.ok(r.some(v=>v.includes('A / اعتماد نطاق التجهيز: آخر بدء 2026-12-10')));assert.ok(r.some(v=>v.includes('امتداد الاعتمادات الأطول 10 يومًا')));});
test('backward-parallel-not-sum',()=>assert.ok(run(627,{...defaults(627),tasks:'A | أ | 7 | لا | لم تبدأ\nB | ب | 3 | لا | لم تبدأ'}).some(v=>v.includes('امتداد الاعتمادات الأطول 7 يومًا'))));
test('backward-done-not-late',()=>assert.ok(run(627,{...defaults(627),asof:'2026-12-19',tasks:'A | أ | 7 | لا | منتهية'}).some(v=>v.includes('مضى آخر بدئها 0'))));
for(const patch of [{asof:'2026-12-21'},{tasks:'A | أ | 0 | لا | لم تبدأ'},{tasks:'A | أ | 1 | B | لم تبدأ'},{tasks:'A | أ | 1 | A | لم تبدأ'},{tasks:'A | أ | 1 | B | لم تبدأ\nB | ب | 1 | A | لم تبدأ'},{tasks:'A | أ | 1 | لا | لم تبدأ\nA | ب | 1 | لا | لم تبدأ'}])test('backward-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(627,{...defaults(627),...patch})));
for(let a=1;a<=10;a++)for(let b=1;b<=10;b++)test('backward-chain-'+a+'-'+b,()=>{const r=run(627,{event:'2026-12-20',asof:'2026-11-01',tasks:`B | ب | ${b} | A | لم تبدأ\nA | أ | ${a} | لا | لم تبدأ`}),expected=new Date(Date.parse('2026-12-20T00:00:00Z')-(a+b)*86400000).toISOString().slice(0,10);assert.ok(r.some(v=>v.includes('A / أ: آخر بدء '+expected)));assert.ok(r.some(v=>v.includes(`امتداد الاعتمادات الأطول ${a+b} يومًا`)));});

test('venue-weighted-not-cheapest',()=>assert.ok(run(640,defaults(640)).some(v=>v==='ترتيب 1: V1 / قاعة أ، 7.90 من10.')));
test('venue-unknown-ineligible',()=>assert.ok(!run(640,defaults(640)).some(v=>v.startsWith('ترتيب ')&&v.includes('V3'))));
test('venue-criteria-missing-not-zero',()=>assert.ok(run(640,{...defaults(640),ratings:defaults(640).ratings.replace('V1 | C1 | 8','V1 | C1 | مجهول')}).some(v=>v.includes('V1 / قاعة أ:')&&v.includes('نقاط غير مكتملة'))));
test('venue-budget-gate-outranks-score',()=>assert.ok(!run(640,{...defaults(640),budget:'44000'}).some(v=>v.startsWith('ترتيب '))));
for(const patch of [{criteria:'C | معيار | 99'},{ratings:'V1 | C1 | 8'},{ratings:defaults(640).ratings+'\nV1 | C1 | 8'},{ratings:defaults(640).ratings.replace('V1 | C1 | 8','V1 | C1 | 11')},{venues:'V | أ | 1 | 0 | مستوفاة'}])test('venue-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(640,{...defaults(640),...patch})));
for(let weight=0;weight<=100;weight++)test('venue-weights-'+weight,()=>{const r=run(640,{guests:'10',budget:'10',criteria:`A | أ | ${weight}\nB | ب | ${100-weight}`,venues:'V | ق | 1 | 10 | مستوفاة',ratings:'V | A | 10\nV | B | 0'});assert.ok(r.includes(`ترتيب 1: V / ق، ${(weight/10).toFixed(2)} من10.`));});
test('venue-tie-not-price-break',()=>{const r=run(640,{guests:'10',budget:'10',criteria:'A | أ | 100',venues:'V1 | أ | 1 | 10 | مستوفاة\nV2 | ب | 2 | 10 | مستوفاة',ratings:'V1 | A | 8\nV2 | A | 8'});assert.equal(r.filter(v=>v.startsWith('ترتيب 1:')).length,2);});

test('trousseau-distinct-stages',()=>assert.ok(run(621,defaults(621)).some(v=>v.includes('I2 / مفروشات / طقم أ: هدف 3، مطلوب 2، مستلم 1، مقبول فحص 0'))));
test('trousseau-unknown-not-total',()=>assert.ok(run(621,defaults(621)).some(v=>v.includes('التكلفة الكاملة غير محسوبة فلا نعلن داخل الميزانية'))));
for(const patch of [{events:'E | I1 | استلام | 1'},{events:'E | I1 | طلب | 2'},{events:'E | I1 | قبول فحص | 1'},{events:'E | I1 | طلب | 1\nF | I1 | استلام | 1\nG | I1 | إلغاء طلب | 1'},{events:'E | I1 | طلب | 1\nF | I1 | استلام | 1\nG | I1 | قبول فحص | 1\nH | I1 | رجوع استلام | 1'},{budget:'0.001'}])test('trousseau-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(621,{...defaults(621),...patch})));
for(let n=1;n<=20;n++)test('trousseau-reverse-all-'+n,()=>{const events=[['طلب',n],['استلام',n],['قبول فحص',n],['سحب قبول',n],['رجوع استلام',n],['إلغاء طلب',n]].map(([type,count],i)=>`E${i} | I | ${type} | ${count}`).join('\n'),r=run(621,{budget:'100',items:`I | أجهزة | جهاز | ${n} | 2`,events});assert.ok(r.some(v=>v.includes(`هدف ${n}، مطلوب 0، مستلم 0، مقبول فحص 0`)));});
for(let ordered=0;ordered<=5;ordered++)for(let received=0;received<=ordered;received++)for(let accepted=0;accepted<=received;accepted++)test('trousseau-stage-conserve-'+[ordered,received,accepted],()=>{const events=[['طلب',ordered],['استلام',received],['قبول فحص',accepted]].filter(v=>v[1]).map(([type,count],i)=>`E${i} | I | ${type} | ${count}`).join('\n'),r=run(621,{budget:'100',items:'I | أجهزة | جهاز | 5 | 1',events:events||'لا حركات'});assert.ok(r.some(v=>v.includes(`لم يطلب ${5-ordered}، ينتظر استلام ${ordered-received}، ينتظر فحص ${received-accepted}`)));});

test('where-unknown-not-stale-location',()=>assert.ok(run(395,defaults(395)).some(v=>v.startsWith('I1 /')&&v.includes('آخر حالة مكان غير معروف'))));
test('where-all-ambiguousmatches',()=>assert.ok(run(395,defaults(395)).includes('عدد مطابقات البحث 2 حتى 2026-11-23.')));
test('where-historical-place',()=>assert.ok(run(395,{...defaults(395),asof:'2026-11-10'}).some(v=>v.startsWith('I1 /')&&v.includes('L2 / خزانة المدخل'))));
test('where-no-place-search',()=>assert.ok(run(395,{...defaults(395),query:'المدخل'}).some(v=>v.includes('عدد مطابقات البحث 0'))));
test('where-diacritics-tatweel',()=>assert.ok(run(395,{...defaults(395),query:'شَـنْطَة'}).some(v=>v.includes('عدد مطابقات البحث 2'))));
for(const patch of [{query:'ب'},{places:'L | أ\nL | ب'},{moves:'M | I1 | 2026-09-30 | L1'},{moves:'M | I1 | 2026-11-01 | L3'},{moves:'M | I3 | 2026-11-01 | L1'},{moves:'M | I1 | 2026-11-01 | L1\nM | I1 | 2026-11-02 | L2'}])test('where-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(395,{...defaults(395),...patch})));
for(let date=1;date<=28;date++)test('where-future-hidden-'+date,()=>{const r=run(395,{...defaults(395),asof:'2026-11-'+String(date).padStart(2,'0')});assert.ok(r.some(v=>v.startsWith('I1 /')&&v.includes(date<20?'L2 / خزانة المدخل':'آخر حالة مكان غير معروف')));});
test('where-sameday-laterline-wins',()=>assert.ok(run(395,{...defaults(395),moves:'M1 | I1 | 2026-11-01 | L2\nM2 | I1 | 2026-11-01 | L1'}).some(v=>v.startsWith('I1 /')&&v.includes('L1 / دولاب غرفة'))));

test('room-review-streak',()=>assert.ok(run(360,defaults(360)).some(v=>v.includes('سلسلة متصلة تنتهي في 2026-11-23: 3 يومًا'))));
test('room-review-gap-zero-current',()=>assert.ok(run(360,{...defaults(360),asof:'2026-11-24'}).some(v=>v.includes('2026-11-24: 0 يومًا، أطول سلسلة مسجلة 3'))));
test('room-review-incomplete-visible',()=>assert.ok(run(360,{...defaults(360),checked:'1'}).some(v=>v.includes('القائمة الحالية غير مكتملة'))));
for(const patch of [{room:''},{checked:'4'},{checked:'1,1'},{dates:'2026-11-24'},{dates:'2026-11-23\n2026-11-23'},{tasks:'مهمة\nمهمة'}])test('room-review-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(360,{...defaults(360),...patch})));
for(let mask=0;mask<128;mask++)test('room-review-brute-streak-'+mask,()=>{let expected=0;for(let i=6;i>=0&&(mask&(1<<i));i--)expected++;const dates=Array.from({length:7},(_,i)=>i).filter(i=>mask&(1<<i)).map(i=>'2026-11-'+(17+i)).join('\n'),r=run(360,{...defaults(360),dates});assert.ok(r.some(v=>v.includes(`2026-11-23: ${expected} يومًا`)));});

test('photo-wardrobe-example-no-image',()=>assert.ok(run(381,defaults(381)).some(v=>v.includes('قطع معروضة 2 من2، منها صورة مرتبطة 0'))));
test('photo-wardrobe-filter',()=>assert.ok(run(381,{...defaults(381),filter:'قمصان'}).some(v=>v.includes('قطع معروضة 1 من2'))));
for(const records of ['null','[]','{}','bad','[{"id":"X","label":"أ","category":"ب","place":"ج","fit":"مناسب","photo":"true"}]',JSON.stringify([...JSON.parse(defaults(381).records),JSON.parse(defaults(381).records)[0]])])test('photo-wardrobe-reject-'+records,()=>assert.throws(()=>run(381,{...defaults(381),records})));
for(let n=1;n<=30;n++)test('photo-wardrobe-conserve-'+n,()=>{const records=Array.from({length:n},(_,i)=>({id:'I'+i,label:'قطعة',category:i%2?'أ':'ب',place:'دولاب',fit:i%3?'مناسب':'غير مجرب',photo:!!(i%2)})),r=run(381,{filter:'أ',records:JSON.stringify(records)});assert.ok(r.some(v=>v.includes(`قطع معروضة ${Math.floor(n/2)} من${n}، منها صورة مرتبطة ${Math.floor(n/2)}`)));});

test('pantry-fifo-first-lot-first',()=>assert.ok(run(388,defaults(388)).some(v=>v.includes('R1 / أرز أ: طلب 3 كجم، تخصيص 3، عجز 0؛ L1 / رف أ: 2 كجم؛ L2 / رف ب: 1 كجم'))));
test('pantry-fifo-sequential-shortage',()=>assert.ok(run(388,defaults(388)).some(v=>v.includes('R2 / أرز أ: طلب 5 كجم، تخصيص 4، عجز 1'))));
test('pantry-fifo-isolated-not-consumed',()=>assert.ok(run(388,defaults(388)).some(v=>v.includes('R3 / عدس أ: طلب 1 كجم، تخصيص 0، عجز 1'))));
for(const patch of [{lots:'L | أ | كجم | 2026-11-24 | 1 | رف | متاح'},{lots:'L | أ | كجم | 2026-11-01 | 0.0001 | رف | متاح'},{lots:'L | أ | كجم | 2026-11-01 | 1 | رف | متاح\nM | أ | جرام | 2026-11-01 | 1 | رف | متاح'},{requests:'R | أرز أ | جرام | 1'},{requests:'R | غير معروف | كجم | 1'}])test('pantry-fifo-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(388,{...defaults(388),...patch})));
for(let stock=1;stock<=20;stock++)for(let want=1;want<=20;want++)test('pantry-fifo-conserve-'+stock+'-'+want,()=>{const r=run(388,{asof:'2026-11-23',lots:`L | أ | قطعة | 2026-11-01 | ${stock} | رف | متاح`,requests:`R | أ | قطعة | ${want}`});assert.ok(r.some(v=>v.includes(`تخصيص ${Math.min(stock,want)}، عجز ${Math.max(0,want-stock)}`)));assert.ok(r.some(v=>v.includes(`باق حسابي L / أ: ${Math.max(0,stock-want)} قطعة`)));});
test('pantry-fifo-precision',()=>assert.ok(run(388,{asof:'2026-11-23',lots:'L | أ | كجم | 2026-11-01 | 0.3 | رف | متاح',requests:'R | أ | كجم | 0.1\nS | أ | كجم | 0.2'}).some(v=>v.includes('باق حسابي L / أ: 0 كجم'))));

test('drawer-use-priority',()=>assert.ok(run(391,defaults(391)).some(v=>v.includes('D1 / درج قريب: G1 / أدوات أ'))));
test('drawer-example-score',()=>assert.ok(run(391,defaults(391)).some(v=>v.includes('مجموع كلفة وصول موزونة 17'))));
test('drawer-infeasible-not-overfill',()=>assert.ok(run(391,{drawers:'D | درج | 1 | 1',groups:'G | مجموعة | 2 | 1 | D'}).some(v=>v.includes('لا توزيع يحقق السعات'))));
for(const patch of [{drawers:'D | درج | 0 | 1'},{groups:'G | أ | 1 | 1 | غير موجود'},{groups:'G | أ | 1 | 1.5 | D1'},{groups:'G | أ | 1 | 1 | D1،D1'}])test('drawer-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(391,{...defaults(391),...patch})));
for(let a=1;a<=4;a++)for(let b=1;b<=4;b++)for(let c=1;c<=4;c++)test('drawer-bruteforce-'+[a,b,c],()=>{const sizes=[a,b,c],freq=[3,2,1];let best=Infinity;for(let mask=0;mask<8;mask++){let used=[0,0],score=0;for(let i=0;i<3;i++){const d=(mask>>i)&1;used[d]+=sizes[i];score+=freq[i]*(d?3:1);}if(used[0]<=4&&used[1]<=6)best=Math.min(best,score);}const r=run(391,{drawers:'D1 | قريب | 4 | 1\nD2 | بعيد | 6 | 3',groups:sizes.map((n,i)=>`G${i} | مجموعة${i} | ${n} | ${freq[i]} | D1،D2`).join('\n')});assert.ok(r.some(v=>v.includes(best===Infinity?'لا توزيع يحقق السعات':'مجموع كلفة وصول موزونة '+best)));});

test('decision-box-proposed-not-moved',()=>assert.ok(run(389,defaults(389)).includes('الجرد 3، نقل فعلي مؤكد 0، باق بالصناديق حسب السجل 3.')));
test('decision-box-owner-first',()=>assert.ok(run(389,defaults(389)).some(v=>v.startsWith('I2 /')&&v.includes('اسألي صاحب الغرض'))));
test('decision-box-confirmed-move',()=>assert.ok(run(389,{...defaults(389),decisions:'I1 | 2026-11-21 | تبرع مقترح | نعم'}).includes('الجرد 3، نقل فعلي مؤكد 1، باق بالصناديق حسب السجل 2.')));
for(const patch of [{boxes:'B | رف | 2026-11-01 | 2026-11-01'},{decisions:'I2 | 2026-11-21 | بيع مقترح | نعم'},{decisions:'I3 | 2026-11-21 | بيع مقترح | لا'},{decisions:'I1 | 2026-11-24 | تبرع مقترح | لا'},{decisions:'I1 | 2026-11-21 | إبقاء | نعم'},{decisions:'I1 | 2026-11-21 | إبقاء | لا\nI1 | 2026-11-22 | إبقاء | لا'}])test('decision-box-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(389,{...defaults(389),...patch})));
for(let date=1;date<=28;date++)test('decision-box-due-inclusive-'+date,()=>{const r=run(389,{asof:'2026-11-20',boxes:`B | رف | 2026-10-01 | 2026-11-${String(date).padStart(2,'0')}`,items:'I | B | غرض | لم يستخدم مؤخرًا | يخصني | عادي',decisions:'لا قرارات'});assert.ok(r.some(v=>v.startsWith('B /')&&v.includes(date<=20?'حان أو مضى موعد المراجعة':'موعد المراجعة لم يحن')));});

test('paper-index-out-not-in-place',()=>assert.ok(run(393,defaults(393)).some(v=>v.startsWith('D1 /')&&v.includes('خارج الملف حسب السجل'))));
test('paper-index-move-to-folder',()=>assert.ok(run(393,defaults(393)).some(v=>v.startsWith('D2 /')&&v.includes('في الملف المسجل F1'))));
test('paper-index-search-type',()=>assert.ok(run(393,{...defaults(393),query:'ضمانات'}).some(v=>v.includes('مطابقات 1 من2'))));
for(const patch of [{moves:'M | D1 | 2026-11-01 | عودة | F1 | لا'},{moves:'M | D1 | 2026-11-01 | إخراج | F1 | لا'},{moves:'M | D1 | 2026-11-01 | إخراج | لا | لا\nN | D1 | 2026-11-02 | نقل | F2 | لا'},{moves:'M | D1 | 2026-11-01 | إخراج | لا | لا\nN | D1 | 2026-11-02 | إخراج | لا | لا'},{papers:'D | ورقة | فئة | صورة | غير معروف'},{query:'أ'}])test('paper-index-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(393,{...defaults(393),...patch})));
for(let date=1;date<=28;date++)test('paper-index-asof-'+date,()=>{const r=run(393,{...defaults(393),asof:'2026-11-'+String(date).padStart(2,'0'),moves:'M | D1 | 2026-11-10 | إخراج | لا | لا\nN | D1 | 2026-11-20 | عودة | F2 | لا'});assert.ok(r.some(v=>v.startsWith('D1 /')&&v.includes(date<10?'في الملف المسجل F1':date<20?'خارج الملف حسب السجل':'في الملف المسجل F2')));});

test('linen-example-states',()=>assert.ok(run(390,defaults(390)).some(v=>v.includes('جرد ملاية / سرير أ: مخزن 1، مستخدم 1، غسيل 0، إصلاح 0، خرج 0'))));
test('linen-last-use-not-last-state',()=>assert.ok(run(390,defaults(390)).some(v=>v.startsWith('S1 /')&&v.includes('آخر بدء استخدام 2026-11-10'))));
test('linen-future-not-counted',()=>assert.ok(run(390,{...defaults(390),asof:'2026-10-01'}).some(v=>v.includes('إجمالي أطقم مسجلة حتى اليوم 0'))));
for(const patch of [{moves:'M | S1 | 2026-11-10 | مخزن | لا'},{moves:'M | S1 | 2026-11-10 | خرج | لا\nN | S1 | 2026-11-11 | مخزن | عاد'},{moves:'M | S1 | 2026-10-31 | غسيل | لا'},{sets:'S | أ | ب | خرج | 2026-11-01'},{moves:'M | S4 | 2026-11-10 | مخزن | لا'}])test('linen-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(390,{...defaults(390),...patch})));
for(let date=1;date<=28;date++)test('linen-history-boundary-'+date,()=>{const r=run(390,{...defaults(390),asof:'2026-11-'+String(date).padStart(2,'0')});assert.ok(r.some(v=>v.startsWith('S2 /')&&v.includes(date<10?'مستخدم، آخر تسجيل حالة 2026-11-01':date<12?'غسيل، آخر تسجيل حالة 2026-11-10':'مخزن، آخر تسجيل حالة 2026-11-12')));});

test('season-box-outside-not-shortage',()=>assert.ok(run(394,defaults(394)).some(v=>v.startsWith('I1 /')&&v.includes('داخل صناديق 4، خارج يحتاج إعادة أو مراجعة 1، نقص عن الهدف 0'))));
test('season-box-goal-shortage',()=>assert.ok(run(394,defaults(394)).some(v=>v.startsWith('I2 /')&&v.includes('نقص عن الهدف 1'))));
for(const patch of [{movements:'M | إخراج | B1 | I1 | 5'},{movements:'M | إعادة | B1 | I1 | 1'},{packed:'B1 | I1 | 1\nB1 | I1 | 2'},{plan:'I | صنف | قطعة | 1.5'},{movements:'M | إخراج | غير معروف | I1 | 1'}])test('season-box-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(394,{...defaults(394),...patch})));
for(let count=1;count<=20;count++)for(let returned=0;returned<=count;returned++)test('season-box-conserve-'+count+'-'+returned,()=>{const r=run(394,{season:'موسم',boxes:'A | أ | رف\nB | ب | رف',plan:`I | صنف | قطعة | ${count}`,packed:`A | I | ${count}`,movements:`M | إخراج | A | I | ${count}`+(returned?`\nN | إعادة | B | I | ${returned}`:'')});assert.ok(r.some(v=>v.includes(`جرد ثابت ${count}، داخل صناديق ${returned}، خارج يحتاج إعادة أو مراجعة ${count-returned}`)));});

test('pet-travel-care-incomplete-not-cheapest',()=>assert.ok(run(965,defaults(965)).some(v=>v.startsWith('الخيارات المكتملة')&&v.includes('O1')&&!v.includes('O2'))));
test('pet-travel-billing-not-inferrednights',()=>assert.ok(run(965,defaults(965)).some(v=>v.startsWith('O1 /')&&v.includes(moneyForTest(650)))));
test('pet-travel-edge-exact-coverage',()=>assert.ok(run(965,{...defaults(965),checks:defaults(965).checks.replace('O2 | R1 | مجهول','O2 | R1 | مؤكد')}).some(v=>v.startsWith('الخيارات المكتملة')&&v.indexOf('O2')<v.indexOf('O1'))));
for(const patch of [{return:'2026-12-01 09:00'},{return:'2027-02-01 09:00'},{offers:'O | رعاية | 2026-12-01 10:00 | 2026-12-04 18:00 | 1 | 1.5 | 0'},{checks:'O1 | R1 | مؤكد'},{checks:defaults(965).checks+'\nO1 | R1 | مؤكد'}])test('pet-travel-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(965,{...defaults(965),...patch})));
for(let from=8;from<=12;from++)for(let until=16;until<=20;until++)test('pet-travel-coverage-boundaries-'+from+'-'+until,()=>{const r=run(965,{depart:'2026-12-01 10:00',return:'2026-12-04 18:00',budget:'10',requirements:'R | خطة الرعاية',offers:`O | رعاية | 2026-12-01 ${String(from).padStart(2,'0')}:00 | 2026-12-04 ${until}:00 | 1 | 1 | 0`,checks:'O | R | مؤكد'});assert.ok(r.some(v=>v.includes(`فجوة بداية ${Math.max(0,from-10)*60} دقيقة، فجوة نهاية ${Math.max(0,18-until)*60} دقيقة`)));assert.equal(r.some(v=>v.startsWith('الخيارات المكتملة')),from<=10&&until>=18);});
test('pet-travel-disjoint-gap-clipped',()=>assert.ok(run(965,{depart:'2026-12-01 10:00',return:'2026-12-01 11:00',budget:'10',requirements:'R | رعاية',offers:'O | رعاية | 2026-11-01 10:00 | 2026-11-01 11:00 | 1 | 1 | 0',checks:'O | R | مؤكد'}).some(v=>v.includes('فجوة نهاية 60 دقيقة'))));

test('routine-cost-not-cash',()=>assert.ok(run(960,defaults(960)).some(v=>v.startsWith('P2 /')&&v.includes('عبوات شراء افتراضية 0'))));
test('routine-alternative-usage-adjusted',()=>assert.ok(run(960,defaults(960)).some(v=>v.startsWith('مقارنة مستقلة')&&v.includes('أقل حسابيًا'))));
for(const patch of [{days:'27'},{products:'P | أ | مل | 1 | 10 | 11 | 1 | 0'},{products:'P | أ | مل | 1 | 10 | 1 | 1.5 | 0'},{products:'P | أ | مل | 1.001 | 10 | 1 | 1 | 0'},{alternatives:'غير معروف | بديل | 1 | 1 | 1'}])test('routine-cost-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(960,{...defaults(960),...patch})));
for(let stock=0;stock<=60;stock++)test('routine-cost-packs-'+stock,()=>{const r=run(960,{days:'28',products:`P | منتج | مل | 10 | 10 | 2 | 7 | ${stock}`,alternatives:'لا بدائل'}),required=56,packs=Math.ceil(Math.max(0,required-stock)/10);assert.ok(r.some(v=>v.includes(`عبوات شراء افتراضية ${packs}، نقد شراء ${moneyForTest(packs*10)}`)));assert.ok(r.some(v=>v.includes(`رصيد نهاية افتراضي ${stock+packs*10-required} مل`)));});
test('routine-zero-frequency',()=>assert.ok(run(960,{days:'28',products:'P | منتج | مل | 10 | 10 | 2 | 0 | 0',alternatives:'لا بدائل'}).some(v=>v.includes('عبوات شراء افتراضية 0'))));

test('trip-review-unknown-not-zero',()=>assert.ok(run(999,defaults(999)).some(v=>v.includes('أكل: متوسط شخصي 7.00 من10 عبر1 تجارب، غير مجرب 1'))));
test('trip-review-personnight-weighted',()=>assert.ok(run(999,defaults(999)).some(v=>v.includes('معدل المعروف لكل شخص-ليلة '+moneyForTest(13000/24)))));
test('trip-review-missingcost-notfree',()=>assert.ok(run(999,{...defaults(999),trips:defaults(999).trips.replace('8000','مجهول')}).some(v=>v.includes('مجهول 1، معدل المعروف لكل شخص-ليلة '+moneyForTest(5000/8)))));
for(const patch of [{trips:'T | وجهة | 2026-11-01 | 2026-11-25 | 1 | 1'},{trips:'T | وجهة | 2026-11-01 | 2026-11-01 | 1 | 1'},{reviews:'T1 | مكان | 1 | لا'},{reviews:defaults(999).reviews+'\nT1 | مكان | 1 | لا'},{reviews:defaults(999).reviews.replace('T1 | مكان | 8','T1 | مكان | 11')}])test('trip-review-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(999,{...defaults(999),...patch})));
for(let score=0;score<=10;score++)test('trip-review-zero-isvalid-'+score,()=>{const r=run(999,{...defaults(999),trips:'T | وجهة | 2026-11-01 | 2026-11-02 | 0 | 1',reviews:`T | مكان | ${score} | رأي\nT | سكن | لم يجرب | لا\nT | أكل | لم يجرب | لا`});assert.ok(r.some(v=>v.includes(`مكان: متوسط شخصي ${score.toFixed(2)} من10 عبر1`)));});

test('trip-program-example-transfer',()=>assert.ok(run(983,defaults(983)).some(v=>v.includes('انتقال A إلى B: 30 دقيقة، فراغ غير مخصص بعده 30'))));
test('trip-program-unknown-not-free',()=>assert.ok(run(983,{...defaults(983),transfers:'لا انتقالات'}).some(v=>v.includes('انتقالات غير معروفة 1'))));
test('trip-program-transfer-shortage',()=>assert.ok(run(983,{...defaults(983),transfers:'L1 | L2 | 90'}).some(v=>v.includes('نقص 30 دقيقة'))));
test('trip-program-nested-overlap-detected',()=>assert.ok(run(983,{...defaults(983),events:'A | 2026-12-01 | 10:00 | 16:00 | L1 | نشاط | أ\nB | 2026-12-01 | 11:00 | 12:00 | L1 | راحة | ب\nC | 2026-12-01 | 13:00 | 14:00 | L1 | وجبة | ج',transfers:'لا انتقالات'}).some(v=>v.includes('تعارضات زمن أو انتقال 2'))));
for(const patch of [{end:'2026-12-15'},{window:'20:00 | 09:00'},{events:'A | 2026-12-01 | 08:00 | 10:00 | L | نشاط | أ'},{transfers:'L1 | L2 | 1.5'},{transfers:'L1 | L2 | 1\nL1 | L2 | 2'}])test('trip-program-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(983,{...defaults(983),...patch})));
for(let transfer=0;transfer<=90;transfer+=5)test('trip-program-transfer-boundary-'+transfer,()=>{const r=run(983,{...defaults(983),transfers:'L1 | L2 | '+transfer});assert.ok(r.some(v=>v.includes('تعارضات زمن أو انتقال '+(transfer>60?1:0))));});

test('travel-extra-known-subtotal',()=>assert.ok(run(984,defaults(984)).some(v=>v.includes('إضافي معروف '+moneyForTest(1400)))));
test('travel-extra-included-not-double',()=>assert.ok(run(984,defaults(984)).some(v=>v.includes('بنود إضافية مجهولة نشطة 1، مشمولة لا تعاد 1'))));
test('travel-extra-zero-night-no-activeunknown',()=>assert.ok(run(984,{...defaults(984),nights:'0',extras:'E | رسم | ليلة | 1 | مجهول | إضافي | لا'}).some(v=>v.includes('بنود إضافية مجهولة نشطة 0'))));
for(const patch of [{extras:'E | بند | يوم | 1 | 1 | مشمول | غير موجود'},{extras:'E | بند | يوم | 1 | 1 | إضافي | B1'},{nights:'1.5'},{extras:'E | بند | مرة | 1.5 | 1 | إضافي | لا'},{extras:'E | بند | شهر | 1 | 1 | إضافي | لا'}])test('travel-extra-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(984,{...defaults(984),...patch})));
for(let people=1;people<=10;people++)for(const [basis,factor] of [['مرة',1],['يوم',5],['ليلة',4],['فرد',people],['فرد يوم',people*5],['فرد ليلة',people*4]])test('travel-extra-factor-'+people+basis,()=>{const r=run(984,{people:String(people),days:'5',nights:'4',budget:'1000',base:'B | أساس | 0',extras:`E | بند | ${basis} | 2 | 3 | إضافي | لا`});assert.ok(r.some(v=>v.includes('تكلفة إضافية '+moneyForTest(factor*6))));});

test('quarterly-clamp-not-drift',()=>{const r=run(398,defaults(398));assert.ok(r.some(v=>v.includes('دورة 2: 2026-04-30')));assert.ok(r.some(v=>v.includes('دورة 3: 2026-07-31')));assert.ok(r.some(v=>v.includes('دورة 4: 2026-10-31')));});
test('quarterly-completion-not-drop-overdue',()=>assert.ok(run(398,defaults(398)).some(v=>v.includes('مضى موعدها بلا إكمال 3'))));
for(const patch of [{rounds:'13'},{done:'A | 2 | 2026-04-29 | لا'},{done:'A | 1 | 2026-11-24 | لا'},{done:'A | 1 | 2026-02-01 | لا\nA | 1 | 2026-02-02 | لا'},{areas:'A | درج | 2026-01-01 | بند،بند'}])test('quarterly-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(398,{...defaults(398),...patch})));
for(let month=1;month<=12;month++)for(const day of [1,15,28])test('quarterly-year-roll-'+month+'-'+day,()=>{const date=`2026-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`,r=run(398,{asof:'2026-01-01',rounds:'5',areas:`A | منطقة | ${date} | بند`,done:'لا إكمال'});assert.ok(r.some(v=>v.includes(`دورة 5: 2027-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`)));assert.ok(r.some(v=>v.includes('إجمالي دورات 5')));});

test('rush-default-exact',()=>{const r=run(354,defaults(354));assert.ok(r[0].includes('عمل 45 دقيقة'));assert.ok(r.some(v=>v.includes('خارج الخطة: D')));});
test('rush-mandatory-infeasible',()=>assert.ok(run(354,{reserve:'59',tasks:'A | أ | 2 | 1 | لازم'})[0].includes('عجز 1')));
test('rush-not-greedy',()=>{const r=run(354,{reserve:'50',tasks:'A | أ | 10 | 10 | اختياري\nB | ب | 5 | 6 | اختياري\nC | ج | 5 | 6 | اختياري'});assert.ok(r[0].includes('أولوية 12'));assert.ok(r.some(v=>v.includes('خارج الخطة: A')));});
for(const tasks of ['','A | أ | 0 | 1 | لازم','A | أ | 61 | 1 | لازم','A | أ | 1 | 101 | لازم','A | أ | 1 | 1 | نعم','A | أ | 1 | 1 | لازم\nA | ب | 1 | 1 | لازم'])test('rush-reject-'+tasks,()=>assert.throws(()=>run(354,{reserve:'10',tasks})));
let seed175=175;const rand175=n=>{seed175=(seed175*1664525+1013904223)>>>0;return seed175%n;};for(let trial=0;trial<100;trial++){const ts=Array.from({length:8},(_,i)=>({ref:String(i),dur:1+rand175(12),score:rand175(20)})),cap=1+rand175(40);let max=-1,time=999;for(let mask=0;mask<256;mask++){let d=0,v=0;ts.forEach((t,i)=>{if(mask&(1<<i)){d+=t.dur;v+=t.score;}});if(d<=cap&&(v>max||(v===max&&d<time))){max=v;time=d;}}test('rush-independent-enumeration-'+trial,()=>{const r=run(354,{reserve:String(60-cap),tasks:ts.map(t=>`${t.ref} | مهمة | ${t.dur} | ${t.score} | اختياري`).join('\n')});assert.ok(r[0].includes(`أولوية ${max}.`));assert.ok(r[0].includes(`عمل ${time} دقيقة`));});}

test('hanging-counts-only-active',()=>{const r=run(369,defaults(369));assert.ok(r[1].includes('6/12 موضع، 8/20 مشبك'));assert.ok(r[2].includes('يبقى 4 موضع و4 مشبك'));assert.ok(!r.some(v=>v.startsWith('مواضع')&&v.includes('E /')));});
test('hanging-no-unsafe-dropping',()=>assert.ok(run(369,{...defaults(369),slots:'1',pins:'0'})[1].includes('تجاوز')));
test('hanging-stable-group-contiguous',()=>{const r=run(369,defaults(369)),positions=r.filter(v=>v.startsWith('مواضع'));assert.deepEqual(positions.map(v=>v.split(': ')[1].split(' /')[0]),['A','C','B','D']);});
test('hanging-no-ready',()=>assert.ok(run(369,{slots:'5',pins:'5',items:'A | دولاب | 1 | 0 | رطب'}).some(v=>v==='لا قطعة معلّمة جاهزة للجمع.')));
for(const patch of [{slots:'201'},{pins:'1001'},{items:''},{items:'A | أ | 0 | 1 | رطب'},{items:'A | أ | 1 | 1 | مبتل'},{items:'A | أ | 1 | 1 | جاهز\nA | ب | 1 | 1 | جاهز'}])test('hanging-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(369,{...defaults(369),...patch})));
for(let groups=1;groups<=10;groups++)for(let copies=1;copies<=8;copies++)test('hanging-group-conservation-'+groups+'-'+copies,()=>{const items=Array.from({length:groups*copies},(_,i)=>`${i} | د${i%groups} | 1 | 2 | جاهز`).join('\n'),r=run(369,{slots:'200',pins:'1000',items}),positions=r.filter(v=>v.startsWith('مواضع'));assert.equal(positions.length,groups*copies);assert.ok(r[2].includes('يبقى 0 موضع و0 مشبك'));assert.equal(r.filter(v=>v.startsWith('اجمعي إلى')).length,groups);assert.equal(new Set(positions.map(v=>v.split(': ')[1].split(' /')[0])).size,groups*copies);});

test('energy-default-hard-cap',()=>{const r=run(828,defaults(828));assert.ok(r[0].includes('3/4 مهمة'));assert.ok(r.some(v=>v.startsWith('غير مجدول D')));assert.ok(r.some(v=>v.includes('2026-11-29')));});
test('energy-zero-heavy',()=>assert.ok(run(828,{...defaults(828),heavy:'0'}).some(v=>v.startsWith('غير مجدول A'))));
test('energy-low-window-first',()=>{const r=run(828,{...defaults(828),windows:'1 | أ | 30 | عالية\n2 | ب | 30 | منخفضة',tasks:'A | مهمة | 30 | منخفضة | 1 | 1,2'});assert.ok(r.some(v=>v.startsWith('أ /')&&v.includes('مشغول 0')));assert.ok(r.some(v=>v.startsWith('ب /')&&v.includes('مشغول 30')));});
for(const patch of [{heavy:'11'},{windows:''},{windows:'8 | أ | 10 | عالية'},{windows:'1 | أ | 0 | عالية'},{tasks:'A | م | 1 | عالية | 1 | 1,1'},{tasks:'A | م | 1 | عالية | 1 | 8'},{tasks:'A | م | 1 | خطأ | 1 | 1'},{windows:'1 | أ | 5 | عالية\n1 | أ | 5 | منخفضة'}])test('energy-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(828,{...defaults(828),...patch})));
for(let minutes=1;minutes<=60;minutes++)test('energy-single-capacity-'+minutes,()=>{const r=run(828,{start:'2026-12-29',heavy:'1',windows:'1 | ف | 30 | عالية',tasks:`A | م | ${minutes} | عالية | 5 | 1`});assert.ok(r[0].includes(`${minutes<=30?'1/1':'0/1'} مهمة`));assert.ok(r.some(v=>v.includes('2027-01-04')));});

test('recitation-overlap-latest-per-verse',()=>{const r=run(803,defaults(803));assert.ok(r.some(v=>v.includes('إجمالي طفل أ: متقن 3، مراجعة 2، غير مقيم 10')));assert.ok(r.some(v=>v.includes('إجمالي طفل ب: متقن 5، مراجعة 0، غير مقيم 10')));});
test('recitation-independent-of-row-order',()=>{const x=defaults(803);assert.deepEqual(run(803,x),run(803,{...x,records:x.records.split('\n').reverse().join('\n')}));});
test('recitation-unknown-resets',()=>{const x=defaults(803);assert.ok(run(803,{...x,records:x.records+'\nطفل أ | U | 1 | 5 | 2026-11-21 | غير مقيم'}).some(v=>v.includes('إجمالي طفل أ: متقن 0، مراجعة 0، غير مقيم 15')));});
for(const patch of [{learners:'أ\nأ'},{units:'U | أ | 301'},{records:'طفل أ | U | 5 | 2 | 2026-11-01 | متقن'},{records:'طفل أ | U | 1 | 11 | 2026-11-01 | متقن'},{records:'طفل أ | U | 1 | 1 | 2026-11-24 | متقن'},{records:'طفل أ | U | 1 | 1 | 2026-11-01 | ناجح'},{records:'طفل أ | U | 1 | 2 | 2026-11-01 | متقن\nطفل أ | U | 2 | 3 | 2026-11-01 | مراجعة'}])test('recitation-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(803,{...defaults(803),...patch})));
for(let count=1;count<=100;count++)test('recitation-range-conservation-'+count,()=>{const end=Math.ceil(count/2),r=run(803,{asof:'2026-11-23',learners:'أ',units:`U | وحدة | ${count}`,records:`أ | U | 1 | ${count} | 2026-11-01 | متقن\nأ | U | 1 | ${end} | 2026-11-02 | مراجعة`});assert.ok(r.some(v=>v.includes(`متقن ${count-end}، مراجعة ${end}، غير مقيم 0`)));});

test('review-ring-default',()=>{const r=run(806,defaults(806));assert.ok(r.some(v=>v.includes('جلسات 6؛ مقاطع مراجعة مع التكرار 24؛ مقاطع مختلفة 10/10')));assert.ok(r.some(v=>v.includes('2026-11-23: U / وحدة أ / 1-4')));});
test('review-ring-no-double-per-session',()=>{const r=run(806,{...defaults(806),days:'1',capacity:'300'});assert.ok(r.some(v=>v.includes('مع التكرار 10؛')));});
test('review-ring-no-day',()=>assert.ok(run(806,{...defaults(806),days:'1',allowed:'2'}).some(v=>v.includes('لا يوم مسموح'))));
for(const patch of [{days:'61'},{capacity:'301'},{offset:'11'},{allowed:'1,1'},{allowed:'8'},{units:'U | أ | 5 | 4'},{units:'U | أ | 1 | 1\nU | ب | 2 | 2'}])test('review-ring-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(806,{...defaults(806),...patch})));
for(let size=1;size<=20;size++)for(let capacity=1;capacity<=10;capacity++)test('review-ring-independent-count-'+size+'-'+capacity,()=>{const count=Math.min(size,capacity)*7,r=run(806,{start:'2026-12-29',days:'7',allowed:'1,2,3,4,5,6,7',capacity:String(capacity),offset:'1',units:`U | وحدة | 1 | ${size}`});assert.ok(r.some(v=>v.includes(`مع التكرار ${count}؛ مقاطع مختلفة ${Math.min(size,count)}/${size}`)));assert.ok(r.some(v=>v.includes(`أقل مرات للمقطع ${Math.floor(count/size)}، أكثرها ${Math.ceil(count/size)}`)));assert.ok(r.some(v=>v.includes('2027-01-04:')));});

test('shared-room-default-conflict',()=>assert.ok(run(387,defaults(387)).some(v=>v.includes('تعارضات ملكية 1؛ أماكن متجاوزة السعة 0؛ خارج الأماكن 1'))));
test('shared-room-shared-container-not-change-ownership',()=>{const r=run(387,{...defaults(387),items:'I | كتاب | A | 5 | Y'});assert.ok(r.some(v=>v.includes('مصفوفة طفل أ')&&v.includes('1 قطعة مملوكة')));assert.ok(r.some(v=>v.includes('مصفوفة طفل ب')&&v.includes('0 قطعة مملوكة')));assert.ok(r.some(v=>v.includes('تعارضات ملكية 0')));});
test('shared-room-shared-object-in-private-conflict',()=>assert.ok(run(387,{...defaults(387),items:'I | لعبة | مشترك | 5 | X'}).some(v=>v.includes('تعارضات ملكية 1'))));
for(const patch of [{people:'A | أ | رمز\nB | ب | رمز'},{bins:'خارج | أ | مشترك | 1'},{items:'I | أ | C | 1 | X'},{items:'I | أ | A | 0 | X'},{items:'I | أ | A | 1 | غيرمعروف'},{items:'I | أ | A | 1 | X\nI | ب | A | 1 | X'}])test('shared-room-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(387,{...defaults(387),...patch})));
for(let units=1;units<=100;units++)test('shared-room-capacity-'+units,()=>{const r=run(387,{...defaults(387),items:`I | قطعة | A | ${units} | X`});assert.ok(r.some(v=>v.includes(`أماكن متجاوزة السعة ${units>10?1:0}`)));assert.ok(r.some(v=>v.includes(`${units}/10 وحدة`)));assert.ok(r.some(v=>v.includes('مصفوفة طفل أ')&&v.includes(`${units} وحدة`)));});

test('quality-default-gates',()=>{const r=run(719,defaults(719));assert.ok(r.some(v=>v.includes('قطعة A / قطعة أ: اكتملت')));assert.ok(r.some(v=>v.includes('قطعة B / قطعة ب: مراجعة معلقة؛ اجتاز 1، إعادة 1، غير مفحوص 1')));});
test('quality-missing-not-pass',()=>assert.ok(run(719,{...defaults(719),results:'A | L | 30'}).some(v=>v.includes('اكتملت الفحوص المدخلة 0/2'))));
for(const value of ['28','32'])test('quality-inclusive-'+value,()=>assert.ok(run(719,{pieces:'A | قطعة',criteria:'L | طول | قياس | 28 | 32 | سم',results:`A | L | ${value}`}).some(v=>v.includes('اكتملت الفحوص المدخلة 1/1'))));
for(const patch of [{criteria:'L | أ | قياس | 32 | 28 | سم'},{criteria:'L | أ | يدوي | 0 | 1 | سم'},{results:'A | L | 30\nA | L | 31'},{results:'X | L | 30'},{results:'A | S | نعم'},{results:'A | L | -1'},{pieces:'A | أ\nA | ب'}])test('quality-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(719,{...defaults(719),...patch})));
for(let value=0;value<=100;value++)test('quality-independent-range-'+value,()=>{const r=run(719,{pieces:'A | قطعة',criteria:'L | طول | قياس | 28 | 32 | سم',results:`A | L | ${value}`});assert.ok(r.some(v=>v.includes(`اكتملت الفحوص المدخلة ${value>=28&&value<=32?1:0}/1`)));});

test('remnant-integer-conservation',()=>{const r=run(718,defaults(718));assert.ok(r.some(v=>v.includes('حفظ الطول: أصل 58 =')));assert.ok(r.every(v=>!v.includes('0000000000')));});
test('remnant-kerf-includes-last-piece',()=>{const r=run(718,{unit:'سم',kerf:'1',remnants:'R | 10',products:'A | قطعة | 10 | 1'});assert.ok(r[0].includes('0/1'));});
test('remnant-exact-with-kerf',()=>assert.ok(run(718,{unit:'سم',kerf:'1',remnants:'R | 11',products:'A | قطعة | 10 | 1'})[0].includes('1/1')));
for(const patch of [{kerf:'0.0001'},{remnants:'R | 0'},{remnants:'R | 10\nR | 20'},{products:'A | قطعة | 0 | 1'},{products:'A | قطعة | 1 | 101'},{unit:''}])test('remnant-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(718,{...defaults(718),...patch})));
for(let length=1;length<=100;length++)for(const kerf of [0,1,2])test('remnant-independent-single-'+length+'-'+kerf,()=>{const r=run(718,{unit:'سم',kerf:String(kerf),remnants:`R | ${length}`,products:'A | قطعة | 3 | 100'}),n=Math.floor(length/(3+kerf));assert.ok(r[0].includes(`${n}/100`));assert.ok(r.some(v=>v.includes(`أصل ${length} = قطع نافعة ${3*n} + فاقد ${kerf*n} + ذيول ${length-n*(3+kerf)}`)));});

test('coupon-default-math',()=>assert.ok(run(734,defaults(734)).some(v=>v.includes('خصم 25.00')&&v.includes('إجمالي حسابي 255.00'))));
test('coupon-person-limit',()=>{const r=run(734,{...defaults(734),uses:'E | BACK10 | C1 | 2026-11-23 | مؤكد'});assert.ok(r.some(v=>v.includes('بلغ حد استعمال هذه')));assert.ok(r.some(v=>v.includes('خصم 0.00')));});
test('coupon-cancelled-not-count',()=>assert.ok(run(734,{...defaults(734),uses:'E | BACK10 | C1 | 2026-11-23 | ملغي'})[0].includes('قابل للتطبيق حسب المدخلات')));
for(const date of ['2026-11-01','2026-11-30'])test('coupon-date-inclusive-'+date,()=>assert.ok(run(734,{...defaults(734),date,uses:'لا استعمال'})[0].includes('قابل للتطبيق حسب المدخلات')));
for(const patch of [{code:'back10'},{subtotal:'1.001'},{uses:''},{uses:'E | BACK10 | C1 | 2026-12-01 | مؤكد'},{coupons:'X | 2026-11-01 | 2026-11-30 | نسبة | 101 | 0 | 100 | 10 | 1'}])test('coupon-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(734,{...defaults(734),...patch})));
for(let subtotal=0;subtotal<=200;subtotal++)test('coupon-independent-cents-'+subtotal,()=>{const discount=Math.min(subtotal,17,Math.round(subtotal*15/100)),r=run(734,{...defaults(734),subtotal:(subtotal/100).toFixed(2),shipping:'0',uses:'لا استعمال',coupons:'BACK10 | 2026-11-01 | 2026-11-30 | نسبة | 15 | 0 | 0.17 | 20 | 1'});assert.ok(r.some(v=>v.includes(`خصم ${(discount/100).toFixed(2)}`)&&v.includes(`إجمالي حسابي ${((subtotal-discount)/100).toFixed(2)}`)));});

test('measure-current-and-historical-distinct',()=>{const r=run(709,defaults(709));assert.ok(r.some(v=>v.includes('طول القطعة: 62 سم')&&v.includes('فرق عن القياس السابق +2')));assert.ok(r.some(v=>v==='طول القطعة: 60 سم / 2026-06-01.'));assert.ok(r.some(v=>v.includes('عرض القطعة: 45 سم')&&v.includes('تجاوز الحد')));});
test('measure-unknown-not-fallback',()=>{const x=defaults(709),r=run(709,{...x,measurements:x.measurements+'\nC1 | 2026-11-20 | طول القطعة | مجهول'});assert.ok(r.some(v=>v.startsWith('طول القطعة: مجهول')));});
test('measure-row-order-independent',()=>{const x=defaults(709);assert.deepEqual(run(709,x),run(709,{...x,measurements:x.measurements.split('\n').reverse().join('\n')}));});
for(const patch of [{measurements:'C1 | 2026-11-24 | طول القطعة | 1'},{measurements:'C1 | 2026-11-20 | خطأ | 1'},{measurements:'C1 | 2026-11-20 | طول القطعة | 1.01'},{orders:'O | C1 | 2026-11-01 | قطعة | 2026-11-02'},{measurements:'C1 | 2026-11-20 | طول القطعة | 1\nC1 | 2026-11-20 | طول القطعة | 2'}])test('measure-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(709,{...defaults(709),...patch})));
for(let days=0;days<=100;days++)test('measure-age-threshold-'+days,()=>{const date=new Date(Date.UTC(2026,10,23)-days*86400000).toISOString().slice(0,10),r=run(709,{...defaults(709),age:'30',measurements:`C1 | ${date} | طول القطعة | 10`,orders:'لا طلب'}),line=r.find(v=>v.startsWith('طول القطعة:'));assert.equal(line.includes('تجاوز الحد'),days>30);assert.ok(line.includes(`عمر ${days} يوم`));});

test('monthly-cash-not-order-value',()=>{const r=run(730,defaults(730));assert.ok(r[0].includes('منشأة 2؛ غير ملغاة 1'));assert.ok(r[1].includes('420.00'));assert.ok(r[2].includes('قبض 300.00، رد 20.00، صافي 280.00'));assert.ok(r[3].includes('علبة أ / 3'));});
test('monthly-other-month-excluded',()=>{const x=defaults(730);assert.equal(run(730,{...x,cash:x.cash+'\nE4 | O1 | 2026-12-01 | قبض | 1'})[2],run(730,x)[2]);});
test('monthly-refund-earlier-month-receipt',()=>assert.ok(run(730,{...defaults(730),cash:'E1 | O1 | 2026-10-25 | قبض | 50\nE2 | O1 | 2026-11-01 | رد | 20'})[2].includes('صافي -20.00')));
for(const patch of [{month:'2026-13'},{lines:'O1 | أ | 1 | 1'},{cash:'E | O1 | 2026-11-01 | رد | 1'},{cash:'E | O1 | 2026-10-01 | قبض | 1'},{cash:'E | خطأ | 2026-11-01 | قبض | 1'},{cash:''}])test('monthly-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(730,{...defaults(730),...patch})));
for(let paid=1;paid<=100;paid++)test('monthly-cents-independent-'+paid,()=>{const refund=Math.floor(paid/2),cash=`E | O1 | 2026-11-01 | قبض | ${(paid/100).toFixed(2)}`+(refund?`\nR | O1 | 2026-11-02 | رد | ${(refund/100).toFixed(2)}`:''),r=run(730,{...defaults(730),cash});assert.ok(r[2].includes(`صافي ${((paid-refund)/100).toFixed(2)}`));});

test('delivery-ready-includes-delivered',()=>{const r=run(704,defaults(704));assert.ok(r.some(v=>v.includes('جاهز لم يسلم 1؛ متبق للتسليم 4')));assert.ok(r.some(v=>v.includes('خطة المتبقي 3: في الموعد 3، متأخر 0، دون تخصيص 0')));});
test('delivery-late-visible',()=>{const r=run(704,{asof:'2026-11-23',orders:'A | 2026-11-22 | 2 | 0 | 0 | 20',days:'2026-11-23 | 30'});assert.ok(r.some(v=>v.includes('في الموعد 0، متأخر 1، دون تخصيص 1')));});
for(const patch of [{orders:'A | 2026-11-24 | 2 | 1 | 2 | 20'},{orders:'A | 2026-11-24 | 2 | 3 | 0 | 20'},{days:'2026-11-22 | 30'},{days:'2026-11-23 | 30\n2026-11-23 | 30'},{orders:'A | 2026-11-24 | 2 | 0 | 0 | 0'}])test('delivery-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(704,{...defaults(704),...patch})));
for(let available=0;available<=100;available++)test('delivery-whole-units-'+available,()=>{const r=run(704,{asof:'2026-11-23',orders:'A | 2026-11-23 | 10 | 2 | 1 | 7',days:`2026-11-23 | ${available}`}),n=Math.min(8,Math.floor(available/7));assert.ok(r.some(v=>v.includes(`في الموعد ${n}، متأخر 0، دون تخصيص ${8-n}`)));assert.ok(r.some(v=>v.includes(`تصنيع مخطط ${n*7}/${available} دقيقة`)));});

test('patterns-default-intersection',()=>assert.ok(run(705,defaults(705))[0].includes('نتائج 1، مستبعد 2')));
test('patterns-all-not-auto-owned',()=>assert.ok(run(705,{...defaults(705),kind:'الكل',level:'متقدم',access:'الكل'})[0].includes('نتائج 3')));
test('patterns-duplicate-fragment',()=>assert.throws(()=>run(705,{...defaults(705),patterns:'A | أ | طاقية | مبتدئ | مجاني | لا | جار | https://example.com/a#one\nB | ب | طاقية | مبتدئ | مجاني | لا | جار | https://example.com/a#two'})));
for(const source of ['http://example.com/a','javascript:alert(1)','https://u:p@example.com/a'])test('patterns-reject-url-'+source,()=>assert.throws(()=>run(705,{...defaults(705),patterns:`A | أ | طاقية | مبتدئ | مجاني | لا | جار | ${source}`})));
for(const type of ['طاقية','حقيبة'])for(const difficulty of ['مبتدئ','متوسط','متقدم'])for(const price of ['مجاني','مدفوع'])for(const owned of ['بحوزتي','لا'])for(const access of ['مجاني فقط','بحوزتي','الكل'])test('patterns-independent-filter-'+[type,difficulty,price,owned,access].join('-'),()=>{const expected=type==='طاقية'&&difficulty!=='متقدم'&&(access==='الكل'||(access==='مجاني فقط'?price==='مجاني':price==='مجاني'||owned==='بحوزتي')),r=run(705,{kind:'طاقية',level:'متوسط',access,patterns:`A | أ | ${type} | ${difficulty} | ${price} | ${owned} | جار | https://example.com/a`});assert.ok(r[0].includes(`نتائج ${expected?1:0}،`));});

test('two-books-default',()=>{const r=run(736,defaults(736));assert.ok(r.some(v=>v.startsWith('مشروع:')&&v.includes('إقفال حسابي 1160.00')));assert.ok(r.some(v=>v.startsWith('بيت:')&&v.includes('إقفال حسابي 550.00')));assert.ok(r.some(v=>v.includes('إقفال 1710.00')));});
for(const entries of ['A | مشروع | تحويل خارج | 10 | T','A | مشروع | تحويل خارج | 10 | T\nB | بيت | تحويل داخل | 11 | T','A | مشروع | تحويل خارج | 10 | T\nB | مشروع | تحويل داخل | 10 | T','A | مشروع | دخل | 10 | T','A | مشروع | دخل | 0 | -'])test('two-books-reject-'+entries,()=>assert.throws(()=>run(736,{...defaults(736),entries})));
test('two-books-negative-not-clamp',()=>assert.ok(run(736,{business:'0',home:'0',entries:'A | مشروع | صرف | 10 | -'}).some(v=>v.includes('إقفال حسابي -10.00'))));
for(let amount=1;amount<=200;amount++)test('two-books-transfer-conservation-'+amount,()=>{const n=(amount/100).toFixed(2),r=run(736,{business:'10',home:'20',entries:`A | مشروع | تحويل خارج | ${n} | T\nB | بيت | تحويل داخل | ${n} | T`});assert.ok(r.some(v=>v.includes('إقفال 30.00.')));assert.ok(r.some(v=>v.startsWith('مشروع:')&&v.includes(`إقفال حسابي ${((1000-amount)/100).toFixed(2)}`)));});

test('renewal-calendar-clamp',()=>assert.ok(run(902,{asof:'2026-11-23',months:'1',documents:'A | وثيقة | 2027-03-31'}).some(v=>v.includes('تحضير 2027-02-28'))));
test('renewal-ics-events',()=>{const s=renewalCalendar(defaults(902));assert.equal(s.split('BEGIN:VEVENT').length-1,6);assert.ok(!s.includes('VALARM'));assert.ok(s.includes('DTSTART;VALUE=DATE:20270228'));assert.ok(s.split('\r\n').every(v=>new TextEncoder().encode(v).length<=75));});
for(const patch of [{months:'13'},{documents:'A | أ | 2026-02-30'},{documents:'A | أ | 2026-01-01\nA | ب | 2027-01-01'}])test('renewal-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(902,{...defaults(902),...patch})));
for(let year=2024;year<=2028;year++)for(let month=1;month<=12;month++)test('renewal-calendar-arithmetic-'+year+'-'+month,()=>{const end=new Date(Date.UTC(year,month,0)),date=end.toISOString().slice(0,10),last=new Date(Date.UTC(year,month-1,0)),expected=new Date(Date.UTC(last.getUTCFullYear(),last.getUTCMonth(),Math.min(end.getUTCDate(),last.getUTCDate()))).toISOString().slice(0,10);assert.ok(run(902,{asof:'2026-11-23',months:'1',documents:`A | وثيقة | ${date}`}).some(v=>v.includes(`تحضير ${expected}`)));});

test('case-ledger-default-state-cash',()=>{const r=run(917,defaults(917));assert.ok(r.some(v=>v.startsWith('A /')&&v.includes('قيد المتابعة')));assert.ok(r.some(v=>v.includes('إجمالي سداد 100.00، مسترد 0.00')));});
test('case-ledger-dated-order-not-input',()=>{const x=defaults(917);assert.deepEqual(run(917,x),run(917,{...x,events:x.events.split('\n').reverse().join('\n')}));});
for(const events of ['E | A | 2026-11-01 | إنجاز | 0 | -','E | A | 2026-11-01 | تقديم | 0 | -\nF | A | 2026-11-01 | إنجاز | 0 | -','E | A | 2026-11-01 | تقديم | 1 | -','E | A | 2026-11-24 | تقديم | 0 | -','E | A | 2026-11-01 | استرداد | 1 | إيصال','E | A | 2026-11-01 | سداد | 1 | إيصال'])test('case-ledger-reject-'+events,()=>assert.throws(()=>run(917,{...defaults(917),events})));
for(let n=1;n<=100;n++)test('case-ledger-refund-cents-'+n,()=>{const value=(n/100).toFixed(2),r=run(917,{asof:'2026-11-23',cases:'A | معاملة',events:`E | A | 2026-11-01 | تقديم | 0 | -\nF | A | 2026-11-02 | سداد | ${value} | إيصال\nG | A | 2026-11-03 | سحب | 0 | إشعار\nH | A | 2026-11-04 | استرداد | ${value} | رد`});assert.ok(r.some(v=>v.includes(`إجمالي سداد ${value}، مسترد ${value}، صافي 0.00`)));assert.ok(r.some(v=>v.startsWith('A /')&&v.includes('مسحوبة')));});

test('media-reviewed-only-and-resume',()=>{const r=run(854,defaults(854));assert.ok(r.some(v=>v.includes('إجمالي مشاهدة مخططة 19')));assert.ok(r.some(v=>v.includes('من دقيقة 3 إلى 10')));assert.ok(r.some(v=>v.includes('فواصل 5، مدة جلسة مع الفواصل 24')));assert.ok(!r.some(v=>v.startsWith('B /')));});
test('media-split-no-actual-mutation',()=>{const x={...defaults(854),days:'1',budget:'5'},a=run(854,x);assert.deepEqual(a,run(854,x));assert.ok(a.some(v=>v.includes('موضع متابعة 8')));});
for(const patch of [{budget:'121'},{days:'31'},{queue:'A | أ | عد | 5 | 6 | راجعه ولي الأمر | https://example.com/a'},{queue:'A | أ | عد | 5 | 0 | نعم | https://example.com/a'},{queue:'A | أ | عد | 5 | 0 | راجعه ولي الأمر | http://example.com/a'}])test('media-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(854,{...defaults(854),...patch})));
for(let duration=1;duration<=120;duration++)test('media-independent-budget-'+duration,()=>{const r=run(854,{start:'2026-12-31',days:'3',budget:'10',rest:'5',queue:`A | عنوان | هدف | ${duration} | 0 | راجعه ولي الأمر | https://example.com/a`});assert.ok(r.some(v=>v.includes(`إجمالي مشاهدة مخططة ${Math.min(30,duration)} دقيقة`)));assert.ok(r.some(v=>v.includes('2027-01-02:')));});

test('workshop-attendance-not-completion',()=>{const r=run(716,defaults(716));assert.ok(r.some(v=>v.includes('تقدم A: جلسات مسار مكتملة 1/3')));assert.ok(r.some(v=>v.includes('تقدم B: جلسات مسار مكتملة 0/3')));});
test('workshop-no-prerequisite-leap',()=>{const x=defaults(716),r=run(716,{...x,attendance:x.attendance+'\nB | S2 | حضرت | اكتمل'});assert.ok(r.some(v=>v.includes('تقدم B: جلسات مسار مكتملة 0/3')));});
test('workshop-overcapacity-not-hide',()=>assert.ok(run(716,{...defaults(716),capacity:'1'})[0].includes('تجاوز سعة 2')));
for(const sessions of ['S1 | 2026-12-01 | أ | S1','S1 | 2026-12-01 | أ | خطأ','S1 | 2026-12-01 | أ | S2\nS2 | 2026-12-01 | ب | لا'])test('workshop-prerequisite-reject-'+sessions,()=>assert.throws(()=>run(716,{...defaults(716),sessions})));
for(const a of ['حضرت','غابت','لم يسجل'])for(const b of ['اكتمل','يحتاج مراجعة','لم يسجل'])for(const c of ['حضرت','غابت','لم يسجل'])for(const d of ['اكتمل','يحتاج مراجعة','لم يسجل'])test('workshop-independent-state-'+[a,b,c,d].join('-'),()=>{const first=a==='حضرت'&&b==='اكتمل',second=first&&c==='حضرت'&&d==='اكتمل',r=run(716,{capacity:'1',learners:'A',sessions:'S1 | 2026-12-01 | أ | لا\nS2 | 2026-12-02 | ب | S1',attendance:`A | S1 | ${a} | ${b}\nA | S2 | ${c} | ${d}`});assert.ok(r.some(v=>v.includes(`تقدم A: جلسات مسار مكتملة ${Number(first)+Number(second)}/2`)));});

test('groups-forecast-distinguishes-overdue-done',()=>{const r=run(160,defaults(160));assert.ok(r.some(v=>v.includes('2026-12-01: دفع 600.00')&&v.includes('محافظ -100.00')));assert.ok(r.some(v=>v.includes('2026-12-10:')&&v.includes('مشروط بعد اليوم 900.00')));assert.ok(r.some(v=>v.startsWith('متأخر منفصل E1')));});
test('groups-same-day-pay-before-receipt',()=>{const r=run(160,{asof:'2026-11-23',end:'2026-12-31',balance:'0',groups:'A | أ',events:'E | A | 2026-12-01 | دفع | 100 | معلق\nF | A | 2026-12-01 | قبض | 100 | معلق'});assert.ok(r.some(v=>v.includes('فجوة الذروة المشروطة مع الدفع قبل قبض اليوم 100.00')));});
for(const patch of [{end:'2026-11-22'},{events:'E | A | 2026-12-01 | دفع | 1 | تم'},{events:'E | A | 2026-12-01 | دفع | 0 | معلق'},{events:'E | C | 2026-12-01 | دفع | 1 | معلق'}])test('groups-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(160,{...defaults(160),...patch})));
for(let amount=1;amount<=100;amount++)test('groups-independent-daily-net-'+amount,()=>{const r=run(160,{asof:'2026-11-23',end:'2026-12-31',balance:'1',groups:'A | أ',events:`E | A | 2026-12-01 | دفع | ${(amount/100).toFixed(2)} | معلق\nF | A | 2026-12-02 | قبض | ${(amount/100).toFixed(2)} | معلق`});assert.ok(r.some(v=>v.includes('2026-12-02:')&&v.includes('مشروط بعد اليوم 1.00')));assert.ok(r.some(v=>v.includes('2026-12-01:')&&v.includes(`رصيد محافظ ${((100-amount)/100).toFixed(2)}`)));});

test('draw-pinned-rank-preserved',()=>{const r=drawSavingsOrder(defaults(145),()=>0);assert.equal(r[0].ref,'B');assert.equal(new Set(r.map(v=>v.ref)).size,4);});
for(const members of ['A | أ | -','A | أ | 1\nB | ب | 1','A | أ | 3\nB | ب | -','A | أ | -\nA | ب | -'])test('draw-reject-'+members,()=>assert.throws(()=>drawSavingsOrder({members},()=>0)));
test('draw-invalid-rng-rejected',()=>assert.throws(()=>drawSavingsOrder(defaults(145),()=>99)));
const permutations194=new Set();for(let first=0;first<3;first++)for(let second=0;second<2;second++)test('draw-independent-three-'+first+'-'+second,()=>{let call=0;const r=drawSavingsOrder({members:'A | أ | -\nB | ب | -\nC | ج | -'},()=>call++===0?first:second);permutations194.add(r.map(v=>v.ref).join(''));assert.equal(call,2);});test('draw-six-paths-six-permutations',()=>assert.equal(permutations194.size,6));
for(let n=2;n<=30;n++)test('draw-real-crypto-permutation-'+n,()=>{const members=Array.from({length:n},(_,i)=>`${i} | عضو | ${i===0?'1':'-'}`).join('\n'),r=drawSavingsOrder({members});assert.equal(r.length,n);assert.equal(r[0].ref,'0');assert.equal(new Set(r.map(v=>v.ref)).size,n);assert.deepEqual(r.map(v=>v.rank),Array.from({length:n},(_,i)=>i+1));});

test('shares-default-conservation',()=>{const r=run(146,defaults(146));assert.ok(r.some(v=>v.includes('وعاء الدور 400.00')));assert.ok(r.some(v=>v.includes('مطابقة A: أسهم 2، أدوار قبض 2، دفع دورة 800.00، قبض دورة 800.00، فرق 0.00')));});
for(const patch of [{share:'0'},{share:'1.001'},{members:'A | 0\nB | 1'},{schedule:'1 | A\n2 | A\n3 | A\n4 | C'},{schedule:'1 | A\n1 | B\n3 | A\n4 | C'}])test('shares-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(146,{...defaults(146),...patch})));
for(let a=1;a<=10;a++)for(let b=1;b<=10;b++)test('shares-independent-ledger-'+a+'-'+b,()=>{const total=a+b,schedule=Array.from({length:total},(_,i)=>`${i+1} | ${i<a?'A':'B'}`).join('\n'),r=run(146,{share:'0.01',members:`A | ${a}\nB | ${b}`,schedule}),rounds=r.filter(v=>v.startsWith('دور '));assert.equal(rounds.length,total);assert.ok(rounds.every(v=>v.includes('صافي الجميع 0.00')));assert.ok(r.some(v=>v.startsWith('مطابقة A')&&v.includes(`دفع دورة ${(a*total/100).toFixed(2)}، قبض دورة ${(a*total/100).toFixed(2)}`)));});

test('editorial-default-ready-only',()=>{const r=run(733,defaults(733));assert.ok(r.some(v=>v.startsWith('2026-11-23 / P / A')));assert.ok(r.some(v=>v.startsWith('2026-11-25 / P / B')));assert.ok(r.some(v=>v.startsWith('غير مجدول C')));});
test('editorial-fixed-conflict-visible',()=>{const x=defaults(733),r=run(733,{...x,posts:'A | P | عنوان | غير مراجع | ناقصة | 2026-11-24'});assert.ok(r.some(v=>v.includes('مثبت يدويًا / مراجعة: يوم غير مسموح')&&v.includes('المحتوى غير جاهز')));});
for(const patch of [{daily:'6'},{channels:'P | 1,1 | 0'},{channels:'P | 8 | 0'},{posts:'A | P | عنوان | راجعت النص | الصورة جاهزة | 2026-12-01'},{posts:'A | X | عنوان | راجعت النص | الصورة جاهزة | تلقائي'}])test('editorial-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(733,{...defaults(733),...patch})));
for(let gap=0;gap<=7;gap++)for(let daily=1;daily<=5;daily++)test('editorial-independent-capacity-'+gap+'-'+daily,()=>{const posts=Array.from({length:50},(_,i)=>`A${i} | P | عنوان | راجعت النص | الصورة جاهزة | تلقائي`).join('\n'),r=run(733,{start:'2026-12-29',daily:String(daily),channels:`P | 1,2,3,4,5,6,7 | ${gap}`,posts}),expected=Math.min(50,(gap<=1?7:Math.floor(6/gap)+1)*daily);assert.ok(r.some(v=>v.includes(`مواضع ${expected}، غير مجدول ${50-expected}`)));});

test('savings-manager-partial-reconcile',()=>{const r=run(141,defaults(141));assert.ok(r.some(v=>v.includes('مساهمات 250.00، نقص تحصيل 50.00، تسليم مسجل 200.00')));assert.ok(r.some(v=>v.includes('مطابقة: مساهمات 250.00 - تسليم 200.00 = محتجز 50.00')));});
for(const patch of [{entries:'E | 2026-11-01 | 1 | تسليم | A | 1 | إثبات'},{entries:'E | 2026-11-01 | 1 | مساهمة | A | 101 | إثبات'},{entries:'E | 2026-11-01 | 1 | تسليم | B | 1 | إثبات'},{rounds:'1 | 2026-11-01 | A\n2 | 2026-12-01 | A\n3 | 2027-01-01 | C'},{entries:'E | 2026-11-24 | 1 | مساهمة | A | 1 | إثبات'}])test('savings-manager-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(141,{...defaults(141),...patch})));
for(let n=1;n<=100;n++)test('savings-manager-cents-balance-'+n,()=>{const v=(n/100).toFixed(2),r=run(141,{...defaults(141),entries:`E | 2026-11-01 | 1 | مساهمة | A | ${v} | إثبات\nF | 2026-11-01 | 1 | تسليم | A | ${v} | إثبات`});assert.ok(r.some(v=>v.includes(`مطابقة: مساهمات ${(n/100).toFixed(2)} - تسليم ${(n/100).toFixed(2)} = محتجز 0.00`)));});

test('notebook-valid-strokes',()=>assert.equal(parseDesigns(JSON.stringify([{id:'A',title:'فكرة',notes:'',strokes:[[[0,0],[100,100]]]}]))[0].strokes[0].length,2));
for(const patch of [{id:''},{title:''},{notes:1},{strokes:[[[101,1]]]},{strokes:[[]]},{strokes:Array(61).fill([[1,1]])},{extra:'no'}])test('notebook-reject-'+JSON.stringify(patch),()=>assert.throws(()=>parseDesigns(JSON.stringify([{id:'A',title:'فكرة',notes:'',strokes:[],...patch}]))));
for(let n=0;n<=60;n++)test('notebook-preserve-strokes-'+n,()=>{const d=[{id:'A',title:'فكرة',notes:'ملاحظة',strokes:Array.from({length:n},(_,i)=>[[i,i],[i+1,i+1]])}];assert.deepEqual(parseDesigns(JSON.stringify(d)),d);});

test('confirmation-new-version-resets',()=>{const r=run(739,defaults(739));assert.ok(r.some(v=>v.includes('النسخة الحالية 2: غير مكتملة التأكيد')));assert.ok(r.some(v=>v.includes('قبول العميلة غير مسجل؛ جاهزية البائعة غير مسجلة')));});
test('confirmation-accepted-current-only',()=>{const x=defaults(739),r=run(739,{...x,events:x.events+'\n5 | قبول العميلة | 2 | إثبات\n6 | جاهزية البائعة | 2 | إثبات'});assert.ok(r.some(v=>v.includes('الحالية 2: تأكيد متبادل مسجل')));});
for(const events of ['1 | قبول العميلة | 1 | إثبات','1 | إرسال | 2 | إثبات\n2 | قبول العميلة | 1 | إثبات','1 | إرسال | 1 | إثبات\n2 | إرسال | 1 | إثبات','1 | إرسال | 1 | إثبات\n2 | تراجع العميلة | 1 | إثبات','1 | إرسال | 1 | إثبات\n2 | سحب العرض | 1 | إثبات\n3 | قبول العميلة | 1 | إثبات'])test('confirmation-reject-'+events,()=>assert.throws(()=>run(739,{...defaults(739),events})));
for(let versions=1;versions<=20;versions++)test('confirmation-version-isolation-'+versions,()=>{const vr=Array.from({length:versions},(_,i)=>`${i+1} | طلب | 1 | موعد | تسليم`).join('\n');let events=[],order=1;for(let i=1;i<=versions;i++){events.push(`${order++} | إرسال | ${i} | إثبات`);if(i<versions){events.push(`${order++} | قبول العميلة | ${i} | إثبات`);events.push(`${order++} | جاهزية البائعة | ${i} | إثبات`);}}const r=run(739,{versions:vr,events:events.join('\n')});assert.ok(r.some(v=>v.includes(`النسخة الحالية ${versions}: غير مكتملة التأكيد`)));});

test('customer-card-complete-only',()=>{const r=run(725,defaults(725));assert.ok(r.some(v=>v.includes('مكتملة 2، جارية 1، ملغاة 0')));assert.ok(r.some(v=>v.includes('الأكثر تكرارًا')&&v.includes('علبة أ / 2 طلبات')));assert.ok(!r.some(v=>v.startsWith('علبة ج:')));assert.ok(r.some(v=>v.includes('قيمة متفق عليها للمكتمل 300.00')));});
test('customer-isolation',()=>{const r=run(725,{...defaults(725),customer:'C2'});assert.ok(r.some(v=>v.includes('مكتملة 1، جارية 0')));assert.ok(!r.some(v=>v.startsWith('سجل O1')));});
for(const patch of [{customer:'خطأ'},{orders:'O | C1 | 2026-11-24 | مكتمل | 1'},{lines:'O1 | أ | 0'},{customers:'C1 | أ | ملاحظة\nC1 | ب | ملاحظة'}])test('customer-card-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(725,{...defaults(725),...patch})));
for(let count=1;count<=50;count++)test('customer-card-independent-frequency-'+count,()=>{const orders=Array.from({length:count},(_,i)=>`O${i} | C1 | 2026-11-01 | ${i%2?'ملغي':'مكتمل'} | 1`).join('\n'),lines=Array.from({length:count},(_,i)=>`O${i} | صنف | 2`).join('\n'),n=Math.ceil(count/2),r=run(725,{asof:'2026-11-23',customer:'C1',customers:'C1 | عميلة | لا ملاحظة',orders,lines});assert.ok(r.some(v=>v.includes(`صنف: ظهر في ${n}/${n} طلب مكتمل، كمية ${n*2}`)));});

test('charity-monthly-no-drift-pause',()=>{const r=run(763,defaults(763));assert.ok(r.some(v=>v.includes('2026-09-30: مخطط')));assert.ok(r.some(v=>v.includes('2026-10-31: مستبعد')));assert.ok(r.some(v=>v.includes('2026-11-30: مخطط')));assert.ok(r.some(v=>v.includes('مدفوع مسجل 150.00؛ باق حتى تاريخ المراجعة 150.00')));});
for(const patch of [{months:'25'},{payments:'E | A | 2026-10 | 2026-11-01 | 1 | إثبات'},{payments:'E | A | 2026-08 | 2026-08-31 | 101 | إثبات'},{payments:'E | A | 2026-08 | 2026-11-24 | 1 | إثبات'},{pauses:'A | 2026-10-01 | 2026-10-31\nA | 2026-10-15 | 2026-11-01'}])test('charity-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(763,{...defaults(763),...patch})));
for(let n=1;n<=100;n++)test('charity-partial-cent-'+n,()=>{const r=run(763,{asof:'2026-11-23',months:'1',projects:'A | مشروع | 2026-11-01 | 1 | نشط',pauses:'لا توقف',payments:`E | A | 2026-11 | 2026-11-01 | ${(n/100).toFixed(2)} | إثبات`});assert.ok(r.some(v=>v.includes(`مدفوع مسجل ${(n/100).toFixed(2)}؛ باق حتى تاريخ المراجعة ${((100-n)/100).toFixed(2)}`)));});

test('charity-monthly-no-drift-pause',()=>{const r=run(763,defaults(763));assert.ok(r.some(v=>v.includes('2026-09-30: مخطط')));assert.ok(r.some(v=>v.includes('2026-10-31: مستبعد')));assert.ok(r.some(v=>v.includes('2026-11-30: مخطط')));assert.ok(r.some(v=>v.includes('مدفوع مسجل 150.00؛ باق حتى تاريخ المراجعة 150.00')));});
for(const patch of [{months:'25'},{payments:'E | A | 2026-10 | 2026-11-01 | 1 | إثبات'},{payments:'E | A | 2026-08 | 2026-08-31 | 101 | إثبات'},{payments:'E | A | 2026-08 | 2026-11-24 | 1 | إثبات'},{pauses:'A | 2026-10-01 | 2026-10-31\nA | 2026-10-15 | 2026-11-01'}])test('charity-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(763,{...defaults(763),...patch})));
for(let n=1;n<=100;n++)test('charity-partial-cent-'+n,()=>{const r=run(763,{asof:'2026-11-23',months:'1',projects:'A | مشروع | 2026-11-01 | 1 | نشط',pauses:'لا توقف',payments:`E | A | 2026-11 | 2026-11-01 | ${(n/100).toFixed(2)} | إثبات`});assert.ok(r.some(v=>v.includes(`مدفوع مسجل ${(n/100).toFixed(2)}؛ باق حتى تاريخ المراجعة ${((100-n)/100).toFixed(2)}`)));});

test('fasting-counter-intent-not-complete',()=>{const r=run(767,defaults(767));assert.ok(r.some(v=>v.includes('إجمالي أهداف يدوية 8، منجز 2، باق 6؛ نية فقط 1')));});
for(const patch of [{days:'E | A | 2026-11-24 | تم'},{days:'E | A | 2026-11-01 | تم\nF | B | 2026-11-01 | تم'},{days:'E | A | 2026-11-01 | تم\nF | A | 2026-11-01 | نية فقط'},{targets:'A | أ | 0',days:'E | A | 2026-11-01 | تم'},{days:'E | C | 2026-11-01 | تم'}])test('fasting-counter-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(767,{...defaults(767),...patch})));
for(let n=0;n<=50;n++)test('fasting-counter-independent-'+n,()=>{const dates=Array.from({length:n},(_,i)=>`E${i} | A | ${new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10)} | تم`);dates.push('P | A | 2026-12-01 | نية فقط');const r=run(767,{asof:'2026-11-23',targets:'A | بند | 50',days:dates.join('\n')});assert.ok(r.some(v=>v.includes(`هدف يدوي 50، منجز مسجل ${n}، باق ${50-n}`)));});

test('lapsed-default-only-A-internal',()=>{const r=run(737,defaults(737));assert.ok(r[0].includes('1 للمراجعة الداخلية فقط'));assert.ok(r.some(v=>v.startsWith('A: مراجعة داخلية فقط')));assert.ok(r.some(v=>v.startsWith('B: مستبعدة')&&v.includes('عدم التواصل')));assert.ok(r.some(v=>v.startsWith('C: مستبعدة')&&v.includes('غير معلوم')));assert.ok(r.some(v=>v.startsWith('D: مستبعدة')&&v.includes('طلب جار')));});
for(const patch of [{threshold:'731'},{customers:'A | نعم'},{orders:'O | A | 2026-11-24 | مكتمل'},{orders:'O | X | 2026-11-01 | مكتمل'}])test('lapsed-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(737,{...defaults(737),...patch})));
for(let age=0;age<=100;age++)for(const permission of ['تسمح بمراجعة تواصل','لا تواصل','غير معلوم'])test('lapsed-independent-gate-'+age+'-'+permission,()=>{const date=new Date(Date.UTC(2026,10,23)-age*86400000).toISOString().slice(0,10),r=run(737,{asof:'2026-11-23',threshold:'60',customers:`A | ${permission}`,orders:`O | A | ${date} | مكتمل`}),expected=age>=60&&permission==='تسمح بمراجعة تواصل';assert.ok(r[0].includes(`${expected?1:0} للمراجعة الداخلية فقط`));});

test('school-files-default-independent-gates',()=>{const r=run(909,defaults(909));assert.ok(r.some(v=>v.includes('نقص نسخ 1')));assert.ok(r.some(v=>v.includes('الأصل غير متاح')));assert.ok(r.some(v=>v.includes('انتهاء قبل التقديم')));assert.ok(r.some(v=>v.includes('ملفات مستوفية الحقول 0/2')));});
for(const patch of [{learners:'A | تجديد'},{documents:'A | D1 | 101 | الأصل موجود | 2026-12-01 | مقبول يدويًا'},{documents:'A | D1 | 1 | الأصل موجود | 2026-02-30 | مقبول يدويًا'},{requirements:'تقديم | D1 | 1 | لا أصل | مصدر\nتقديم | D1 | 2 | لا أصل | مصدر'}])test('school-files-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(909,{...defaults(909),...patch})));
for(let copies=0;copies<=10;copies++)for(const original of ['الأصل موجود','الأصل غير متاح'])for(const expiry of ['2026-12-01','2026-11-30','لا انتهاء مدخل'])test('school-files-independent-'+copies+'-'+original+'-'+expiry,()=>{const ready=copies>=2&&original==='الأصل موجود'&&expiry==='2026-12-01',r=run(909,{cutoff:'2026-12-01',learners:'A | تقديم',requirements:'تقديم | D | 2 | أصل للاطلاع | مصدر',documents:`A | D | ${copies} | ${original} | ${expiry} | مقبول يدويًا`});assert.ok(r.some(v=>v.includes(`ملفات مستوفية الحقول ${ready?1:0}/1`)));});

test('contracts-default-gaps-and-prep',()=>{const r=run(911,defaults(911));assert.ok(r.some(v=>v.includes('حان التحضير الحسابي')));assert.ok(r.some(v=>v.includes('فجوة بين فترات مسجلة بيتA|إيجار: 2 يوم')));assert.ok(r.some(v=>v.includes('نهاية غير مسجلة')));});
for(let end=1;end<=10;end++)for(let start=1;start<=12;start++)test('contracts-pairs-'+end+'-'+start,()=>{const day=n=>'2026-12-'+String(n).padStart(2,'0'),r=run(911,{asof:'2026-12-01',contracts:`A | X | إيجار | 2026-12-01 | ${day(end)} | 0 | ساري في السجل\nB | X | إيجار | ${day(start)} | 2026-12-31 | 0 | ساري في السجل`});assert.ok(r.some(v=>v.includes(`أزواج تداخل أو تداخل محتمل ${start<=end?1:0}؛ فجوات بين فترات ${start>end+1?1:0}`)));if(start>end+1)assert.ok(r.some(v=>v.includes(`: ${start-end-1} يوم من`)));});
for(const contracts of ['A | X | إيجار | 2026-12-02 | 2026-12-01 | 0 | ساري في السجل','A | X | ملكية | 2026-12-01 | بلا نهاية مسجلة | 5 | ساري في السجل','A | X | مرفق | 2026-02-30 | 2026-12-31 | 0 | ساري في السجل','A | X | إيجار | 2026-12-01 | 2026-12-31 | 366 | ساري في السجل'])test('contracts-reject-'+contracts,()=>assert.throws(()=>run(911,{...defaults(911),contracts})));
test('contracts-cancelled-type-isolation',()=>{const r=run(911,{asof:'2026-12-01',contracts:'A | X | إيجار | 2026-01-01 | 2026-12-31 | 0 | ساري في السجل\nB | X | مرفق | 2026-01-01 | بلا نهاية مسجلة | 0 | ساري في السجل\nC | X | إيجار | 2026-01-01 | 2026-12-31 | 0 | ملغى في السجل'});assert.ok(r.some(v=>v.includes('أزواج تداخل أو تداخل محتمل 0؛ فجوات بين فترات 0؛ مستبعد ملغى 1')));});

test('provider-experience-default-unknown-not-zero',()=>{const r=run(922,defaults(922));assert.ok(r.some(v=>v.includes('الانتظار: وسيط 20 دقيقة؛ معلوم 2/2؛ مجهول 0')));assert.ok(r.some(v=>v.includes('وضوح الشرح: متوسط 3.5 من5')));assert.ok(r.some(v=>v.includes('الاحترام والراحة: متوسط 5 من5؛ معلوم 1/2')));});
for(let n=1;n<=100;n++)test('provider-experience-median-'+n,()=>{const r=run(922,{cutoff:'2026-12-01',visits:Array.from({length:n},(_,i)=>`V${i} | P | 2026-11-01 | ${i} | ${i*2} | ${i%5+1} | مجهول`).reverse().join('\n')});assert.ok(r.some(v=>v.includes(`الانتظار: وسيط ${(n-1)/2} دقيقة`)));assert.ok(r.some(v=>v.includes(`تكلفة الزيارة: وسيط ${n-1} `)));assert.ok(r.some(v=>v.includes(`الاحترام والراحة: لا تقييم معلوم؛ معلوم 0/${n}؛ مجهول ${n}`)));});
for(const patch of [{visits:'V | P | 2026-11-01 | 1441 | 0 | 1 | 1'},{visits:'V | P | 2026-11-01 | 0 | 0 | 0 | 1'},{visits:'V | P | 2026-11-01 | 0 | 0 | 1.5 | 1'},{visits:'V | P | 2026-02-30 | 0 | 0 | 1 | 1'},{visits:'V | P | 2026-11-01 | 0 | 0 | 1 | 1\nV | Q | 2026-11-02 | 0 | 0 | 1 | 1'}])test('provider-experience-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(922,{...defaults(922),...patch})));
test('provider-experience-cutoff-and-zero',()=>{const r=run(922,{cutoff:'2026-12-01',visits:'A | P | 2026-12-01 | 0 | 0 | مجهول | مجهول\nB | Q | 2026-12-02 | 100 | 100 | 5 | 5'});assert.ok(r.some(v=>v.includes('الانتظار: وسيط 0 دقيقة؛ معلوم 1/1')));assert.ok(r.some(v=>v.includes('مقدمو خدمات بتجارب مؤرخة 1؛ زيارات بعد تاريخ القطع مستبعدة 1')));});

test('production-time-default',()=>{const r=run(759,defaults(759));assert.ok(r.some(v=>v.includes('صافي 125 دقيقة على 15 وحدة سليمة')&&v.includes('متوسط مرجح 8.33')));assert.ok(r.some(v=>v.includes('مجموع صافي الدقائق 145')));});
for(let pause=0;pause<=60;pause++)test('production-time-subtract-'+pause,()=>{const r=run(759,{batches:'B | P | 3',sessions:`B | 2026-11-01 | 09:00 | 10:00 | ${pause}`});assert.ok(r.some(v=>v.includes(`مجموع صافي الدقائق ${60-pause}؛`)));assert.ok(r.some(v=>v.includes(`متوسط مرجح ${Math.round(((60-pause)/3+Number.EPSILON)*100)/100} دقيقة للوحدة`)));});
for(const sessions of ['B | 2026-11-01 | 09:00 | 10:00 | 61','B | 2026-11-01 | 10:00 | 09:00 | 0','B | 2026-11-01 | 24:00 | 23:00 | 0','B | 2026-11-01 | 09:00 | 10:00 | 0\nC | 2026-11-01 | 09:59 | 11:00 | 0','Z | 2026-11-01 | 09:00 | 10:00 | 0'])test('production-time-reject-'+sessions,()=>assert.throws(()=>run(759,{batches:'B | P | 3\nC | P | 2',sessions})));
test('production-time-weighted-not-mean-and-missing',()=>{const r=run(759,{batches:'B | P | 1\nC | P | 9\nD | Q | 3',sessions:'B | 2026-11-01 | 09:00 | 09:10 | 0\nC | 2026-11-01 | 09:10 | 09:20 | 0'});assert.ok(r.some(v=>v.includes('متوسط مرجح 2 دقيقة للوحدة')));assert.ok(r.some(v=>v.includes('Q:')&&v.includes('دفعة بلا جلسات')));});
test('production-time-zero-output-time-retained',()=>{const r=run(759,{batches:'B | P | 0\nC | P | 10',sessions:'B | 2026-11-01 | 09:00 | 09:10 | 0\nC | 2026-11-01 | 09:10 | 09:20 | 0'});assert.ok(r.some(v=>v.includes('متوسط مرجح 2 دقيقة للوحدة')));});

test('hourly-rate-default-capacity',()=>{const r=run(742,defaults(742));assert.ok(r.some(v=>v.includes('مباشر متاح 4400 دقيقة')));assert.ok(r.some(v=>v.includes('٤٥٫٠٠')));assert.ok(r.some(v=>v.includes('٦٧٫٥٠')));});
for(let minutes=1;minutes<=120;minutes++)test('hourly-rate-cent-ceiling-'+minutes,()=>{const target=101,capacity=137,cents=Math.ceil(target*minutes/capacity),r=run(742,{target:'1.01',buffer:'0',days:'1',daily:'137',admin:'0',other:'0',minutes:String(minutes)}),formatted=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(cents/100);assert.ok(r.some(v=>v.includes(`بند أجرة عمل ${minutes} دقيقة: ${formatted}`)));});
for(const patch of [{admin:'5000',other:'1000'},{days:'0'},{daily:'1441'},{minutes:'0'},{target:'0.001'},{buffer:'100000001'}])test('hourly-rate-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(742,{...defaults(742),...patch})));
test('hourly-rate-zero-target-allowed',()=>assert.ok(run(742,{...defaults(742),target:'0',buffer:'0'}).some(v=>v.includes('بند أجرة ساعة مستهدف ٠٫٠٠'))));

test('supplier-default-weighted-quality',()=>{const r=run(754,defaults(754));assert.ok(r.some(v=>v.includes('مقبول 28 ومرفوض 2')&&v.includes('6.67%')));assert.ok(r.some(v=>v.includes('في الموعد 1/2')));assert.ok(r.some(v=>v.includes('متأخر عن الموعد المسجل 1 يوم')));});
for(let bad=0;bad<=100;bad++)test('supplier-reject-rate-'+bad,()=>{const r=run(754,{asof:'2026-12-01',deliveries:`O | S | M | 2026-12-01 | 2026-12-01 | ${100-bad} | ${bad} | 100`});assert.ok(r.some(v=>v.includes(`مرفوض من المستلم ${bad}%`)));assert.ok(r.some(v=>v.includes('في الموعد 1/1')));if(bad===100)assert.ok(r.some(v=>v.includes('لا تكلفة للوحدة المقبولة')));});
for(const deliveries of ['O | S | M | 2026-12-01 | 2026-12-02 | 1 | 0 | 1','O | S | M | 2026-12-01 | لم يستلم | 0 | 0 | 1','O | S | M | 2026-12-01 | 2026-12-01 | 0 | 0 | 1','O | S | M | 2026-12-01 | 2026-12-01 | 1 | 0 | 0.001'])test('supplier-reject-'+deliveries,()=>assert.throws(()=>run(754,{asof:'2026-12-01',deliveries})));
test('supplier-no-delivery-no-false-rate',()=>{const r=run(754,{asof:'2026-12-01',deliveries:'O | S | M | 2026-12-01 | لم يستلم | 0 | 0 | 0'});assert.ok(r.some(v=>v.includes('معلقة 1 منها متأخر 0')));assert.ok(r.some(v=>v.includes('لا معدل جودة أو تأخير بلا استلام')));});

test('bulk-retail-default-delivery-once',()=>{const r=run(755,defaults(755));assert.ok(r.some(v=>v.includes('عبوات 5 × 5 = 25 وحدة')&&v.includes('فائض 2')));assert.ok(r.some(v=>v.includes('دفع كلي ١١٠٫٠٠')));assert.ok(r.some(v=>v.includes('الأقل دفعًا حسابيًا داخل السعة فقط: قطاعي')));});
for(let need=1;need<=100;need++)test('bulk-retail-ceiling-'+need,()=>{const count=Math.max(3,Math.ceil(need/7)),qty=count*7,r=run(755,{need:String(need),storage:'1000',offers:'A | 7 | 1 | 3 | 0.01'});assert.ok(r.some(v=>v.includes(`عبوات ${count} × 7 = ${qty} وحدة؛ استهلاك ${need}؛ فائض ${qty-need}`)));const f=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format((count*100+1)/100);assert.ok(r.some(v=>v.includes(`دفع كلي ${f}`)));});
test('bulk-retail-capacity-excludes-cheaper',()=>{const r=run(755,{need:'10',storage:'10',offers:'A | 10 | 20 | 1 | 0\nB | 20 | 1 | 1 | 0'});assert.ok(r.some(v=>v.includes('الأقل دفعًا حسابيًا داخل السعة فقط: A')));});
test('bulk-retail-no-feasible',()=>assert.ok(run(755,{need:'11',storage:'10',offers:'A | 10 | 1 | 1 | 0'}).some(v=>v.includes('لا عرض يفي'))));
test('bulk-retail-ties',()=>assert.ok(run(755,{need:'10',storage:'20',offers:'A | 10 | 10 | 1 | 0\nB | 5 | 5 | 1 | 0'}).some(v=>v.includes('داخل السعة فقط: A، B'))));
for(const patch of [{need:'0'},{storage:'1.5'},{offers:'A | 0 | 1 | 1 | 0'},{offers:'A | 1 | 0.001 | 1 | 0'},{offers:'A | 1 | 1 | 1 | 0\nA | 2 | 2 | 1 | 0'}])test('bulk-retail-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(755,{...defaults(755),...patch})));

test('wardrobe-session-open-items-first',()=>{const r=run(383,defaults(383));assert.ok(r.find(v=>v.startsWith('دقيقة 0-')).includes('درجB'));assert.ok(r.some(v=>v.includes('مناطق مخطط إغلاقها 2/3')));assert.ok(r.some(v=>v.includes('رفC: اتركيها مغلقة')));});
for(let budget=15;budget<=120;budget++)test('wardrobe-session-reserve-and-pauses-'+budget,()=>{const r=run(383,{budget:String(budget),reserve:'5',block:'5',rest:'2',zones:'A | لم تفتح | 4 | 4 | 4'}),needed=16,possible=budget-5>=needed;assert.ok(r.some(v=>v.includes(`مناطق مخطط إغلاقها ${possible?1:0}/1`)));const intervals=r.filter(v=>v.startsWith('دقيقة ')&&!v.includes('احتياطي')).map(v=>v.match(/^دقيقة (\d+)-(\d+):/).slice(1).map(Number));for(const [a,b] of intervals){assert.ok(b<=budget-5);if(!r.find(v=>v.startsWith(`دقيقة ${a}-${b}:`)).includes('راحة'))assert.ok(b-a<=5);}if(possible)assert.equal(intervals.at(-1)[1],16);});
test('wardrobe-session-uncontained-blocks-new',()=>{const r=run(383,{budget:'20',reserve:'5',block:'25',rest:'5',zones:'A | مفرغة | 1 | 20 | 20\nB | لم تفتح | 1 | 1 | 1'});assert.ok(r.some(v=>v.includes('مناطق مخطط إغلاقها 0/2')));});
for(const patch of [{budget:'121'},{reserve:'120'},{block:'0'},{zones:'A | مجهول | 1 | 1 | 1'},{zones:'A | لم تفتح | 0 | 1 | 1'}])test('wardrobe-session-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(383,{...defaults(383),...patch})));

test('margin-leaks-default-reconciles',()=>{const r=run(741,defaults(741));assert.ok(r.some(v=>v.includes('إجمالي هامش مبسط ١٤٠٫٠٠؛ استقطاعات ١٠٠٫٠٠؛ زيادة توصيل ٠٫٠٠؛ مساهمة بعد البنود ٤٠٫٠٠')));assert.ok(r.some(v=>v.includes('أكبر استقطاع مدخل مع التعادلات: دعم توصيل بقيمة ٤٠٫٠٠')));});
for(let paid=0;paid<=100;paid++)test('margin-leaks-delivery-signed-'+paid,()=>{const r=run(741,{hourly:'0',orders:`A | 100 | 0 | 50 | ${paid} | 40 | 0 | 0`}),adjusted=10+paid,f=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(adjusted);assert.ok(r.some(v=>v.includes(`مساهمة بعد البنود ${f}`)));});
test('margin-leaks-ties',()=>assert.ok(run(741,{hourly:'0',orders:'A | 100 | 10 | 50 | 0 | 10 | 0 | 0'}).some(v=>v.includes('خصومات، دعم توصيل'))));
for(const patch of [{hourly:'0.001'},{orders:'A | 10 | 11 | 0 | 0 | 0 | 0 | 0'},{orders:'A | 10 | 0 | 0 | 0 | 0 | 0 | 1.5'},{orders:'A | 10 | 0 | 0 | 0 | 0 | 0 | 0\nA | 10 | 0 | 0 | 0 | 0 | 0 | 0'}])test('margin-leaks-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(741,{...defaults(741),...patch})));

test('fixed-variable-default-excludes-unclassified',()=>{const r=run(749,defaults(749));assert.ok(r.some(v=>v.includes('مرجع 100 وحدة: إجمالي مصنف ٩٥٠٫٠٠')));assert.ok(r.some(v=>v.includes('بديل 150 وحدة: إجمالي مصنف ١٬١٢٥٫٠٠')));assert.ok(r.some(v=>v.includes('بنود لم تصنف 1')));});
for(let qty=0;qty<=100;qty++)test('fixed-variable-linear-'+qty,()=>{const r=run(749,{base:'50',target:String(qty),costs:'F | ثابت | 10 | 0\nV | متغير | 0 | 0.1\nM | مختلط | 5 | 0.2'}),f=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format((1500+30*qty)/100);assert.ok(r.some(v=>v.includes(`بديل ${qty} وحدة: إجمالي مصنف ${f}`)));if(!qty)assert.ok(r.some(v=>v.includes('لا متوسط للوحدة عند إنتاج صفر')));});
for(const patch of [{base:'0'},{target:'1.5'},{costs:'F | ثابت | 1 | 1'},{costs:'V | متغير | 1 | 1'},{costs:'F | مختلط | 0.001 | 1'}])test('fixed-variable-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(749,{...defaults(749),...patch})));
test('fixed-variable-all-unknown-remain-visible',()=>{const r=run(749,{base:'10',target:'0',costs:'U | لم يصنف | 7 | 2'});assert.ok(r.some(v=>v.includes('مرجع 10 وحدة: إجمالي مصنف ٠٫٠٠')));assert.ok(r.some(v=>v.includes('عند المرجع ٢٧٫٠٠ وعند البديل ٧٫٠٠')));});

test('gift-account-default-states',()=>{const r=run(756,defaults(756));assert.ok(r.some(v=>v.includes('مسلم: وحدات 1؛ نقدي ٤٠٫٠٠؛ وقت مقيم ٤٠٫٠٠؛ موسع ٨٠٫٠٠')));assert.ok(r.some(v=>v.includes('مخطط: وحدات 2؛ نقدي ٢٥٫٠٠؛ وقت مقيم ٢٠٫٠٠؛ موسع ٤٥٫٠٠؛ بيع افتراضي ١٢٠٫٠٠')));assert.ok(r.some(v=>v.includes('متبق بعد المسلم والمخطط ٧٥٫٠٠؛ ملغى مستبعد 1')));});
for(let qty=1;qty<=100;qty++)test('gift-account-quantity-not-cost-multiplier-'+qty,()=>{const r=run(756,{limit:'1000',gifts:`G | عينة | تم التسليم | 10 | 5 | 60 | 20 | 2 | ${qty}`}),f=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(qty*2);assert.ok(r.some(v=>v.includes(`مسلم: وحدات ${qty}؛ نقدي ١٥٫٠٠؛ وقت مقيم ٢٠٫٠٠؛ موسع ٣٥٫٠٠؛ بيع افتراضي ${f}`)));});
for(const patch of [{limit:'0.001'},{gifts:'G | عينة | تم التسليم | 1 | 1 | 1 | 1 | 1 | 0'},{gifts:'G | عينة | غير معروف | 1 | 1 | 1 | 1 | 1 | 1'},{gifts:'G | عينة | مخطط | 1 | 1 | 0.5 | 1 | 1 | 1'}])test('gift-account-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(756,{...defaults(756),...patch})));

test('service-pricing-default-scope',()=>{const r=run(750,defaults(750));assert.ok(r.some(v=>v.includes('زمن العمل 165 دقيقة؛ مقابل العمل ١٦٥٫٠٠؛ مواد ١٣٫٠٠')));assert.ok(r.some(v=>v.includes('تكلفة خدمة مدخلة ٢١٣٫٠٠')&&v.includes('سعر حسابي ٢٦٦٫٢٥')));});
for(let margin=0;margin<=80;margin++)test('service-pricing-margin-not-markup-'+margin,()=>{const cents=Math.ceil(10000/(100-margin)),r=run(750,{rate:'0',travel:'1',allocation:'0',margin:String(margin),tasks:'T | 1 | 1',materials:'M | 0 | 0'}),f=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(cents/100);assert.ok(r.some(v=>v.includes(`سعر حسابي ${f}`)));assert.ok(cents*(100-margin)>=10000);if(cents)assert.ok((cents-1)*(100-margin)<10000);});
for(const patch of [{margin:'81'},{margin:'1.5'},{tasks:'T | 1 | 0'},{materials:'M | 100001 | 1'},{rate:'0.001'}])test('service-pricing-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(750,{...defaults(750),...patch})));
test('service-pricing-zero-does-not-invent-margin',()=>assert.ok(run(750,{rate:'0',travel:'0',allocation:'0',margin:'50',tasks:'T | 1 | 1',materials:'M | 0 | 0'}).some(v=>v.includes('هامش فعلي غير معرف'))));

test('market-comparison-default-normalized-not-shipping',()=>{const r=run(743,defaults(743));assert.ok(r.some(v=>v.includes('عينة قابلة للمقارنة 2 عرض')&&v.includes('وسيط ١٠٠٫٠٠')));assert.ok(r.some(v=>v.includes('سعر المنتج للوحدة ٩٠٫٠٠؛ شامل توصيل العبوة موزعًا على وحداتها ١٠٠٫٠٠')));});
for(let days=0;days<=60;days++)test('market-comparison-age-inclusive-'+days,()=>{const date=new Date(Date.UTC(2026,11,1)-days*86400000).toISOString().slice(0,10),r=run(743,{asof:'2026-12-01',age:'30',mine:'100',spec:'A',quotes:`Q | A | ${date} | 2 | 200 | 10 | وصف | قابل للمقارنة`});assert.ok(r.some(v=>v.includes(days<=30?'عينة قابلة للمقارنة 1 عرض':'لا عينة تستوفي')));});
test('market-comparison-zero-median',()=>assert.ok(run(743,{...defaults(743),quotes:'Q | A | 2026-12-01 | 1 | 0 | 0 | وصف | قابل للمقارنة'}).some(v=>v.includes('نسبة فرق غير معرفة'))));
for(const patch of [{quotes:'Q | A | 2026-12-02 | 1 | 1 | 0 | وصف | قابل للمقارنة'},{quotes:'Q | A | 2026-12-01 | 0 | 1 | 0 | وصف | قابل للمقارنة'},{mine:'0.001'},{age:'366'}])test('market-comparison-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(743,{...defaults(743),...patch})));

test('profit-allocation-default-cash-caps-profit',()=>{const r=run(757,defaults(757));assert.ok(r.some(v=>v.includes('حد التخصيص الأصغر')&&v.includes('٥٠٠٫٠٠')));assert.ok(r.some(v=>v.includes('إعادة استثمار تختارينها: 40% = ٢٠٠٫٠٠')));});
for(let cents=0;cents<=100;cents++)test('profit-allocation-cent-conservation-'+cents,()=>{const r=run(757,{profit:String(cents/100),loss:'0',cash:'1',due:'0',buckets:'A | 33\nB | 33\nC | 34'}),values=r.filter(v=>/^[ABC]:/.test(v)).map(v=>Number(v.split(' = ')[1].replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/٫/g,'.').replace('.','').replace(/\D/g,'')));assert.equal(values.reduce((a,b)=>a+b,0),cents);const expected=[33,33,34].map((p,index)=>({index,n:Math.floor(cents*p/100),remainder:cents*p%100}));let left=cents-expected.reduce((a,b)=>a+b.n,0);for(const e of [...expected].sort((a,b)=>b.remainder-a.remainder||a.index-b.index)){if(!left)break;e.n++;left--;}assert.deepEqual(values,expected.map(e=>e.n));});
for(const patch of [{buckets:'A | 99'},{buckets:'A | 50\nA | 50'},{buckets:'A | 99.5\nB | 0.5'},{profit:'0.001'}])test('profit-allocation-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(757,{...defaults(757),...patch})));
test('profit-allocation-no-negative-cash-or-profit',()=>{const r=run(757,{profit:'1',loss:'2',cash:'3',due:'4',buckets:'A | 100'});assert.ok(r.some(v=>v==='A: 100% = ٠٫٠٠.'));assert.ok(r.some(v=>v.includes('خسائر لم تغط ١٫٠٠')));assert.ok(r.some(v=>v.includes('عجز التزامات ١٫٠٠')));});

test('quarter-report-default-weighted',()=>{const r=run(758,defaults(758));assert.ok(r.some(v=>v.includes('الربع: صافي مبيعات ٢٬٩٠٠٫٠٠؛ تكلفة مباع ١٬٣٥٠٫٠٠؛ مصروفات ٩٠٠٫٠٠؛ ناتج مبسط ٦٥٠٫٠٠؛ هامش ربع مرجح 22.41%')));assert.ok(r.some(v=>v.includes('شهور ناتجها سالب 1/3')));});
for(let q=1;q<=4;q++)for(let year=2020;year<=2030;year++)test('quarter-report-month-membership-'+year+'-'+q,()=>{const rows=Array.from({length:3},(_,i)=>`${year}-${String((q-1)*3+i+1).padStart(2,'0')} | ${i+1} | 0 | 0 | 0 | ${i+1} | 1`).reverse().join('\n'),r=run(758,{year:String(year),quarter:String(q),months:rows});assert.ok(r.some(v=>v.includes('طلبات 6؛ متوسط صافي قيمة الطلب ١٫٠٠')));assert.ok(r.some(v=>v.includes('هامش ربع مرجح 100%')));});
for(const patch of [{quarter:'5'},{months:'2026-10 | 1 | 2 | 0 | 0 | 1 | 1\n2026-11 | 1 | 0 | 0 | 0 | 1 | 1\n2026-12 | 1 | 0 | 0 | 0 | 1 | 1'},{months:'2026-10 | 1 | 0 | 0 | 0 | 1 | 1\n2026-10 | 1 | 0 | 0 | 0 | 1 | 1\n2026-12 | 1 | 0 | 0 | 0 | 1 | 1'}])test('quarter-report-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(758,{...defaults(758),...patch})));
test('quarter-report-zero-denominators',()=>{const r=run(758,{year:'2026',quarter:'1',months:'2026-01 | 0 | 0 | 1 | 0 | 0 | 0\n2026-02 | 0 | 0 | 0 | 0 | 0 | 0\n2026-03 | 0 | 0 | 0 | 0 | 0 | 0'});assert.ok(r.some(v=>v.includes('هامش ربع مرجح غير معرف')));assert.ok(r.some(v=>v.includes('متوسط صافي قيمة الطلب غير معرف')));});

test('cash-daybook-default-reconciles',()=>{const r=run(751,defaults(751));assert.ok(r.some(v=>v.includes('صافي حركة تشغيل نقدية ١٢٠٫٠٠')));assert.ok(r.some(v=>v.includes('صافي تمويل مالك ٢٠٠٫٠٠')));assert.ok(r.some(v=>v.includes('ختام محسوب ٤٢٠٫٠٠')));assert.ok(r.some(v=>v.includes('متطابق حسابيًا فقط')));});
for(let cash=0;cash<=100;cash++)test('cash-daybook-cent-reconcile-'+cash,()=>{const r=run(751,{month:'2026-11',opening:'0',counted:String(cash/100),entries:`A | 2026-11-01 | ضخ مالك | 1\nB | 2026-11-01 | صرف مشروع | ${String((101-cash)/100)}`}),expected=(cash-1)/100,f=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(expected);assert.ok(r.some(v=>v.includes(`ختام محسوب ${f}`)));assert.ok(r.some(v=>v.includes('فرق العد ناقص المحسوب ٠٫٠١')));});
for(const patch of [{month:'2026-13'},{entries:'A | 2026-12-01 | قبض بيع | 1'},{entries:'A | 2026-11-01 | قبض بيع | 0'},{entries:'A | 2026-11-01 | قبض بيع | 0.001'},{entries:'A | 2026-11-01 | قرض | 1'}])test('cash-daybook-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(751,{...defaults(751),...patch})));
test('cash-daybook-uncounted-does-not-assume-match',()=>assert.ok(run(751,{...defaults(751),counted:'لم يعد'}).some(v=>v.includes('لا تطابق مفترض'))));

test('loyalty-default-cancelled-no-point',()=>{const r=run(699,defaults(699));assert.ok(r.some(v=>v.includes('A: طلبات مؤهلة 2')&&v.includes('تقدم الدورة الحالية 2/10')));assert.ok(r.some(v=>v.includes('B: طلبات مؤهلة 0؛ ملغاة 1')));});
for(let n=1;n<=100;n++)test('loyalty-cycle-'+n,()=>{const r=run(699,{threshold:'10',asof:'2026-12-01',events:Array.from({length:n},(_,i)=>`E${i} | A | 2026-11-01 | طلب مكتمل مؤهل | O${i}`).join('\n')});assert.ok(r.some(v=>v.includes(`مكافآت مكتسبة ${Math.floor(n/10)}؛ مستبدلة 0؛ متاحة ${Math.floor(n/10)}؛ تقدم الدورة الحالية ${n%10}/10؛ طلبات مؤهلة للدورة التالية ${10-n%10}`)));});
test('loyalty-redemption-does-not-add-point',()=>{const r=run(699,{threshold:'1',asof:'2026-12-01',events:'E1 | A | 2026-11-01 | طلب مكتمل مؤهل | O1\nE2 | A | 2026-11-02 | استبدال مكافأة | R1'});assert.ok(r.some(v=>v.includes('طلبات مؤهلة 1؛ ملغاة 0؛ مكافآت مكتسبة 1؛ مستبدلة 1؛ متاحة 0')));});
for(const events of ['E1 | A | 2026-11-01 | استبدال مكافأة | R1','E1 | A | 2026-12-02 | طلب مكتمل مؤهل | O1','E1 | A | 2026-11-01 | طلب مكتمل مؤهل | O1\nE2 | B | 2026-11-02 | طلب مكتمل مؤهل | O1','E1 | A | 2026-11-01 | طلب مكتمل مؤهل | O1\nE2 | A | 2026-11-01 | استبدال مكافأة | R1'])test('loyalty-reject-'+events,()=>assert.throws(()=>run(699,{threshold:'1',asof:'2026-12-01',events})));

test('popular-products-default-metrics-diverge',()=>{const r=run(696,defaults(696));assert.ok(r.some(v=>v.includes('الأعلى في صافي الوحدات مع التعادل: A')));assert.ok(r.some(v=>v.includes('الأعلى في عدد الطلبات المحتفظة مع التعادل: B')));assert.ok(r.some(v=>v.includes('الأعلى في صافي قيمة السطور مع التعادل: B')));});
for(let returned=0;returned<=100;returned++)test('popular-products-net-'+returned,()=>{const r=run(696,{start:'2026-11-01',end:'2026-11-30',rows:`O | 2026-11-01 | A | مكتمل | 100 | ${returned} | 100 | ${returned}`});assert.ok(r.some(v=>v.includes(`صافي محتفظ به ${100-returned}؛ طلبات احتفظت بوحدة على الأقل ${returned===100?0:1}`)));assert.ok(r.some(v=>v.includes(`إجمالي صافي وحدات ${100-returned}`)));});
for(const patch of [{end:'2026-10-01'},{rows:'O | 2026-11-01 | A | مكتمل | 1 | 2 | 1 | 0'},{rows:'O | 2026-11-01 | A | مكتمل | 1 | 0 | 1 | 2'},{rows:'O | 2026-11-01 | A | مكتمل | 1 | 0 | 1 | 0\nO | 2026-11-02 | B | مكتمل | 1 | 0 | 1 | 0'}])test('popular-products-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(696,{...defaults(696),...patch})));
test('popular-products-empty-period-no-winner',()=>assert.ok(run(696,{...defaults(696),start:'2026-12-01',end:'2026-12-02'}).some(v=>v.includes('لا أعلى موجب في صافي الوحدات'))));

test('delivery-options-default-last-trip-whole',()=>{const r=run(691,defaults(691));assert.ok(r.some(v=>v.includes('رحلة مجمعة: وحدات فوترة 3 رحلة')));assert.ok(r.some(v=>v.includes('رسوم نقدية ١٥٠٫٠٠؛ وقت مقيم ٢٠٫٠٠؛ توصيل محصل ١٠٥٫٠٠؛ صافي حمل نقدي ٤٥٫٠٠؛ حمل مع وقت ٦٥٫٠٠')));});
for(let n=1;n<=100;n++)test('delivery-options-capacity-ceiling-'+n,()=>{const trips=Math.ceil(n/7),r=run(691,{orders:String(n),collected:'1',offers:'A | لكل رحلة | 1 | 7 | 2 | 0.5 | 6 | 10'}),f=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(trips*2);assert.ok(r.some(v=>v.includes(`وحدات فوترة ${trips} رحلة`)));assert.ok(r.some(v=>v.includes(`رسوم نقدية ${f}`)));});
test('delivery-options-pickup-no-collected-fee',()=>assert.ok(run(691,{orders:'1',collected:'100',offers:'A | استلام عميل | 0 | 1 | 0 | 0 | 0 | 0'}).some(v=>v.includes('توصيل محصل ٠٫٠٠'))));
for(const patch of [{orders:'0'},{offers:'A | لكل طلب | 1 | 2 | 0 | 0 | 0 | 0'},{offers:'A | استلام عميل | 1 | 1 | 0 | 0 | 0 | 0'},{collected:'0.001'}])test('delivery-options-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(691,{...defaults(691),...patch})));

test('partner-settlement-default',()=>{const r=run(697,defaults(697));assert.ok(r.some(v=>v.includes('A:')&&v.includes('ترد للصندوق حسابيًا ١٤٠٫٠٠')));assert.ok(r.some(v=>v.includes('B:')&&v.includes('تستقبل حسابيًا ٣٤٠٫٠٠')));assert.ok(r.some(v=>v.includes('نقد صندوق بعد تكاليفه ٢٠٠٫٠٠')));});
for(let n=0;n<=100;n++)test('partner-settlement-cent-conservation-'+n,()=>{const r=run(697,{revenue:String((100+n)/100),participants:'A | 1 | 33\nB | 1 | 67',costs:'C | صندوق | 1',receipts:`R | صندوق | ${String((100+n)/100)}`}),f=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n/100);assert.ok(r.some(v=>v.includes(`فائض موزع ${f}`)));assert.ok(r.some(v=>v.includes(`نقد صندوق بعد تكاليفه ${f} = صافي ما يستقبلنه ناقص ما يرد للصندوق ${f}`)));});
for(const patch of [{revenue:'1'},{participants:'A | 1 | 50\nB | 1 | 49'},{costs:'C | Z | 1'},{costs:'C | A | 1001'},{receipts:'R | صندوق | 999'}])test('partner-settlement-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(697,{...defaults(697),...patch})));

test('packaging-default-review-gate',()=>{const r=run(690,defaults(690));assert.ok(r.some(v=>v.includes('شراء 2 حزمة؛ عبوات متبقية 10')));assert.ok(r.some(v=>v.includes('الأقل دفعًا ضمن البوابات المدخلة مع التعادل: A')));});
for(let width=1;width<=30;width++)for(const reviewed of [true,false])test('packaging-upright-fit-'+width+'-'+reviewed,()=>{const fit=width>=9,r=run(690,{item:'12 | 8 | 5',clearance:'0.5',orders:'1',budget:'10',options:`A | 13 | ${width} | 6 | 1 | 1 | 0 | ${reviewed?'ملاءمة استخدام راجعتها':'لم تراجع'} | وصف`});assert.ok(r.some(v=>v.includes(fit&&reviewed?'الأقل دفعًا ضمن البوابات':'لا خيار يستوفي')));});
test('packaging-horizontal-rotation-allowed',()=>assert.ok(run(690,{...defaults(690),options:'A | 9 | 13 | 6 | 1 | 1 | 0 | ملاءمة استخدام راجعتها | وصف'}).some(v=>v.includes('الأقل دفعًا ضمن البوابات'))));
test('packaging-tilt-not-allowed',()=>assert.ok(run(690,{...defaults(690),options:'A | 13 | 6 | 9 | 1 | 1 | 0 | ملاءمة استخدام راجعتها | وصف'}).some(v=>v.includes('لا خيار يستوفي'))));
for(const patch of [{item:'1 | 2'},{clearance:'11'},{orders:'0'},{options:'A | 0 | 1 | 1 | 1 | 1 | 0 | لم تراجع | وصف'}])test('packaging-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(690,{...defaults(690),...patch})));

test('event-quote-default-separates-customer-cost',()=>{const r=run(700,defaults(700));assert.ok(r.some(v=>v.includes('تكلفة أصناف وتوصيل ١٧٥٫٠٠')));assert.ok(r.some(v=>v.includes('إجمالي العرض ٢٨٥٫٠٠')));const start=r.indexOf('بداية مسودة للعميل للمراجعة والنسخ اليدوي فقط:'),end=r.indexOf('نهاية مسودة العميل.');assert.ok(!r.slice(start,end).some(v=>v.includes('تكلفة')||v.includes('هامش')));});
for(let q=1;q<=100;q++)test('event-quote-quantity-'+q,()=>{const r=run(700,{reference:'Q',discount:'0',delivery:'1',deliveryCost:'0.5',items:`A | ${q} | 1 | 0.5`}),f=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(q+1);assert.ok(r.some(v=>v.includes(`إجمالي العرض ${f}`)));});
for(const patch of [{discount:'1000'},{items:'A | 0 | 1 | 1'},{items:'A | 1 | 0.001 | 1'},{reference:''}])test('event-quote-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(700,{...defaults(700),...patch})));

test('declutter-default-prepared-not-exited',()=>{const r=run(400,defaults(400));assert.ok(r.some(v=>v.includes('إجمالي خرج فعليًا 5 قطعة؛ تبرع تم 3؛ بيع تم 2؛ تجهيز فقط 5')));assert.ok(r.some(v=>v.includes('لم يسجل، لا نفترض فشلًا')));});
for(let n=0;n<=100;n++)test('declutter-independent-buckets-'+n,()=>{const r=run(400,{start:'2026-12-01',asof:'2026-12-01',zones:'A\nB',days:`2026-12-01 | A | تجهيز فقط | ${n}\n2026-12-01 | A | بيع تم | 2`});assert.ok(r.some(v=>v.includes(`إجمالي خرج فعليًا 2 قطعة؛ تبرع تم 0؛ بيع تم 2؛ تجهيز فقط ${n}`)));assert.ok(r.some(v=>v.includes('اقتراح جلسة المراجعة التالية: B')));});
for(const patch of [{asof:'2026-01-01'},{days:'2026-12-02 | درجA | بيع تم | 1'},{zones:'A\nA'},{days:'2026-12-01 | درجA | نية | 1'}])test('declutter-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(400,{...defaults(400),...patch})));

test('seasonal-wardrobe-default-intersections',()=>{const r=run(386,defaults(386));assert.ok(r.some(v=>v.includes('A:')&&v.includes('جاهز 6')&&v.includes('تحتاج الاثنين 1')&&v.includes('عناية دون تكرار 4')));assert.ok(r.some(v=>v.includes('جاهز للاستخدام الحالي من المحتفظ به 3؛ جاهز حسابيًا لتخزين الموسم الخارج 6')));});
for(let n=0;n<=5;n++)for(let c=0;c<=n;c++)for(let f=0;f<=n;f++)for(let i=Math.max(0,c+f-n);i<=Math.min(c,f);i++)test(`seasonal-wardrobe-sets-${n}-${c}-${f}-${i}`,()=>{const ready=c-i,union=n-ready,r=run(386,{season:'شتاء',capacity:'100',items:`A | صيف | احتفاظ | ${n} | ${c} | ${f} | ${i}`});assert.ok(r.some(v=>v.includes(`جاهز ${ready}؛`)&&v.includes(`عناية دون تكرار ${union}`)));});
for(const items of ['A | صيف | احتفاظ | 5 | 4 | 4 | 0','A | صيف | احتفاظ | 5 | 2 | 1 | 2','A | صيف | احتفاظ | 1 | 2 | 0 | 0'])test('seasonal-wardrobe-reject-'+items,()=>assert.throws(()=>run(386,{...defaults(386),items})));

test('ten-minute-lessons-default-practice-gate',()=>{const r=run(840,defaults(840));assert.ok(r.some(v=>v.includes('من الدقيقة 10 إلى 15 (5 دقائق)')));assert.ok(r.some(v=>v.includes('الخطة متوقفة عند تدريب الدرس السابق')));assert.ok(!r.some(v=>v.includes('L2 / تطبيق: من الدقيقة')));});
for(let done=0;done<=60;done++)test('ten-minute-lessons-resume-'+done,()=>{const r=run(840,{skill:'X',start:'2026-12-01',days:'10',lessons:`L | عنوان | https://example.com/lesson | 60 | ${done} | لم يتم`}),planned=r.reduce((sum,v)=>sum+Number(v.match(/تعلم مقترح (\d+)\/10/)?.[1]||0),0);assert.equal(planned,60-done);assert.ok(r.some(v=>v.includes(`دقائق ${done}/60`)));});
for(const patch of [{lessons:'L | عنوان | http://example.com | 1 | 0 | لم يتم'},{lessons:'L | عنوان | https://example.com | 10 | 11 | لم يتم'},{lessons:'L | عنوان | https://example.com | 10 | 1 | تم'},{days:'31'}])test('ten-minute-lessons-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(840,{...defaults(840),...patch})));

test('weekly-review-default-capacity',()=>{const r=run(839,defaults(839));assert.ok(r.some(v=>v.includes('وقت أنجز بالفعل 50 دقيقة')));assert.ok(r.some(v=>v.includes('مقترح أسبوع قادم B')));assert.ok(r.some(v=>v.includes('خارج سعة الأسبوع C')));});
for(let capacity=0;capacity<=100;capacity++)test('weekly-review-capacity-'+capacity,()=>{const r=run(839,{review:'2026-12-01',capacity:String(capacity),tasks:'A | مهمة | جزئي | 10 | 40 | ترحيل | 5\nB | مهمة | لم يبدأ | 0 | 20 | ترحيل | 1'}),expected=capacity>=60?60:capacity>=40?40:capacity>=20?20:0;assert.ok(r.some(v=>v.includes(`وقت ${expected}/${capacity}؛ متبق سعة ${capacity-expected}`)));assert.ok(r.some(v=>v.includes('وقت أنجز بالفعل 10 دقيقة')));});
for(const tasks of ['A | مهمة | تم | 10 | 1 | إغلاق | 1','A | مهمة | لم يبدأ | 1 | 10 | ترحيل | 1','A | مهمة | جزئي | 0 | 10 | ترحيل | 1','A | مهمة | ألغي | 5 | 5 | ترحيل | 1'])test('weekly-review-reject-'+tasks,()=>assert.throws(()=>run(839,{...defaults(839),tasks})));

test('sermon-notes-default-provenance-separated',()=>{const r=run(798,defaults(798));assert.ok(r.some(v=>v.startsWith('N1 / مما سجلتِ أنك سمعتِه')));assert.ok(r.some(v=>v.startsWith('تأملك الشخصي المنفصل N1:')));assert.ok(r.some(v=>v.includes('جلسات استماع مختلفة بالتاريخ والعنوان 2؛ خطوات لم تبدأ 1')));});
for(let n=1;n<=100;n++)test('sermon-notes-group-count-'+n,()=>{const r=run(798,{start:'2026-11-01',end:'2026-12-01',notes:Array.from({length:n},(_,i)=>`N${i} | 2026-11-01 | عنوان | فكرة${i} | لا تأمل | لا خطوة | لا إجراء`).join('\n')});assert.ok(r.some(v=>v.includes(`عنوان: نقاط ${n}`)));assert.ok(r.some(v=>v.includes('جلسات استماع مختلفة بالتاريخ والعنوان 1')));assert.equal(r.filter(v=>v.includes('/ مما سجلتِ أنك سمعتِه')).length,n);});
for(const patch of [{end:'2026-01-01'},{notes:'N | 2026-11-01 | عنوان | فكرة | تأمل | لا خطوة | جربت'},{notes:'N | 2026-11-01 | عنوان | فكرة | تأمل | خطوة | لا إجراء'},{notes:'N | 2026-02-30 | عنوان | فكرة | تأمل | لا خطوة | لا إجراء'}])test('sermon-notes-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(798,{...defaults(798),...patch})));

test('power-register-default-not-legal-authority',()=>{const r=run(912,defaults(912));assert.ok(r.some(v=>v.includes('مرشحة لمراجعة مستند فعلي 1')));assert.ok(r.some(v=>v.includes('إلغاء مسجل نافذ حسابيًا')));assert.ok(r.some(v=>v.includes('نهاية مجهولة')));});
for(let offset=-30;offset<=30;offset++)test('power-register-end-inclusive-'+offset,()=>{const end=new Date(Date.UTC(2026,11,1)+offset*86400000).toISOString().slice(0,10),r=run(912,{asof:'2026-12-01',principal:'A',scope:'S',records:`P | A | B | رسمي حسب إدخالك | 2026-01-01 | ${end} | لا إلغاء مسجل | S`});assert.ok(r.some(v=>v.includes(`مرشحة لمراجعة مستند فعلي ${offset>=0?1:0}`)));});
test('power-register-revocation-on-day-and-no-substring-scope',()=>{const r=run(912,{asof:'2026-12-01',principal:'A',scope:'S1',records:'P | A | B | رسمي حسب إدخالك | 2026-01-01 | 2026-12-31 | 2026-12-01 | S1\nQ | A | B | عرفي حسب إدخالك | 2026-01-01 | 2026-12-31 | لا إلغاء مسجل | S10'});assert.ok(r.some(v=>v.includes('سجلات مطابقة للموكل ومرشح النطاق 1؛ مرشحة لمراجعة مستند فعلي 0')));});
for(const records of ['P | A | A | رسمي حسب إدخالك | 2026-01-01 | 2026-12-31 | لا إلغاء مسجل | S','P | A | B | رسمي حسب إدخالك | 2026-01-01 | مجهول | 2025-01-01 | S','P | A | B | رسمي حسب إدخالك | 2026-01-01 | مجهول | لا إلغاء مسجل | S,S'])test('power-register-reject-'+records,()=>assert.throws(()=>run(912,{...defaults(912),records})));

test('dhikr-default-unknown-not-zero',()=>{const r=run(800,defaults(800));assert.ok(r.some(v=>v.includes('إجمالي مسجل هذا الأسبوع المنتهي باليوم 75؛ أيام معلومة 3/7؛ متوسط اليوم المعلوم 25')));assert.ok(r.some(v=>v.includes('متبق للهدف الشخصي 75')));});
for(let count=0;count<=100;count++)test('dhikr-personal-target-'+count,()=>{const r=run(800,{date:'2026-12-01',goal:'50',count:String(count),history:'2026-11-30 | 0'});assert.ok(r.some(v=>v.includes(count>=50?'وصلتِ لهدفك الشخصي':'متبق للهدف الشخصي '+(50-count))));assert.ok(r.some(v=>v.includes(`إجمالي مسجل هذا الأسبوع المنتهي باليوم ${count}؛ أيام معلومة 2/7`)));});
for(const patch of [{history:'2026-12-01 | 1'},{history:'2026-11-24 | 1'},{count:'1.5'},{goal:'0'}])test('dhikr-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(800,{...defaults(800),...patch})));

test('annual-care-cost-default',()=>{const r=run(931,defaults(931));assert.ok(r.some(v=>v.includes('سنة 2026: فاتورة إجمالية ٩٠٠٫٠٠؛ تحمل جهة مباشر ٢٥٠٫٠٠؛ دفعت الأسرة ٦٥٠٫٠٠؛ استرداد وصل ١٠٠٫٠٠؛ صافي تحمل ٥٥٠٫٠٠')));});
for(let coverage=0;coverage<=100;coverage++)test('annual-care-cost-coverage-'+coverage,()=>{const refund=100-coverage,r=run(931,{year:'2026',expenses:`C | A | 2026-01-01 | آخر | 100 | ${coverage} | ${refund}`});assert.ok(r.some(v=>v.startsWith('سنة 2026:')&&v.includes('صافي تحمل ٠٫٠٠')));});
for(const expenses of ['C | A | 2026-01-01 | آخر | 100 | 101 | 0','C | A | 2026-01-01 | آخر | 100 | 20 | 81','C | A | 2026-02-30 | آخر | 1 | 0 | 0','C | A | 2026-01-01 | آخر | 0.001 | 0 | 0'])test('annual-care-cost-reject-'+expenses,()=>assert.throws(()=>run(931,{year:'2026',expenses})));
test('annual-care-cost-outside-year',()=>assert.ok(run(931,{year:'2027',expenses:defaults(931).expenses}).some(v=>v.startsWith('سنة 2027:')&&v.includes('صافي تحمل ٠٫٠٠؛ خارج السنة 3'))));

test('patient-visits-default-consent-breaks',()=>{const r=run(938,defaults(938));assert.ok(r.some(v=>v.includes('G1: مقترح 2026-12-01 16:00 إلى 16:30')));assert.ok(r.some(v=>v.includes('G2: مقترح 2026-12-01 16:45 إلى 17:15')));assert.ok(!r.some(v=>v.includes('G3: مقترح')));});
for(let limit=0;limit<=100;limit++)test('patient-visits-minute-cap-'+limit,()=>{const r=run(938,{date:'2026-12-01',window:'16:00 | 18:00',gap:'5',limit:String(limit),requests:'A | 16:00 | 17:00 | 20 | وافق المريض لهذه المجموعة\nB | 16:00 | 18:00 | 20 | وافق المريض لهذه المجموعة'}),count=limit>=40?2:limit>=20?1:0;assert.ok(r.some(v=>v.includes(`مجموعات مقترحة ${count}؛ دقائق زيارة ${count*20}/${limit}`)));});
for(const patch of [{window:'18:00 | 16:00'},{requests:'A | 16:00 | 18:00 | 0 | وافق المريض لهذه المجموعة'},{requests:'A | 24:00 | 18:00 | 1 | لم يوافق'},{gap:'121'}])test('patient-visits-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(938,{...defaults(938),...patch})));

test('long-course-default-admin-not-treatment',()=>{const r=run(935,defaults(935));assert.ok(r.some(v=>v.includes('A: حضر حسب السجل 1/10؛ متبق عددي 9؛ فاتت 1')));assert.ok(r.some(v=>v.includes('عدد متبق بلا موعد مستقبلي مسجل 8')));});
for(let attended=0;attended<=60;attended++)test('long-course-attendance-'+attended,()=>{const dates=Array.from({length:attended},(_,i)=>new Date(Date.UTC(2026,0,1)+i*86400000).toISOString().slice(0,10)),sessions=[...dates.map((d,i)=>`S${i} | A | ${d} | حضرت حسب سجلي`),'F | A | 2026-12-10 | مقررة'].join('\n'),r=run(935,{asof:'2026-12-01',courses:'A | 60',sessions});assert.ok(r.some(v=>v.includes(`حضر حسب السجل ${attended}/60؛ متبق عددي ${60-attended}`)));if(attended===60)assert.ok(r.some(v=>v.includes('مواعيد مستقبلية أكثر من العدد المتبقي')));});
for(const patch of [{sessions:'S | A | 2026-12-02 | حضرت حسب سجلي'},{sessions:'S | A | 2026-12-02 | فاتت'},{sessions:'S | Z | 2026-11-01 | مقررة'},{sessions:'S | A | 2026-11-01 | حضرت حسب سجلي\nQ | A | 2026-11-01 | مقررة'}])test('long-course-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(935,{...defaults(935),...patch})));

test('salon-calendar-default-buffer',()=>{const r=run(951,defaults(951));assert.ok(r.some(v=>v.includes('A /')&&v.includes('بعد المناسبة بمقدار 15 دقيقة')));assert.ok(r.some(v=>v.includes('أقرب بداية للمناسبة ضمن الشروط الحسابية: B')));});
for(let offset=0;offset<=100;offset++)test('salon-calendar-buffer-boundary-'+offset,()=>{const r=run(951,{event:'2026-12-10 18:00',travel:String(offset),buffer:'0',lead:'24',offers:'A | 2026-12-10 16:00 | 60 | فراغ بديل',busy:'شغل | 2026-12-10 12:00 | 2026-12-10 13:00'});assert.ok(r.some(v=>v.includes(offset<=60?'أقرب بداية للمناسبة ضمن الشروط الحسابية: A':'لا خيار يناسب الشروط المدخلة')));});
for(const patch of [{event:'2026-02-30 18:00'},{offers:'A | 2026-12-10 24:00 | 1 | فراغ بديل'},{busy:'X | 2026-12-10 13:00 | 2026-12-10 12:00'},{lead:'169'}])test('salon-calendar-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(951,{...defaults(951),...patch})));

test('care-budget-default',()=>{const r=run(949,defaults(949));assert.ok(r.some(v=>v.includes('Q /')&&v.includes('مؤجل')));assert.ok(r.some(v=>v.includes('R /')&&v.includes('يدخل')));});
for(let n=0;n<=100;n++)test('care-budget-cent-boundary-'+n,()=>{const r=run(949,{month:'2026-12',cap:(n/100).toFixed(2),reserve:'0',actual:'A | 2026-12-01 | شراء | 0 | 0',plans:'P | رغبة | 1 | 0.50 | 1'});assert.ok(r.some(v=>v.startsWith('P /')&&v.includes(n>=50?'يدخل المقترح':'مؤجل')));});
for(const patch of [{month:'2026-13'},{reserve:'501'},{actual:'A | 2026-11-30 | شراء | 5 | 0'},{actual:'A | 2026-12-01 | شراء | 5 | 6'},{plans:'A | رغبة | 1 | 1 | 1'},{cap:'1.001'}])test('care-budget-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(949,{...defaults(949),...patch})));

test('craft-season-calendar-month-clamp',()=>{const r=run(713,{...defaults(713),event:'2027-04-30'});assert.ok(r[0].includes('2027-02-28'));});
for(let n=1;n<=101;n++)test('craft-season-reverse-capacity-'+n,()=>{const r=run(713,{season:'اختبار',event:'2027-01-31',today:'2026-11-01',capacity:'10',buffer:'0',blocked:'لا يوجد',stages:`A | تجهيز | ${n}`});const start=new Date(Date.parse('2027-01-31T00:00:00Z')-Math.ceil(n/10)*86400000).toISOString().slice(0,10);assert.ok(r.some(v=>v.includes('بداية العمل المحسوبة '+start)));});
test('craft-season-blocked-reserve',()=>{const r=run(713,{season:'اختبار',event:'2027-01-31',today:'2027-01-28',capacity:'10',buffer:'1',blocked:'2027-01-29',stages:'A | تجهيز | 20'});assert.ok(r.some(v=>v.includes('بداية العمل المحسوبة 2027-01-27')));assert.ok(r.some(v=>v.includes('10 دقيقة موزعة في الماضي')));});
for(const patch of [{capacity:'0'},{event:'2026-11-01'},{buffer:'31'},{blocked:'2027-01-28\n2027-01-28'},{stages:'A | أول | 10\nA | آخر | 20'}])test('craft-season-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(713,{...defaults(713),...patch})));

for(let n=1;n<=101;n++)test('reading-page-capacity-'+n,()=>{const r=run(862,{asof:'2026-12-01',daily:'10',weekdays:'0,1,2,3,4,5,6',books:`A | كتاب | ${n} | 0 | حالي`});const finish=new Date(Date.parse('2026-12-01T00:00:00Z')+Math.ceil(n/10)*86400000).toISOString().slice(0,10);assert.ok(r.some(v=>v.includes('نهاية القايمة الحسابية '+finish)));});
test('reading-shared-day',()=>{const r=run(862,{asof:'2026-12-01',daily:'10',weekdays:'0,1,2,3,4,5,6',books:'A | أول | 3 | 0 | حالي\nB | آخر | 7 | 0 | لاحق'});assert.ok(r.some(v=>v.includes('نهاية القايمة الحسابية 2026-12-02')));});
test('reading-weekday-only',()=>{const r=run(862,{asof:'2026-12-01',daily:'10',weekdays:'1',books:'A | أول | 20 | 0 | حالي'});assert.ok(r.some(v=>v.includes('نهاية القايمة الحسابية 2026-12-14')));});
for(const patch of [{daily:'0'},{weekdays:'1,1'},{books:'A | كتاب | 10 | 11 | حالي'},{books:'A | كتاب | 10 | 10 | حالي'},{books:'A | كتاب | 10 | 9 | انتهى'},{books:'A | أول | 10 | 0 | حالي\nB | آخر | 10 | 0 | حالي'}])test('reading-plan-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(862,{...defaults(862),...patch})));

for(let n=0;n<=100;n++)test('transport-refund-cents-'+n,()=>{const r=run(883,{month:'2026-12',budget:'1',logs:`A | 2026-12-01 | سوق | حافلة | 2 | 1 | ${(n/100).toFixed(2)}`});const amount=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format((100-n)/100);assert.ok(r.some(v=>v.startsWith('رحلات مسجلة 1')&&v.includes('صافي '+amount)));assert.ok(r.some(v=>v.includes('رحلات ركاب 2')));});
test('transport-zero-no-share',()=>assert.ok(run(883,{month:'2026-12',budget:'0',logs:'A | 2026-12-01 | سوق | مشي | 1 | 0 | 0'}).some(v=>v.includes('غير محسوبة عند صفر'))));
for(const patch of [{logs:'A | 2026-11-30 | سوق | باص | 1 | 1 | 0'},{logs:'A | 2026-12-01 | سوق | باص | 0 | 1 | 0'},{logs:'A | 2026-12-01 | سوق | باص | 1 | 1 | 2'},{budget:'1.001'},{logs:'A | 2026-12-01 | سوق | باص | 1 | 1 | 0\nA | 2026-12-02 | سوق | باص | 1 | 1 | 0'}])test('transport-ledger-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(883,{...defaults(883),...patch})));

for(let n=1;n<=101;n++)test('eid-gift-stock-conservation-'+n,()=>{const r=run(776,{gift:'هدية',stock:String(n),reserve:'0',families:'A | 200 | 0 | 1 | نشط'});assert.ok(r.some(v=>v.includes('تخصيص قادم '+n+'، طلب نشط بلا تخصيص '+(200-n)+'، مخزون بعد التخصيص المقترح 0')));});
test('eid-withdrawn-delivery-retained',()=>{const r=run(776,{gift:'هدية',stock:'10',reserve:'2',families:'A | 10 | 3 | 1 | منسحب\nB | 10 | 0 | 2 | نشط'});assert.ok(r.some(v=>v.includes('B:')&&v.includes('تخصيص مقترح 5')));assert.ok(r.some(v=>v.includes('مخزون بعد التخصيص المقترح 2')));});
for(const patch of [{stock:'0'},{reserve:'21'},{families:'A | 3 | 4 | 1 | نشط'},{families:'A | 30 | 21 | 1 | نشط'},{families:'A | 3 | 0 | 1 | نشط\nA | 2 | 0 | 2 | نشط'}])test('eid-gift-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(776,{...defaults(776),...patch})));

for(let q=1;q<=101;q++)test('wholesale-all-unit-tier-'+q,()=>{const r=run(685,{unit:'1',setup:'0',capacity:'200',target:'0',tiers:'1 | 5\n50 | 4',qty:String(q)});const rev=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(q*(q<50?5:4));assert.ok(r.some(v=>v.startsWith('طلب '+q+' وحدة')&&v.includes('مبيعات '+rev)));});
test('wholesale-discount-cliff',()=>assert.ok(run(685,defaults(685)).some(v=>v.includes('قفزة سعر تقلل الربح'))));
test('wholesale-no-contribution',()=>assert.ok(run(685,{...defaults(685),unit:'45',tiers:'1 | 45'}).some(v=>v.includes('لا كمية بلا خسارة'))));
for(const patch of [{qty:'201'},{tiers:'2 | 45'},{tiers:'1 | 45\n1 | 40'},{tiers:'1 | 0'},{target:'91'},{unit:'1.001'}])test('wholesale-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(685,{...defaults(685),...patch})));

for(let n=1;n<=60;n++)test('eid-envelope-exact-change-'+n,()=>{const r=run(609,{groups:`A | 1 | ${n}`,cash:'7 | 10\n3 | 10\n1 | 100'});assert.ok(r.some(v=>v.includes('أظرف مجهزة حسابيًا 1 من 1، مبلغ موزع مقترح '+n)));});
test('eid-envelope-nongreedy',()=>{const r=run(609,{groups:'A | 1 | 6',cash:'4 | 1\n3 | 2'});assert.ok(r.some(v=>v.includes('6 = 3 × 2، 2 قطع')));});
test('eid-envelope-failed-no-deduction',()=>{const r=run(609,{groups:'A | 1 | 5\nB | 1 | 4',cash:'4 | 1'});assert.ok(r.some(v=>v.includes('أظرف مجهزة حسابيًا 1 من 2، مبلغ موزع مقترح 4')));});
for(const patch of [{groups:'A | 31 | 1'},{cash:'5 | 1\n5 | 2'},{cash:'0 | 1'},{groups:'A | 1 | 1.5'},{cash:'1 | 101'}])test('eid-envelope-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(609,{...defaults(609),...patch})));

for(let a=0;a<=3;a++)for(let b=0;b<=3;b++)for(let c=0;c<=3;c++)for(let value=1;value<=20;value++)test(`eid-envelope-bruteforce-${a}-${b}-${c}-${value}`,()=>{let best=Infinity;for(let x=0;x<=a;x++)for(let y=0;y<=b;y++)for(let z=0;z<=c;z++)if(x*4+y*3+z===value)best=Math.min(best,x+y+z);const r=run(609,{groups:`A | 1 | ${value}`,cash:`4 | ${a}\n3 | ${b}\n1 | ${c}`});if(best===Infinity)assert.ok(r.some(v=>v.includes('لم يجهز')));else assert.ok(r.some(v=>v.startsWith('A / ظرف 1:')&&v.endsWith(`، ${best} قطع.`)));});

for(let n=0;n<=100;n++)test('year-gifts-shortfall-'+n,()=>{const r=run(603,{year:'2027',opening:'0',monthly:'0',events:`A | 2027-01-10 | ${n} | مخطط | 0 | لا يوجد`});assert.ok(r.some(v=>v.includes(n?'أول عجز متوقع شهر 1':'لا عجز')));});
test('year-gifts-purchase-month-substitution',()=>{const r=run(603,{year:'2027',opening:'0',monthly:'100',events:'A | 2027-04-10 | 500 | اشتريت | 50 | 2027-01-02'});assert.ok(r.some(v=>v.startsWith('2027-01:')&&v.includes('شراء فعلي ٥٠٫٠٠')));assert.ok(r.some(v=>v.includes('غير مشترى مقدر ٠٫٠٠')));});
for(const patch of [{year:'1999'},{events:'A | 2026-12-01 | 1 | مخطط | 0 | لا يوجد'},{events:'A | 2027-01-01 | 1 | اشتريت | 1 | 2027-01-02'},{events:'A | 2027-01-01 | 1 | مخطط | 1 | لا يوجد'}])test('year-gifts-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(603,{...defaults(603),...patch})));

for(let n=1;n<=101;n++)test('worker-plan-end-boundary-'+n,()=>{const r=run(327,{day:'2026-12-01',start:'09:00',end:'10:00',breakstart:'لا يوجد',breakend:'لا يوجد',tasks:`A | مهمة | ${n} | معيار | لا يوجد`});assert.ok(r.some(v=>v.startsWith('A /')&&v.includes(n<=60?'09:00-':'مؤجلة')));});
test('worker-plan-break-no-split',()=>{const r=run(327,{day:'2026-12-01',start:'09:00',end:'12:00',breakstart:'10:00',breakend:'10:30',tasks:'A | أول | 70 | معيار | لا يوجد'});assert.ok(r.some(v=>v.includes('10:30-11:40')));});
for(const patch of [{end:'08:00'},{breakstart:'08:00'},{breakend:'11:00'},{tasks:'A | مهمة | 0 | معيار | لا يوجد'},{tasks:'A | مهمة | 1 | | لا يوجد'}])test('worker-plan-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(327,{...defaults(327),...patch})));

for(let n=0;n<=100;n++)test('warranty-expiry-days-'+n,()=>{const date=new Date(Date.parse('2026-12-01T00:00:00Z')+n*86400000).toISOString().slice(0,10);const r=run(97,{asof:'2026-12-01',lead:'30',devices:`A | جهاز | 2025-01-01 | ${date} | غير متاح`,claims:'لا صيانة'});assert.ok(r.some(v=>v.includes(n===0?'نهاية الضمان المدخل اليوم':n<=30?'نهاية قريبة خلال '+n+' أيام':'متبق حتى النهاية المدخلة '+n+' يومًا')));});
for(const patch of [{devices:'A | جهاز | 2027-01-01 | مجهول | غير متاح'},{devices:'A | جهاز | 2026-01-01 | 2025-01-01 | غير متاح'},{claims:'X | A | 2026-11-01 | لم يرجع | مغلق | 0'},{claims:'X | A | 2026-11-01 | 2026-10-01 | مغلق | 0'}])test('warranty-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(97,{...defaults(97),...patch})));

for(let n=1;n<=101;n++)test('received-gift-cash-cents-'+n,()=>{const v=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n/100);const r=run(605,{occasion:'الكل',occasions:'O | مناسبة | 2026-12-01',gifts:`G | O | F | 2026-12-01 | نقد | هدية | ${(n/100).toFixed(2)} | تم`});assert.ok(r.some(s=>s.includes('إجمالي نقد معروض '+v)));});
test('received-gift-filter',()=>{const r=run(605,defaults(605));assert.ok(!r.some(v=>v.includes('G3 /')));assert.ok(r.some(v=>v.includes('2 سجلات معروضة من 3')));});
for(const patch of [{occasion:'مجهول'},{gifts:'G | O1 | F | 2026-12-01 | عيني | شيء | 100 | تم'},{gifts:'G | O1 | F | 2026-12-01 | نقد | شيء | 0 | تم'},{gifts:'G | O1 | F | 2026-02-30 | عيني | شيء | لا ينطبق | تم'}])test('received-gift-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(605,{...defaults(605),...patch})));

for(let n=1;n<=100;n++)test('invitation-capacity-'+n,()=>{const r=run(606,{...defaults(606),capacity:String(n)});assert.ok(r.some(v=>v.startsWith('السعة المدخلة '+n+'،')&&v.includes(n<3?'تجاوز مؤكد '+(3-n):'مقاعد متبقية بعد المؤكد '+(n-3))));});
test('invitation-conservation',()=>{const r=run(606,defaults(606));assert.ok(r.some(v=>v.includes('إجمالي مدعوين 10، أكد حضور 3 = 2 كبار + 1 أطفال، بلا رد 3 أشخاص، اعتذار 3، غير حاضرين ضمن دعوات أكدت جزئيًا 1')));});
for(const patch of [{time:'24:00'},{deadline:'2026-12-11'},{parties:'A | 1 | 0 | لم يرد | 1 | 0'},{parties:'A | 1 | 0 | أكد | 2 | 0'},{parties:'A | 0 | 0 | اعتذر | 0 | 0'}])test('invitation-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(606,{...defaults(606),...patch})));

for(let n=0;n<=100;n++)test('priority-spending-cut-'+n,()=>{const amount=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(Math.min(n,50)/100);const r=run(131,{target:(n/100).toFixed(2),rules:'X | كمالي\nY | ضروري',expenses:'A | ترفيه | X | 0.50 | نعم\nB | لازم | Y | 1 | نعم'});assert.ok(r.some(v=>v.startsWith('مجموع المصروف')&&v.includes('خفض سيناريو '+amount)));assert.ok(!r.some(v=>v.startsWith('B: خفض')));});
test('priority-unknown-not-cut',()=>assert.ok(run(131,{target:'100',rules:'X | كمالي',expenses:'A | بند | Y | 100 | نعم'}).some(v=>v.includes('جزء هدف غير مغطى ١٠٠٫٠٠'))));
for(const patch of [{rules:'X | كمالي\nX | ضروري'},{rules:'X | مجهول'},{expenses:'A | بند | X | 1 | ربما'},{target:'1.001'}])test('priority-filter-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(131,{...defaults(131),...patch})));

for(let age=0;age<=90;age++)test('lab-price-age-'+age,()=>{const date=new Date(Date.parse('2026-12-01T00:00:00Z')-age*86400000).toISOString().slice(0,10);const r=run(927,{asof:'2026-12-01',maxage:'7',codes:'T1',offers:`A | ${date} | 1 | 0 | T1 | نعم`});assert.ok(r.some(v=>v.includes(age<=7?'الأقل إجماليًا ضمن':'لا عرض مؤهل')));});
test('lab-price-incomplete-not-cheapest',()=>{const r=run(927,defaults(927));assert.ok(r.some(v=>v.includes('الأقل إجماليًا ضمن العروض المؤهلة بالتعادل: A')));});
for(const patch of [{codes:'T1\nT1'},{offers:'A | 2026-12-02 | 1 | 0 | T1 | نعم'},{offers:'A | 2026-12-01 | 1 | 0 | T1,T1 | نعم'},{maxage:'91'}])test('lab-price-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(927,{...defaults(927),...patch})));

for(let n=1;n<=101;n++)test('errand-capacity-boundary-'+n,()=>{const r=run(897,{people:'A | 60 | 0\nB | 0 | 0',errands:`E | مشوار | ${n} | A,B`});assert.ok(r.some(v=>v.startsWith('E /')&&v.includes(n<=60?'مقترح إلى A':'لم يوزع')));assert.ok(r.some(v=>v.includes('إجمالي جديد '+n)));});
test('errand-eligibility',()=>{const r=run(897,{people:'A | 60 | 0\nB | 60 | 0',errands:'E | مشوار | 30 | B'});assert.ok(r.some(v=>v.includes('مقترح إلى B')));});
for(const patch of [{people:'A | 60 | 61\nB | 60 | 0'},{errands:'E | مشوار | 30 | X'},{errands:'E | مشوار | 30 | A,A'},{people:'A | 60 | 0\nA | 60 | 0'}])test('errand-distribution-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(897,{...defaults(897),...patch})));

for(let n=0;n<=100;n++)test('school-requests-stock-'+n,()=>{const r=run(237,{asof:'2026-12-01',items:`P | ورق | ورقة | ${n}`,requests:'A | طفل | P | 30 | 2026-12-02 | 1 | نشط\nB | طفل | P | 40 | 2026-12-03 | 1 | نشط'});const short=Math.max(0,70-n),left=Math.max(0,n-70);assert.ok(r.some(v=>v.includes(short?'قايمة شراء / P / ورق: '+short+' ورقة':'لا نقص شراء لهذه الطلبات، متاح غير مستخدم '+left)));});
test('school-request-due-first',()=>{const r=run(237,{asof:'2026-12-01',items:'P | ورق | ورقة | 2',requests:'A | طفل | P | 2 | 2026-12-03 | 1 | نشط\nB | طفل | P | 2 | 2026-12-02 | 1 | نشط'});assert.ok(r.some(v=>v.startsWith('B /')&&v.includes('مخصص من المتاح 2، نقص 0')));});
for(const patch of [{requests:'R | A | X | 1 | 2026-12-01 | 1 | نشط'},{requests:'R | A | P | 0 | 2026-12-01 | 1 | نشط'},{items:'P | ورق | ورقة | 1.5'},{requests:'R | A | P | 1 | 2026-02-30 | 1 | نشط'}])test('school-request-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(237,{...defaults(237),...patch})));

for(let age=0;age<=100;age++)test('school-uniform-fit-age-'+age,()=>{const date=new Date(Date.parse('2026-12-01T00:00:00Z')-age*86400000).toISOString().slice(0,10);const r=run(225,{asof:'2026-12-01',maxage:'60',season:'شتوي',needs:'N | A | قميص | 8 | 1',stock:`S | N | شتوي | 8 | ${date} | مناسب | جاهز`});assert.ok(r.some(v=>v.includes(age<=60?'جاهز 1، فجوة جاهزية 0':'جاهز 0، فجوة جاهزية 1')));});
test('uniform-repair-not-ready',()=>assert.ok(run(225,defaults(225)).some(v=>v.includes('جاهز 1، فجوة جاهزية 2'))));
for(const patch of [{season:'ربيعي'},{stock:'S | N1 | شتوي | 8 | لم يجرب | مناسب | جاهز'},{stock:'S | N1 | شتوي | 8 | 2026-12-02 | مناسب | جاهز'},{maxage:'366'}])test('uniform-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(225,{...defaults(225),...patch})));

for(let n=1;n<=20;n++)test('school-transport-coverage-'+n,()=>{const cs=Array.from({length:n},(_,i)=>'C'+i),r=run(240,{start:'2026-12-06',children:cs.join('\n'),adults:'A | 10',required:'2026-12-06 | ذهاب | '+cs.join(','),rides:'لا مشاوير'});assert.ok(r.some(v=>v.includes('مغطى بتأكيد مدخل 0، فجوات '+n)));});
test('school-transport-default',()=>assert.ok(run(240,defaults(240)).some(v=>v.includes('احتياجات طفل/اتجاه 6، مغطى بتأكيد مدخل 3، فجوات 3'))));
for(const patch of [{rides:'R | 2026-12-06 | ذهاب | B | C1,C2 | وافق'},{rides:'R | 2026-12-06 | ذهاب | A | C1 | وافق\nS | 2026-12-06 | ذهاب | B | C1 | وافق'},{required:'2026-12-13 | ذهاب | C1'},{rides:'R | 2026-12-06 | ذهاب | X | C1 | وافق'}])test('school-transport-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(240,{...defaults(240),...patch})));

for(let n=0;n<=100;n++)test('school-activity-payment-cents-'+n,()=>{const paid=(n/100).toFixed(2),remaining=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format((100-n)/100);const r=run(230,{asof:'2026-12-01',requests:'R | A | رحلة | 1 | 2026-12-01 | نشط',payments:n?`P | R | 2026-12-01 | دفع | ${paid} | لا إثبات`:'لا حركات'});assert.ok(r.some(v=>v.includes('باق نشط حتى المراجعة '+remaining)));});
test('school-cancelled-retains-cash',()=>{const r=run(230,{asof:'2026-12-01',requests:'R | A | رحلة | 100 | 2026-12-01 | ملغى',payments:'P | R | 2026-12-01 | دفع | 50 | لا إثبات'});assert.ok(r.some(v=>v.includes('صافي مدفوع لملغى ٥٠٫٠٠')));});
for(const patch of [{payments:'P | R1 | 2026-12-02 | دفع | 1 | لا إثبات'},{payments:'P | R1 | 2026-12-01 | استرداد | 1 | لا إثبات'},{payments:'P | R1 | 2026-12-01 | دفع | 0 | لا إثبات'},{requests:'R | A | رحلة | 1.001 | 2026-12-01 | نشط'}])test('school-activity-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(230,{...defaults(230),...patch})));

for(let n=0;n<=100;n++)test('college-savings-prefix-'+n,()=>{const cost=(n/100).toFixed(2),needed=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(Math.ceil(n/12)/100);const r=run(238,{start:'2027-01',college:'2028-01',years:'2',annual:cost,inflation:'0',opening:'0',monthly:'0'});assert.ok(r.some(v=>v.includes('شهري ثابت حسابي يغطي كل الأقساط في مواعيدها '+needed)));});
test('college-savings-first-deadline',()=>{const r=run(238,{start:'2027-01',college:'2027-02',years:'2',annual:'120',inflation:'0',opening:'0',monthly:'20'});assert.ok(r.some(v=>v.includes('في مواعيدها ١٢٠٫٠٠')));});
for(const patch of [{college:'2027-01'},{inflation:'31'},{years:'8'},{start:'2027-13'}])test('college-savings-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(238,{...defaults(238),...patch})));

for(let n=0;n<=20;n++)test('toolkit-ready-gap-'+n,()=>{const r=run(410,{asof:'2026-12-01',needs:`T | أداة | ${n}`,inventory:'S | T | درج | جاهز | لا ينطبق'});assert.ok(r.some(v=>v.includes('فجوة جاهز '+Math.max(0,n-1))));});
for(let n=0;n<=60;n++)test('toolkit-loan-date-'+n,()=>{const date=new Date(Date.parse('2026-12-01T00:00:00Z')-n*86400000).toISOString().slice(0,10);const r=run(410,{asof:'2026-12-01',needs:'T | أداة | 1',inventory:`S | T | درج | معار | ${date}`});assert.ok(r.some(v=>v.includes(n?'مضى منذ '+n+' يومًا':'موعد الرد اليوم')));assert.ok(r.some(v=>v.includes('فجوة جاهز 1')));});
for(const patch of [{inventory:'S | T1 | درج | جاهز | 2026-12-01'},{inventory:'S | T1 | درج | معار | لا ينطبق'},{needs:'T | أداة | 21'},{inventory:'S | X | درج | جاهز | لا ينطبق'}])test('toolkit-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(410,{...defaults(410),...patch})));

for(let n=1;n<=101;n++)test('role-swap-capacity-'+n,()=>{const r=run(332,{people:'A | 60\nB | 60',tasks:`T | مهمة | A | ${n} | B`});assert.ok(r.some(v=>v.includes(n<=60?'وجد توزيع كامل':'لا يوجد توزيع كامل')));});
test('role-swap-backtrack',()=>{const r=run(332,{people:'A | 60\nB | 60\nC | 0',tasks:'T1 | مهمة | C | 40 | A,B\nT2 | مهمة | C | 30 | A,B\nT3 | مهمة | C | 20 | A,B\nT4 | مهمة | C | 30 | A,B'});assert.ok(r.some(v=>v.includes('وجد توزيع كامل')));});
for(const patch of [{tasks:'T | مهمة | A | 1 | A'},{tasks:'T | مهمة | A | 1 | X'},{people:'A | 60\nA | 60'},{tasks:'T | مهمة | A | 0 | B'}])test('role-swap-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(332,{...defaults(332),...patch})));

for(let n=1;n<=60;n++)test('oral-note-revision-chain-'+n,()=>{const records=Array.from({length:n},(_,i)=>`R${i} | 2026-12-01 | T | وصف | ملاحظة طرف واحد | ${i?'R'+(i-1):'لا يوجد'} | لا يوجد`).join('\n');const r=run(652,{asof:'2026-12-01',records});assert.ok(r.some(v=>v.includes('نسخ سابقة '+(n-1)+'، سلاسل قائمة 1')));});
test('oral-note-multiple-roots-not-merged',()=>assert.ok(run(652,{asof:'2026-12-01',records:'A | 2026-12-01 | T | وصف | ملاحظة طرف واحد | لا يوجد | لا يوجد\nB | 2026-12-01 | T | آخر | مختلف عليه | لا يوجد | لا يوجد'}).some(v=>v.includes('عدة سلاسل قائمة'))));
for(const records of ['A | 2026-12-01 | T | وصف | ملاحظة طرف واحد | A | لا يوجد','A | 2026-12-02 | T | وصف | ملاحظة طرف واحد | لا يوجد | لا يوجد','A | 2026-12-01 | T | وصف | ملاحظة طرف واحد | X | لا يوجد'])test('oral-note-reject-'+records,()=>assert.throws(()=>run(652,{asof:'2026-12-01',records})));

for(let n=0;n<=100;n++)test('teen-trip-budget-boundary-'+n,()=>{const r=run(995,{budget:(n/100).toFixed(2),minutes:'60',members:'A\nB',activities:'X | نشاط | 30 | 0.50 | 5,5'});assert.ok(r.some(v=>v.includes(n>=50?'مجموعة مختارة حسابيًا: X':'لا مجموعة نشاط واحدة')));});
test('teen-trip-min-score-first',()=>{const r=run(995,{budget:'1',minutes:'30',members:'A\nB',activities:'X | نشاط | 30 | 1 | 5,0\nY | نشاط | 30 | 1 | 2,2'});assert.ok(r.some(v=>v.includes('مجموعة مختارة حسابيًا: Y')));});
for(const patch of [{activities:'X | نشاط | 30 | 1 | 5,5'},{minutes:'29'},{activities:'X | نشاط | 30 | 1 | 6,1,1'},{members:'A\nA'}])test('teen-trip-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(995,{...defaults(995),...patch})));

for(const size of ['غير مقاس','20 سم'])for(const care of ['لم تتحقق','تعليمات مدخلة'])for(const distinct of ['لا يوجد','تفصيلة'])for(const limits of ['لا يوجد','حد مدخل'])for(const availability of ['جاهزة','تصنع عند الطلب','غير متاحة'])test('product-story-optional-'+JSON.stringify({size,care,distinct,limits,availability}),()=>{const r=run(711,{...defaults(711),size,care,distinct,limits,availability,lead:'لم تحدد'});assert.equal(r.filter(v=>v.startsWith('المقاس المسجل:')).length,size==='غير مقاس'?0:1);assert.equal(r.filter(v=>v.startsWith('العناية بحسب')).length,care==='لم تتحقق'?0:1);assert.equal(r.filter(v=>v.startsWith('تفصيلة القطعة:')).length,distinct==='لا يوجد'?0:1);});
for(const patch of [{availability:'جاهزة',lead:'3 أيام'},{process:''},{size:'x'.repeat(201)},{availability:'مضمونة'}])test('product-story-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(711,{...defaults(711),...patch})));

for(let n=0;n<=100;n++)test('office-wait-median-'+n,()=>{const r=run(915,{asof:'2026-12-01',office:'O',service:'S',age:'90',logs:`A | O | S | 2026-11-22 | 09:00 | ${n} | تمت\nB | O | S | 2026-11-15 | 09:00 | ${n+1} | تمت\nC | O | S | 2026-11-08 | 09:00 | ${n+2} | تمت`});const v=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n+1);assert.ok(r.some(v=>v.includes('أقل وسيط مسجل')));assert.ok(r.some(s=>s.includes('وسيط '+v+' دقيقة')));});
test('office-wait-censored-not-zero',()=>assert.ok(run(915,defaults(915)).some(v=>v.includes('لا فترة لديها3'))));
for(const patch of [{logs:'A | O1 | S1 | 2026-12-02 | 09:00 | 1 | تمت'},{logs:'A | O1 | S1 | 2026-11-22 | 24:00 | 1 | تمت'},{age:'366'},{logs:'A | O1 | S1 | 2026-11-22 | 09:00 | 601 | تمت'}])test('office-wait-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(915,{...defaults(915),...patch})));

for(const beforePhoto of ['نعم','لا'])for(const afterPhoto of ['نعم','لا'])for(const receiptPhoto of ['نعم','لا'])test('repair-photo-combinations-'+beforePhoto+afterPhoto+receiptPhoto,()=>{const r=run(405,{...defaults(405),beforePhoto,afterPhoto,receiptPhoto});assert.ok(r.some(v=>v.includes('صورة قبل '+(beforePhoto==='نعم'?'اختيرت':'غير مرفقة'))));});
for(const patch of [{afterDate:'2026-11-19'},{beforePhoto:'ربما'},{note:''}])test('repair-photo-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(405,{...defaults(405),...patch})));

for(const authority of ['نعم','لم يتحقق'])for(const match of ['مطابق','مخالف','غير واضح'])for(const fresh of ['راجعت','لم أراجع'])for(const published of ['2026-11-01','مجهول'])test('forward-check-state-'+JSON.stringify({authority,match,fresh,published}),()=>{const r=run(880,{...defaults(880),source:'https://example.com/',evidence:'ملاحظة تجربة',authority,match,fresh,published});assert.ok(r.some(v=>v.includes(match==='مخالف'?'سجلتِ اختلافًا':authority==='نعم'&&match==='مطابق'&&fresh==='راجعت'&&published!=='مجهول'?'اكتملت خانات':'فحص غير مكتمل')));});
for(const patch of [{source:'javascript:alert(1)'},{published:'2026-12-02'},{authority:'نعم'},{source:'https://user:pass@example.com/'}])test('forward-check-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(880,{...defaults(880),...patch})));

for(let n=1;n<=101;n++)test('school-basket-whole-pack-'+n,()=>{const r=run(226,{needs:`P | ${n}`,shops:'A | 1',quotes:'A | P | 10 | 2 | نعم'});const amount=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:2}).format(Math.ceil(n/10)*2+1);assert.ok(r.some(v=>v.includes('إجمالي سلة كاملة ورسوم '+amount)));assert.ok(r.some(v=>v.includes('فائض '+(Math.ceil(n/10)*10-n))));});
test('school-basket-missing-not-cheapest',()=>{const r=run(226,{needs:'P | 1\nN | 1',shops:'A | 0\nB | 0',quotes:'A | P | 1 | 1 | نعم\nB | P | 1 | 10 | نعم\nB | N | 1 | 10 | نعم'});assert.ok(r.some(v=>v.includes('الأقل دفعًا لسلة كاملة ضمن المدخلات بالتعادل: B')));});
for(const patch of [{quotes:'A | P | 0 | 1 | نعم'},{quotes:'A | P | 1 | 1 | نعم\nA | P | 1 | 2 | نعم'},{shops:'A | 1.001'},{quotes:'X | P | 1 | 1 | نعم'}])test('school-basket-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(226,{...defaults(226),...patch})));

for(let n=1;n<=101;n++)test('production-days-work-boundary-'+n,()=>{const r=run(686,{days:'2026-12-01 | 60 | 10',orders:`A | 2026-12-01 | 2026-12-01 | ${n} | 1`});assert.ok(r.some(v=>v.startsWith('A:')&&v.includes(n<=60?'إنتاج مقترح':'غير موزع')));});
test('production-storage-delivery-inclusive',()=>{const r=run(686,{days:'2026-12-01 | 60 | 1\n2026-12-02 | 60 | 1',orders:'A | 2026-12-01 | 2026-12-02 | 60 | 1\nB | 2026-12-01 | 2026-12-02 | 60 | 1'});assert.ok(r.some(v=>v.startsWith('B: غير موزع')));});
for(const patch of [{days:'2026-12-01 | 1 | 1\n2026-12-03 | 1 | 1'},{orders:'A | 2026-11-30 | 2026-12-01 | 1 | 1'},{orders:'A | 2026-12-02 | 2026-12-01 | 1 | 1'},{days:'2026-12-01 | 601 | 1'}])test('production-days-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(686,{...defaults(686),...patch})));

for(let n=0;n<=100;n++)test('business-stock-milli-'+n,()=>{const shortage=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:3}).format((100-n)/1000);const r=run(684,{asof:'2026-12-01',needs:'F | كجم | 0.100',lots:`L | F | ${(n/1000).toFixed(3)} | 2026-12-01 | متاح | مشروع`});assert.ok(r.some(v=>v.startsWith('F:')&&v.includes('نقص '+shortage)));});
test('business-stock-home-excluded',()=>assert.ok(run(684,defaults(684)).some(v=>v.startsWith('F:')&&v.includes('نقص ٣'))));
for(const patch of [{lots:'L | F | 1.0001 | مجهول | متاح | مشروع'},{lots:'L | X | 1 | مجهول | متاح | مشروع'},{lots:'L | F | 1 | 2026-02-30 | متاح | مشروع'},{needs:'F | كجم | 1\nF | كجم | 2'}])test('business-stock-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(684,{...defaults(684),...patch})));

for(let n=0;n<=100;n++)test('project-profit-cents-'+n,()=>{const r=run(689,{month:'2026-12',orders:`A | سلم | 1 | 0 | ${(n/100).toFixed(2)} | 0`,costs:'C | مستهلك | 0.30 | 0',utilities:'U | 1.20 | 1 | 50',othercash:'0',labor:'0.20'});assert.ok(r.some(v=>v.includes('نتيجة قبل قيمة وقتك ٠٫٦٠')));assert.ok(r.some(v=>v.includes('بعد الوقت ٠٫٤٠')));assert.ok(r.some(v=>v.includes('الصافي '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n/100))));});
test('profit-default',()=>assert.ok(run(689,defaults(689)).some(v=>v.includes('نتيجة قبل قيمة وقتك ٥٨٠٫٠٠'))));
test('profit-lower-bill',()=>assert.ok(run(689,{...defaults(689),utilities:'U | 10 | 100 | 100'}).some(v=>v.includes('مرافق إضافية مقدرة ٠٫٠٠'))));
for(const patch of [{month:'2026-13'},{orders:'A | مفتوح | 1 | 0 | 1 | 0'},{orders:'A | سلم | 1 | 2 | 0 | 0'},{costs:'C | كلفة | 0.001 | 0'},{utilities:'U | 1 | 0 | 101'},{orders:'A | سلم | 1 | 0 | 0 | 0\nA | سلم | 1 | 0 | 0 | 0'}])test('project-profit-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(689,{...defaults(689),...patch})));

for(let a=0;a<=10;a++)for(let b=0;b<=10;b++)test('family-visits-targets-'+a+'-'+b,()=>{const r=run(667,{month:'2026-12',a:String(a),b:String(b),slots:'X | 2026-12-01 | 10:00 | 11:00 | أ\nY | 2026-12-02 | 10:00 | 11:00 | ب'});assert.ok(r.includes(`جهة أ: مخطط ${Math.min(a,1)} من ${a}، نقص ${Math.max(0,a-1)}.`));assert.ok(r.includes(`جهة ب: مخطط ${Math.min(b,1)} من ${b}، نقص ${Math.max(0,b-1)}.`));});
test('family-visits-default',()=>assert.ok(run(667,defaults(667)).includes('جهة أ: مخطط 2 من 2، نقص 0.')));
test('family-visits-balanced-flex',()=>{const r=run(667,{...defaults(667),a:'2',b:'2',slots:'X | 2026-12-01 | 10:00 | 11:00 | كلاهما\nY | 2026-12-02 | 10:00 | 11:00 | كلاهما'});assert.ok(r.includes('جهة أ: مخطط 1 من 2، نقص 1.'));assert.ok(r.includes('جهة ب: مخطط 1 من 2، نقص 1.'));});
for(const patch of [{a:'11'},{month:'2026-13'},{slots:'X | 2026-11-01 | 10:00 | 11:00 | أ'},{slots:'X | 2026-12-01 | 10:00 | 10:00 | أ'},{slots:'X | 2026-12-01 | 10:00 | 11:00 | أ\nY | 2026-12-01 | 10:30 | 12:00 | ب'},{slots:'X | 2026-12-01 | 10:00 | 11:00 | أ\nX | 2026-12-02 | 10:00 | 11:00 | ب'}])test('visits-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(667,{...defaults(667),...patch})));

for(let z=0;z<81;z++)test('visits-independent-oracle-'+z,()=>{let v=z;const sides=Array.from({length:4},()=>{const t=v%3;v=Math.floor(v/3);return t;});const ta=1+z%3,tb=1+Math.floor(z/3)%3;let expected=[-1,-1,Infinity];for(let k=0;k<81;k++){let w=k,a=0,b=0,mins=0,ok=true;for(let j=0;j<4;j++){const pick=w%3;w=Math.floor(w/3);if(pick===1){if(sides[j]===1)ok=false;a++;mins+=30*(j+1);}if(pick===2){if(sides[j]===0)ok=false;b++;mins+=30*(j+1);}}if(!ok||a>ta||b>tb)continue;const score=[Math.min(a/ta,b/tb),a+b,mins];if(score[0]>expected[0]||score[0]===expected[0]&&(score[1]>expected[1]||score[1]===expected[1]&&score[2]<expected[2]))expected=score;}const slots=sides.map((t,j)=>`S${j} | 2026-12-0${j+1} | 10:00 | ${j===0?'10:30':j===1?'11:00':j===2?'11:30':'12:00'} | ${['أ','ب','كلاهما'][t]}`).join('\n');const r=run(667,{month:'2026-12',a:String(ta),b:String(tb),slots});const a=Number(r.find(t=>t.startsWith('جهة أ:')).match(/مخطط (\d+)/)[1]),b=Number(r.find(t=>t.startsWith('جهة ب:')).match(/مخطط (\d+)/)[1]);assert.equal(Math.min(a/ta,b/tb),expected[0]);assert.equal(a+b,expected[1]);assert.ok(r.some(t=>t.includes(`شامل انتقالك ${expected[2]} دقيقة`)));});

for(let age=0;age<=100;age++)test('isolation-location-age-'+age,()=>{const date=new Date(Date.parse('2026-12-01T00:00:00Z')-age*86400000).toISOString().slice(0,10);const r=run(411,{asof:'2026-12-01',maxage:'30',members:'A',points:`W | مياه | بيت | مكان مسجل | ${date} | متاح`,reviews:`W | A | ${date}`});assert.ok(r.some(v=>v.includes(age>30?'مكان يحتاج إعادة مراجعة':'مكان راجعته وفق التسجيل')));assert.ok(r.includes(`W: رموز تحتاج تعريفًا أو تحديثًا بالمكان ${age>30?'A':'لا يوجد وفق السجل'}.`));});
test('isolation-stale-awareness',()=>assert.ok(run(411,{asof:'2026-12-01',maxage:'90',members:'A',points:'W | مياه | بيت | مكان | 2026-11-25 | متاح',reviews:'W | A | 2026-11-20'}).includes('W: رموز تحتاج تعريفًا أو تحديثًا بالمكان A.')));
for(const patch of [{members:'A\nA'},{reviews:'X | A | 2026-11-25'},{reviews:'W | C | 2026-11-25'},{reviews:'W | A | 2026-12-02'},{points:'W | مياه | بيت | مكان | 2026-12-02 | متاح'},{reviews:'W | A | 2026-11-25\nW | A | 2026-11-26'}])test('location-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(411,{...defaults(411),...patch})));

for(let n=0;n<=100;n++)test('plan-cycle-consumption-'+n,()=>{const r=run(428,{asof:'2026-12-10',plans:'P | نت | 2026-12-01 | 2026-12-20 | GB | 100 | 50',readings:`R | P | 2026-12-10 | ${n}`});assert.ok(r.some(v=>v.includes('إسقاط نهاية الدورة '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n*2))));assert.ok(r.some(v=>v.includes(n>50?'أعلى من السعة المسجلة':'لا يتجاوز السعة حسابيًا')));});
test('plan-unread-not-zero',()=>assert.ok(run(428,{...defaults(428),readings:'R | P1 | 2026-12-10 | 0'}).some(v=>v.includes('P2: لا قراءة'))));
for(const patch of [{readings:'R | P1 | 2026-12-11 | 10'},{readings:'R | P1 | 2026-11-30 | 10'},{readings:'R | P1 | 2026-12-01 | 20\nT | P1 | 2026-12-02 | 10'},{readings:'R | P1 | 2026-12-01 | 20\nT | P1 | 2026-12-01 | 20'},{plans:'P | نت | 2026-12-01 | 2026-12-31 | MB | 100 | 10'},{plans:'P | نت | 2026-12-01 | 2026-12-31 | GB | 0 | 10'}])test('plan-cycle-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(428,{...defaults(428),...patch})));

for(let n=1;n<=100;n++)test('outage-union-minute-'+n,()=>{const end=new Date(Date.parse('2026-12-01T10:00:00Z')+n*60000).toISOString().slice(0,16);const r=run(429,{...defaults(429),logs:`E | كهرباء | 2026-12-01T10:00 | ${end}\nD | كهرباء | 2026-12-01T10:00 | ${end}\nW | مياه | 2026-12-01T10:00 | ${end}`});assert.ok(r.includes(`كهرباء: مدة موحدة ${n} دقيقة، فترات متصلة 1.`));assert.ok(r.some(v=>v.startsWith(`انقطاع مرفق واحد على الأقل ${n} دقيقة، انقطاعهما معًا ${n} دقيقة`)));});
test('outage-default-union',()=>{const r=run(429,defaults(429));assert.ok(r.includes('كهرباء: مدة موحدة 180 دقيقة، فترات متصلة 1.'));assert.ok(r.some(v=>v.includes('الأقل 240 دقيقة، انقطاعهما معًا 60 دقيقة')));});
test('outage-ongoing-clip',()=>assert.ok(run(429,{...defaults(429),logs:'E | كهرباء | 2026-11-30T23:00 | مستمر'}).includes('كهرباء: مدة موحدة 1440 دقيقة، فترات متصلة 1.')));
for(const patch of [{asof:'2026-12-01T00:00'},{logs:'E | كهرباء | 2026-12-01T12:00 | 2026-12-01T11:00'},{logs:'E | كهرباء | 2026-12-01T12:00 | 2026-12-03T11:00'},{logs:'E | غاز | 2026-12-01T12:00 | 2026-12-01T13:00'},{logs:'E | مياه | 2026-02-30T10:00 | 2026-12-01T13:00'}])test('outage-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(429,{...defaults(429),...patch})));

for(let n=1;n<=100;n++)test('heater-efficiency-'+n,()=>{const r=run(432,{...defaults(432),liters:'100',cold:'20',hot:'40',days:'1',ee:String(n),ge:'100',heat:'10',electric:'1',gas:'1',efixed:'0',gfixed:'0'});const energy=100*20*4.186/3600/(n/100);assert.ok(r.some(v=>v.startsWith('كهرباء: طاقة دخول مقدرة '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(energy))));});
test('heater-negative-break-even',()=>assert.ok(run(432,{...defaults(432),efixed:'1000000'}).some(v=>v.includes('فلا سعر كهرباء غير سالب'))));
for(const patch of [{hot:'20'},{cold:'51'},{ee:'0'},{ge:'101'},{heat:'0.5'},{days:'32'},{liters:'2001'}])test('heater-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(432,{...defaults(432),...patch})));

for(let w=0;w<=100;w++)test('standby-watts-'+w,()=>{const r=run(438,{days:'10',tariff:'2',devices:`T | جهاز | 2 | ${w} | 20 | 5 | نعم | لا`});assert.ok(r.some(v=>v.startsWith('خفض حسابي للخيارات المجتازة فقط '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(w/10))));});
for(const suffix of ['نعم | نعم','لم يتحقق | لا','لم يتحقق | نعم'])test('standby-gates-'+suffix,()=>assert.ok(run(438,{days:'10',tariff:'2',devices:'T | جهاز | 1 | 5 | 24 | 5 | '+suffix}).some(v=>v.startsWith('خفض حسابي للخيارات المجتازة فقط ٠٫٠٠'))));
test('standby-unknown',()=>assert.ok(run(438,{days:'10',tariff:'2',devices:'T | جهاز | 1 | مجهول | 24 | 5 | نعم | لا'}).some(v=>v.includes('عدد أجهزة بقدرة مجهولة 1'))));
for(const patch of [{days:'32'},{devices:'T | جهاز | 1 | 2 | 10 | 11 | نعم | لا'},{devices:'T | جهاز | 1 | 2 | 25 | 1 | نعم | لا'},{devices:'T | جهاز | 101 | 2 | 10 | 1 | نعم | لا'},{devices:'T | جهاز | 1 | 2 | 10 | 1 | نعم | لا\nT | جهاز | 1 | 2 | 10 | 1 | نعم | لا'}])test('standby-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(438,{...defaults(438),...patch})));

for(let n=0;n<=100;n++)test('water-before-after-'+n,()=>{const r=run(433,{days:'10',price:'5',activities:`A | نشاط | 50 | ${n} | 2 | نعم`});const diff=(50-n)*20;assert.ok(r.some(v=>v.includes('الفرق '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(diff)+' لتر /')));if(n>50)assert.ok(r.some(v=>v.includes('زيادة تكلفة افتراضية وليست وفرًا')));});
test('water-unreviewed-excluded',()=>assert.ok(run(433,{days:'10',price:'5',activities:'A | نشاط | 100 | 0 | 100 | لم يتحقق'}).some(v=>v.includes('قبل ٠٫٠٠ لتر، بعد ٠٫٠٠ لتر'))));
for(const patch of [{days:'32'},{activities:'A | نشاط | 1 | 0 | 1001 | نعم'},{activities:'A | نشاط | 1 | 0 | 1 | ربما'},{activities:'A | نشاط | 1 | 0 | 1 | نعم\nA | آخر | 1 | 0 | 1 | نعم'}])test('water-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(433,{...defaults(433),...patch})));

for(let n=0;n<=100;n++)test('replacement-cent-round-'+n,()=>{const r=run(420,{asof:'2026-12',devices:`A | جهاز | 2026-12 | 3 | 6 | ${(n/100).toFixed(2)} | 0 | 0`});const need=Math.ceil(n/3)/100;assert.ok(r.some(v=>v.startsWith('A / المبكر:')&&v.includes('هدف شهري مقرب لأعلى '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(need))));});
test('replacement-past-not-division',()=>assert.ok(run(420,{asof:'2026-12',devices:'A | جهاز | 2020-12 | 12 | 24 | 100 | 0 | 0'}).some(v=>v.includes('مبلغ يحتاج قرار تمويل الآن ١٠٠٫٠٠'))));
for(const patch of [{asof:'2026-13'},{devices:'A | جهاز | 2027-01 | 12 | 24 | 1 | 0 | 0'},{devices:'A | جهاز | 2020-01 | 24 | 12 | 1 | 0 | 0'},{devices:'A | جهاز | 2020-01 | 12 | 361 | 1 | 0 | 0'},{devices:'A | جهاز | 2020-01 | 12 | 24 | 1.001 | 0 | 0'}])test('replacement-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(420,{...defaults(420),...patch})));

for(let n=1;n<=101;n++)test('office-return-boundary-'+n,()=>{const r=run(889,{date:'2026-12-01',start:'09:00',end:'11:00',offices:`A | جهة | 09:00 | 12:00 | ${n} | قائمة يدوية | نعم`,travel:'H | A | 10\nA | H | 10'});assert.ok(r.some(v=>v.includes(n<=100?'عودة H عند':'لا ترتيب يزور كل الجهات')));});
test('office-asymmetric-wait',()=>{const r=run(889,defaults(889));assert.ok(r.some(v=>v.includes('عودة H عند 11:25')));});
test('office-not-ready-excluded',()=>assert.ok(run(889,{...defaults(889),offices:'A | جهة | 09:00 | 12:00 | 30 | قائمة | لا',travel:'H | A | 10\nA | H | 10'}).some(v=>v.includes('لا جهة جاهزة'))));
for(const patch of [{travel:'H | A | 10'},{offices:'H | جهة | 09:00 | 12:00 | 30 | قائمة | نعم'},{end:'08:00'},{offices:'A | جهة | 12:00 | 09:00 | 30 | قائمة | نعم'},{travel:'H | A | 10\nH | A | 20'}])test('office-day-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(889,{...defaults(889),...patch})));

for(let n=0;n<=100;n++)test('outbag-stock-'+n,()=>{const r=run(895,{date:'2026-12-01',capacity:'1000',needs:'A | غرض | 10 | 100 | لازم',stock:`L | A | ${n} | لا ينطبق | جاهز`});assert.ok(r.some(v=>v.includes(`يوضع حسب القائمة ${Math.min(10,n)}، تعويض أو مراجعة ${Math.max(0,10-n)}`)));assert.ok(r.some(v=>v.includes(`المعروف ${Math.min(10,n)*100} جرام`)));});
for(const expiry of ['مجهول','2026-11-30'])test('outbag-expiry-'+expiry,()=>assert.ok(run(895,{date:'2026-12-01',capacity:'1000',needs:'A | غرض | 1 | 10 | لازم',stock:`L | A | 1 | ${expiry} | جاهز`}).some(v=>v.includes('منها لازم 1'))));
test('outbag-weight-unknown',()=>assert.ok(run(895,{date:'2026-12-01',capacity:'1000',needs:'A | غرض | 1 | مجهول | لازم',stock:'L | A | 1 | لا ينطبق | جاهز'}).some(v=>v.includes('لا نحكم أن الوزن داخل الحد'))));
for(const patch of [{capacity:'0'},{needs:'A | غرض | 21 | 10 | لازم'},{stock:'L | X | 1 | لا ينطبق | جاهز'},{stock:'L | W | 1 | 2026-02-30 | جاهز'}])test('outbag-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(895,{...defaults(895),...patch})));

for(let n=0;n<=100;n++)for(const down of [false,true])test('annual-family-direction-'+n+'-'+down,()=>{const r=run(669,{year:'2027',asof:'3',goals:`G | هدف | وحدة | ${down?100:0} | ${down?0:100} | 12`,reviews:`G | 3 | ${down?100-n:n}`});assert.ok(r.some(v=>v.includes('تقدم اتجاهي غير محصور '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n)+'٪')));});
test('annual-family-no-reading',()=>assert.ok(run(669,defaults(669)).some(v=>v.includes('G3: لم يسجل قياس'))));
test('annual-family-stale',()=>assert.ok(run(669,{...defaults(669),asof:'4'}).some(v=>v.includes('لا قياس للشهر الحالي'))));
for(const patch of [{asof:'13'},{goals:'G | هدف | وحدة | 10 | 10 | 12'},{reviews:'G1 | 4 | 1'},{reviews:'G1 | 1 | 1\nG1 | 1 | 2'},{reviews:'X | 1 | 1'}])test('annual-family-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(669,{...defaults(669),...patch})));

for(let n=1;n<=60;n++)test('visit-question-minutes-'+n,()=>{const r=run(196,{visit:'موعد',minutes:String(n),questions:'A | سؤالي أ | 1 | 20 | لم يسأل | لم يسجل\nB | سؤالي ب | 2 | 20 | متابعة | ملاحظة\nC | سؤالي ج | 3 | 20 | لم يسأل | لم يسجل'});assert.ok(r.includes(`خطة المناقشة ${Math.floor(n/20)*20} من ${n} دقيقة بتقديرك. نحافظ على ترتيب الأولوية؛ إذا لم يتسع سؤال يتأجل هو وما بعده بدل القفز عنه.`));});
test('question-prefix-not-skip',()=>{const r=run(196,{visit:'موعد',minutes:'10',questions:'A | سؤالي أ | 1 | 20 | لم يسأل | لم يسجل\nB | سؤالي ب | 2 | 1 | لم يسأل | لم يسجل'});assert.ok(r.some(v=>v.startsWith('لم يتسع تقديريًا B')));});
for(const patch of [{minutes:'61'},{questions:'A | سؤال | 1 | 1 | أجيب | لم يسجل'},{questions:'A | سؤال | 1 | 1 | لم يسأل | لم يسجل\nA | سؤال | 2 | 1 | لم يسأل | لم يسجل'},{questions:'A | سؤال | 0 | 1 | لم يسأل | لم يسجل'}])test('question-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(196,{...defaults(196),...patch})));

for(let n=0;n<=60;n++)test('school-health-window-'+n,()=>{const date=new Date(Date.parse('2026-12-01T00:00:00Z')+n*86400000).toISOString().slice(0,10);const r=run(199,{asof:'2026-12-01',lead:'14',children:'A',events:`E | A | كشف مدرسي | ${date} | 09:00 | مخطط | وافق | 2026-12-01 | نشرة`,papers:'E | ورقة | جاهز'});assert.ok(r.some(v=>v.startsWith('أحداث مخططة داخل العرض أو مضت دون تحديث '+(n<=14?1:0))));});
test('school-health-same-child-time',()=>assert.ok(run(199,{...defaults(199),events:'E1 | A | كشف مدرسي | 2026-12-05 | 09:00 | مخطط | وافق | لم يؤكد | نشرة\nE2 | A | تطعيم مدرسي | 2026-12-05 | 09:00 | مخطط | وافق | لم يؤكد | نشرة'}).some(v=>v.includes('نفس الطفل والوقت مع'))));
for(const patch of [{lead:'61'},{children:'A\nA'},{events:'E1 | A | كشف مدرسي | 2026-12-05 | 09:00 | تم | وافق | لم يؤكد | نشرة'},{papers:'X | ورقة | جاهز'},{events:'E1 | A | كشف مدرسي | 2026-12-05 | 09:00 | مخطط | وافق | 2026-12-02 | نشرة'}])test('school-health-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(199,{...defaults(199),...patch})));

for(let n=15;n<=180;n++)test('couple-time-duration-'+n,()=>{const r=run(661,{duration:String(n),care:'لا',slots:'A | 5 | 18:00 | 20:00 | أ | أكد\nB | 5 | 18:00 | 20:00 | ب | أكد'});assert.ok(r.some(v=>v.startsWith('خيارات نوافذ كافية '+(n<=120?1:0))));});
test('couple-time-unconfirmed-care',()=>assert.ok(run(661,{...defaults(661),slots:'A | 5 | 18:00 | 20:00 | أ | أكد\nB | 5 | 18:00 | 20:00 | ب | أكد\nC | 5 | 18:00 | 20:00 | رعاية | لم يؤكد'}).some(v=>v.startsWith('خيارات نوافذ كافية 0'))));
test('couple-time-adjacent-merged',()=>assert.ok(run(661,{duration:'120',care:'لا',slots:'A | 5 | 18:00 | 19:00 | أ | أكد\nC | 5 | 19:00 | 20:00 | أ | أكد\nB | 5 | 18:00 | 20:00 | ب | أكد'}).some(v=>v.startsWith('خيارات نوافذ كافية 1'))));
for(const patch of [{duration:'14'},{care:'ربما'},{slots:'A | 7 | 18:00 | 20:00 | أ | أكد'},{slots:'A | 5 | 20:00 | 18:00 | أ | أكد'}])test('couple-time-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(661,{...defaults(661),...patch})));

for(let a=0;a<=5;a++)for(let b=0;b<=5;b++)test('couple-decision-opinions-'+a+'-'+b,()=>{const r=run(666,{decision:'قرار',budget:'10',criteria:'C | معيار | 1 | 1 | 0',options:'X | بديل | 1 | قيد',scores:`X | C | ${a} | ${b}`});assert.ok(r.some(v=>v.includes('درجة أ الموزونة '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(a*20)+'٪، درجة ب '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(b*20)+'٪')));});
test('decision-unknown-excluded',()=>assert.ok(run(666,{decision:'قرار',budget:'10',criteria:'C | معيار | 1 | 1 | 0',options:'X | بديل | 1 | قيد',scores:'X | C | مجهول | 5'}).some(v=>v.startsWith('لا بديل مكتمل'))));
test('decision-veto',()=>assert.ok(run(666,{decision:'قرار',budget:'10',criteria:'C | معيار | 1 | 1 | 2',options:'X | بديل | 1 | قيد',scores:'X | C | 1 | 5'}).some(v=>v.includes('دون الحد المقبول C'))));
for(const patch of [{criteria:'C | معيار | 0 | 1 | 0'},{scores:'X | C1 | 6 | 5'},{scores:'X | C1 | 1 | 2\nX | C1 | 1 | 2'},{options:'X | بديل | 1 | '}])test('decision-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(666,{...defaults(666),...patch})));

for(let n=0;n<=100;n++)test('mental-load-stages-'+n,()=>{const r=run(662,{month:'2026-12',people:'A | 100',duties:`D | مهمة | A | ${n} | A | ${n} | A | ${n} | أكد الجميع | 2026-12`});assert.ok(r.some(v=>v.includes(`مجموع ${n*3} من إتاحة وافقها 100`)));assert.ok(r.some(v=>v.includes(n*3>100?'فوق الإتاحة '+(n*3-100):'باق حسابيًا '+(100-n*3))));});
test('load-unaccepted-not-allocated',()=>assert.ok(run(662,{month:'2026-12',people:'A | 100',duties:'D | مهمة | A | 100 | A | 100 | A | 100 | لم يكتمل | لم يراجع'}).some(v=>v.includes('مجموع 0 من إتاحة'))));
for(const patch of [{month:'2026-13'},{people:'A | 1\nA | 1'},{duties:'D | مهمة | X | 1 | A | 1 | A | 1 | أكد الجميع | 2026-12'},{duties:'D | مهمة | A | 1 | A | 1 | A | 1 | أكد الجميع | 2027-01'}])test('mental-load-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(662,{...defaults(662),...patch})));

for(let n=1;n<=100;n++)test('weekly-errands-capacity-'+n,()=>{const r=run(881,{start:'2026-12-01',days:`2026-12-01 | ${n}`,errands:'A | غرض أ | Z | 30 | 2026-12-01 | 2026-12-01\nB | غرض ب | Z | 30 | 2026-12-01 | 2026-12-01'});assert.ok(r.some(v=>v.includes(n<60?'لا توزيع كامل':'مجموعات يوم ومنطقة 1، أيام خروج 1')));});
test('weekly-errands-zones',()=>assert.ok(run(881,{start:'2026-12-01',days:'2026-12-01 | 120\n2026-12-02 | 120',errands:'A | غرض أ | Z | 30 | 2026-12-01 | 2026-12-02\nB | غرض ب | Z | 30 | 2026-12-01 | 2026-12-02'}).some(v=>v.includes('مجموعات يوم ومنطقة 1، أيام خروج 1'))));
for(const patch of [{days:'2026-12-08 | 100'},{days:'2026-12-01 | 100\n2026-12-01 | 100'},{errands:'A | غرض | Z | 30 | 2026-12-03 | 2026-12-01'},{errands:'A | غرض | Z | 601 | 2026-12-01 | 2026-12-02'}])test('weekly-errand-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(881,{...defaults(881),...patch})));

for(let n=0;n<=100;n++)test('extended-bills-recovery-cent-'+n,()=>{const cash=n?'P | B | 2026-12-01 | دفعته عن البيت | 1 | مرجع\nR | B | 2026-12-01 | استرددت من البيت | '+(n/100).toFixed(2)+' | مرجع':'P | B | 2026-12-01 | دفعته عن البيت | 1 | مرجع';const r=run(434,{asof:'2026-12-01',homes:'H',bills:'B | H | مرفق | 2026-12-01 | 1 | 0.50 | نشط',cash});assert.ok(r.some(v=>v.startsWith('B: صافي تحملك بعد رد البيت '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format((100-n)/100))));});
test('extended-cancelled-cash-retained',()=>assert.ok(run(434,{asof:'2026-12-01',homes:'H',bills:'B | H | مرفق | 2026-12-01 | 1 | 1 | ألغي',cash:'P | B | 2026-12-01 | دفعته عن البيت | 1 | مرجع'}).some(v=>v.includes('ملغاة لكن نقدك ما زال خارجًا ١٫٠٠'))));
for(const patch of [{homes:'H1\nH1'},{cash:'R | B1 | 2026-12-01 | رده المزود | 1 | مرجع'},{cash:'R | B1 | 2026-12-01 | استرددت من البيت | 1 | مرجع'},{cash:'P | B1 | 2026-12-02 | دفعته عن البيت | 1 | مرجع'},{bills:'B1 | H1 | مرفق | 2026-12-01 | 1 | 2 | نشط'}])test('extended-bills-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(434,{...defaults(434),...patch})));

for(let n=1;n<=20;n++)test('flat-visual-matrix-'+n,()=>{const rooms=Array.from({length:n},(_,j)=>`R${j} | مساحة`).join('\n');const r=run(406,{date:'2026-12-01',rooms,findings:'F | R0 | جدران | لوحظ | بقعة | يحتاج مختصًا'});assert.ok(r.some(v=>v.includes(`بنود القالب ${n*6}، لم تسجل ${n*6-1}`)));});
for(const state of ['لم يرصد ظاهرًا','لوحظ','تعذر الفحص'])for(const next of ['يحتاج مختصًا','طلب توضيح','لا متابعة مسجلة'])test('flat-visual-states-'+state+next,()=>{const r=run(406,{date:'2026-12-01',rooms:'R | مساحة',findings:`F | R | جدران | ${state} | ملاحظة | ${next}`});assert.ok(r.some(v=>v.includes('تعذر فحصها '+(state==='تعذر الفحص'?1:0))&&v.includes('ملاحظات ظاهرة '+(state==='لوحظ'?1:0))&&v.includes('متابعات مسجلة '+(next==='لا متابعة مسجلة'?0:1))));});
for(const patch of [{date:'2026-02-30'},{rooms:'R1 | أ\nR1 | ب'},{findings:'F | R1 | كهرباء | لوحظ | ملاحظة | يحتاج مختصًا'},{findings:'F | R1 | جدران | لوحظ | ملاحظة | يحتاج مختصًا\nG | R1 | جدران | لوحظ | ملاحظة | يحتاج مختصًا'}])test('flat-visual-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(406,{...defaults(406),...patch})));

for(let n=1;n<=31;n++)test('absence-days-union-'+n,()=>{const end=new Date(Date.parse('2026-12-01T00:00:00Z')+(n-1)*86400000).toISOString().slice(0,10);const r=run(892,{start:'2026-12-01',days:'31',trips:`A | 2026-12-01 | ${end} | غياب | أكد الشخص\nB | 2026-12-01 | ${end} | غياب | أكد الشخص`,duties:'D | مهمة | 0,1,2,3,4,5,6 | لم يحدد | لم يؤكد'});assert.ok(r.some(v=>v.includes(`أيام غياب مؤكدة موحدة ${n}، أيام احتمال فقط 0، مهام مستحقة خلالها ${n}، منها قبول بديل غير مكتمل ${n}`)));});
test('absence-uncertain-not-required',()=>assert.ok(run(892,{start:'2026-12-01',days:'31',trips:'A | 2026-12-01 | 2026-12-02 | غياب | لم يؤكد',duties:'D | مهمة | 0,1,2,3,4,5,6 | لم يحدد | لم يؤكد'}).some(v=>v.includes('أيام غياب مؤكدة موحدة 0، أيام احتمال فقط 2، مهام مستحقة خلالها 0'))));
for(const patch of [{days:'32'},{trips:'A | 2026-12-02 | 2026-12-01 | غياب | أكد الشخص'},{duties:'D | مهمة | 1,1 | A | أكد'},{duties:'D | مهمة | 1 | لم يحدد | أكد'}])test('absence-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(892,{...defaults(892),...patch})));

for(let n=1;n<=100;n++)test('weekly-menu-whole-order-'+n,()=>{const r=run(683,{...defaults(683),menu:'A | صنف | 1 | 50\nB | آخر | 1 | 50',orders:`O | 2026-12-02T12:00 | نشط | A:${n},B:1`});assert.ok(r.includes(`B: مخصص ${n<=50?1:0}، متبق حسابيًا ${n<=50?49:50}.`));});
test('weekly-menu-cutoff-minute',()=>assert.ok(run(683,{...defaults(683),orders:'O | 2026-12-03T18:00 | نشط | A:1'}).some(v=>v.startsWith('طلبات مخصصة حسابيًا 1'))));
test('weekly-menu-cancelled-free',()=>assert.ok(run(683,{...defaults(683),orders:'O | 2026-12-02T12:00 | ملغى | A:10'}).includes('A: مخصص 0، متبق حسابيًا 10.')));
for(const patch of [{orders:'O | 2026-12-04T12:00 | نشط | A:1'},{orders:'O | 2026-12-02T12:00 | نشط | A:1,A:2'},{orders:'O | 2026-12-02T12:00 | نشط | Z:1'},{cutoff:'2026-02-30T12:00'}])test('weekly-menu-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(683,{...defaults(683),...patch})));

for(let gap=1;gap<=30;gap++)test('group-post-cooldown-'+gap,()=>{const r=run(698,{start:'2026-12-01',groups:`G | مسموح | 0,1,2,3,4,5,6 | 7 | ${gap} | لم ينشر`,posts:'A | موضوع أول | G\nB | موضوع ثان | G'});assert.ok(r.some(v=>v.startsWith('مسودات فكرة وجروب '+(gap<=6?2:1))));});
for(const permission of ['ممنوع','مجهول'])test('group-post-permission-'+permission,()=>assert.ok(run(698,{start:'2026-12-01',groups:`G | ${permission} | 0,1,2,3,4,5,6 | 7 | 1 | لم ينشر`,posts:'A | موضوع | G'}).some(v=>v.startsWith('مسودات فكرة وجروب 0'))));
for(const patch of [{groups:'G | مسموح | 1,1 | 1 | 1 | لم ينشر'},{groups:'G | مسموح | 1 | 1 | 1 | 2026-12-01'},{posts:'A | موضوع | G1,G1'},{posts:'A | موضوع | X'}])test('group-post-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(698,{...defaults(698),...patch})));

for(let n=0;n<=100;n++)test('first-customers-rate-'+n,()=>{const r=run(692,{goal:'20',budget:'10',items:`A | تجربة | 1 | 1 | 20 | ${n} | 20 | نعم`});const e=n===0?0:20*n/100;assert.ok(r.some(v=>v.includes('مجموع تحولات افتراضي قبل إزالة التكرار '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(e))));});
test('first-customers-no-permission',()=>assert.ok(run(692,{goal:'20',budget:'10',items:'A | تجربة | 1 | 1 | 200 | 100 | 20 | لم يتحقق'}).some(v=>v.includes('ميزانية تجربة مختارة ٠٫٠٠'))));
for(const patch of [{goal:'21'},{items:'A | تجربة | 1 | 1 | 20 | 101 | 20 | نعم'},{items:'A | تجربة | 1 | 1.001 | 20 | 50 | 20 | نعم'},{items:'A | تجربة | 1 | 1 | 20 | 50 | 21 | نعم'}])test('first-customer-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(692,{...defaults(692),...patch})));

for(let d=0;d<=200;d++)test('expansion-demand-'+d,()=>{const r=run(753,{...defaults(753),demand:`D | ${d}`});const delta=(Math.min(d,180)-Math.min(d,100))*40-1500;assert.ok(r.some(v=>v.startsWith('D: نتيجة تشغيل')&&v.includes('فرق '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(delta)+'،')));});
test('expansion-initial-reserve',()=>assert.ok(run(753,{...defaults(753),cash:'10000',reserve:'5000'}).some(v=>v.includes('أول نزول عن احتياطيك عند التأسيس'))));
for(const patch of [{newcap:'99'},{months:'37'},{reserve:'20001'},{setup:'1.001'},{demand:'D | 1\nD | 2'}])test('expansion-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(753,{...defaults(753),...patch})));

for(let n=0;n<=100;n++)test('school-cash-return-cent-'+n,()=>{const cash='P | A | 2026-12-01 | سلم | 1'+(n?'\nR | A | 2026-12-02 | أعاد | '+(n/100).toFixed(2):'');const r=run(221,{start:'2026-12-01',rules:'A | 1 | 0.50 | 0,1,2,3,4',cash});assert.ok(r.some(v=>v.includes('صافي تسليم '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format((100-n)/100))));});
test('school-cash-refund-not-erase-daily',()=>assert.ok(run(221,{start:'2026-12-01',rules:'A | 1 | 0.50 | 0,1,2,3,4',cash:'P | A | 2026-12-01 | سلم | 1\nR | A | 2026-12-01 | أعاد | 1'}).some(v=>v.includes('التسليم الإجمالي فوق سقف اليوم ٠٫٥٠'))));
for(const patch of [{cash:'R | A | 2026-12-01 | أعاد | 1'},{cash:'P | A | 2026-12-08 | سلم | 1'},{rules:'A | 1 | 1 | 1,1'},{cash:'P | X | 2026-12-01 | سلم | 1'},{cash:'P | A | 2026-12-01 | سلم | 0'}])test('school-cash-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(221,{...defaults(221),...patch})));

for(let n=0;n<=100;n++)test('school-start-prefix-cent-'+n,()=>{const r=run(223,{start:'2027-06',opening:'0',monthly:'0',items:`A | زي | غرض | ${(n/100).toFixed(2)} | 2027-08 | مطلوب`});assert.ok(r.some(v=>v.includes('حد تمويل شهري ثابت يفي بكل مواعيد الدفع المدخلة '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(Math.ceil(n/3)/100))));});
test('school-start-early-deadline',()=>assert.ok(run(223,{start:'2027-06',opening:'0',monthly:'1',items:'A | زي | غرض | 10 | 2027-06 | مطلوب\nB | كتب | غرض | 1 | 2027-08 | مطلوب'}).some(v=>v.includes('حد تمويل شهري ثابت يفي بكل مواعيد الدفع المدخلة ١٠٫٠٠'))));
for(const patch of [{start:'2027-13'},{items:'A | زي | غرض | 1 | 2027-05 | مطلوب'},{items:'A | زي | غرض | 1 | 2028-06 | مطلوب'},{items:'A | زي | غرض | 1.001 | 2027-08 | مطلوب'}])test('school-start-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(223,{...defaults(223),...patch})));

for(let n=0;n<=100;n++)test('teen-allowance-version-cent-'+n,()=>{const r=run(234,{asof:'2026-12-01',plans:`V | A | أصل | 2026-12-01 | ${(n/100).toFixed(2)} | أسبوع | نطاق | شرط مراجعة | وافق | وافق`});assert.ok(r.some(v=>v.includes('نسخة سارية بالتسجيل والتاريخ V، مبلغ '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n/100))));});
test('teen-allowance-pending-retains',()=>assert.ok(run(234,defaults(234)).some(v=>v.includes('نسخة سارية بالتسجيل والتاريخ V1'))));
test('teen-allowance-no-jump-pending',()=>assert.ok(run(234,{...defaults(234),plans:defaults(234).plans+'\nV3 | A | V2 | 2026-12-01 | 200 | أسبوع | نطاق | شرط | وافق | وافق'}).some(v=>v.includes('نسخة سارية بالتسجيل والتاريخ V1'))));
for(const patch of [{plans:'V | A | أصل | 2026-12-01 | 1.001 | أسبوع | نطاق | شرط | وافق | وافق'},{plans:'V | A | X | 2026-12-01 | 1 | أسبوع | نطاق | شرط | وافق | وافق'},{plans:defaults(234).plans+'\nV3 | A | V1 | 2026-12-01 | 200 | أسبوع | نطاق | شرط | وافق | وافق'}])test('teen-allowance-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(234,{...defaults(234),...patch})));

for(let n=0;n<=100;n++)test('family-event-distance-'+n,()=>{const date=new Date(Date.parse('2026-12-01T00:00:00Z')+n*86400000).toISOString().slice(0,10);const r=run(601,{asof:'2026-12-01',horizon:'60',leap:'تجاوز',events:`E | مناسبة | ${date} | مرة | 7`});assert.ok(r.some(v=>v.startsWith('مناسبات قادمة معروضة '+(n<=60?1:0))));});
for(const [policy,date] of [['تجاوز','2028-02-29'],['28فبراير','2027-02-28'],['1مارس','2027-03-01']])test('family-event-leap-'+policy,()=>{const r=run(601,{asof:'2027-02-01',horizon:'366',leap:policy,events:'E | مناسبة | 2024-02-29 | سنوي | 7'});if(policy==='تجاوز')assert.ok(r.some(v=>v.startsWith('مناسبات قادمة معروضة 0')));else assert.ok(r.some(v=>v.includes(date)));});
for(const patch of [{horizon:'367'},{leap:'تلقائي'},{events:'E | مناسبة | 2026-02-30 | سنوي | 7'},{events:'E | مناسبة | 2026-12-01 | سنوي | 61'}])test('family-event-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(601,{...defaults(601),...patch})));

for(let n=1;n<=6;n++)test('craft-gallery-items-'+n,()=>{const items=Array.from({length:n},(_,i)=>`P${i} | قطعة | لم يقس | لم يحدد | عند الطلب`).join('\n');assert.equal(run(702,{title:'معرض',items,photos:'لا صور'}).length,n+2);});
test('craft-gallery-no-fake-photo',()=>assert.ok(run(702,defaults(702)).some(v=>v.includes('لا صورة فعلية مرتبطة'))));
for(const patch of [{photos:'X | نعم'},{items:'A | قطعة | مقاس | 1.001 | جاهز'},{items:'A | قطعة | مقاس | 1 | جاهز\nA | قطعة | مقاس | 1 | جاهز'}])test('craft-gallery-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(702,{...defaults(702),...patch})));

for(let n=1;n<=200;n++)test('school-installment-fifo-cent-'+n,()=>{const r=run(236,{asof:'2026-12-01',lead:'30',contracts:'C | A | 2',installments:'I1 | C | 2026-11-01 | 1\nI2 | C | 2026-12-01 | 1',payments:`P | C | 2026-12-01 | دفع | ${(n/100).toFixed(2)} | مرجع`});const f=v=>new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(v/100);assert.ok(r.some(v=>v.startsWith('I1 /')&&v.includes('مخصص حسابيًا '+f(Math.min(100,n)))));assert.ok(r.some(v=>v.startsWith('I2 /')&&v.includes('مخصص حسابيًا '+f(Math.max(0,n-100)))));});
for(const patch of [{contracts:'C1 | A | 2999'},{payments:'R | C1 | 2026-12-01 | استرداد | 1 | مرجع'},{payments:'P | C1 | 2026-12-02 | دفع | 1 | مرجع'},{lead:'91'}])test('school-installment-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(236,{...defaults(236),...patch})));

for(let n=50;n<=150;n++)test('product-photo-brightness-'+n,()=>assert.ok(run(710,{...defaults(710),light:String(n)})[0].includes('سطوع '+n+'٪')));
for(const patch of [{light:'49'},{light:'151'},{ratio:'دائري'},{photo:'رفع'}])test('product-photo-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(710,{...defaults(710),...patch})));

for(let n=0;n<=95;n++)test('craft-margin-'+n,()=>{const r=run(701,{materials:'أ | 1 | 0',minutes:'0',hour:'0',overhead:'0',margin:String(n),offer:'1'}),price=Math.ceil(10000/(100-n)-1e-7);assert.ok(r.some(v=>v.startsWith('حد السعر')&&v.includes(new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(price/100))));assert.ok(price*(100-n)+1e-8>=10000);assert.ok(price===0||(price-1)*(100-n)<10000);});
for(let n=0;n<=100;n++)test('craft-waste-'+n,()=>{const r=run(701,{materials:`أ | 1 | ${n}`,minutes:'0',hour:'0',overhead:'0',margin:'0',offer:'0'});assert.ok(r.some(v=>v.includes('تكلفة القطعة '+new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format((100+n)/100))));});
for(const patch of [{margin:'96'},{materials:'أ | 1 | 101'},{materials:'أ | 1 | 0\nأ | 2 | 0'},{hour:'0.001'},{minutes:'60001'},{materials:'أ | 0 | 0',minutes:'0',overhead:'0'}])test('craft-price-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(701,{...defaults(701),...patch})));
test('craft-labor-round',()=>assert.ok(run(701,{...defaults(701),materials:'أ | 1 | 0',minutes:'1',hour:'1',overhead:'0',margin:'0',offer:'0'}).some(v=>v.includes('تكلفة القطعة ١٫٠٢'))));

for(let w=1;w<=100;w++)test('envelope-overlap-'+w,()=>{const r=run(708,{width:String(w),height:'40',seam:'1',hem:'1',overlap:String(w),fabric:'300'});assert.ok(r.some(v=>v.includes('عرض حتى خط الخياطة الخارجي '+w.toFixed(2))));assert.ok(r.some(v=>v.includes('فيكون التداخل '+w.toFixed(2))));});
for(let width=42;width<=100;width++)test('envelope-row-'+width,()=>{const r=run(708,{width:'40',height:'40',seam:'1',hem:'1',overlap:'12',fabric:String(width)});assert.ok(r.some(v=>v.includes('طول هندسي أدنى لهذا التخطيط '+(width>=58?'84.00':'126.00'))));});
for(const patch of [{width:'0'},{seam:'0.4'},{hem:'6'},{overlap:'41'},{fabric:'41'},{height:'201'}])test('envelope-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(708,{...defaults(708),...patch})));

for(let n=0;n<=100;n++)test('sport-attendance-'+n,()=>{const rows=Array.from({length:100},(_,i)=>`V${i} | S1 | 2026-11-23 | 1 | ${i<n?'حضر':'غاب'} | ${i<n?1:0}`).join('\n'),r=run(311,{...defaults(311),sessions:rows});assert.ok(r.some(v=>v.includes('نسبة حضور الجلسات المحسومة '+n.toFixed(2)+'%')));});
for(let n=0;n<=100;n++)test('sport-progress-'+n,()=>{const r=run(311,{...defaults(311),measures:`S1 | زمن | 2026-11-27 | ${n} | ثانية | أصغر\nS1 | زمن | 2026-11-23 | 50 | ثانية | أصغر`});assert.ok(r.some(v=>v.includes('فرق عددي '+(n-50).toFixed(2))&&v.includes(n<50?'في الاتجاه المختار':n>50?'عكس الاتجاه المختار':'بلا تغير')));});
for(const patch of [{sessions:'V | S1 | 2026-11-30 | 60 | حضر | 60'},{sessions:'V | S1 | 2026-11-23 | 60 | غاب | 1'},{sessions:'V | S1 | 2026-11-23 | 1441 | حضر | 0'},{measures:'S1 | زمن | 2026-11-23 | 1 | ثانية | أصغر\nS1 | زمن | 2026-11-24 | 2 | دقيقة | أصغر'},{measures:'S1 | زمن | 2026-11-23 | 1 | ثانية | أصغر\nS1 | زمن | 2026-11-23 | 2 | ثانية | أصغر'}])test('sport-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(311,{...defaults(311),...patch})));
test('sport-no-decisions',()=>assert.ok(run(311,{...defaults(311),sessions:'V | S1 | 2026-11-23 | 60 | قادم | 0'}).some(v=>v.includes('غير معرفة لعدم جلسات محسومة'))));

for(let time=1;time<=240;time++)test('activity-time-'+time,()=>{const r=activityCandidates({...defaults(310),minutes:String(time)}).filter(v=>!v.reasons.length);assert.equal(r.length,Number(time>=10)+Number(time>=15)+Number(time>=20));});
for(const place of ['طاولة','أرضية','كلاهما'])test('activity-place-'+place,()=>assert.equal(activityCandidates({...defaults(310),place}).filter(r=>!r.reasons.length).length,place==='طاولة'?2:place==='أرضية'?1:3));
for(const patch of [{minutes:'241'},{place:'خارج'},{activities:'A | أ | 5 | طاولة | نعم | نعم\nA | ب | 5 | طاولة | نعم | نعم'},{activities:'A | أ | 0 | طاولة | نعم | نعم'},{activities:'A | أ | 5 | طاولة | ربما | نعم'}])test('activity-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(310,{...defaults(310),...patch})));

for(let wash=1;wash<=180;wash++)test('linen-capacity-'+wash,()=>{const r=run(347,{start:'2026-11-23',clock:'09:00',capacity:'180',items:`A | أ | 2026-11-22 | 1 | ${wash} | 0 | نعم | نعم\nB | ب | 2026-11-22 | 1 | ${wash} | 0 | نعم | نعم`});assert.ok(r.some(v=>v.startsWith('B /')&&v.includes(wash<=90?'غسل 2026-11-23':'غسل 2026-11-24')));});
for(let cycle=1;cycle<=14;cycle++)test('linen-cycle-'+cycle,()=>{const r=run(347,{...defaults(347),items:`A | أ | 2026-11-22 | ${cycle} | 60 | 0 | نعم | نعم`});assert.ok(r.some(v=>v.startsWith('A /')&&v.includes(cycle>7?'بعد الأسبوع':'غسل')));});
for(const patch of [{clock:'23:00'},{capacity:'721'},{items:'A | أ | 2026-11-24 | 1 | 60 | 0 | نعم | نعم'},{items:'A | أ | 2026-11-22 | 1.5 | 60 | 0 | نعم | نعم'}])test('linen-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(347,{...defaults(347),...patch})));
test('linen-gates',()=>{const r=run(347,defaults(347));assert.ok(r.some(v=>v.startsWith('B2 /')&&v.includes('معلقة حتى تأمين بديل')));assert.ok(r.some(v=>v.startsWith('B3 /')&&v.includes('بعد الأسبوع')));});
test('linen-care-gate',()=>assert.ok(run(347,{...defaults(347),items:'A | أ | 2026-11-22 | 1 | 60 | 0 | لا | نعم'}).some(v=>v.includes('معلقة حتى مراجعة بطاقة العناية'))));

for(let cap=1;cap<=120;cap++)test('holiday-skill-capacity-'+cap,()=>{const r=run(309,{...defaults(309),weeks:'2',capacity:String(cap),stages:'A | أ | 60 | لا | معيار | متبق | نعم\nB | ب | 60 | A | معيار | متبق | نعم'});assert.ok(r.some(v=>v.startsWith('B /')&&v.includes(cap<30?'معلق':cap<60?'لا يتسع':'أسبوع 2')));for(const line of r.filter(v=>v.startsWith('أسبوع '))){const n=Number(line.split(': ')[1].split(' ')[0]);assert.ok(n<=cap);}});
for(const patch of [{stages:'A | أ | 1 | B | معيار | متبق | نعم\nB | ب | 1 | A | معيار | متبق | نعم'},{stages:'A | أ | 1 | A | معيار | متبق | نعم'},{stages:'A | أ | 1 | B | معيار | متبق | نعم'},{stages:'A | أ | 1 | لا | معيار | متبق | نعم\nB | ب | 1 | A | معيار | متقن | نعم'},{weeks:'1.5'}])test('holiday-skill-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(309,{...defaults(309),...patch})));
test('holiday-skill-no-partial-reservation',()=>{const r=run(309,{...defaults(309),weeks:'1',capacity:'30',stages:'A | أ | 31 | لا | معيار | متبق | نعم\nB | ب | 30 | لا | معيار | متبق | نعم'});assert.ok(r.some(v=>v.startsWith('B /')&&v.includes('= 30 دقيقة')));});
test('holiday-skill-review-gate',()=>{const r=run(309,{...defaults(309),stages:'A | أ | 1 | لا | معيار | متبق | لا\nB | ب | 1 | A | معيار | متبق | نعم'});assert.ok(r.some(v=>v.startsWith('B /')&&v.includes('معلق')));});

for(let n=1;n<=100;n++)test('party-guest-cost-'+n,()=>{const r=run(312,{...defaults(312),guests:String(n),costs:'أ | أكل | فرد | 1.23 | 2\nب | تجهيز | ثابت | 2 | 3',budget:'1000',buffer:'0'});const amount=new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format((246*n+600)/100);assert.ok(r.some(v=>v.includes('تكلفة مخططة '+amount)));});
for(let n=0;n<=50;n++)test('party-reserve-cent-'+n,()=>{const r=run(312,{...defaults(312),budget:'1.01',buffer:String(n)}),amount=new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(Math.ceil(101*n/100)/100);assert.ok(r.some(v=>v.includes('احتياطي محجوز '+amount)));});
for(const patch of [{guests:'1.5'},{buffer:'51'},{costs:'أ | طعام | فرد | 1 | 1'},{costs:'أ | أكل | ثابت | 1.001 | 1'},{agenda:'أ | ألعاب | 5 | ربما'}])test('party-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(312,{...defaults(312),...patch})));
test('party-suspended-agenda',()=>assert.ok(run(312,{...defaults(312),agenda:'أ | ألعاب | 60 | لا'}).some(v=>v.includes('الجدول 0 دقيقة'))));

for(let n=1;n<=120;n++)test('deepclean-room-collision-'+n,()=>{const r=run(328,{minutes:'240',people:'A | 240 | نعم\nB | 240 | نعم',tasks:`T1 | غرفة | أ | ${n} | 1 | A | نعم\nT2 | غرفة | ب | ${n} | 1 | B | نعم`});assert.ok(r.some(v=>v.startsWith('T2 /')&&v.includes(`من الدقيقة ${n} إلى ${n*2}`)));});
for(let n=1;n<=100;n++)test('deepclean-capacity-'+n,()=>{const r=run(328,{minutes:'120',people:`A | ${n} | نعم`,tasks:'T1 | غرفة | أ | 50 | 1 | A | نعم'});assert.ok(r.some(v=>v.startsWith('T1 /')&&v.includes(n<50?'بلا تخصيص':'من الدقيقة 0 إلى 50')));});
for(const patch of [{minutes:'481'},{people:'A | 120 | ربما'},{tasks:'T | غرفة | أ | 5 | 4 | A | نعم'},{tasks:'T | غرفة | أ | 5 | 1 | Z | نعم'}])test('deepclean-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(328,{...defaults(328),...patch})));
test('deepclean-declined',()=>assert.ok(run(328,{minutes:'60',people:'A | 60 | لا',tasks:'T | غرفة | أ | 5 | 1 | A | نعم'}).some(v=>v.startsWith('T /')&&v.includes('بلا تخصيص'))));
test('deepclean-wait-consumes-cap',()=>assert.ok(run(328,{minutes:'120',people:'A | 120 | نعم\nB | 30 | نعم',tasks:'T1 | غ | أ | 50 | 1 | A | نعم\nT2 | غ | ب | 10 | 1 | B | نعم'}).some(v=>v.startsWith('T2 /')&&v.includes('بلا تخصيص'))));

for(let n=0;n<=100;n++)test('feast-rotation-points-'+n,()=>{const r=run(331,{rounds:'1',people:'A | نعم\nB | نعم',roles:'R | دور | 1 | A,B',history:`A | ${n} | 0\nB | 50 | 0`});assert.ok(r.some(v=>v.startsWith('عزومة 1:')&&v.includes('→ '+(n<=50?'A':'B'))));});
test('feast-rotation-no-double',()=>{const r=run(331,{rounds:'1',people:'A | نعم',roles:'R | أ | 1 | A\nS | ب | 1 | A',history:'A | 0 | 0 | 0'});assert.ok(r.some(v=>v.includes('لا توزيع كامل ممكن')));assert.ok(!r.some(v=>v.includes('→')));});
test('feast-rotation-repeat-tie',()=>assert.ok(run(331,{rounds:'1',people:'A | نعم\nB | نعم',roles:'R | دور | 1 | A,B',history:'A | 0 | 3\nB | 0 | 0'}).some(v=>v.includes('→ B'))));
for(const patch of [{rounds:'13'},{history:'A | 0 | 0 | 0 | 0'},{roles:'R | أ | 1 | Z'},{people:'A | لا'},{roles:'R | أ | 11 | A'}])test('feast-rotation-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(331,{...defaults(331),...patch})));

for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++)test(`feast-oracle-${a}-${b}-${c}`,()=>{const points=[a,b,c],ids=['A','B','C'],options=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j){const next=points.map((v,k)=>v+(k===i?1:k===j?2:0));options.push({key:ids[i]+'|'+ids[j],range:Math.max(...next)-Math.min(...next),squares:next.reduce((s,n)=>s+n*n,0)});}options.sort((a,b)=>a.range-b.range||a.squares-b.squares||a.key.localeCompare(b.key));const r=run(331,{rounds:'1',people:'A | نعم\nB | نعم\nC | نعم',roles:'R | أ | 1 | A,B,C\nS | ب | 2 | A,B,C',history:`A | ${a} | 0 | 0\nB | ${b} | 0 | 0\nC | ${c} | 0 | 0`}),actual=r.filter(v=>v.startsWith('عزومة 1:')).map(v=>v.split('→ ')[1].split('،')[0]).join('|');assert.equal(actual,options[0].key);});

for(let n=1;n<=120;n++)test('summer-daily-capacity-'+n,()=>{const r=run(302,{...defaults(302),daily:String(n)});const days=r.filter(v=>/^2026-/.test(v));assert.equal(days.length,14);for(const line of days){const amount=Number(line.split('مخطط ')[1].split('،')[0]);assert.ok(amount<=n);}});
for(let n=1;n<=7;n++)test('summer-week-limit-'+n,()=>{const r=run(302,{...defaults(302),daily:'60',targets:'1000 | 0 | 0 | 0',activities:`A | نشاط | حركة | 30 | ${n} | نعم`});assert.equal(r.filter(v=>/^2026-/.test(v)&&v.includes('A /')).length,n*2);});
for(const patch of [{targets:'1 | 2 | 3'},{daily:'241'},{activities:'A | أ | حركة | 10 | 8 | نعم'},{activities:'A | أ | غير معروف | 10 | 1 | نعم'}])test('summer-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(302,{...defaults(302),...patch})));
test('summer-review-gate',()=>assert.ok(run(302,{...defaults(302),activities:'A | أ | حركة | 10 | 7 | لا'}).filter(v=>/^2026-/.test(v)).every(v=>v.includes('بلا نشاط مخصص'))));

for(let n=1;n<=100;n++)test('season-box-capacity-'+n,()=>{const r=run(366,{season:'شتاء',boxes:`B | ${n} | نعم`,garments:'G | قميص | صيف | 50 | نعم | نعم | لا | نعم'});assert.ok(r.some(v=>v.startsWith('G /')&&v.includes(n<50?'بلا صندوق':'مقترح للصندوق B')));});
for(const clean of ['نعم','لا'])for(const dry of ['نعم','لا','مجهول'])for(const repair of ['نعم','لا'])for(const care of ['نعم','لا'])test(`season-gates-${clean}-${dry}-${repair}-${care}`,()=>{const r=run(366,{season:'شتاء',boxes:'B | 50 | نعم',garments:`G | قميص | صيف | 50 | ${clean} | ${dry} | ${repair} | ${care}`});assert.ok(r.some(v=>v.startsWith('G /')&&v.includes(clean==='نعم'&&dry==='نعم'&&repair==='لا'&&care==='نعم'?'مقترح للصندوق':'لا تخزن')));});
test('season-best-fit',()=>assert.ok(run(366,{season:'شتاء',boxes:'A | 100 | نعم\nB | 50 | نعم',garments:'G | قميص | صيف | 45 | نعم | نعم | لا | نعم'}).some(v=>v.startsWith('G /')&&v.includes('للصندوق B'))));
for(const patch of [{season:'ربيع'},{boxes:'B | 1001 | نعم'},{garments:'G | أ | صيف | 1 | نعم | ربما | لا | نعم'}])test('season-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(366,{...defaults(366),...patch})));

for(let mask=0;mask<128;mask++)test('channel-audit-coverage-'+mask,()=>{const criteria=['هوية الكاتب','مصدر الادعاء','تاريخ وسياق','فصل الرأي','إعلان ومصلحة','تصحيح الأخطاء','لغة وضغط'],n=criteria.filter((_,i)=>mask&(1<<i)).length,checks=criteria.map((c,i)=>`${c} | ${mask&(1<<i)?'متحقق | https://example.org/item-a':'لم يفحص | لا'} | ملاحظة`).join('\n'),r=run(874,{...defaults(874),checks});assert.ok(r.some(v=>v.includes(`تغطية فحص المعايير ${n} من7`)));});
for(const patch of [{sample:'http://example.org/a'},{sample:'https://u:p@example.org/a'},{sample:'https://example.org/a\nhttps://example.org/a'},{checks:'هوية الكاتب | متحقق | https://example.org/item-a | ملاحظة'}])test('channel-audit-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(874,{...defaults(874),...patch})));
test('channel-audit-source-required',()=>assert.throws(()=>run(874,{...defaults(874),checks:defaults(874).checks.replace('https://example.org/item-a | اسم','https://unlisted.example/a | اسم')})));

for(let n=1;n<=100;n++)test('achievement-order-'+n,()=>{const rows=Array.from({length:n},(_,i)=>`M${i} | A | مهارة${i} | 2026-11-${String(24-i%24).padStart(2,'0')} | ملاحظة`).join('\n'),r=parseAchievements({asof:'2026-11-24',records:rows});assert.equal(r.length,n);for(let i=1;i<r.length;i++)assert.ok(r[i].day>=r[i-1].day);});
for(const patch of [{records:'M | A | قراءة | 2026-11-25 | ملاحظة'},{records:'M | A | قراءة | 2026-11-01 | ملاحظة\nM | B | قراءة | 2026-11-02 | ملاحظة'},{records:'M | A | قراءة | 2026-11-01 | ملاحظة\nN | A | قراءة | 2026-11-01 | ملاحظة'}])test('achievement-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(318,{...defaults(318),...patch})));

for(let n=0;n<=100;n++)test('palette-saturation-'+n,()=>{const r=clothingPalette({base:'FF0000',scheme:'متكامل',lightness:'50',saturation:String(n)});assert.equal(r.colors[1].hex,'#'+[Math.round(255*(1-n/100)/2),Math.round(255*(1+n/100)/2),Math.round(255*(1+n/100)/2)].map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase());});
test('palette-triad-primaries',()=>assert.deepEqual(clothingPalette({base:'FF0000',scheme:'ثلاثي',lightness:'50',saturation:'100'}).colors.map(c=>c.hex),['#FF0000','#00FF00','#0000FF']));
test('palette-grey-explicit',()=>assert.ok(clothingPalette({...defaults(953),base:'888888'}).achromatic));
for(const patch of [{base:'fff'},{base:'<script>'},{lightness:'9'},{saturation:'101'},{scheme:'بارد'}])test('palette-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(953,{...defaults(953),...patch})));

for(let n=1;n<=100;n++)test('price-diary-normalize-'+n,()=>{const r=run(101,{...defaults(101),goods:'G | سلعة | كجم',quotes:`A | G | 2026-11-01 | S | ${n*2} | 2\nB | G | 2026-11-24 | S | ${n*3} | 3`});assert.ok(r.some(v=>v.startsWith('G / سلعة')&&v.includes('بلا تغير')));});
for(let n=1;n<=50;n++)test('price-diary-median-'+n,()=>{const r=run(101,{...defaults(101),goods:'G | سلعة | كجم',quotes:`A | G | 2026-11-01 | A | 0 | 1\nB | G | 2026-11-01 | B | ${n} | 1\nC | G | 2026-11-01 | C | 1000 | 1`}),v=new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n);assert.ok(r.some(s=>s.includes('وسيط يومي '+v)));});
for(const patch of [{quotes:'A | G1 | 2026-11-25 | S | 1 | 1'},{quotes:'A | G1 | 2026-11-01 | S | 1 | 0'},{quotes:'A | G1 | 2026-11-01 | S | 1 | 1\nB | G1 | 2026-11-01 | S | 2 | 1'},{goods:Array.from({length:21},(_,i)=>`G${i} | سلعة | كجم`).join('\n')}])test('price-diary-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(101,{...defaults(101),...patch})));

for(let n=0;n<=100;n++)test('neighbor-delivery-conservation-'+n,()=>{const r=run(113,{...defaults(113),delivery:(n/100).toFixed(2)}),f=new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n/100);assert.ok(r.some(v=>v.includes('مجموع حصص الشحن '+f)));});
for(let n=1;n<=40;n++)test('neighbor-threshold-'+n,()=>{const r=run(113,{...defaults(113),requests:`A | ${n} | مؤكد`});assert.ok(r.some(v=>v.includes(n>=20?'بلغ الحد، سعر مستخدم ٤٥٫٠٠':'لم يبلغ الحد، سعر مستخدم ٥٠٫٠٠')));});
test('neighbor-largest-remainder-tie',()=>{const r=run(113,{...defaults(113),delivery:'0.01',split:'بالتساوي',requests:'B | 1 | مؤكد\nA | 1 | مؤكد'});assert.ok(r.some(v=>v.startsWith('A:')&&v.includes('شحن ٠٫٠١')));assert.ok(r.some(v=>v.startsWith('B:')&&v.includes('شحن ٠٫٠٠')));});
test('neighbor-no-confirmed',()=>assert.ok(run(113,{...defaults(113),requests:'A | 5 | معلق'}).some(v=>v.includes('لا بيوت مؤكدة'))));
for(const patch of [{delivery:'0.001'},{requests:'A | 1.5 | مؤكد'},{requests:'A | 1 | مؤكد\nA | 2 | مؤكد'},{split:'بالتقريب'}])test('neighbor-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(113,{...defaults(113),...patch})));

for(let cap=1;cap<=100;cap++)test('entry-capacity-'+cap,()=>{const r=run(392,{zones:`Z | مكان | ${cap} | 1 | نعم`,items:'I | شنطة | 50 | 1 | Z'});assert.ok(r.some(v=>v.startsWith('I /')&&v.includes(cap<50?'بلا مكان':'→ Z')));});
for(let distance=0;distance<=20;distance++)test('entry-distance-'+distance,()=>{const r=run(392,{zones:`A | أ | 10 | ${distance} | نعم\nB | ب | 10 | 10 | نعم`,items:'I | شنطة | 1 | 1 | A,B'});assert.ok(r.some(v=>v.startsWith('I /')&&v.includes(distance<=10?'→ A':'→ B')));});
test('entry-frequent-first',()=>{const r=run(392,{zones:'Z | أ | 1 | 1 | نعم',items:'L | قليل | 1 | 1 | Z\nH | كثير | 1 | 2 | Z'});assert.ok(r.some(v=>v.startsWith('H /')&&v.includes('→ Z')));assert.ok(r.some(v=>v.startsWith('L /')&&v.includes('بلا مكان')));});
test('entry-clearance-gate',()=>assert.ok(run(392,{zones:'Z | أ | 10 | 0 | لا',items:'I | أ | 1 | 1 | Z'}).some(v=>v.startsWith('I /')&&v.includes('بلا مكان'))));
for(const patch of [{zones:'Z | أ | 101 | 1 | نعم'},{items:'I | أ | 1 | 51 | Z1'},{items:'I | أ | 1 | 1 | Z1,Z1'},{items:'I | أ | 1 | 1 | مجهول'}])test('entry-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(392,{...defaults(392),...patch})));

for(let n=1;n<=100;n++)test('room-checklist-count-'+n,()=>{const rows=Array.from({length:n},(_,i)=>`T${i} | R1 | مهمة${i} | ${i%2?'تم':'لم يبدأ'} | نعم`).join('\n'),r=roomChecklist({...defaults(343),tasks:rows});assert.equal(r[0].tasks.length,n);assert.equal(r[0].tasks.filter(t=>t.state==='تم').length,Math.floor(n/2));assert.equal(r[1].tasks.length,0);});
for(const patch of [{tasks:'T | X | أ | تم | نعم'},{tasks:'T | R1 | أ | تم | لا'},{tasks:'T | R1 | أ | تم | نعم\nT | R2 | ب | تم | نعم'},{rooms:'R | أ\nR | ب'}])test('room-checklist-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(343,{...defaults(343),...patch})));

for(let n=1;n<=60;n++)test('waiting-bank-subset-'+n,()=>{const r=run(320,{slots:`W | انتظار | ${n} | جلوس`,activities:'A | أ | 3 | جلوس | نعم | نعم\nB | ب | 5 | كلاهما | نعم | نعم\nC | ج | 7 | جلوس | نعم | نعم'}),oracle=Math.max(...[0,3,5,7,8,10,12,15].filter(v=>v<=n));assert.ok(r.some(v=>v.startsWith('W /')&&v.includes('مستخدم '+oracle+' من')));});
test('waiting-no-repeat',()=>{const r=run(320,{slots:'W | أ | 10 | جلوس\nX | ب | 10 | جلوس',activities:'A | أ | 5 | كلاهما | نعم | نعم'});assert.ok(r.some(v=>v.startsWith('X /')&&v.includes('لا نشاط')));});
test('waiting-fewer-switches',()=>assert.ok(run(320,{slots:'W | أ | 10 | جلوس',activities:'A | أ | 5 | كلاهما | نعم | نعم\nB | ب | 5 | كلاهما | نعم | نعم\nC | ج | 10 | كلاهما | نعم | نعم'}).some(v=>v.startsWith('W /')&&v.includes('C /')&&!v.includes('A /'))));
for(const patch of [{slots:'W | أ | 61 | جلوس'},{activities:'A | أ | 31 | جلوس | نعم | نعم'},{activities:'A | أ | 5 | مشي | نعم | نعم'},{activities:Array.from({length:13},(_,i)=>`A${i} | أ | 1 | كلاهما | نعم | نعم`).join('\n')}])test('waiting-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(320,{...defaults(320),...patch})));

for(let n=1;n<=100;n++)test('ration-milli-reversal-'+n,()=>{const r=run(108,{period:'2026-11',asof:'2026-11-24',entitlements:'G | أ | وحدة | 1 | 0',movements:`M | G | 2026-11-01 | صرف | 1 | لا\nR | G | 2026-11-02 | عكس صرف | ${(n/1000).toFixed(3)} | M`});assert.ok(r.some(v=>v.startsWith('G /')&&v.includes('باقي حسابي '+(n/1000).toFixed(3))));});
for(const patch of [{period:'2026-12'},{movements:'M | G1 | 2026-11-25 | صرف | 1 | لا'},{movements:'M | G1 | 2026-11-01 | عكس صرف | 1 | X'},{movements:'M | G1 | 2026-11-01 | صرف | 1 | لا\nR | G1 | 2026-11-02 | عكس صرف | 2 | M'},{movements:'M | G1 | 2026-11-01 | صرف | 0.0001 | لا'}])test('ration-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(108,{...defaults(108),...patch})));
test('ration-overage-visible',()=>assert.ok(run(108,{...defaults(108),movements:'M | G1 | 2026-11-01 | صرف | 5 | لا'}).some(v=>v.includes('تجاوز سجلي يحتاج مراجعة 1.000'))));

for(let n=0;n<=100;n++)test('occasion-actual-cent-'+n,()=>{const r=run(91,{occasions:'E | مناسبة | 1',items:`I | E | غرض | 1 | 0.50 | اشتري | ${(n/100).toFixed(2)}`}),f=new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n/100);assert.ok(r.some(v=>v.startsWith('E /')&&v.includes('تكلفة متوقعة '+f)));});
test('occasion-no-netting',()=>{const r=run(91,{occasions:'A | أ | 10\nB | ب | 10',items:'I | A | غرض | 1 | 15 | مطلوب | 0'});assert.ok(r.some(v=>v.includes('عجز المناسبات دون مقاصة ٥٫٠٠')&&v.includes('فوائض منفصلة ١٠٫٠٠')));});
for(const patch of [{items:'I | E1 | أ | 1 | 1 | مطلوب | 1'},{items:'I | E1 | أ | 1.5 | 1 | مطلوب | 0'},{items:'I | مجهول | أ | 1 | 1 | مطلوب | 0'},{occasions:'E | أ | 1\nE | ب | 1'}])test('occasion-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(91,{...defaults(91),...patch})));

for(let n=1;n<=100;n++)test('fuel-trip-distance-'+n,()=>{const r=run(111,{...defaults(111),distance:String(n),trip:'ذهاب وعودة',consumption:'10',fuel:'2',parking:'0',wear:'0'});assert.ok(r.some(v=>v.includes('وقود حسابي '+(n/5).toFixed(3)+' لتر')));const f=new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n*0.4);assert.ok(r.some(v=>v.includes('تكلفة نقدية مدخلة '+f)));});
test('fuel-trip-scope-gate',()=>assert.ok(run(111,defaults(111)).some(v=>v.startsWith('Q2:')&&v.includes('غير مقارن'))));
for(const patch of [{checked:'2026-11-25'},{distance:'0.01'},{consumption:'101'},{trip:'مجهول'},{quotes:'Q | 1 | ربما'}])test('fuel-trip-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(111,{...defaults(111),...patch})));

for(let n=1;n<=100;n++)test('template-factor-'+n,()=>assert.ok(run(88,{...defaults(88),factor:String(n)}).some(v=>v.includes(`دفتر يختاره المستخدم: ${n*2} قطعة`))));
for(const bad of ['{}','[]','[{"id":"a","name":"أ","items":[]}]','[{"id":"a","name":"أ","items":[{"name":"ب","unit":"قطعة","quantity":-1}]}]','[{"id":"a","name":"أ","items":[{"name":"ب","unit":"قطعة","quantity":1}],"extra":true}]'])test('template-reject-'+bad,()=>assert.throws(()=>parseListTemplates(bad)));
test('template-round-trip',()=>assert.deepEqual(parseListTemplates(JSON.stringify(parseListTemplates(defaults(88).templates))),parseListTemplates(defaults(88).templates)));

for(let n=1;n<=59;n++)test('shift-care-intersection-'+n,()=>{const r=run(593,{start:'2026-11-23',adults:'A',shifts:`S | A | 2026-11-23 12:00 | 2026-11-23 12:${String(n).padStart(2,'0')}`,needs:'N | G | 2026-11-23 12:00 | 2026-11-23 13:00',care:'C | A | N | 2026-11-23 12:00 | 2026-11-23 13:00 | نعم'});assert.ok(r.some(v=>v.startsWith('N /')&&v.includes(`فجوة ${n}.`)));});
test('shift-care-double-booked',()=>{const r=run(593,{start:'2026-11-23',adults:'A',shifts:'S | A | 2026-11-23 08:00 | 2026-11-23 09:00',needs:'N | G | 2026-11-23 12:00 | 2026-11-23 13:00\nM | H | 2026-11-23 12:00 | 2026-11-23 13:00',care:'C | A | N | 2026-11-23 12:00 | 2026-11-23 13:00 | نعم\nD | A | M | 2026-11-23 12:00 | 2026-11-23 13:00 | نعم'});assert.ok(r.some(v=>v.includes('مجموع فجوات الاحتياجات 120')));});
for(const patch of [{adults:'A\nA'},{shifts:'S | Z | 2026-11-23 12:00 | 2026-11-23 13:00'},{needs:'N | G | 2026-11-23 13:00 | 2026-11-23 12:00'},{care:'C | A | N1 | 2026-11-23 12:00 | 2026-11-23 13:00 | ربما'}])test('shift-care-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(593,{...defaults(593),...patch})));

for(let n=1;n<=100;n++)test('journal-preserve-text-'+n,()=>{const entry=('سطر '+n+'\n').repeat(n).trim(),r=journalPage({date:'2026-11-24',title:'عنوان',entry});assert.equal(r.entry,entry);assert.ok(!run(561,{date:'2026-11-24',title:'عنوان',entry}).some(v=>v===entry));});
for(const patch of [{title:''},{entry:''},{title:'أ'.repeat(101)},{entry:'أ'.repeat(10001)},{date:'2026-02-30'}])test('journal-reject-'+JSON.stringify(patch).slice(0,150),()=>assert.throws(()=>journalPage({...defaults(561),...patch})));

for(let n=0;n<=59;n++)test('tomorrow-overlap-'+n,()=>{const r=run(594,{today:'2026-11-24',people:'A',events:`A | أ | 2026-11-25 | 09:00 | 10:00 | A | مؤكد | لا\nB | ب | 2026-11-25 | ${n===0?'10:00':'09:'+String(n).padStart(2,'0')} | 11:00 | A | مؤكد | لا`});assert.ok(r.some(v=>v.includes('أزواج تداخل وقت '+(n===0?0:1))));});
for(const [today,next] of [['2026-12-31','2027-01-01'],['2028-02-28','2028-02-29'],['2026-02-28','2026-03-01']])test('tomorrow-boundary-'+today,()=>assert.ok(run(594,{today,people:'A',events:`E | أ | ${next} | طوال اليوم | طوال اليوم | A | مؤكد | لا`})[0].includes(next)));
for(const patch of [{people:'A\nA'},{events:'E | أ | 2026-11-25 | 10:00 | 09:00 | A | مؤكد | لا'},{events:'E | أ | 2026-11-25 | طوال اليوم | 10:00 | A | مؤكد | لا'},{events:'E | أ | 2026-11-25 | 09:00 | 10:00 | X | مؤكد | لا'}])test('tomorrow-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(594,{...defaults(594),...patch})));

for(let n=1;n<=100;n++)test('eid-child-reversal-'+n,()=>{const r=run(147,{asof:'2026-11-24',goals:'A | هدف | 1 | نعم',movements:`M | A | 2026-11-01 | عيدية | 1 | لا\nR | A | 2026-11-02 | عكس عيدية | ${(n/100).toFixed(2)} | M`}),f=new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format((100-n)/100);assert.ok(r.some(v=>v.startsWith('A:')&&v.includes('رصيد حسابي '+f)));});
test('eid-child-no-transfer',()=>assert.throws(()=>run(147,{...defaults(147),movements:'M | A | 2026-11-01 | عيدية | 100 | لا\nR | B | 2026-11-02 | سحب | 1 | لا'})));
test('eid-child-unconfirmed-goal',()=>assert.ok(run(147,{...defaults(147),goals:'A | هدف | 100 | لا\nB | هدف | 100 | نعم'}).some(v=>v.startsWith('A: هدف غير مؤكد'))));
for(const patch of [{movements:'R | A | 2026-11-01 | عكس سحب | 1 | X'},{movements:'M | A | 2026-11-01 | عيدية | 1 | لا\nR | B | 2026-11-02 | عكس عيدية | 1 | M'},{movements:'M | A | 2026-11-01 | عيدية | 0.001 | لا'}])test('eid-child-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(147,{...defaults(147),...patch})));

for(let n=1;n<=100;n++)test('wedding-contract-refund-'+n,()=>{const f=v=>new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(v);const r=run(622,{asof:'2026-11-24',budget:'2',contracts:'H | قاعة | 2 | مؤكد',payments:`P | H | 2026-11-01 | دفع | 1 | لا\nR | H | 2026-11-02 | رد | ${(n/100).toFixed(2)} | P`});assert.ok(r.some(v=>v.startsWith('H /')&&v.includes('باقي '+f(1+n/100))&&v.includes('صافي مدفوع '+f(1-n/100))));});
test('wedding-no-netting',()=>{const r=run(622,{asof:'2026-11-24',budget:'10',contracts:'A | بند | 1 | مؤكد\nB | بند ثان | 1 | مؤكد',payments:'P | A | 2026-11-01 | دفع | 2 | لا'});assert.ok(r.some(v=>v.startsWith('إجمالي مؤكد')&&v.includes('باقي البنود دون مقاصة ١٫٠٠')&&v.includes('زائد دفع للمراجعة ١٫٠٠')))});
for(const patch of [{payments:'P | H | 2026-11-01 | رد | 1 | X'},{payments:'P | H | 2026-11-01 | دفع | 1 | لا\nR | P | 2026-11-02 | رد | 1 | P'},{payments:'P | M | 2026-11-01 | دفع | 1 | لا'},{payments:'P | H | 2026-11-01 | دفع | 1.001 | لا'},{payments:'P | H | 2026-11-01 | دفع | 1 | لا\nR | H | 2026-11-02 | رد | 2 | P'}])test('wedding-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(622,{...defaults(622),...patch})));

for(let n=1;n<=100;n++)test('two-family-cent-split-'+n,()=>{const a=Math.floor(n*2/3)+(n%3===1?1:0),b=n-a,f=v=>new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(v/100);const r=run(626,{families:'أ | ب',items:`X | بند | ${(n/100).toFixed(2)} | 2 | 1 | مؤكد`,paid:'P | X | الأول | 0.01'});assert.ok(r.some(v=>v.startsWith('X / بند')&&v.includes('حصة أ '+f(a))&&v.includes('حصة ب '+f(b))));});
test('two-family-tie-first',()=>assert.ok(run(626,{families:'أ | ب',items:'X | بند | 0.01 | 1 | 1 | مؤكد',paid:'P | X | الأول | 0.01'}).some(v=>v.startsWith('X / بند')&&v.includes('حصة أ ٠٫٠١')&&v.includes('حصة ب ٠٫٠٠'))));
for(const patch of [{families:'أ | أ'},{items:'X | بند | 10 | 0 | 0 | مؤكد'},{items:'X | بند | 10 | 1.5 | 1 | مؤكد'},{paid:'P | D | الأول | 1'},{paid:'P | H | ثالث | 1'},{paid:'P | H | الأول | 0.001'}])test('two-family-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(626,{...defaults(626),...patch})));
test('two-family-no-netting',()=>{const r=run(626,{families:'أ | ب',items:'X | بند | 1 | 1 | 0 | مؤكد\nY | بند آخر | 1 | 1 | 0 | مؤكد',paid:'P | X | الأول | 2'});assert.ok(r.some(v=>v.startsWith('أ:')&&v.includes('باقي دون مقاصة ١٫٠٠')&&v.includes('زيادة لا تخصم من بنود أخرى ١٫٠٠')));});

for(let n=1;n<=100;n++)test('wedding-prep-backward-'+n,()=>{const start=1080-n-30,fmt=v=>String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0');const r=run(634,{...defaults(634),stages:`شعر | ${n} | 10 | نعم\nانتقال | 15 | 5 | لا`});assert.ok(r[1].includes('أول بداية محسوبة '+fmt(start)));assert.ok(r.some(v=>v.startsWith('2.')&&v.includes('17:40 إلى 17:55')&&v.includes('حتى 18:00')));});
test('prep-trial-overlap',()=>assert.ok(run(634,{...defaults(634),trialdate:'2026-12-10',trialtime:'17:00',trialminutes:'90'}).some(v=>v.includes('تعارض 60د'))));
test('prep-trial-touching-not-overlap',()=>assert.ok(run(634,{...defaults(634),trialdate:'2026-12-10',trialtime:'18:00'}).some(v=>v.includes('لا تداخل زمني'))));
for(const patch of [{ready:'01:00'},{trialdate:'2026-12-11'},{trialtime:'23:30'},{ready:'24:00'},{stages:'شعر | 30 | 0.5 | نعم'},{stages:'شعر | 30 | 5 | ربما'}])test('prep-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(634,{...defaults(634),...patch})));

for(let n=1;n<=100;n++)test('occasion-quote-guests-'+n,()=>{const r=run(623,{guests:String(n),needs:'مكان',quotes:'A | أ | 10 | 1 | 2 | 3 | 100 | نعم | مكان'}),f=v=>new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(v);assert.ok(r.some(v=>v.startsWith('A /')&&v.includes('تكلفة مدخلة '+f(12+n))&&v.includes('سيولة مع التأمين '+f(15+n))));});
for(const row of ['A | أ | 1 | 0 | 0 | 0 | 100 | مجهول | مكان','A | أ | 1 | 0 | 0 | 0 | 1 | نعم | مكان','A | أ | 1 | 0 | 0 | 0 | 100 | نعم | تصوير'])test('occasion-quote-exclusion-'+row,()=>assert.ok(run(623,{guests:'10',needs:'مكان',quotes:row}).some(v=>v.startsWith('لا عرض قابل'))));
test('occasion-quote-deposit-not-cost',()=>{const r=run(623,{guests:'10',needs:'مكان',quotes:'A | أ | 1 | 0 | 0 | 100 | 100 | نعم | مكان\nB | ب | 2 | 0 | 0 | 0 | 100 | نعم | مكان'});assert.ok(r.some(v=>v.startsWith('أقل تكلفة مدخلة')&&v.includes('A عند')))});
for(const patch of [{guests:'0'},{needs:'مكان\nمكان'},{quotes:'A | أ | 1.001 | 0 | 0 | 0 | 100 | نعم | مكان'}])test('occasion-quote-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(623,{...defaults(623),...patch})));

for(let n=0;n<=100;n++)test('monthly-three-goal-direction-'+n,()=>{const r=run(829,{...defaults(829),goals:'صحي | هدفي | وحدة | 0 | 100 | زيادة\nمالي | هدفي | وحدة | 100 | 0 | خفض\nشخصي | هدفي | وحدة | 0 | 100 | زيادة',observations:`H | صحي | 2026-11-01 | ${n} | تسجيل\nM | مالي | 2026-11-01 | ${100-n} | تسجيل`}),f=new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n);assert.equal(r.filter(v=>v.includes('تقدم حسابي محدود '+f+'٪')).length,2);assert.ok(r.some(v=>v.startsWith('شخصي: لا قياس')));});
test('monthly-goals-latest-not-sum',()=>assert.ok(run(829,{...defaults(829),observations:'P | شخصي | 2026-11-22 | 12 | تسجيل\nQ | شخصي | 2026-11-01 | 5 | قديم'}).some(v=>v.startsWith('شخصي: آخر قياس')&&v.includes('= ١٢٫٠٠'))));
for(const patch of [{asof:'2026-12-01'},{observations:'P | شخصي | 2026-11-25 | 5 | تسجيل'},{observations:'P | شخصي | 2026-11-01 | 5 | تسجيل\nQ | شخصي | 2026-11-01 | 6 | تسجيل'},{goals:'صحي | هدف | وحدة | 1 | 1 | زيادة'}])test('monthly-goals-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(829,{...defaults(829),...patch})));

for(let n=1;n<=10;n++)for(let cap=1;cap<=10;cap++)test(`brain-dump-cap-${n}-${cap}`,()=>{const r=run(831,{capacity:String(cap),notes:Array.from({length:n},(_,i)=>`A${i} | فكرة فعلية | فعل | خطوة ${i} | لا | 2 | مفتوح`).join('\n')});assert.equal(r.filter(v=>v.includes(': مقترح تنفيذ للمراجعة')).length,Math.min(n,cap));});
test('brain-dump-no-cascade',()=>{const r=run(831,{capacity:'3',notes:'A | أول | فعل | ابدأ | لا | 1 | مفتوح\nB | ثان | فعل | أكمل | A | 1 | مفتوح'});assert.ok(r.some(v=>v.startsWith('B /')&&v.includes('معلق حتى إنهاء A')));});
test('brain-dump-done-unblocks',()=>assert.ok(run(831,{capacity:'3',notes:'A | أول | فعل | ابدأ | لا | 1 | تم\nB | ثان | فعل | أكمل | A | 1 | مفتوح'}).some(v=>v.startsWith('B /')&&v.includes('مقترح تنفيذ'))));
for(const patch of [{capacity:'11'},{notes:'A | أول | فعل | ابدأ | B | 1 | مفتوح'},{notes:'A | أول | فعل | ابدأ | B | 1 | مفتوح\nB | ثان | فعل | أكمل | A | 1 | مفتوح'},{notes:'A | أول | فعل | ابدأ | لا | 0 | مفتوح'}])test('brain-dump-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(831,{...defaults(831),...patch})));

for(let n=1;n<=100;n++)test('gift-person-budget-'+n,()=>{const r=run(602,{...defaults(602),budget:String(n),ideas:'X | فكرة | 50 | رسم | لا | لا'});assert.ok(r.some(v=>v.startsWith('X /')&&v.includes(n<50?'فوق الحد':'اجتاز حدود')));});
for(const [type,size,expected] of [['حذاء','39','اجتاز حدود'],['حذاء','40','لا يطابق'],['ملابس','M','غير مؤكد']])test('gift-person-size-'+type+size,()=>assert.ok(run(602,{...defaults(602),ideas:`X | فكرة | 100 | رسم | ${type} | ${size}`}).some(v=>v.startsWith('X /')&&v.includes(expected))));
test('gift-person-repeat-id',()=>assert.ok(run(602,defaults(602)).some(v=>v.startsWith('BOOK1 /')&&v.includes('سبق إهداؤه'))));
for(const patch of [{past:'لا\nX'},{sizes:'حذاء | 39\nحذاء | 40'},{ideas:'X | فكرة | 1 | رسم | لا | M'}])test('gift-person-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(602,{...defaults(602),...patch})));

for(let age=0;age<=100;age++)test('venue-review-age-'+age,()=>{const date=new Date(Date.parse('2026-11-24T00:00:00Z')-age*86400000).toISOString().slice(0,10);const r=run(631,{asof:'2026-11-24',maxage:'30',criteria:'C | سؤالي | نعم',venues:'A | قاعة',checks:`A | C | نعم | ${date} | مرجع`});assert.ok(r.some(v=>v.startsWith('A:')&&v.includes(age>30?'لا يحسم':'اجتاز الشروط')));});
for(const [answer,date,ref,result] of [['لا','2026-11-20','مرجع','لا يجتاز'],['مجهول','لا','لا','لا يحسم']])test('venue-review-state-'+answer,()=>assert.ok(run(631,{asof:'2026-11-24',maxage:'30',criteria:'C | سؤال | نعم',venues:'A | قاعة',checks:`A | C | ${answer} | ${date} | ${ref}`}).some(v=>v.startsWith('A:')&&v.includes(result))));
for(const patch of [{maxage:'1.5'},{checks:'A | C | نعم | 2026-11-25 | مرجع'},{checks:'A | C | نعم | 2026-11-20 | لا'},{checks:'A | C | نعم | 2026-11-20 | مرجع\nA | C | لا | 2026-11-20 | آخر'}])test('venue-review-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(631,{...defaults(631),...patch})));

for(let n=1;n<=100;n++)test('eid-visit-return-budget-'+n,()=>{const m=600+n,end=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');const r=run(608,{date:'2026-12-01',start:'10:00',end,visits:'A | قريب | 5 | 30 | 10:00 | 15:00 | نعم',legs:'بيت | A | 10 | 2\nA | بيت | 10 | 3'});assert.ok(r[1].includes(n>=50?'زيارات 1':'زيارات 0'));if(n>=50)assert.ok(r[1].includes('مسافة مدخلة ٥٫٠٠'));});
test('eid-visit-unaccepted-excluded',()=>assert.ok(run(608,defaults(608)).some(v=>v.startsWith('C /')&&v.includes('قبول غير مسجل'))));
for(const patch of [{end:'09:00'},{legs:'بيت | A | 10 | 1'},{visits:'بيت | قريب | 5 | 30 | 10:00 | 15:00 | نعم'},{visits:'A | قريب | 5 | 30 | 10:00 | 10:00 | نعم'}])test('eid-visit-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(608,{...defaults(608),...patch})));

for(let seed=1;seed<=30;seed++)test('eid-visit-independent-oracle-'+seed,()=>{const ids=['بيت','A','B','C'],m=(a,b)=>5+(ids.indexOf(a)*7+ids.indexOf(b)*3+seed)%15,km=(a,b)=>1+(ids.indexOf(a)*3+ids.indexOf(b)+seed)%7,priority=[0,5,3,4],duration=[0,20,25,30],limit=60+seed;let candidates=[[]];for(let n=0;n<3;n++){const add=[];for(const arr of candidates.filter(v=>v.length===n))for(let j=1;j<=3;j++)if(!arr.includes(j))add.push([...arr,j]);candidates.push(...add);}const all=candidates.map(arr=>{let at=0,time=0,distance=0,score=0;for(const j of arr){time+=m(ids[at],ids[j])+duration[j];distance+=km(ids[at],ids[j]);score+=priority[j];at=j;}if(at){time+=m(ids[at],'بيت');distance+=km(ids[at],'بيت');}return {arr,time,distance,score};}).filter(v=>v.time<=limit).sort((a,b)=>b.score-a.score||b.arr.length-a.arr.length||a.distance-b.distance||a.time-b.time||a.arr.join('|').localeCompare(b.arr.join('|')));const best=all[0],end=String(10+Math.floor(limit/60)).padStart(2,'0')+':'+String(limit%60).padStart(2,'0'),r=run(608,{date:'2026-12-01',start:'10:00',end,visits:['A | أ | 5 | 20 | 10:00 | 15:00 | نعم','B | ب | 3 | 25 | 10:00 | 15:00 | نعم','C | ج | 4 | 30 | 10:00 | 15:00 | نعم'].join('\n'),legs:ids.flatMap(a=>ids.filter(b=>b!==a).map(b=>`${a} | ${b} | ${m(a,b)} | ${km(a,b)}`)).join('\n')});assert.ok(r[1].includes('أولوية '+best.score+'، زيارات '+best.arr.length));const f=new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(best.distance);assert.ok(r[1].includes('مسافة مدخلة '+f));});

for(let age=0;age<=100;age++)test('course-resume-stale-'+age,()=>{const date=new Date(Date.parse('2026-11-24T00:00:00Z')-age*86400000).toISOString().slice(0,10),r=run(824,{asof:'2026-11-24',threshold:'7',minutes:'25',courses:`A | كورس | ${date} | 0 | لا`,lessons:'A | 1 | أول | 15\nA | 2 | ثان | 15'});assert.ok(r.some(v=>v.startsWith('A /')&&v.includes(age>=7?'رجوع مقترح بالترتيب: 1 / أول':'لم يصل حد التوقف')));});
test('course-resume-no-skip',()=>assert.ok(run(824,{asof:'2026-11-24',threshold:'7',minutes:'25',courses:'A | كورس | 2026-11-01 | 0 | لا',lessons:'A | 1 | طويل | 30\nA | 2 | قصير | 10'}).some(v=>v.includes('لا نتخطاه'))));
for(const patch of [{courses:'A | كورس | لا | 1 | لا'},{lessons:'A | 2 | درس | 10'},{courses:'A | كورس | 2026-11-25 | 0 | لا'},{minutes:'0'}])test('course-resume-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(824,{...defaults(824),...patch})));

for(let n=1;n<=100;n++)test('family-occasion-direction-'+n,()=>{const r=run(620,{asof:'2026-11-24',branches:'A | فرع',events:`E | A | 2026-11-01 | نحن | مناسبة | نعم | نعم | ${n}\nF | A | 2026-11-02 | هم | مناسبة | لا | نعم | مجهول`}),f=new Intl.NumberFormat('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n);assert.ok(r.some(v=>v.includes('مناسباتنا، حضورهم وهديتهم')&&v.includes('مجموعها '+f)));assert.ok(r.some(v=>v.includes('مناسباتهم، حضورنا وهديتنا')&&v.includes('حضور نعم 0، لا 1')&&v.includes('مجهولة القيمة 1')));});
for(const patch of [{events:'E | A | 2026-12-01 | هم | مناسبة | نعم | مجهول | مجهول'},{events:'E | A | 2026-11-01 | نحن | مناسبة | نعم | لا | 0'},{events:'E | X | 2026-11-01 | هم | مناسبة | نعم | نعم | 1'}])test('family-occasion-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(620,{...defaults(620),...patch})));

for(let n=1;n<=100;n++)test('birth-favors-pack-round-'+n,()=>{const packs=Math.ceil(Math.max(0,n-10)/20),r=run(618,{...defaults(618),guests:String(n),reserve:'0',contents:'B | كيس | 1 | 10 | 20 | 100'});assert.ok(r.some(v=>v.startsWith('B /')&&v.includes('شراء مقترح '+packs+'عبوة')&&v.includes('فائض بعد التجميع '+(10+packs*20-n))));});
test('birth-favors-no-fractional-worker-pooling',()=>assert.ok(run(618,{...defaults(618),guests:'1',reserve:'0',assembly:'2',people:'A | أ | 1\nB | ب | 1'}).some(v=>v.includes('غير موزع 1'))));
for(const patch of [{guests:'0',reserve:'0'},{assembly:'0'},{contents:'B | كيس | 1 | 0 | 0 | 10'},{people:'A | أ | 1.5'}])test('birth-favors-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(618,{...defaults(618),...patch})));

for(let n=1;n<=100;n++)test('new-mother-visitor-cap-'+n,()=>{const r=run(615,{...defaults(615),maxguests:String(n),visitors:'V1 | أ | 2 | 15:00 | 16:00 | نعم\nV2 | ب | 2 | 15:30 | 16:30 | نعم'});assert.equal(r.some(v=>v.startsWith('تجاوز حدك')),n<4);assert.ok(r.some(v=>v.includes('ذروة 4زائر')));});
test('new-mother-touching-visits',()=>assert.ok(run(615,{...defaults(615),maxguests:'2',visitors:'V1 | أ | 2 | 15:00 | 16:00 | نعم\nV2 | ب | 2 | 16:00 | 17:00 | نعم'}).some(v=>v.includes('ذروة 2زائر'))));
for(const patch of [{visitdate:'2026-11-23'},{visitors:'V | أ | 1 | 16:00 | 15:00 | نعم'},{maxguests:'0'}])test('new-mother-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(615,{...defaults(615),...patch})));

for(let n=0;n<=100;n++)test('notification-observed-count-'+n,()=>{const r=run(834,{...defaults(834),channels:`A | فئة | ${n} | دفعات | لا | نعم | 2026-11-23`});assert.ok(r.some(v=>v.startsWith('فئات فورية')&&v.includes('دفعات 1 برصد '+n)));});
for(const sensitive of ['نعم','لا','مجهول'])for(const separated of ['نعم','لا'])for(const action of ['فوري','دفعات','مراجعة كتم'])test(`notification-gate-${sensitive}-${separated}-${action}`,()=>{const r=run(834,{...defaults(834),channels:`A | فئة | 1 | ${action} | ${sensitive} | ${separated} | 2026-11-23`});assert.equal(r.some(v=>v.startsWith('A /')&&v.includes('لا نقترح تأخيرًا')),action!=='فوري'&&(sensitive!=='لا'||separated!=='نعم'));});
for(const patch of [{windows:'10:00 | 10:30\n10:20 | 10:40'},{channels:'A | فئة | 1.5 | فوري | نعم | لا | 2026-11-23'},{channels:'A | فئة | 1 | فوري | نعم | لا | 2026-11-25'}])test('notification-reject-'+JSON.stringify(patch),()=>assert.throws(()=>run(834,{...defaults(834),...patch})));

const D=defaults;
test('weekly-341-no-same-day-repeat',()=>{const r=run(341,{...D(341),tasks:'أ | 10 | 3',days:'السبت | 100\nالأحد | 100'});assert.match(r.join('\n'),/وضعت 2 من 3/);});
test('weekly-341-over-capacity',()=>assert.match(run(341,{...D(341),tasks:'أ | 50 | 1',days:'السبت | 40'}).join('\n'),/لم يتسع: أ/));
test('weekly-341-bad-day',()=>assert.throws(()=>run(341,{...D(341),days:'Monday | 10'})));
test('weekly-341-dup-day',()=>assert.throws(()=>run(341,{...D(341),days:'السبت | 10\nالسبت | 10'})));
test('weekly-341-freq-8',()=>assert.throws(()=>run(341,{...D(341),tasks:'أ | 10 | 8'})));
test('weekly-341-total',()=>assert.match(run(341,D(341)).join('\n'),/130د من 130/));
test('deep-344-overdue',()=>assert.match(run(344,{...D(344),items:'أ | 10 | 2026-11-01 | 5'}).join('\n'),/متأخر: أ، المستحق 2026-11-11، تأخر 13/));
test('deep-344-unknown-not-invented',()=>assert.match(run(344,{...D(344),items:'أ | 10 | غير مسجل | 5'}).join('\n'),/غير مسجل: أ/));
test('deep-344-future-last',()=>assert.throws(()=>run(344,{...D(344),items:'أ | 10 | 2026-12-01 | 5'})));
test('deep-344-due-today-is-soon',()=>assert.match(run(344,{...D(344),items:'أ | 10 | 2026-11-14 | 5'}).join('\n'),/خلال 14 يومًا: أ، المستحق 2026-11-24، بعد 0/));
test('deep-344-bad-date',()=>assert.throws(()=>run(344,{...D(344),items:'أ | 10 | 2026-02-30 | 5'})));
test('daily-345-priority-first',()=>assert.match(run(345,{budget:'10',tasks:'أ | 6 | 2 | 9\nب | 6 | 1 | 0'})[1],/ب: 6د/));
test('daily-345-no-split',()=>assert.match(run(345,{budget:'5',tasks:'أ | 6 | 1 | 0'}).join('\n'),/أطول من ميزانية اليوم/));
test('daily-345-deferral-breaks-tie',()=>assert.match(run(345,{budget:'5',tasks:'أ | 5 | 1 | 1\nب | 5 | 1 | 4'})[1],/ب:/));
test('daily-345-all-fit',()=>assert.match(run(345,{budget:'60',tasks:'أ | 5 | 1 | 0'}).join('\n'),/كل المهام دخلت/));
test('daily-345-bad-priority',()=>assert.throws(()=>run(345,{budget:'10',tasks:'أ | 5 | 4 | 0'})));
test('move-624-wait',()=>assert.match(run(624,{start:'08:00',buffer:'0',steps:'أ | 60 | -\nب | 30 | 10:00'}).join('\n'),/10:00 إلى 10:30: ب.*انتظار قبلها 60/));
test('move-624-buffer-rounds-up',()=>assert.match(run(624,{start:'08:00',buffer:'10',steps:'أ | 25 | -'})[1],/28د/));
test('move-624-midnight',()=>assert.throws(()=>run(624,{start:'23:00',buffer:'0',steps:'أ | 120 | -'})));
test('move-624-bad-time',()=>assert.throws(()=>run(624,{start:'25:00',buffer:'0',steps:'أ | 1 | -'})));
test('move-624-chain-delay',()=>assert.match(run(624,{start:'08:00',buffer:'0',steps:'أ | 60 | -\nب | 30 | -'}).at(-2),/ينتهي 09:30/));
test('home-628-unknown-separate',()=>assert.match(run(628,{items:'أ | م | مجهول | 1'}).join('\n'),/مكتمل 0، ناقص 0، مجهول 1/));
test('home-628-surplus-complete',()=>assert.match(run(628,{items:'أ | م | 5 | 2'}).join('\n'),/م: مكتمل 1، ناقص 0/));
test('home-628-shortfall',()=>assert.match(run(628,{items:'أ | م | 1 | 4'}).join('\n'),/ناقص 3/));
test('home-628-dup',()=>assert.throws(()=>run(628,{items:'أ | م | 1 | 1\nأ | م | 1 | 1'})));

test('cyl-57-avg',()=>assert.match(run(57,{asof:'2026-11-24',log:'أ | 2026-01-01, 2026-01-11, 2026-01-31'}).join('\n'),/متوسط 15يومًا.*المتوقع 2026-02-15/));
test('cyl-57-single-date',()=>assert.match(run(57,{asof:'2026-11-24',log:'أ | 2026-01-01'}).join('\n'),/لا يكفي/));
test('cyl-57-future',()=>assert.throws(()=>run(57,{asof:'2026-11-24',log:'أ | 2026-12-01, 2026-12-10'})));
test('cyl-57-dup-date',()=>assert.throws(()=>run(57,{asof:'2026-11-24',log:'أ | 2026-01-01, 2026-01-01'})));
test('cyl-57-overdue',()=>assert.match(run(57,{asof:'2026-11-24',log:'أ | 2026-01-01, 2026-01-11'}).join('\n'),/تجاوز المتوقع/));
test('fridge-41-expired',()=>assert.match(run(41,{asof:'2026-11-24',window:'7',items:'أ | ت | 2026-11-20 | 1'}).join('\n'),/انتهت صلاحيته: أ.*منذ 4/));
test('fridge-41-today-soon',()=>assert.match(run(41,{asof:'2026-11-24',window:'7',items:'أ | ت | 2026-11-24 | 1'}).join('\n'),/يقرب: أ.*بعد 0/));
test('fridge-41-unknown',()=>assert.match(run(41,{asof:'2026-11-24',window:'7',items:'أ | ت | غير مسجل | 3'}).join('\n'),/غير مسجل 1/));
test('fridge-41-bad-date',()=>assert.throws(()=>run(41,{asof:'2026-11-24',window:'7',items:'أ | ت | 2026-13-01 | 1'})));
test('wed-630-unknown-nonzero',()=>assert.throws(()=>run(630,{budget:'10',items:'أ | 5 | مجهول | 0'})));
test('wed-630-overpaid',()=>assert.throws(()=>run(630,{budget:'10',items:'أ | 5 | مؤكد | 6'})));
test('wed-630-over-budget',()=>assert.match(run(630,{budget:'10',items:'أ | 15 | مؤكد | 0'}).join('\n'),/يتجاوز الميزانية بـ٥٫٠٠/));
test('wed-630-no-claim-with-unknown',()=>assert.match(run(630,{budget:'100',items:'أ | 15 | مؤكد | 0\nب | 0 | مجهول | 0'}).join('\n'),/لا نقول إن الميزانية تكفي/));
test('wed-630-cents',()=>assert.match(run(630,{budget:'1',items:'أ | 0.1 | مؤكد | 0\nب | 0.2 | مؤكد | 0'})[1],/٠٫٣٠/));
test('wed-630-estimate-paid-warning',()=>assert.match(run(630,{budget:'100',items:'أ | 15 | تقدير | 5'}).join('\n'),/مدفوع ٥٫٠٠ على بنود ما زالت تقديرًا/));
test('fam-613-fulfilled-not-pending',()=>assert.match(run(613,{asof:'2026-11-24',window:'30',items:'أ | م | 2026-11-01 | نعم'}).join('\n'),/فات 0.*تم واجبه 1/));
test('fam-613-pending',()=>assert.match(run(613,{asof:'2026-11-24',window:'30',items:'أ | م | 2026-11-01 | لا'}).join('\n'),/منذ 23يومًا/));
test('fam-613-far',()=>assert.match(run(613,{asof:'2026-11-24',window:'5',items:'أ | م | 2026-12-30 | لا'}).join('\n'),/أبعد 1/));
test('fam-613-bad-flag',()=>assert.throws(()=>run(613,{asof:'2026-11-24',window:'5',items:'أ | م | 2026-12-30 | ربما'})));
test('work-616-annual-wrap',()=>assert.match(run(616,{asof:'2026-12-30',window:'10',items:'أ | م | 1990-01-02 | نعم'}).join('\n'),/2027-01-02، بعد 3/));
test('work-616-leap-day',()=>assert.match(run(616,{asof:'2026-02-01',window:'60',items:'أ | م | 2000-02-29 | نعم'}).join('\n'),/2026-02-28.*28 في سنة غير كبيسة/));
test('work-616-today',()=>assert.match(run(616,{asof:'2026-12-02',window:'1',items:'أ | م | 1990-12-02 | نعم'}).join('\n'),/اليوم/));
test('work-616-once-past',()=>assert.match(run(616,{asof:'2026-12-02',window:'30',items:'أ | م | 2026-11-02 | لا'}).join('\n'),/مضت/));
test('guest-62-ceil',()=>assert.match(run(62,{guests:'10',margin:'0',items:'أ | 100 | 5 | 400'})[1],/3 عبوات/));
test('guest-62-exact-pack',()=>assert.match(run(62,{guests:'10',margin:'0',items:'أ | 100 | 5 | 1000'})[1],/1 عبوات، الزيادة 0/));
test('guest-62-margin',()=>assert.match(run(62,{guests:'10',margin:'10',items:'أ | 100 | 5 | 500'})[1],/المطلوب 1100/));
test('guest-62-zero-size',()=>assert.throws(()=>run(62,{guests:'10',margin:'0',items:'أ | 100 | 5 | 0'})));
test('guest-62-per-head',()=>assert.match(run(62,{guests:'4',margin:'0',items:'أ | 1 | 10 | 4'}).at(-1),/للفرد ٢٫٥٠/));
test('kids-355-age-gate',()=>assert.match(run(355,{kids:'أ | 5',chores:'غسل | 8 | 10 | لا'}).join('\n'),/بلا طفل مناسب: غسل/));
test('kids-355-balance',()=>{const r=run(355,{kids:'أ | 9\nب | 9',chores:'م1 | 1 | 30 | لا\nم2 | 1 | 30 | لا'}).join('\n');assert.match(r,/أ \(9\): م1.*30د/);assert.match(r,/ب \(9\): م2.*30د/);});
test('kids-355-supervision-label',()=>assert.match(run(355,{kids:'أ | 9',chores:'م | 1 | 5 | نعم'}).join('\n'),/\(مع بالغ\)/));
test('kids-355-dup-kid',()=>assert.throws(()=>run(355,{kids:'أ | 9\nأ | 8',chores:'م | 1 | 5 | لا'})));
test('air-352-month-gate',()=>assert.match(run(352,{asof:'2026-11-24',items:'أ | 10 | 2026-11-20 | 12-1'}).join('\n'),/2026-12-01|2026-11-30/));
test('air-352-bad-month',()=>assert.throws(()=>run(352,{asof:'2026-11-24',items:'أ | 10 | 2026-11-20 | 13'})));
test('air-352-dup-month',()=>assert.throws(()=>run(352,{asof:'2026-11-24',items:'أ | 10 | 2026-11-20 | 5-5'})));
test('air-352-allowed-now',()=>assert.match(run(352,{asof:'2026-11-24',items:'أ | 10 | 2026-11-10 | 11'}).join('\n'),/الموعد المقترح 2026-11-24، بعد 0/));
test('emerg-54-need',()=>assert.match(run(54,{asof:'2026-11-24',people:'3',days:'2',items:'ماء | 2 | 5 | غير مسجل'}).join('\n'),/المطلوب 12، الموجود 5، الناقص 7/));
test('emerg-54-expiry',()=>assert.match(run(54,{asof:'2026-11-24',people:'1',days:'10',items:'ماء | 1 | 99 | 2026-11-30'}).join('\n'),/تنتهي 2026-11-30 قبل نهاية المدة/));
test('emerg-54-enough',()=>assert.match(run(54,{asof:'2026-11-24',people:'1',days:'1',items:'ماء | 1 | 1 | غير مسجل'}).join('\n'),/يكفي/));
test('emerg-54-zero-people',()=>assert.throws(()=>run(54,{asof:'2026-11-24',people:'0',days:'1',items:'ماء | 1 | 1 | غير مسجل'})));
test('eid-68-unknown-not-ready',()=>assert.match(run(68,{items:'أ | ب | مجهول'}).join('\n'),/جاهز 0 من 1، مجهول: ب/));
test('eid-68-bad-state',()=>assert.throws(()=>run(68,{items:'أ | ب | ربما'})));
test('eid-68-dup-item',()=>assert.throws(()=>run(68,{items:'أ | ب | نعم\nأ | ب | لا'})));
test('eid-68-total',()=>assert.match(run(68,{items:'أ | ب | نعم\nج | د | لا'}).at(-1),/1 من 2/));

test('post-346-totals',()=>assert.match(run(346,{items:'أ | 10 | فورًا | نعم\nب | 20 | فورًا | لا'}).at(-1),/المتبقي 20د، المنجز 10د/));
test('post-346-bad-phase',()=>assert.throws(()=>run(346,{items:'أ | 10 | غدًا | نعم'})));
test('post-346-dup',()=>assert.throws(()=>run(346,{items:'أ | 10 | فورًا | نعم\nأ | 5 | فورًا | لا'})));
test('shop-53-latest-trip-before-due',()=>assert.match(run(53,{asof:'2026-11-24',trips:'2026-11-26, 2026-12-03',items:'أ | 14 | 2026-11-20'}).join('\n'),/2026-11-26: لا أصناف.*2026-12-03: أ \(يستحق 2026-12-04/s));
test('shop-53-urgent',()=>assert.match(run(53,{asof:'2026-11-24',trips:'2026-12-03',items:'أ | 5 | 2026-11-20'}).join('\n'),/عاجل: أ/));
test('shop-53-past-trip',()=>assert.throws(()=>run(53,{asof:'2026-11-24',trips:'2026-11-20',items:'أ | 5 | 2026-11-20'})));
test('shop-53-due-on-trip-day',()=>assert.match(run(53,{asof:'2026-11-24',trips:'2026-11-29',items:'أ | 5 | 2026-11-24'}).join('\n'),/2026-11-29: أ/));
test('meat-76-ceil',()=>assert.match(run(76,{asof:'2026-11-24',kg:'10',bag:'3',months:'1',shares:'أ | 50\nب | 50'}).join('\n'),/أ: 50% = 5كجم، 2 أكياس/));
test('meat-76-sum-100',()=>assert.throws(()=>run(76,{asof:'2026-11-24',kg:'10',bag:'1',months:'1',shares:'أ | 50\nب | 40'})));
test('meat-76-month-clamp',()=>assert.match(run(76,{asof:'2026-01-31',kg:'10',bag:'1',months:'1',shares:'أ | 100'}).at(-1),/2026-02-28/));
test('meat-76-year-roll',()=>assert.match(run(76,{asof:'2026-11-30',kg:'10',bag:'1',months:'3',shares:'أ | 100'}).at(-1),/2027-02-28/));
test('meat-76-bag-too-big',()=>assert.throws(()=>run(76,{asof:'2026-11-24',kg:'1',bag:'2',months:'1',shares:'أ | 100'})));
test('save-44-months',()=>assert.match(run(44,{asof:'2026-11-24',target_date:'2027-02-24',target:'3000',saved:'0'})[1],/3 دفعات.*١٬٠٠٠٫٠٠/));
test('save-44-short-of-month',()=>assert.match(run(44,{asof:'2026-11-24',target_date:'2026-12-20',target:'100',saved:'0'})[1],/دفعة واحدة/));
test('save-44-already',()=>assert.match(run(44,{asof:'2026-11-24',target_date:'2027-02-24',target:'100',saved:'100'})[1],/يغطي/));
test('save-44-rounding',()=>assert.match(run(44,{asof:'2026-11-24',target_date:'2027-02-24',target:'100',saved:'0'})[2],/زيادة التقريب ٠٫٠٢/));
test('save-44-past-date',()=>assert.throws(()=>run(44,{asof:'2026-11-24',target_date:'2026-11-24',target:'100',saved:'0'})));
test('save-44-month-end',()=>assert.match(run(44,{asof:'2026-01-31',target_date:'2026-03-31',target:'200',saved:'0'})[1],/2 دفعات.*آخرها 2026-03-31/));
test('gifts-639-net',()=>assert.match(run(639,{items:'أ | م | 100 | استلمنا | 2026-01-01\nأ | م | 40 | دفعنا | 2026-01-02'}).join('\n'),/الفرق \+٦٠٫٠٠/));
test('gifts-639-bad-dir',()=>assert.throws(()=>run(639,{items:'أ | م | 100 | ربما | 2026-01-01'})));
test('gifts-639-cents',()=>assert.throws(()=>run(639,{items:'أ | م | 1.234 | دفعنا | 2026-01-01'})));
test('gifts-639-no-debt-claim',()=>assert.match(run(639,{items:'أ | م | 1 | دفعنا | 2026-01-01'}).at(-1),/لا تعني دينًا/));
test('warranty-625-expired',()=>assert.match(run(625,{asof:'2026-11-24',window:'60',items:'أ | 2024-01-01 | 12 | لا'}).join('\n'),/انتهى: أ، 2025-01-01/));
test('warranty-625-soon-no-invoice',()=>assert.match(run(625,{asof:'2026-11-24',window:'60',items:'أ | 2025-12-24 | 12 | لا'}).join('\n'),/ينتهي قريبًا: أ.*بعد 30.*الفاتورة غير معروف/));
test('warranty-625-month-clamp',()=>assert.match(run(625,{asof:'2026-11-24',window:'1',items:'أ | 2026-01-31 | 1 | نعم'}).join('\n'),/2026-02-28/));
test('warranty-625-none',()=>assert.match(run(625,{asof:'2026-11-24',window:'1',items:'أ | 2026-01-31 | 0 | نعم'}).join('\n'),/بلا ضمان مسجل: أ/));
test('warranty-625-future-buy',()=>assert.throws(()=>run(625,{asof:'2026-11-24',window:'1',items:'أ | 2026-12-31 | 12 | نعم'})));
test('pantry-58-cumulative',()=>assert.match(run(58,{budget:'100',items:'2026-01 | 150\n2026-02 | 100'}).join('\n'),/2026-02: .*التراكمي زيادة ٥٠٫٠٠/));
test('pantry-58-order',()=>assert.throws(()=>run(58,{budget:'100',items:'2026-02 | 1\n2026-01 | 1'})));
test('pantry-58-bad-month',()=>assert.throws(()=>run(58,{budget:'100',items:'2026-13 | 1'})));
test('pantry-58-exact',()=>assert.match(run(58,{budget:'100',items:'2026-01 | 100'}).join('\n'),/مطابق.*صفر/s));
test('menu-3-optimal',()=>assert.match(run(3,{budget:'100',count:'2',items:'أ | 60 | 3\nب | 40 | 3\nج | 30 | 1\nد | 50 | 2'}).at(-1),/الإجمالي ١٠٠٫٠٠.*مجموع التفضيل 6/));
test('menu-3-tie-cheaper',()=>assert.match(run(3,{budget:'100',count:'1',items:'أ | 60 | 3\nب | 40 | 3'})[1],/^ب:/));
test('menu-3-infeasible',()=>assert.match(run(3,{budget:'10',count:'2',items:'أ | 60 | 3\nب | 40 | 3'}).join('\n'),/لا توجد 2 أكلات/));
test('menu-3-count-too-high',()=>assert.throws(()=>run(3,{budget:'10',count:'3',items:'أ | 1 | 3\nب | 1 | 3'})));
test('menu-3-bad-pref',()=>assert.throws(()=>run(3,{budget:'10',count:'1',items:'أ | 1 | 4'})));
test('menu-3-exact-budget',()=>assert.match(run(3,{budget:'7',count:'2',items:'أ | 3 | 1\nب | 4 | 1'}).join('\n'),/المتبقي ٠٫٠٠/));
test('month-13-free-days',()=>{const r=run(13,{start:'2026-12-01',free:'الجمعة',gap:'2',dishes:'أ\nب\nج\nد'});assert.equal(r.filter(v=>v.includes('يوم فاضي')).length,4);});
test('month-13-gap-respected',()=>{const r=run(13,{start:'2026-12-01',free:'الجمعة',gap:'3',dishes:'أ\nب\nج\nد\nهـ'}),pos=new Map();r.filter(v=>/^\d{4}-/.test(v)&&!v.includes('فاضي')).forEach((v,i)=>{const d=v.split(': ')[1].replace('.','');if(pos.has(d))assert.ok(i-pos.get(d)>=4);pos.set(d,i);});});
test('month-13-not-enough-dishes',()=>assert.throws(()=>run(13,{start:'2026-12-01',free:'الجمعة',gap:'5',dishes:'أ\nب'})));
test('month-13-bad-weekday',()=>assert.throws(()=>run(13,{start:'2026-12-01',free:'Friday',gap:'1',dishes:'أ\nب'})));
test('month-13-weekday-correct',()=>assert.match(run(13,{start:'2026-12-01',free:'الجمعة',gap:'1',dishes:'أ\nب'})[1],/2026-12-01 الثلاثاء/));
test('late-14-quick-only',()=>assert.match(run(14,{quick:'20',days:'ا | نعم\nب | لا',dishes:'ط | 90\nس | 10'}).join('\n'),/ا: س، 10د \(يوم متأخر\)/));
test('late-14-not-enough-quick',()=>assert.match(run(14,{quick:'5',days:'ا | نعم\nب | لا',dishes:'ط | 90\nس | 10'}).join('\n'),/لا نضع أكلة طويلة/));
test('late-14-fewer-dishes',()=>assert.throws(()=>run(14,{quick:'20',days:'ا | لا\nب | لا',dishes:'ط | 90'})));
test('late-14-longest-first',()=>assert.match(run(14,{quick:'20',days:'ا | لا\nب | لا',dishes:'ط | 90\nس | 10\nع | 40'})[1],/ا: ط، 90د/));
test('late-14-bad-flag',()=>assert.throws(()=>run(14,{quick:'20',days:'ا | ربما',dishes:'ط | 90'})));

test('lunch-5-avoid',()=>{const r=run(5,{kids:'أ\nب',days:'4',gap:'1',items:'س | 1 | ب\nص | 1 | -\nع | 1 | -'}).join('\n');assert.match(r,/ب: .*/);assert.ok(!/ب: .*\bس\b/.test(r.split('\n').find(l=>l.startsWith('ب:'))));});
test('lunch-5-no-repeat-in-gap',()=>{const l=run(5,{kids:'أ',days:'6',gap:'2',items:'س | 1 | -\nص | 1 | -\nع | 1 | -\nك | 1 | -'})[1].split(/،\s*/).map(v=>v.replace(/^\d+\)\s*/,'').replace(/[:.]/g,'').replace(/^أ /,'').trim());for(let i=0;i<l.length;i++)for(let j=i+1;j<Math.min(l.length,i+3);j++)assert.notEqual(l[i],l[j]);});
test('lunch-5-too-few',()=>assert.throws(()=>run(5,{kids:'أ',days:'3',gap:'3',items:'س | 1 | -\nص | 1 | -'})));
test('lunch-5-unknown-child',()=>assert.throws(()=>run(5,{kids:'أ',days:'3',gap:'1',items:'س | 1 | ز\nص | 1 | -'})));
test('lunch-5-all-avoided',()=>assert.throws(()=>run(5,{kids:'أ',days:'1',gap:'0',items:'س | 1 | أ'})));
test('lunch-5-cost',()=>assert.match(run(5,{kids:'أ',days:'2',gap:'0',items:'س | 2.5 | -\nص | 1 | -'}).at(-1),/٥٫٠٠|٣٫٥٠/));
test('econ-28-diff',()=>assert.match(run(28,{servings:'2',items:'أ | 1 | 10 | 1 | 4'}).join('\n'),/الاقتصادية أقل بـ٦٫٠٠ \(60%/));
test('econ-28-zero-premium',()=>assert.match(run(28,{servings:'2',items:'أ | 0 | 10 | 1 | 4'}).at(-1),/لا نسبة/));
test('econ-28-higher',()=>assert.match(run(28,{servings:'1',items:'أ | 1 | 4 | 1 | 10'}).at(-1),/أعلى بـ٦٫٠٠/));
test('econ-28-per-serving',()=>assert.match(run(28,{servings:'4',items:'أ | 1 | 10 | 1 | 4'}).at(-2),/للحصة ٢٫٥٠ مقابل ١٫٠٠/));
test('econ-28-zero-servings',()=>assert.throws(()=>run(28,{servings:'0',items:'أ | 1 | 10 | 1 | 4'})));
test('big-11-split',()=>assert.match(run(11,{people:'20',limit:'500',items:'أ | 100 | نعم | 30\nب | 100 | لا | 10'}).at(-2),/اليوم السابق 60د، يوم المناسبة 20د/));
test('big-11-over-limit',()=>assert.match(run(11,{people:'20',limit:'30',items:'أ | 100 | نعم | 30'}).join('\n'),/يتجاوز حد 30د/));
test('big-11-kg',()=>assert.match(run(11,{people:'10',limit:'500',items:'أ | 250 | نعم | 30'}).join('\n'),/2.5كجم/));
test('big-11-ceil',()=>assert.match(run(11,{people:'3',limit:'500',items:'أ | 1 | نعم | 10'})[1],/تحضير 3د/));
test('big-11-bad-flag',()=>assert.throws(()=>run(11,{people:'3',limit:'500',items:'أ | 1 | ربما | 10'})));
test('share-19-fairness',()=>{const r=run(19,{houses:'أ | 3\nب | 1',dishes:'ط1 | 30\nط2 | 10'}).join('\n');assert.match(r,/أ \(3 أفراد\): ط1/);assert.match(r,/ب \(1 أفراد\): ط2/);});
test('share-19-one-house',()=>assert.throws(()=>run(19,{houses:'أ | 3',dishes:'ط | 10'})));
test('share-19-total',()=>assert.match(run(19,{houses:'أ | 1\nب | 1',dishes:'ط | 30\nس | 10'}).at(-1),/إجمالي الجهد 40د/));
test('share-19-dup-dish',()=>assert.throws(()=>run(19,{houses:'أ | 1\nب | 1',dishes:'ط | 30\nط | 10'})));
test('share-19-all-assigned',()=>{const r=run(19,{houses:'أ | 1\nب | 1\nج | 1',dishes:'1 | 5\n2 | 5\n3 | 5\n4 | 5'}).join(' ');for(const d of ['1','2','3','4'])assert.ok(r.includes(d));});
test('sub-22-scale',()=>assert.match(run(22,{missing:'كريمة',qty:'100',table:'كريمة | قشطة | 0.5 | ن'}).join('\n'),/قشطة: 50/));
test('sub-22-none',()=>assert.match(run(22,{missing:'س',qty:'100',table:'كريمة | قشطة | 0.5 | ن'}).join('\n'),/لا بديل لـس/));
test('sub-22-zero-ratio',()=>assert.throws(()=>run(22,{missing:'كريمة',qty:'100',table:'كريمة | قشطة | 0 | ن'})));
test('sub-22-exact-name',()=>assert.match(run(22,{missing:'كريمة',qty:'1',table:'كريمة شانتيه | قشطة | 1 | ن'}).join('\n'),/لا بديل/));
test('freeze-35-expired',()=>assert.match(run(35,{asof:'2026-11-24',items:'أ | نعم | 2026-01-01 | 2'}).join('\n'),/تجاوزت مدتك المحددة 2 أشهر في 2026-03-01/));
test('freeze-35-no',()=>assert.match(run(35,{asof:'2026-11-24',items:'أ | لا | - | 0'}).join('\n'),/لا تتجمد/));
test('freeze-35-month-clamp',()=>assert.match(run(35,{asof:'2026-12-01',items:'أ | نعم | 2026-11-30 | 3'}).join('\n'),/2027-02-28/));
test('freeze-35-future',()=>assert.throws(()=>run(35,{asof:'2026-11-24',items:'أ | نعم | 2026-12-01 | 3'})));
test('freeze-35-ok',()=>assert.match(run(35,{asof:'2026-11-24',items:'أ | نعم | 2026-11-20 | 12'}).join('\n'),/ضمن مدتك/));
test('batch-51-factor',()=>assert.match(run(51,{base:'2',target:'5',items:'أ | 2 | كجم'})[1],/أ: 5 كجم/));
test('batch-51-warn-large',()=>assert.match(run(51,{base:'1',target:'10',items:'أ | 1 | كجم'}).at(-1),/المعامل كبير/));
test('batch-51-zero',()=>assert.throws(()=>run(51,{base:'0',target:'5',items:'أ | 2 | كجم'})));
test('batch-51-shrink',()=>assert.match(run(51,{base:'4',target:'1',items:'أ | 2 | كجم'})[1],/أ: 0.5 كجم/));
test('marinade-30-late',()=>assert.match(run(30,{now:'12:00',items:'أ | 14:00 | 3 | 30'}).join('\n'),/لا يتسع.*الناقص 90د/));
test('marinade-30-ok',()=>assert.match(run(30,{now:'08:00',items:'أ | 14:00 | 3 | 30'}).join('\n'),/تتبيل 10:30، طهي 13:30/));
test('marinade-30-bad-time',()=>assert.throws(()=>run(30,{now:'8:00',items:'أ | 14:00 | 3 | 30'})));
test('marinade-30-before-midnight',()=>assert.match(run(30,{now:'00:30',items:'أ | 02:00 | 4 | 30'}).join('\n'),/قبل منتصف الليل/));
test('marinade-30-half-hour',()=>assert.match(run(30,{now:'08:00',items:'أ | 14:00 | 1.5 | 30'}).join('\n'),/تتبيل 12:00/));
test('pantry-43-buy',()=>assert.match(run(43,{members:'3',items:'أ | 2 | 1 | 10'}).join('\n'),/اشتري 5، تقريبًا ٥٠٫٠٠/));
test('pantry-43-enough',()=>assert.match(run(43,{members:'1',items:'أ | 2 | 5 | 10'}).join('\n'),/يكفي/));
test('pantry-43-zero-members',()=>assert.throws(()=>run(43,{members:'0',items:'أ | 2 | 5 | 10'})));
test('pantry-43-total',()=>assert.match(run(43,{members:'2',items:'أ | 1 | 0 | 10\nب | 1 | 0 | 5'}).at(-1),/التكلفة ٣٠٫٠٠/));
test('bought-55-latest',()=>assert.match(run(55,{asof:'2026-11-24',query:'أ',items:'أ | 2026-11-01 | 2 | 0\nأ | 2026-11-20 | 3 | 1'}).join('\n'),/آخر شراء 2026-11-20، منذ 4يومًا.*عدد سجلات هذا الصنف 2/s));
test('bought-55-missing',()=>assert.match(run(55,{asof:'2026-11-24',query:'ز',items:'أ | 2026-11-01 | 2 | 0'}).join('\n'),/غير مسجل عندك/));
test('bought-55-future',()=>assert.throws(()=>run(55,{asof:'2026-11-24',query:'أ',items:'أ | 2026-12-01 | 2 | 0'})));
test('bought-55-inconsistent',()=>assert.match(run(55,{asof:'2026-11-24',query:'أ',items:'أ | 2026-11-20 | 1 | 5'}).join('\n'),/المتبقي أكبر من المشترى/));

test('bed-278-back-timing',()=>assert.match(run(278,{current:'22:00',target:'21:00',shift:'30',every:'2',steps:'أ | 20\nب | 10'})[0],/يبدأ 20:30/));
test('bed-278-steps-count',()=>assert.match(run(278,{current:'22:00',target:'21:00',shift:'30',every:'2',steps:'أ | 20'}).join('\n'),/2 خطوات، حوالي 4 يومًا/));
test('bed-278-later',()=>assert.match(run(278,{current:'20:00',target:'21:00',shift:'45',every:'1',steps:'أ | 20'}).join('\n'),/أبعد.*النوم 20:45.*النوم 21:00/s));
test('bed-278-same',()=>assert.match(run(278,{current:'21:00',target:'21:00',shift:'15',every:'1',steps:'أ | 20'}).join('\n'),/لا حاجة لتدرج/));
test('bed-278-before-midnight',()=>assert.throws(()=>run(278,{current:'01:00',target:'00:10',shift:'15',every:'1',steps:'أ | 20'})));
test('bed-278-bad-time',()=>assert.throws(()=>run(278,{current:'24:00',target:'21:00',shift:'15',every:'1',steps:'أ | 20'})));
test('bed-278-last-step-clamped',()=>assert.match(run(278,{current:'22:00',target:'21:50',shift:'30',every:'1',steps:'أ | 5'}).join('\n'),/النوم 21:50/));
test('focus-218-blocks',()=>assert.match(run(218,{start:'16:00',total:'60',session:'25',rest:'5',long_after:'3',long_rest:'15'}).join('\n'),/16:00 إلى 16:25: جلسة 1.*16:30 إلى 16:55: جلسة 2/s));
test('focus-218-long-rest',()=>assert.match(run(218,{start:'16:00',total:'200',session:'25',rest:'5',long_after:'2',long_rest:'15'}).join('\n'),/راحة طويلة/));
test('focus-218-short-session',()=>assert.match(run(218,{start:'16:00',total:'40',session:'25',rest:'5',long_after:'3',long_rest:'15'}).join('\n'),/جلسة 2 \(قصيرة\)/));
test('focus-218-midnight',()=>assert.throws(()=>run(218,{start:'23:00',total:'120',session:'25',rest:'5',long_after:'3',long_rest:'15'})));
test('focus-218-zero-session',()=>assert.throws(()=>run(218,{start:'16:00',total:'60',session:'0',rest:'5',long_after:'3',long_rest:'15'})));
test('focus-218-totals',()=>assert.match(run(218,{start:'16:00',total:'50',session:'25',rest:'0',long_after:'3',long_rest:'15'}).at(-1),/مذاكرة 50د في 2 جلسات/));
test('sib-249-sequential',()=>assert.match(run(249,{start:'16:00',end:'19:00',kids:'أ | 30 | نعم\nب | 30 | نعم'}).join('\n'),/ب: 16:30 إلى 17:00 معك/));
test('sib-249-independent-parallel',()=>assert.match(run(249,{start:'16:00',end:'19:00',kids:'أ | 30 | نعم\nب | 60 | لا'}).join('\n'),/ب: 16:00 إلى 17:00 باستقلال/));
test('sib-249-overflow',()=>assert.match(run(249,{start:'16:00',end:'16:40',kids:'أ | 30 | نعم\nب | 30 | نعم'}).join('\n'),/يتجاوز النهاية بـ20د/));
test('sib-249-end-before-start',()=>assert.throws(()=>run(249,{start:'16:00',end:'15:00',kids:'أ | 30 | نعم'})));
test('sib-249-dup',()=>assert.throws(()=>run(249,{start:'16:00',end:'19:00',kids:'أ | 30 | نعم\nأ | 30 | لا'})));
test('study-207-streak',()=>assert.match(run(207,{asof:'2026-11-24',days:'2026-11-22 | أ | نعم | 10\n2026-11-23 | أ | نعم | 10\n2026-11-24 | أ | نعم | 10'}).join('\n'),/تتابع حتى اليوم 3/));
test('study-207-gap',()=>assert.match(run(207,{asof:'2026-11-24',days:'2026-11-20 | أ | نعم | 10\n2026-11-24 | أ | نعم | 10'}).join('\n'),/تتابع حتى اليوم 1/));
test('study-207-missed-today',()=>assert.match(run(207,{asof:'2026-11-24',days:'2026-11-23 | أ | نعم | 10\n2026-11-24 | أ | لا | 0'}).join('\n'),/تتابع حتى اليوم 0/));
test('study-207-dup',()=>assert.throws(()=>run(207,{asof:'2026-11-24',days:'2026-11-24 | أ | نعم | 10\n2026-11-24 | أ | لا | 0'})));
test('study-207-no-minutes-when-not-done',()=>assert.throws(()=>run(207,{asof:'2026-11-24',days:'2026-11-24 | أ | لا | 10'})));
test('study-207-future',()=>assert.throws(()=>run(207,{asof:'2026-11-24',days:'2026-11-25 | أ | نعم | 10'})));
test('age-324-care-gate',()=>{const r=run(324,{care_age:'14',kids:'أ | 10\nب | 15',chores:'رعاية | 8 | نعم | نعم'}).join('\n');assert.match(r,/أ \(10\): لا مهام/);assert.match(r,/ب \(15\): رعاية/);});
test('age-324-min-age',()=>assert.match(run(324,{care_age:'14',kids:'أ | 5',chores:'م | 6 | لا | لا'}).join('\n'),/أ \(5\): لا مهام ضمن حدودك/));
test('age-324-supervision-label',()=>assert.match(run(324,{care_age:'14',kids:'أ | 10',chores:'م | 6 | نعم | لا'}).join('\n'),/\(مع بالغ\)/));
test('age-324-nobody',()=>assert.match(run(324,{care_age:'14',kids:'أ | 5',chores:'م | 12 | لا | لا'}).join('\n'),/لا طفل مناسب بحسب حدودك: م/));
test('age-324-held-note',()=>assert.match(run(324,{care_age:'14',kids:'أ | 10',chores:'ر | 5 | نعم | نعم'}).join('\n'),/حجبنا مهام رعاية الصغار/));
test('age-324-bad-flag',()=>assert.throws(()=>run(324,{care_age:'14',kids:'أ | 10',chores:'ر | 5 | ربما | لا'})));
test('share-322-percent',()=>assert.match(run(322,{members:'أ\nب',tasks:'م | أ | 30\nن | ب | 10'}).join('\n'),/أ: 1 مهام، 30د، 75%/));
test('share-322-unknown-member',()=>assert.throws(()=>run(322,{members:'أ',tasks:'م | ب | 30'})));
test('share-322-zero-member',()=>assert.match(run(322,{members:'أ\nب',tasks:'م | أ | 30'}).join('\n'),/ب: 0 مهام، 0د، 0%/));
test('share-322-equal-no-gap-note',()=>assert.ok(!run(322,{members:'أ\nب',tasks:'م | أ | 30\nن | ب | 30'}).join('\n').includes('الفرق')));
test('share-322-dup-member',()=>assert.throws(()=>run(322,{members:'أ\nأ',tasks:'م | أ | 30'})));
test('stars-262-reward',()=>assert.match(run(262,{behaviors:'س | 2',rewards:'ج | 4\nك | 10',log:'2026-11-01 | أ | س | 2'}).join('\n'),/أ: 4 نجمة، وصل إلى: ج، المتبقي لـك 6/));
test('stars-262-all',()=>assert.match(run(262,{behaviors:'س | 1',rewards:'ج | 2',log:'2026-11-01 | أ | س | 5'}).join('\n'),/وصل لكل المكافآت/));
test('stars-262-unknown-behavior',()=>assert.throws(()=>run(262,{behaviors:'س | 1',rewards:'ج | 2',log:'2026-11-01 | أ | ز | 1'})));
test('stars-262-bad-date',()=>assert.throws(()=>run(262,{behaviors:'س | 1',rewards:'ج | 2',log:'2026-02-31 | أ | س | 1'})));
test('stars-262-no-money-claim',()=>assert.match(run(262,{behaviors:'س | 1',rewards:'ج | 2',log:'2026-11-01 | أ | س | 1'})[0],/لا مال/));
test('time-567-fits',()=>assert.match(run(567,{available:'100',personal:'5',items:'ش | 40 | نعم\nب | 20 | لا'}).join('\n'),/يتسع، ويفضل 35/));
test('time-567-short',()=>assert.match(run(567,{available:'60',personal:'5',items:'ش | 40 | نعم\nب | 20 | لا'}).join('\n'),/ينقص 5 ساعة.*ب \(20س\)/s));
test('time-567-all-fixed',()=>assert.match(run(567,{available:'60',personal:'5',items:'ش | 58 | نعم'}).join('\n'),/لا بنود مرنة/));
test('time-567-over-168',()=>assert.throws(()=>run(567,{available:'200',personal:'5',items:'ش | 58 | نعم'})));
test('time-567-fixed-over',()=>assert.match(run(567,{available:'10',personal:'1',items:'ش | 58 | نعم'}).join('\n'),/الثابت وحده أكبر/));
test('tomorrow-203-day-next',()=>assert.match(run(203,{asof:'2026-11-24',schedule:'الأربعاء | س | 17:00 | أ، ب\nالثلاثاء | ص | 17:00 | ج',special:''}).join('\n'),/الأربعاء 2026-11-25.*س: أ، ب/s));
test('tomorrow-203-dedupe',()=>assert.match(run(203,{asof:'2026-11-24',schedule:'الأربعاء | س | 17:00 | أ، ب\nالأربعاء | ص | 18:00 | ب',special:''}).at(-1),/\(2\): أ، ب/));
test('tomorrow-203-special-only-tomorrow',()=>assert.match(run(203,{asof:'2026-11-24',schedule:'الأربعاء | س | 17:00 | أ',special:'2026-11-26 | ح | ز'}).join('\n'),/^((?!حدث خاص).)*$/s));
test('tomorrow-203-empty',()=>assert.match(run(203,{asof:'2026-11-24',schedule:'السبت | س | 17:00 | أ',special:''}).join('\n'),/لا أنشطة أو أحداث/));
test('tomorrow-203-bad-day',()=>assert.throws(()=>run(203,{asof:'2026-11-24',schedule:'Wed | س | 17:00 | أ',special:''})));
test('tomorrow-203-sorted',()=>assert.match(run(203,{asof:'2026-11-24',schedule:'الأربعاء | ص | 19:00 | ب\nالأربعاء | س | 08:00 | أ',special:''}).join('\n'),/08:00 س.*19:00 ص/s));
test('pickup-583-balance',()=>{const r=run(583,{parents:'أ\nب',trips:'الأحد | م | 07:00 | 30 | أ\nالاثنين | ن | 07:00 | 20 | -'}).join('\n');assert.match(r,/ن ← ب/);});
test('pickup-583-no-overlap',()=>assert.match(run(583,{parents:'أ\nب',trips:'الأحد | م | 07:00 | 30 | أ\nالأحد | ن | 07:10 | 30 | -'}).join('\n'),/ن ← ب/));
test('pickup-583-clash-both',()=>assert.match(run(583,{parents:'أ\nب',trips:'الأحد | م | 07:00 | 30 | أ\nالأحد | ك | 07:00 | 30 | ب\nالأحد | ن | 07:10 | 30 | -'}).join('\n'),/ن ← تعارض/));
test('pickup-583-bad-owner',()=>assert.throws(()=>run(583,{parents:'أ\nب',trips:'الأحد | م | 07:00 | 30 | ج'})));
test('pickup-583-one-parent',()=>assert.throws(()=>run(583,{parents:'أ',trips:'الأحد | م | 07:00 | 30 | -'})));
test('pickup-583-totals',()=>assert.match(run(583,{parents:'أ\nب',trips:'الأحد | م | 07:00 | 30 | أ\nالاثنين | ن | 07:00 | 20 | ب'}).at(-1),/أ 30د، ب 20د/));
const J=a=>a.join('\n');
test('hs-219-weights',()=>assert.match(J(run(219,{asof:'2026-11-24',exam:'2027-03-24',hours:'10',subjects:'أ | 10 | 0 | 1\nب | 10 | 0 | 3'})),/أ: متبقي 10 وحدات، 2.5 ساعة.*ب: متبقي 10 وحدات، 7.5 ساعة/s));
test('hs-219-weeks',()=>assert.match(run(219,{asof:'2026-11-24',exam:'2026-12-22',hours:'10',subjects:'أ | 8 | 0 | 1'})[0],/4 أسابيع كاملة/));
test('hs-219-per-week',()=>assert.match(J(run(219,{asof:'2026-11-24',exam:'2026-12-22',hours:'10',subjects:'أ | 8 | 0 | 1'})),/2 وحدات أسبوعيًا/));
test('hs-219-all-done',()=>assert.match(J(run(219,{asof:'2026-11-24',exam:'2026-12-22',hours:'10',subjects:'أ | 8 | 8 | 1'})),/كل الوحدات تمت/));
test('hs-219-exam-past',()=>assert.throws(()=>run(219,{asof:'2026-11-24',exam:'2026-11-01',hours:'10',subjects:'أ | 8 | 0 | 1'})));
test('hs-219-done-over',()=>assert.throws(()=>run(219,{asof:'2026-11-24',exam:'2026-12-22',hours:'10',subjects:'أ | 8 | 9 | 1'})));
test('hs-219-diff4',()=>assert.throws(()=>run(219,{asof:'2026-11-24',exam:'2026-12-22',hours:'10',subjects:'أ | 8 | 0 | 4'})));
test('hs-219-under-week',()=>assert.throws(()=>run(219,{asof:'2026-11-24',exam:'2026-11-28',hours:'10',subjects:'أ | 8 | 0 | 1'})));
test('hs-242-clash-drive',()=>assert.match(J(run(242,{lessons:'س | ر | السبت | 16:00 | 60 | 15 | نعم\nي | ع | السبت | 16:30 | 45 | 10 | نعم'})),/تعارضات 1/));
test('hs-242-no-drive-ok',()=>assert.match(J(run(242,{lessons:'س | ر | السبت | 16:00 | 60 | 15 | لا\nي | ع | السبت | 16:30 | 45 | 10 | نعم'})),/لا تعارضات/));
test('hs-242-diff-day',()=>assert.match(J(run(242,{lessons:'س | ر | السبت | 16:00 | 60 | 15 | نعم\nي | ع | الأحد | 16:00 | 45 | 10 | نعم'})),/لا تعارضات/));
test('hs-242-same-child',()=>assert.match(J(run(242,{lessons:'س | ر | السبت | 16:00 | 60 | 15 | لا\nس | ع | السبت | 17:00 | 45 | 10 | لا'})),/عنده/));
test('hs-242-gap-enough',()=>assert.match(J(run(242,{lessons:'س | ر | السبت | 16:00 | 60 | 15 | نعم\nي | ع | السبت | 18:00 | 45 | 10 | نعم'})),/لا تعارضات/));
test('hs-242-bad-time',()=>assert.throws(()=>run(242,{lessons:'س | ر | السبت | 25:00 | 60 | 15 | نعم'})));
test('hs-242-bad-flag',()=>assert.throws(()=>run(242,{lessons:'س | ر | السبت | 16:00 | 60 | 15 | ربما'})));
test('hs-330-counts',()=>assert.match(J(run(330,{tasks:'أ | المجلى فاضي | أبي | تمت\nب | الكيس خارج | أبي | جزئي\nج | الحمام ناشف | أبي | لم تتم'})),/أبي: تمت 1، جزئي 1، لم تتم 1/));
test('hs-330-remaining',()=>assert.match(J(run(330,{tasks:'ب | الكيس خارج | أبي | جزئي'})),/ب \(جزئي\)/));
test('hs-330-vague',()=>assert.throws(()=>run(330,{tasks:'أ | ساعد | أبي | تمت'})));
test('hs-330-bad-status',()=>assert.throws(()=>run(330,{tasks:'أ | المجلى فاضي | أبي | ربما'})));
test('hs-330-two-owners',()=>assert.match(J(run(330,{tasks:'أ | المجلى فاضي | أبي | تمت\nب | الكيس خارج | عمو | تمت'})),/عمو: تمت 1/));
test('hs-271-rotates',()=>{const a=J(run(271,{week:'1',kids:'أ\nب\nج',slots:'الاثنين | 18:00\nالأربعاء | 18:00\nالجمعة | 17:00'})),b=J(run(271,{week:'2',kids:'أ\nب\nج',slots:'الاثنين | 18:00\nالأربعاء | 18:00\nالجمعة | 17:00'}));assert.match(a,/الاثنين 18:00: أ/);assert.match(b,/الاثنين 18:00: ب/);});
test('hs-271-fewer-slots',()=>assert.match(J(run(271,{week:'1',kids:'أ\nب\nج',slots:'الاثنين | 18:00'})),/لا وقت هذا الأسبوع لـب، ج/));
test('hs-271-more-slots',()=>assert.match(J(run(271,{week:'1',kids:'أ',slots:'الاثنين | 18:00\nالأربعاء | 18:00'})),/مواعيد زائدة/));
test('hs-271-dup-kid',()=>assert.throws(()=>run(271,{week:'1',kids:'أ\nأ',slots:'الاثنين | 18:00'})));
test('hs-271-bad-day',()=>assert.throws(()=>run(271,{week:'1',kids:'أ',slots:'Mon | 18:00'})));
test('hs-290-over',()=>assert.match(J(run(290,{start:'10:00',screen_cap:'60',blocks:'ت | 90 | شاشة\nق | 30 | غير شاشة'})),/تزيد عن حدك 60د بـ30د/));
test('hs-290-within',()=>assert.match(J(run(290,{start:'10:00',screen_cap:'120',blocks:'ت | 90 | شاشة\nق | 30 | غير شاشة'})),/داخل حدك 120د \(متبقي 30د\)/));
test('hs-290-times',()=>assert.match(J(run(290,{start:'10:00',screen_cap:'120',blocks:'ت | 90 | شاشة\nق | 30 | غير شاشة'})),/11:30 إلى 12:00: ق/));
test('hs-290-midnight',()=>assert.throws(()=>run(290,{start:'23:00',screen_cap:'120',blocks:'ت | 90 | شاشة'})));
test('hs-290-bad-kind',()=>assert.throws(()=>run(290,{start:'10:00',screen_cap:'120',blocks:'ت | 90 | تلفزيون'})));
test('hs-846-no-consecutive',()=>assert.match(J(run(846,{days:'4',minutes:'20',topics:'أ | 2\nب | 2'})),/اليوم 1: أ.*اليوم 2: ب.*اليوم 3: أ.*اليوم 4: ب/s));
test('hs-846-too-many',()=>assert.throws(()=>run(846,{days:'3',minutes:'20',topics:'أ | 2\nب | 2'})));
test('hs-846-rest',()=>assert.match(J(run(846,{days:'4',minutes:'20',topics:'أ | 1\nب | 1'})),/راحة 2/));
test('hs-846-single-blocked',()=>assert.match(J(run(846,{days:'3',minutes:'20',topics:'أ | 3'})),/لم يتسع: أ ×1/));
test('hs-846-dup-topic',()=>assert.throws(()=>run(846,{days:'3',minutes:'20',topics:'أ | 1\nأ | 1'})));
test('hs-802-due',()=>assert.match(J(run(802,{asof:'2026-11-24',offsets:'1, 3, 7',items:'أ | 2026-11-20 | 1'})),/متأخر: أ، المراجعة 2 كانت 2026-11-23/));
test('hs-802-today',()=>assert.match(J(run(802,{asof:'2026-11-24',offsets:'1, 3, 7',items:'أ | 2026-11-21 | 1'})),/اليوم: أ، المراجعة 2/));
test('hs-802-upcoming',()=>assert.match(J(run(802,{asof:'2026-11-24',offsets:'1, 3, 7',items:'أ | 2026-11-23 | 1'})),/قادم: أ، المراجعة 2 في 2026-11-26/));
test('hs-802-done',()=>assert.match(J(run(802,{asof:'2026-11-24',offsets:'1, 3',items:'أ | 2026-11-01 | 2'})),/اكتملت مواعيدها: أ/));
test('hs-802-bad-offsets',()=>assert.throws(()=>run(802,{asof:'2026-11-24',offsets:'3, 1',items:'أ | 2026-11-20 | 0'})));
test('hs-802-future',()=>assert.throws(()=>run(802,{asof:'2026-11-24',offsets:'1, 3',items:'أ | 2026-12-20 | 0'})));
test('hs-214-days',()=>assert.match(run(214,{start:'2027-01-23',end:'2027-02-06',rest:'الجمعة',cap:'45',subjects:'ر | 300'})[0],/13 يوم عمل من 15/));
test('hs-214-over',()=>assert.match(J(run(214,{start:'2027-01-23',end:'2027-02-06',rest:'الجمعة',cap:'45',subjects:'ر | 780'})),/يتجاوز حدك 45د في اليوم بـ15د/));
test('hs-214-under',()=>assert.match(J(run(214,{start:'2027-01-23',end:'2027-02-06',rest:'الجمعة',cap:'45',subjects:'ر | 260'})),/داخل حدك 45د \(متبقي 25د يوميًا\)/));
test('hs-214-all-rest',()=>assert.throws(()=>run(214,{start:'2027-01-23',end:'2027-01-23',rest:'السبت',cap:'45',subjects:'ر | 60'})));
test('hs-214-bad-rest',()=>assert.throws(()=>run(214,{start:'2027-01-23',end:'2027-02-06',rest:'Fri',cap:'45',subjects:'ر | 60'})));
test('hs-256-avg',()=>assert.match(J(run(256,{items:'2026-11 | ر | 4 | 2 | 4\n2026-11 | ر | 2 | 4 | 2'})),/فهم 3، حل 3، شرح 3 \(2 إجابات\)/));
test('hs-256-change',()=>assert.match(J(run(256,{items:'2026-10 | ر | 3 | 2 | 4\n2026-11 | ر | 4 | 3 | 4'})),/فهم \+1، حل \+1، شرح \+0/));
test('hs-256-single',()=>assert.match(J(run(256,{items:'2026-11 | ر | 3 | 2 | 4'})),/لا مقارنة/));
test('hs-256-bad-score',()=>assert.throws(()=>run(256,{items:'2026-11 | ر | 6 | 2 | 4'})));
test('hs-256-bad-month',()=>assert.throws(()=>run(256,{items:'2026-13 | ر | 3 | 2 | 4'})));
test('hs-244-order',()=>assert.match(J(run(244,{gap:'15',subjects:'أ | 80 | 85 | 1\nب | 50 | 85 | 0'})),/ب: آخر 50.*أ: آخر 80/s));
test('hs-244-flag',()=>assert.match(J(run(244,{gap:'15',subjects:'ب | 50 | 85 | 0'})),/تستدعي المراجعة، ولا مذاكرة بيت مسجلة/));
test('hs-244-above-target',()=>assert.match(J(run(244,{gap:'15',subjects:'أ | 90 | 85 | 1'})),/أعلى من المستهدف بـ5/));
test('hs-244-over100',()=>assert.throws(()=>run(244,{gap:'15',subjects:'أ | 110 | 85 | 1'})));
test('hs-244-no-decision',()=>assert.match(run(244,{gap:'15',subjects:'أ | 80 | 85 | 1'})[0],/لا نقرر/));
test('hs-267-chair-rotates',()=>{const a={members:'أ\nب\nج',good:'ن | أ',fix:'م | ب'};assert.match(run(267,{week:'1',...a})[0],/يديره أ/);assert.match(run(267,{week:'2',...a})[0],/يديره ب/);assert.match(run(267,{week:'4',...a})[0],/يديره أ/);});
test('hs-267-no-task',()=>assert.match(J(run(267,{week:'1',members:'أ\nب\nج',good:'ن | أ',fix:'م | ب'})),/لا مهمة حاليًا لـأ، ج/));
test('hs-267-all-have',()=>assert.match(J(run(267,{week:'1',members:'أ\nب',good:'ن | أ',fix:'م | ب\nك | أ'})),/لكل فرد مهمة/));
test('hs-267-unknown-member',()=>assert.throws(()=>run(267,{week:'1',members:'أ\nب',good:'ن | ز',fix:'م | ب'})));
test('hs-267-one-member',()=>assert.throws(()=>run(267,{week:'1',members:'أ',good:'ن | أ',fix:'م | أ'})));
test('hs-337-top',()=>assert.match(J(run(337,{tasks:'ط | أ | 60 | لا\nغ | ب | 20 | لا'})),/الأولى بالشكر هذا الأسبوع: أ/));
test('hs-337-thanked',()=>assert.match(J(run(337,{tasks:'ط | أ | 60 | نعم'})),/كل المهام اتشكرت هذا الأسبوع/));
test('hs-337-sum',()=>assert.match(J(run(337,{tasks:'ط | أ | 60 | لا\nغ | أ | 20 | نعم'})),/أ: 60د من 80د بدون شكر/));
test('hs-337-bad-flag',()=>assert.throws(()=>run(337,{tasks:'ط | أ | 60 | ربما'})));
test('hs-337-bad-min',()=>assert.throws(()=>run(337,{tasks:'ط | أ | 2000 | لا'})));
test('hs-12-off',()=>assert.match(J(run(12,{skill:'2',off:'الجمعة',dishes:'أ | 1 | -\nب | 2 | -'})),/الجمعة: إجازتها/));
test('hs-12-skill-limit',()=>assert.match(J(run(12,{skill:'1',off:'',dishes:'أ | 1 | -\nج | 1 | -\nب | 3 | -'})),/خارج حدود الصعوبة.*ب/));
test('hs-12-no-consecutive',()=>{const l=run(12,{skill:'2',off:'',dishes:'أ | 1 | -\nب | 2 | -\nج | 1 | -'}).filter(v=>/^[^:]+: [أبج]\./.test(v)).map(v=>v.split(': ')[1]);for(let i=1;i<l.length;i++)assert.notEqual(l[i],l[i-1]);});
test('hs-12-note',()=>assert.match(J(run(12,{skill:'2',off:'',dishes:'أ | 1 | ملاحظة\nب | 1 | -'})),/أ \(ملاحظة\)/));
test('hs-12-none-ok',()=>assert.throws(()=>run(12,{skill:'1',off:'',dishes:'أ | 3 | -'})));
test('hs-12-one-dish',()=>assert.throws(()=>run(12,{skill:'2',off:'',dishes:'أ | 1 | -'})));
test('hs-16-next',()=>assert.match(J(run(16,{items:'ف | م, ق, ش | م'})),/ف: اتقدم م، المرة الجاية ق، وبعدها ش/));
test('hs-16-wrap',()=>assert.match(J(run(16,{items:'ف | م, ق, ش | ش'})),/المرة الجاية م/));
test('hs-16-one-form',()=>assert.throws(()=>run(16,{items:'ف | م | م'})));
test('hs-16-unknown-last',()=>assert.throws(()=>run(16,{items:'ف | م, ق | ز'})));
test('hs-16-dup-form',()=>assert.throws(()=>run(16,{items:'ف | م, م | م'})));
test('hs-17-pantry',()=>assert.match(J(run(17,{guests:'4',minutes:'45',pantry:'جبنة',dishes:'س | 10 | 6 | طماطم\nج | 5 | 8 | جبنة'})),/ج: 5د.*مستبعد: س/s));
test('hs-17-time',()=>assert.match(J(run(17,{guests:'4',minutes:'12',pantry:'أ',dishes:'س | 10 | 6 | أ\nج | 5 | 8 | أ'})),/إجمالي 5د من 12د، 1 أصناف|إجمالي 15د/));
test('hs-17-max4',()=>assert.match(J(run(17,{guests:'4',minutes:'100',pantry:'أ',dishes:'1 | 5 | 6 | أ\n2 | 5 | 6 | أ\n3 | 5 | 6 | أ\n4 | 5 | 6 | أ\n5 | 5 | 6 | أ'})),/4 أصناف/));
test('hs-17-none',()=>assert.match(J(run(17,{guests:'4',minutes:'45',pantry:'ز',dishes:'س | 10 | 6 | طماطم'})),/لا صنف يصلح/));
test('hs-17-shortfall',()=>assert.match(J(run(17,{guests:'10',minutes:'45',pantry:'أ',dishes:'س | 10 | 4 | أ\nص | 10 | 4 | أ\nع | 10 | 4 | أ'})),/لا صنف يكفي 10 وحده/));
test('hs-72-avail',()=>assert.match(run(72,{guests:'4',hours:'2',tidy:'30',pantry:'أ',dishes:'س | 10 | 6 | أ'})[0],/90 دقيقة/));
test('hs-72-cover',()=>assert.match(J(run(72,{guests:'10',hours:'2',tidy:'30',pantry:'أ',dishes:'س | 10 | 4 | أ\nص | 10 | 4 | أ'})),/ينقص 2 فردًا/));
test('hs-72-time-limit',()=>assert.match(J(run(72,{guests:'4',hours:'1',tidy:'30',pantry:'أ',dishes:'س | 40 | 6 | أ'})),/لا صنف يصلح/));
test('hs-72-missing',()=>assert.match(J(run(72,{guests:'4',hours:'2',tidy:'5',pantry:'أ',dishes:'س | 10 | 6 | ب'})),/مستبعد لنقص مكونات: س/));
test('hs-72-tidy-over',()=>assert.throws(()=>run(72,{guests:'4',hours:'1',tidy:'90',pantry:'أ',dishes:'س | 10 | 6 | أ'})));
test('hs-220-avg',()=>assert.match(J(run(220,{log:'2026-11-01 | س | 07:00 | 07:10 | -\n2026-11-02 | س | 07:00 | 07:00 | -',contacts:'س | 0100'})),/س: 2 رحلة، تأخر 1، متوسط الفرق 5د، أقصى تأخر 10د، الرقم: 0100/));
test('hs-220-early',()=>assert.match(J(run(220,{log:'2026-11-01 | س | 07:10 | 07:00 | -',contacts:'س | 0100'})),/تأخر 0، متوسط الفرق -10د، أقصى تأخر 0د/));
test('hs-220-last-note',()=>assert.match(J(run(220,{log:'2026-11-03 | س | 07:00 | 07:00 | جديدة\n2026-11-01 | س | 07:00 | 07:00 | قديمة',contacts:'س | 0100'})),/آخر ملاحظة: جديدة/));
test('hs-220-no-trips',()=>assert.match(J(run(220,{log:'2026-11-01 | س | 07:00 | 07:00 | -',contacts:'س | 0100\nص | 0200'})),/بدون رحلات مسجلة: ص/));
test('hs-220-bad-time',()=>assert.throws(()=>run(220,{log:'2026-11-01 | س | 7:00 | 07:00 | -',contacts:'س | 0100'})));
test('hs-241-totals',()=>assert.match(J(run(241,{lessons:'س | ر | 100 | 8 | 9\nس | ع | 50 | 4 | 9\nي | ع | 100 | 4 | 8',income:'0'})),/س: شهريًا 1000.*سنويًا 9000.*ي: شهريًا 400.*سنويًا 3200.*شهريًا 1400.*سنويًا 12200/s));
test('hs-241-income',()=>assert.match(J(run(241,{lessons:'س | ر | 100 | 10 | 9',income:'5000'})),/20%/));
test('hs-241-no-income',()=>assert.ok(!J(run(241,{lessons:'س | ر | 100 | 10 | 9',income:'0'})).includes('%')));
test('hs-241-bad-months',()=>assert.throws(()=>run(241,{lessons:'س | ر | 100 | 10 | 13',income:'0'})));
test('hs-241-neg-price',()=>assert.throws(()=>run(241,{lessons:'س | ر | -5 | 10 | 9',income:'0'})));
test('hs-243-avg',()=>assert.match(J(run(243,{notes:'أ | 2026-10-01 | 5 | 3 | 100\nأ | 2026-11-01 | 3 | 5 | 120'})),/أ: 2 ملاحظات، التزام 4، تقدم 4، آخر سعر 120 \(2026-11-01\)/));
test('hs-243-order',()=>assert.match(J(run(243,{notes:'أ | 2026-10-01 | 5 | 2 | 100\nب | 2026-10-01 | 1 | 5 | 100'})),/ب: 1.*أ: 1/s));
test('hs-243-few',()=>assert.match(J(run(243,{notes:'أ | 2026-10-01 | 5 | 2 | 100'})),/عدد الملاحظات قليل/));
test('hs-243-bad-score',()=>assert.throws(()=>run(243,{notes:'أ | 2026-10-01 | 6 | 2 | 100'})));
test('hs-243-no-verdict',()=>assert.match(run(243,{notes:'أ | 2026-10-01 | 5 | 2 | 100'})[0],/لا ترشيح/));
test('hs-229-total',()=>assert.match(J(run(229,{days:'4',budget:'30',items:'أ | 10\nب | 20\nج | 30'})),/الإجمالي 70، المتوسط 17.5 يوميًا/));
test('hs-229-over',()=>assert.match(J(run(229,{days:'3',budget:'10',items:'أ | 10\nب | 20\nج | 30'})),/أعلى من ميزانيتك 10 بـ10 يوميًا/));
test('hs-229-rotate',()=>assert.match(J(run(229,{days:'4',budget:'30',items:'أ | 10\nب | 20\nج | 30'})),/اليوم 4: أ/));
test('hs-229-few-items',()=>assert.throws(()=>run(229,{days:'4',budget:'30',items:'أ | 10\nب | 20'})));
test('hs-229-dup',()=>assert.throws(()=>run(229,{days:'4',budget:'30',items:'أ | 10\nأ | 20\nج | 5'})));
test('hs-15-avg',()=>assert.match(J(run(15,{ratings:'م | أ | 5\nم | ب | 4'})),/م: 4.5 من 5 \(2 تقييمات\)/));
test('hs-15-low',()=>assert.match(J(run(15,{ratings:'س | أ | 2\nس | ب | 4'})),/لم يحبها: أ/));
test('hs-15-none-rejected',()=>assert.match(J(run(15,{ratings:'س | أ | 2'})),/كل الأكلات رفضها أحد/));
test('hs-15-dup',()=>assert.throws(()=>run(15,{ratings:'س | أ | 2\nس | أ | 3'})));
test('hs-15-bad-stars',()=>assert.throws(()=>run(15,{ratings:'س | أ | 6'})));
test('hs-245-split',()=>assert.match(J(run(245,{price:'200',sessions:'8',private:'150',members:'أ | 1\nب | 1\nج | 2'})),/سعر الحصة للطفل 50، وللشهر 400.*ج: 100 للحصة، 800 للشهر/s));
test('hs-245-saving',()=>assert.match(J(run(245,{price:'200',sessions:'8',private:'150',members:'أ | 1\nب | 1\nج | 2'})),/توفير 100 للطفل/));
test('hs-245-private-cheaper',()=>assert.match(J(run(245,{price:'400',sessions:'8',private:'50',members:'أ | 1\nب | 1'})),/ليست أغلى/));
test('hs-245-rounding',()=>assert.match(J(run(245,{price:'100',sessions:'4',private:'50',members:'أ | 1\nب | 1\nج | 1'})),/فرق تقريب/));
test('hs-245-one-family',()=>assert.throws(()=>run(245,{price:'100',sessions:'4',private:'50',members:'أ | 1'})));
test('hs-227-match',()=>assert.match(J(run(227,{offers:'أ | ك | 4',wants:'ب | ك | 4'})),/أ تعرض ك \(صف 4\) ← ب/));
test('hs-227-grade-differs',()=>assert.match(J(run(227,{offers:'أ | ك | 4',wants:'ب | ك | 5'})),/لا مطابقات/));
test('hs-227-self',()=>assert.match(J(run(227,{offers:'أ | ك | 4',wants:'أ | ك | 4'})),/لا مطابقات/));
test('hs-227-one-want-one-offer',()=>assert.match(run(227,{offers:'أ | ك | 4\nج | ك | 4',wants:'ب | ك | 4'}).at(-1),/مطابقات 1/));
test('hs-227-unmatched',()=>assert.match(J(run(227,{offers:'أ | ك | 4',wants:'ب | ز | 4'})),/طلبات بدون مطابقة: ب/));
test('hs-248-total',()=>assert.match(J(run(248,{teacher:'أ',price:'150',sessions:'8',start:'2026-12-05',pay:'أول الشهر',cancel:'24 ساعة'})),/إجمالي شهري 1200/));
test('hs-248-no-cancel',()=>assert.match(J(run(248,{teacher:'أ',price:'150',sessions:'8',start:'2026-12-05',pay:'أول الشهر',cancel:'-'})),/تنبيه: قاعدة الإلغاء غير مكتوبة/));
test('hs-248-not-contract',()=>assert.match(run(248,{teacher:'أ',price:'150',sessions:'8',start:'2026-12-05',pay:'أول الشهر',cancel:'-'})[0],/ليس عقدًا/));
test('hs-248-bad-date',()=>assert.throws(()=>run(248,{teacher:'أ',price:'150',sessions:'8',start:'2026-02-31',pay:'أول الشهر',cancel:'-'})));
test('hs-248-zero-price',()=>assert.throws(()=>run(248,{teacher:'أ',price:'0',sessions:'8',start:'2026-12-05',pay:'أول الشهر',cancel:'-'})));
test('hs-46-expired',()=>assert.match(J(run(46,{asof:'2026-11-24',soon:'3',items:'ز | 2026-11-20 | 3'})),/انتهى: ز \(3\) منذ 4 يومًا/));
test('hs-46-today',()=>assert.match(J(run(46,{asof:'2026-11-24',soon:'3',items:'ج | 2026-11-24 | 1'})),/ينتهي اليوم: ج/));
test('hs-46-soon-order',()=>assert.match(J(run(46,{asof:'2026-11-24',soon:'5',items:'ب | 2026-11-28 | 1\nأ | 2026-11-25 | 1'})),/أ \(1\) بعد 1.*ب \(1\) بعد 4/s));
test('hs-46-later',()=>assert.match(J(run(46,{asof:'2026-11-24',soon:'3',items:'ر | 2027-05-01 | 1'})),/لاحقًا: 1/));
test('hs-46-bad-date',()=>assert.throws(()=>run(46,{asof:'2026-11-24',soon:'3',items:'ر | 2027-02-30 | 1'})));
test('hs-251-fits',()=>assert.match(J(run(251,{asof:'2026-11-24',exam:'2026-12-08',daily:'60',topics:'ج | 2 | 30'})),/اليوم 1: ج ×2.*تنتهي في اليوم 1 من 14/s));
test('hs-251-short',()=>assert.match(J(run(251,{asof:'2026-11-24',exam:'2026-11-26',daily:'30',topics:'ج | 5 | 30'})),/لا تكفي: ينقص 90د/));
test('hs-251-spill',()=>assert.match(J(run(251,{asof:'2026-11-24',exam:'2026-12-08',daily:'60',topics:'ج | 3 | 40'})),/اليوم 2: ج ×1.*اليوم 3: ج ×1|اليوم 2: ج ×2/s));
test('hs-251-unit-too-big',()=>assert.throws(()=>run(251,{asof:'2026-11-24',exam:'2026-12-08',daily:'30',topics:'ج | 1 | 40'})));
test('hs-251-exam-past',()=>assert.throws(()=>run(251,{asof:'2026-11-24',exam:'2026-11-20',daily:'60',topics:'ج | 1 | 30'})));
test('hs-260-change',()=>assert.match(J(run(260,{cost:'600',scores:'2026-09-15 | 55\n2026-11-15 | 66',child:'3'})),/تغير \+11/));
test('hs-260-no-improve',()=>assert.match(J(run(260,{cost:'600',scores:'2026-09-15 | 66\n2026-11-15 | 60',child:'3'})),/لا تحسن في الدرجات/));
test('hs-260-sorted',()=>assert.match(J(run(260,{cost:'600',scores:'2026-11-15 | 66\n2026-09-15 | 55',child:'3'})),/من 2026-09-15 \(55\) إلى 2026-11-15 \(66\)/));
test('hs-260-few',()=>assert.match(J(run(260,{cost:'600',scores:'2026-09-15 | 55\n2026-11-15 | 66',child:'3'})),/الدرجات قليلة/));
test('hs-260-no-verdict',()=>assert.ok(!/أوصي|أنصح|أوقفي/.test(J(run(260,{cost:'600',scores:'2026-09-15 | 55\n2026-11-15 | 66',child:'3'})))));
test('hs-260-one-score',()=>assert.throws(()=>run(260,{cost:'600',scores:'2026-09-15 | 55',child:'3'})));
test('hs-265-counts',()=>assert.match(J(run(265,{log:'2026-11-01 | 17:30 | جوع | أكل\n2026-11-03 | 18:00 | جوع | أكل\n2026-11-04 | 22:30 | نوم | حضن'})),/الأسباب: جوع 2، نوم 1.*مساء 2، ليل 1/s));
test('hs-265-pattern',()=>assert.match(J(run(265,{log:'2026-11-01 | 17:30 | جوع | أكل\n2026-11-03 | 18:00 | جوع | أكل'})),/تكرر سبب "جوع" 2 مرات من 2/));
test('hs-265-no-pattern',()=>assert.match(J(run(265,{log:'2026-11-01 | 17:30 | جوع | أكل\n2026-11-03 | 18:00 | نوم | حضن'})),/لا نمط ظاهر/));
test('hs-265-no-diagnosis',()=>assert.match(run(265,{log:'2026-11-01 | 17:30 | جوع | أكل'})[0],/لا يشخص/));
test('hs-265-bad-time',()=>assert.throws(()=>run(265,{log:'2026-11-01 | 5:30 | جوع | أكل'})));
test('hs-284-week',()=>assert.match(J(run(284,{child:'ي',school_days:'5',wd:'45',we:'90',allowed:'أ',never:'ب',penalty:'ج',review:'2026-12-24'})),/الأسبوع: 405د \(6.8 ساعة\)/));
test('hs-284-none',()=>assert.match(J(run(284,{child:'ي',school_days:'5',wd:'45',we:'90',allowed:'أ',never:'',penalty:'ج',review:'2026-12-24'})),/بلا شاشة: لم تحدد/));
test('hs-284-no-penalty',()=>assert.throws(()=>run(284,{child:'ي',school_days:'5',wd:'45',we:'90',allowed:'أ',never:'ب',penalty:'',review:'2026-12-24'})));
test('hs-284-no-allowed',()=>assert.throws(()=>run(284,{child:'ي',school_days:'5',wd:'45',we:'90',allowed:'',never:'ب',penalty:'ج',review:'2026-12-24'})));
test('hs-284-days',()=>assert.throws(()=>run(284,{child:'ي',school_days:'8',wd:'45',we:'90',allowed:'أ',never:'ب',penalty:'ج',review:'2026-12-24'})));
test('hs-42-zero',()=>assert.match(J(run(42,{items:'س | 0 | 2 | كيلو'})),/خلص: س، الموجود 0 والحد 2، اشتري 2 كيلو/));
test('hs-42-low',()=>assert.match(J(run(42,{items:'ز | 1 | 2 | لتر'})),/ناقص: ز.*اشتري 1 لتر/));
test('hs-42-ok',()=>assert.match(J(run(42,{items:'ر | 5 | 3 | كيلو'})),/لا نواقص.*كافي: ر/s));
test('hs-42-zero-first',()=>assert.match(J(run(42,{items:'ز | 1 | 2 | لتر\nس | 0 | 2 | كيلو'})),/خلص: س.*ناقص: ز/s));
test('hs-42-bad-num',()=>assert.throws(()=>run(42,{items:'س | x | 2 | كيلو'})));
test('hs-274-phases',()=>assert.match(J(run(274,{behavior:'ب',start:'2026-12-01',steps:'أ | 7\nب | 7',done:'',asof:'2026-12-01'})),/2026-12-01 إلى 2026-12-07: أ.*2026-12-08 إلى 2026-12-14: ب.*2026-12-15 إلى 2026-12-30: تثبيت/s));
test('hs-274-progress',()=>assert.match(J(run(274,{behavior:'ب',start:'2026-12-01',steps:'أ | 7',done:'2026-12-01, 2026-12-02',asof:'2026-12-05'})),/اليوم رقم 5 من 30، أيام نجحت فيها 2 من 5/));
test('hs-274-not-started',()=>assert.match(J(run(274,{behavior:'ب',start:'2026-12-10',steps:'أ | 7',done:'',asof:'2026-12-01'})),/لم تبدأ بعد/));
test('hs-274-over30',()=>assert.throws(()=>run(274,{behavior:'ب',start:'2026-12-01',steps:'أ | 20\nب | 11',done:'',asof:'2026-12-01'})));
test('hs-274-no-behavior',()=>assert.throws(()=>run(274,{behavior:'',start:'2026-12-01',steps:'أ | 7',done:'',asof:'2026-12-01'})));
test('hs-266-numbered',()=>assert.match(J(run(266,{title:'ق',rules:'ش | نقفل التابلت\nض | نرحب بالضيوف'})),/1\. نقفل التابلت \(ش\)\n2\. نرحب/));
test('hs-266-negative',()=>assert.match(J(run(266,{title:'ق',rules:'ش | ممنوع التابلت\nض | نرحب'})),/1 قاعدة بصيغة منع \(ش\)/));
test('hs-266-max5',()=>assert.throws(()=>run(266,{title:'ق',rules:'1 | أ\n2 | أ\n3 | أ\n4 | أ\n5 | أ\n6 | أ'})));
test('hs-266-positive-note',()=>assert.match(J(run(266,{title:'ق',rules:'ش | نقفل'})),/كل القواعد بصيغة إيجابية/));
test('hs-266-no-title',()=>assert.throws(()=>run(266,{title:'',rules:'ش | نقفل'})));
test('hs-270-rotate',()=>assert.match(J(run(270,{start:'2026-12-01',members:'أ\nب',questions:'س1\nس2\nس3'})),/2026-12-01: س1 يبدأ أ\.\n2026-12-02: س2 يبدأ ب\.\n2026-12-03: س3 يبدأ أ/));
test('hs-270-repeat-note',()=>assert.match(J(run(270,{start:'2026-12-01',members:'أ\nب',questions:'س1\nس2\nس3'})),/تتكرر/));
test('hs-270-enough',()=>assert.match(J(run(270,{start:'2026-12-01',members:'أ\nب',questions:'1\n2\n3\n4\n5\n6\n7'})),/7 أسئلة مختلفة/));
test('hs-270-dup-q',()=>assert.throws(()=>run(270,{start:'2026-12-01',members:'أ\nب',questions:'س\nس\nص'})));
test('hs-270-one-member',()=>assert.throws(()=>run(270,{start:'2026-12-01',members:'أ',questions:'1\n2\n3'})));
test('hs-275-top',()=>assert.match(J(run(275,{items:'أ | 3 | م1\nب | 10 | م2',top:'1'})),/قاعدة معلقة: "ب" \(م2\) كنتِ تقولينها 10 مرات.*باقي التعليمات \(1\): أ/s));
test('hs-275-total',()=>assert.match(run(275,{items:'أ | 3 | م1\nب | 10 | م2',top:'1'})[0],/تكرر عندك 13 مرة/));
test('hs-275-chart',()=>assert.match(J(run(275,{items:'أ | 3 | م1',top:'1'})),/ب? ?أ: ☐ \| ☐ \| ☐ \| ☐ \| ☐ \| ☐ \| ☐/));
test('hs-275-top0',()=>assert.throws(()=>run(275,{items:'أ | 3 | م1',top:'0'})));
test('hs-275-bad-count',()=>assert.throws(()=>run(275,{items:'أ | x | م1',top:'1'})));
test('hs-283-feasible',()=>assert.match(J(run(283,{home:'ورق',minutes:'15',acts:'ر | 15 | ورق\nح | 20 | مخدات'})),/ر: 15د، يحتاج ورق.*مستبعد: ح/s));
test('hs-283-none',()=>assert.match(J(run(283,{home:'ورق',minutes:'5',acts:'ر | 15 | ورق'})),/لا نشاط يناسب/));
test('hs-283-longest-first',()=>assert.match(J(run(283,{home:'ورق',minutes:'20',acts:'أ | 5 | ورق\nب | 15 | ورق'})),/ب: 15د.*أ: 5د/s));
test('hs-283-max3',()=>assert.ok(run(283,{home:'ورق',minutes:'20',acts:'1 | 5 | ورق\n2 | 6 | ورق\n3 | 7 | ورق\n4 | 8 | ورق'}).filter(v=>/د، يحتاج/.test(v)).length===3));
test('hs-283-empty-home',()=>assert.throws(()=>run(283,{home:'',minutes:'15',acts:'ر | 15 | ورق'})));
test('hs-283-bad-min',()=>assert.throws(()=>run(283,{home:'ورق',minutes:'x',acts:'ر | 15 | ورق'})));
test('hs-257-tokens',()=>assert.match(J(run(257,{helper:'أ',younger:'ب',maxday:'30',tokens:'1',cap:'5',sessions:'الأحد | 30 | ر'})),/الأحد: ر 30د ← 2 نجمة/));
test('hs-257-cap',()=>assert.match(J(run(257,{helper:'أ',younger:'ب',maxday:'60',tokens:'2',cap:'3',sessions:'الأحد | 30 | ر'})),/النجوم المحسوبة 4، والسقف 3 فتحتسب 3/));
test('hs-257-day-limit',()=>assert.match(J(run(257,{helper:'أ',younger:'ب',maxday:'20',tokens:'1',cap:'5',sessions:'الأحد | 15 | ر\nالأحد | 15 | ع'})),/الأحد 30د أكثر من حد أ \(20د\)/));
test('hs-257-same-name',()=>assert.throws(()=>run(257,{helper:'أ',younger:'أ',maxday:'30',tokens:'1',cap:'5',sessions:'الأحد | 15 | ر'})));
test('hs-257-no-money',()=>assert.match(run(257,{helper:'أ',younger:'ب',maxday:'30',tokens:'1',cap:'5',sessions:'الأحد | 15 | ر'})[0],/ليست مالًا/));
test('hs-333-this-month',()=>assert.match(J(run(333,{asof:'2026-11-24',tasks:'ش | 11 | -'})),/هذا الشهر: ش \(شهر 11\)، لم تُسجل مرة/));
test('hs-333-wrap',()=>assert.match(J(run(333,{asof:'2026-11-24',tasks:'ش | 2 | -'})),/بعد 3 شهر: ش/));
test('hs-333-since',()=>assert.match(J(run(333,{asof:'2026-11-24',tasks:'ش | 4 | 2026-11-04'})),/آخر مرة قبل 20 يومًا/));
test('hs-333-order',()=>assert.match(J(run(333,{asof:'2026-11-24',tasks:'ب | 5 | -\nأ | 12 | -'})),/أ \(شهر 12\).*ب \(شهر 5\)/s));
test('hs-333-bad-month',()=>assert.throws(()=>run(333,{asof:'2026-11-24',tasks:'ش | 13 | -'})));
test('hs-335-unassigned',()=>assert.match(J(run(335,{days:'5',people:'أ\nب',duties:'د | 2 | - | ن'})),/بدون مسؤول: د/));
test('hs-335-total',()=>assert.match(J(run(335,{days:'5',people:'أ\nب',duties:'د | 2 | أ | ن\nه | 1 | ب | ن'})),/15 مرة خلال 5 أيام/));
test('hs-335-person',()=>assert.match(J(run(335,{days:'5',people:'أ\nب',duties:'د | 2 | أ | ن'})),/أ: د \(2 يوميًا، ن\).*ب: لا مهام/s));
test('hs-335-unknown-person',()=>assert.throws(()=>run(335,{days:'5',people:'أ\nب',duties:'د | 2 | ج | ن'})));
test('hs-335-days0',()=>assert.throws(()=>run(335,{days:'0',people:'أ',duties:'د | 2 | أ | ن'})));
test('hs-338-age-hold',()=>assert.match(J(run(338,{start:'2026-12',months:'2',kids:'ك | 8 | أ:6, ب:9'})),/2026-12: أ\..*2027-01: تثبيت ما تعلمه.*مؤجل لسن أكبر: ب \(من 9\)/s));
test('hs-338-months',()=>assert.match(J(run(338,{start:'2026-12',months:'3',kids:'ك | 12 | أ:6, ب:9'})),/2026-12: أ\..*2027-01: ب\..*2027-02: تثبيت/s));
test('hs-338-bad-skill',()=>assert.throws(()=>run(338,{start:'2026-12',months:'2',kids:'ك | 8 | أ'})));
test('hs-338-bad-month',()=>assert.throws(()=>run(338,{start:'2026-13',months:'2',kids:'ك | 8 | أ:6'})));
test('hs-338-adult-age',()=>assert.throws(()=>run(338,{start:'2026-12',months:'2',kids:'ك | 30 | أ:6'})));
test('hs-61-30days',()=>assert.equal(run(61,{start:'2027-02-18',iftar:'أ | س\nب | ص',suhoor:'ف | ق\nع | ك',sweet:'ن | ل\nم | ي'}).filter(v=>/إفطار/.test(v)&&/^2027/.test(v)).length,30));
test('hs-61-rotation',()=>assert.match(J(run(61,{start:'2027-02-18',iftar:'أ | س\nب | ص',suhoor:'ف | ق\nع | ك',sweet:'ن | ل\nم | ي'})),/2027-02-19: إفطار ب، سحور ع، تحلية م/));
test('hs-61-shopping',()=>assert.match(J(run(61,{start:'2027-02-18',iftar:'أ | س\nب | ص',suhoor:'ف | ق\nع | ك',sweet:'ن | ل\nم | ي'})),/مشتريات أسبوع 1.*س ×4/));
test('hs-61-too-few',()=>assert.throws(()=>run(61,{start:'2027-02-18',iftar:'أ | س',suhoor:'ف | ق\nع | ك',sweet:'ن | ل\nم | ي'})));
test('hs-61-no-date-claim',()=>assert.match(run(61,{start:'2027-02-18',iftar:'أ | س\nب | ص',suhoor:'ف | ق\nع | ك',sweet:'ن | ل\nم | ي'})[0],/ولا نحدده/));
test('hs-7-structure',()=>assert.match(J(run(7,{feast:'الجمعة',feast_dish:'م',light:'خ',leftover:'ب',regular:'1\n2'})),/الخميس: خ \(خفيف قبل العزومة\)\.\nالجمعة: م \(العزومة\)\.|السبت: ب \(من البواقي\)/));
test('hs-7-after',()=>assert.match(J(run(7,{feast:'الجمعة',feast_dish:'م',light:'خ',leftover:'ب',regular:'1\n2'})),/السبت: ب \(من البواقي\)/));
test('hs-7-before',()=>assert.match(J(run(7,{feast:'الجمعة',feast_dish:'م',light:'خ',leftover:'ب',regular:'1\n2'})),/الخميس: خ \(خفيف قبل العزومة\)/));
test('hs-7-wrap-feast-sat',()=>assert.match(J(run(7,{feast:'السبت',feast_dish:'م',light:'خ',leftover:'ب',regular:'1\n2'})),/الجمعة: خ \(خفيف قبل العزومة\)/));
test('hs-7-bad-day',()=>assert.throws(()=>run(7,{feast:'Fri',feast_dish:'م',light:'خ',leftover:'ب',regular:'1\n2'})));
test('hs-7-one-regular',()=>assert.throws(()=>run(7,{feast:'الجمعة',feast_dish:'م',light:'خ',leftover:'ب',regular:'1'})));
test('hs-45-by-place',()=>assert.match(J(run(45,{asof:'2026-11-24',items:'س | 2 | أ | 1 | -\nع | 1 | ب | 2 | -'})),/أ: س 2\..*ب: ع 1/s));
test('hs-45-low',()=>assert.match(J(run(45,{asof:'2026-11-24',items:'ع | 1 | ب | 2 | -'})),/تحت الحد: ع \(1 من 2\)/));
test('hs-45-expiry',()=>assert.match(J(run(45,{asof:'2026-11-24',items:'ع | 3 | ب | 2 | 2026-12-04'})),/ع: بعد 10 يومًا/));
test('hs-45-expired',()=>assert.match(J(run(45,{asof:'2026-11-24',items:'ع | 3 | ب | 2 | 2026-11-20'})),/انتهى منذ 4 يومًا/));
test('hs-45-bad-qty',()=>assert.throws(()=>run(45,{asof:'2026-11-24',items:'ع | x | ب | 2 | -'})));
test('hs-49-over',()=>assert.match(J(run(49,{asof:'2026-11-24',limit:'90',items:'ف | 2026-08-01 | 2 | د'})),/115 يومًا، د. تجاوز حدك بـ25 يومًا/));
test('hs-49-oldest-first',()=>assert.match(J(run(49,{asof:'2026-11-24',limit:'90',items:'ب | 2026-11-01 | 1 | د\nأ | 2026-10-01 | 1 | د'})),/أ: 1 أكياس.*ب: 1 أكياس/s));
test('hs-49-count',()=>assert.match(J(run(49,{asof:'2026-11-24',limit:'30',items:'أ | 2026-10-01 | 1 | د\nب | 2026-11-20 | 1 | د'})),/تجاوز الحد 1 من 2/));
test('hs-49-future',()=>assert.throws(()=>run(49,{asof:'2026-11-24',limit:'30',items:'أ | 2026-12-01 | 1 | د'})));
test('hs-49-not-safety',()=>assert.match(run(49,{asof:'2026-11-24',limit:'30',items:'أ | 2026-11-01 | 1 | د'})[0],/ليس قاعدة سلامة/));
test('hs-59-apply',()=>assert.match(J(run(59,{stock:'س | في البيت\nز | ناقص',updates:'أ | س | ناقص\nب | ز | اشتريت'})),/للشراء: س\..*في البيت: ز/s));
test('hs-59-new-item',()=>assert.match(J(run(59,{stock:'س | في البيت',updates:'أ | ج | ناقص'})),/ج ← ناقص \(صنف جديد\)/));
test('hs-59-order',()=>assert.match(J(run(59,{stock:'س | في البيت',updates:'أ | س | ناقص\nب | س | اشتريت'})),/لا نقائص|لا نواقص/));
test('hs-59-bad-status',()=>assert.throws(()=>run(59,{stock:'س | ربما',updates:'أ | س | ناقص'})));
test('hs-59-no-sync',()=>assert.match(run(59,{stock:'س | في البيت',updates:'أ | س | ناقص'})[0],/لا مزامنة/));
test('hs-64-over-item',()=>assert.match(J(run(64,{total:'1000',plan:'أ | 400\nب | 300',spent:'أ | 500'})),/أ: مخطط 400، مصروف 500، تجاوز 100/));
test('hs-64-remaining',()=>assert.match(J(run(64,{total:'1000',plan:'أ | 400\nب | 300',spent:'أ | 100'})),/متبقي من الإجمالي 900/));
test('hs-64-plan-over',()=>assert.match(J(run(64,{total:'500',plan:'أ | 400\nب | 300',spent:'أ | 100'})),/المخطط يتجاوز الإجمالي بـ200/));
test('hs-64-unplanned',()=>assert.throws(()=>run(64,{total:'500',plan:'أ | 400',spent:'ج | 100'})));
test('hs-64-no-ruling',()=>assert.match(run(64,{total:'500',plan:'أ | 400',spent:'أ | 100'})[0],/بالمبلغ الذي تحددينه/));
test('hs-65-stars',()=>assert.match(J(run(65,{goal:'س | 4',log:'2026-12-01 | س | 4\n2026-12-02 | س | 3'})),/س: 1 نجمة من 2 أيام مسجلة \(الهدف 4 ساعة\)، أطول مرة 4/));
test('hs-65-none',()=>assert.match(J(run(65,{goal:'س | 4\nص | 2',log:'2026-12-01 | س | 4'})),/ص: 0 نجمة من 0 أيام/));
test('hs-65-unknown-child',()=>assert.throws(()=>run(65,{goal:'س | 4',log:'2026-12-01 | ز | 4'})));
test('hs-65-over24',()=>assert.throws(()=>run(65,{goal:'س | 4',log:'2026-12-01 | س | 25'})));
test('hs-65-no-ruling',()=>assert.match(run(65,{goal:'س | 4',log:'2026-12-01 | س | 4'})[0],/لا نصدر حكمًا/));
test('hs-325-overdue',()=>assert.match(J(run(325,{asof:'2026-11-24',tasks:'غ | أ | 2026-11-20 | لا'})),/لـأ: أهلًا أ، تذكير بسيط بـغ \(موعدها فات\)/));
test('hs-325-done-skipped',()=>assert.match(J(run(325,{asof:'2026-11-24',tasks:'غ | أ | 2026-11-20 | نعم'})),/لا مهام مستحقة/));
test('hs-325-far',()=>assert.match(J(run(325,{asof:'2026-11-24',tasks:'غ | أ | 2027-01-20 | لا'})),/لا مهام مستحقة/));
test('hs-325-not-sent',()=>assert.match(run(325,{asof:'2026-11-24',tasks:'غ | أ | 2026-11-20 | لا'})[0],/لا تُرسل/));
test('hs-325-bad-flag',()=>assert.throws(()=>run(325,{asof:'2026-11-24',tasks:'غ | أ | 2026-11-20 | ربما'})));
test('hs-255-sorted',()=>assert.match(J(run(255,{exams:'2026-12-03 | ع | مدرس | ك\n2026-12-01 | ر | مدرسة | ك'})),/2026-12-01 ك: ر.*2026-12-03 ك: ع/s));
test('hs-255-same-day',()=>assert.match(J(run(255,{exams:'2026-12-01 | ع | مدرس | ك\n2026-12-01 | ر | مدرسة | ك'})),/في نفس اليوم/));
test('hs-255-other-child',()=>assert.match(J(run(255,{exams:'2026-12-01 | ع | مدرس | ك\n2026-12-01 | ر | مدرسة | ل'})),/لا ازدحام/));
test('hs-255-consecutive',()=>assert.match(J(run(255,{exams:'2026-12-01 | ع | مدرس | ك\n2026-12-02 | ر | مدرسة | ك'})),/في يومين متتاليين/));
test('hs-255-bad-source',()=>assert.throws(()=>run(255,{exams:'2026-12-01 | ع | جامعة | ك'})));
test('hs-258-all',()=>assert.match(J(run(258,{query:'-',items:'ر | ك | س | 2025 | م\nع | ط | ع | 2024 | ن'})),/2 ملخصات في 2 مواد/));
test('hs-258-filter',()=>assert.match(J(run(258,{query:'ر',items:'ر | ك | س | 2025 | م\nع | ط | ع | 2024 | ن'})),/1 ملخصات في 1 مواد/));
test('hs-258-none',()=>assert.match(J(run(258,{query:'ز',items:'ر | ك | س | 2025 | م'})),/لا ملخصات لمادة ز/));
test('hs-258-location',()=>assert.match(J(run(258,{query:'-',items:'ر | ك | س | 2025 | الدرج'})),/مكانه: الدرج/));
test('hs-258-empty-query',()=>assert.throws(()=>run(258,{query:'',items:'ر | ك | س | 2025 | م'})));
test('hs-250-missing',()=>assert.match(J(run(250,{lessons:'ر | ك, ه',bank:'ر | ك | 2025 | امتحان | ف'})),/ه: لا ملفات.*دروس بلا ملفات 1 من 2/s));
test('hs-250-covered',()=>assert.match(J(run(250,{lessons:'ر | ك',bank:'ر | ك | 2025 | امتحان | ف\nر | ك | 2024 | ورقة | ف'})),/ك: 2 \(2025 امتحان، 2024 ورقة\) في ف/));
test('hs-250-stray',()=>assert.match(J(run(250,{lessons:'ر | ك',bank:'ر | ك | 2025 | امتحان | ف\nع | ط | 2025 | امتحان | ف'})),/ملفات لمواد غير مطلوبة: 1/));
test('hs-250-no-lessons',()=>assert.throws(()=>run(250,{lessons:'',bank:'ر | ك | 2025 | امتحان | ف'})));
test('hs-250-all-missing',()=>assert.match(J(run(250,{lessons:'ر | ك',bank:'ع | ط | 2025 | امتحان | ف'})),/دروس بلا ملفات 1 من 1/));
test('hs-8-full',()=>assert.match(J(run(8,{left:'أ, ب',ideas:'ش | أ, ب\nح | ج'})),/تكفي الآن: ش/));
test('hs-8-near',()=>assert.match(J(run(8,{left:'أ',ideas:'ش | أ, ب'})),/ينقصها صنف واحد: ش \(ينقص ب\)/));
test('hs-8-none',()=>assert.match(J(run(8,{left:'أ',ideas:'ش | ج, د'})),/لا فكرة تكتمل/));
test('hs-8-unused',()=>assert.match(J(run(8,{left:'أ, ز',ideas:'ش | أ'})),/بواقي بلا فكرة: ز/));
test('hs-8-empty-ideas',()=>assert.throws(()=>run(8,{left:'أ',ideas:''})));
test('hs-21-group',()=>assert.match(J(run(21,{query:'-',recipes:'ك | صورة | غدا | أ, ب | نعم\nن | واتساب | حلويات | ج | لا'})),/غدا:\n  ك \(من صورة\)\..*حلويات:\n  ن \(من واتساب\)، الخطوات غير مكتوبة/s));
test('hs-21-search',()=>assert.match(J(run(21,{query:'ج',recipes:'ك | صورة | غدا | أ, ب | نعم\nن | واتساب | حلويات | ج | لا'})),/1 وصفات، منها 1 بلا خطوات/));
test('hs-21-no-match',()=>assert.match(J(run(21,{query:'ز',recipes:'ك | صورة | غدا | أ | نعم'})),/لا وصفة بمكون ز/));
test('hs-21-bad-flag',()=>assert.throws(()=>run(21,{query:'-',recipes:'ك | صورة | غدا | أ | ربما'})));
test('hs-21-empty-query',()=>assert.throws(()=>run(21,{query:'',recipes:'ك | صورة | غدا | أ | نعم'})));
test('hs-26-sorted',()=>assert.match(J(run(26,{recipes:'أ | ج | 2 | - | نعم\nب | ج | 5 | م | نعم'})),/ب \(ج\): 5 من 5، تعديلك: م.*أ \(ج\): 2 من 5/s));
test('hs-26-untried',()=>assert.match(J(run(26,{recipes:'أ | ج | 0 | - | لا'})),/لم تُجرب: أ.*لا وصفة مجربة بعد/s));
test('hs-26-avg',()=>assert.match(J(run(26,{recipes:'أ | ج | 2 | - | نعم\nب | ج | 5 | - | نعم'})),/متوسط تقييماتك للمجرب 3.5/));
test('hs-26-bad-rating',()=>assert.throws(()=>run(26,{recipes:'أ | ج | 6 | - | نعم'})));
test('hs-26-frac-rating',()=>assert.throws(()=>run(26,{recipes:'أ | ج | 2.5 | - | نعم'})));
test('hs-32-filter',()=>assert.match(J(run(32,{maxpots:'1',dishes:'أ | 1 | 50 | 4\nب | 2 | 30 | 6'})),/أ: 1 حلة.*أكثر من 1: ب/s));
test('hs-32-order',()=>assert.match(J(run(32,{maxpots:'2',dishes:'أ | 2 | 10 | 4\nب | 1 | 50 | 4'})),/ب: 1 حلة.*أ: 2 حلة/s));
test('hs-32-none',()=>assert.match(J(run(32,{maxpots:'1',dishes:'أ | 2 | 10 | 4'})),/لا أكلة بهذا العدد/));
test('hs-32-tie-minutes',()=>assert.match(J(run(32,{maxpots:'1',dishes:'أ | 1 | 50 | 4\nب | 1 | 30 | 4'})),/ب: 1 حلة، 30د.*أ: 1 حلة، 50د/s));
test('hs-32-zero-pots',()=>assert.throws(()=>run(32,{maxpots:'0',dishes:'أ | 1 | 50 | 4'})));
test('hs-40-card',()=>assert.match(J(run(40,{recipes:'م | ك, أ | ن | ح | ماما'})),/م \(من ماما\):.*حكمة: ح/s));
test('hs-40-no-wisdom',()=>assert.match(J(run(40,{recipes:'م | ك | ن | - | ماما'})),/1 وصفات، 1 بلا حكمة/));
test('hs-40-two',()=>assert.match(run(40,{recipes:'م | ك | ن | - | ماما\nس | ك | ن | ح | جدتي'}).at(-1),/2 وصفات، 1 بلا حكمة/));
test('hs-40-wrong-cols',()=>assert.throws(()=>run(40,{recipes:'م | ك | ن'})));
test('hs-40-no-invention',()=>assert.match(run(40,{recipes:'م | ك | ن | - | ماما'})[0],/لا نكمل مقادير ناقصة/));
test('hs-254-months',()=>assert.match(run(254,{start:'2026-12-01',exam:'2027-06-01',review:'4',subjects:'أ | 10'})[0],/خطة 5 شهر دراسة ثم 4 أسابيع/));
test('hs-254-chapters',()=>assert.match(J(run(254,{start:'2026-12-01',exam:'2027-06-01',review:'4',subjects:'أ | 10'})),/الشهر 1: أ فصول 1-2.*الشهر 5: أ فصول 9-10/s));
test('hs-254-too-short',()=>assert.throws(()=>run(254,{start:'2026-12-01',exam:'2026-12-20',review:'1',subjects:'أ | 10'})));
test('hs-254-exam-before',()=>assert.throws(()=>run(254,{start:'2026-12-01',exam:'2026-11-01',review:'1',subjects:'أ | 10'})));
test('hs-254-total-chapters',()=>{const r=J(run(254,{start:'2026-12-01',exam:'2027-06-01',review:'4',subjects:'أ | 7'}));assert.match(r,/فصول 7-7|فصول 6-7|فصول 5-7/);});
test('hs-79-priority',()=>assert.match(J(run(79,{minutes:'30',tasks:'ص | م | 20 | 2\nح | ح | 10 | 1'})),/ح \(ح\): 10د.*ص \(م\): 20د.*المنفذ 30د من 30د/s));
test('hs-79-skip',()=>assert.match(J(run(79,{minutes:'20',tasks:'ص | م | 15 | 1\nح | ح | 10 | 2'})),/لا يتسع: ح \(10د\)/));
test('hs-79-shortest-in-tier',()=>assert.match(J(run(79,{minutes:'60',tasks:'ص | م | 15 | 1\nح | ح | 10 | 1'})),/ح \(ح\).*ص \(م\)/s));
test('hs-79-bad-priority',()=>assert.throws(()=>run(79,{minutes:'30',tasks:'ص | م | 15 | 4'})));
test('hs-79-bad-minutes',()=>assert.throws(()=>run(79,{minutes:'1',tasks:'ص | م | 15 | 1'})));
test('hs-123-percent',()=>assert.match(J(run(123,{income:'10000',items:'إيجار | 3000\nأكل | 2000'})),/إيجار: 3000 \(30% من الدخل\).*أكل: 2000 \(20% من الدخل\)/s));
test('hs-123-left',()=>assert.match(J(run(123,{income:'10000',items:'إيجار | 3000'})),/المتبقي بعد المخطط 7000 \(70%\)/));
test('hs-123-over',()=>assert.match(J(run(123,{income:'1000',items:'إيجار | 3000'})),/يزيد عن الدخل بـ2000/));
test('hs-123-zero-income',()=>assert.throws(()=>run(123,{income:'0',items:'إيجار | 3000'})));
test('hs-123-neg',()=>assert.throws(()=>run(123,{income:'1000',items:'إيجار | -5'})));
test('hs-156-monthly',()=>assert.match(J(run(156,{asof:'2026-11-24',target:'2027-05-24',goal:'6000',saved:'0'})),/حوالي|تقريبًا 1000 شهريًا|تقريبًا 1000/));
test('hs-156-done',()=>assert.match(J(run(156,{asof:'2026-11-24',target:'2027-05-24',goal:'6000',saved:'6000'})),/وصلتِ للهدف/));
test('hs-156-past',()=>assert.throws(()=>run(156,{asof:'2026-11-24',target:'2026-11-20',goal:'6000',saved:'0'})));
test('hs-156-over-saved',()=>assert.throws(()=>run(156,{asof:'2026-11-24',target:'2027-05-24',goal:'6000',saved:'7000'})));
test('hs-156-percent',()=>assert.match(J(run(156,{asof:'2026-11-24',target:'2027-05-24',goal:'6000',saved:'3000'})),/نسبة المحقق 50%/));
test('hs-143-total',()=>assert.match(J(run(143,{goal:'1000',log:'2026-11-01 | أ | 100 | ثابت\n2026-11-08 | ب | 50 | متبقي'})),/150 من 1000 \(15%\).*ثابت 100، متبقي الأسبوع 50/s));
test('hs-143-estimate',()=>assert.match(J(run(143,{goal:'1000',log:'2026-11-01 | أ | 100 | ثابت\n2026-11-15 | ب | 100 | ثابت'})),/بمعدل 100 أسبوعيًا يتبقى حوالي 8 أسابيع/));
test('hs-143-reached',()=>assert.match(J(run(143,{goal:'100',log:'2026-11-01 | أ | 100 | ثابت'})),/وصلتم للهدف/));
test('hs-143-short-log',()=>assert.match(J(run(143,{goal:'1000',log:'2026-11-01 | أ | 100 | ثابت\n2026-11-03 | ب | 50 | ثابت'})),/لا تقدير/));
test('hs-143-bad-kind',()=>assert.throws(()=>run(143,{goal:'1000',log:'2026-11-01 | أ | 100 | شهري'})));
test('hs-x1001-order',()=>assert.match(J(run(1001,{start:'17:00',stop:'18:30',subjects:'س | 1 | 15 | نعم\nص | 3 | 30 | لا'})),/17:00 إلى 17:05: إحماء بلا ضغط \(س\).*17:05 إلى 17:35: ص \(صعوبة 3\)/s));
test('hs-x1001-no-warmup',()=>assert.ok(!J(run(1001,{start:'17:00',stop:'18:30',subjects:'ص | 3 | 30 | لا'})).includes('إحماء بلا ضغط')));
test('hs-x1001-cut',()=>assert.match(J(run(1001,{start:'17:00',stop:'17:40',subjects:'ص | 3 | 30 | لا\nع | 2 | 30 | لا'})),/لم يتسع اليوم: ع/));
test('hs-x1001-stop-before',()=>assert.throws(()=>run(1001,{start:'18:00',stop:'17:00',subjects:'ص | 3 | 30 | لا'})));
test('hs-x1001-bad-flag',()=>assert.throws(()=>run(1001,{start:'17:00',stop:'18:00',subjects:'ص | 3 | 30 | ربما'})));
test('hs-x1002-morning',()=>assert.match(J(run(1002,{cutoff:'10:00',cool:'18:30',start:'09:00',budget:'100',acts:'ش | نعم | 60 | 0'})),/ش: يناسب، 09:00 إلى 10:00/));
test('hs-x1002-heat',()=>assert.match(J(run(1002,{cutoff:'10:00',cool:'18:30',start:'12:00',budget:'100',acts:'ش | نعم | 60 | 0\nم | لا | 60 | 0'})),/ش: لا يناسب \(وقت مكشوف.*م: يناسب/s));
test('hs-x1002-evening',()=>assert.match(J(run(1002,{cutoff:'10:00',cool:'18:30',start:'18:30',budget:'100',acts:'ش | نعم | 60 | 0'})),/ش: يناسب/));
test('hs-x1002-budget',()=>assert.match(J(run(1002,{cutoff:'10:00',cool:'18:30',start:'12:00',budget:'50',acts:'م | لا | 60 | 80'})),/تكلفته 80 أكبر من الميزانية 50/));
test('hs-x1002-bad-limits',()=>assert.throws(()=>run(1002,{cutoff:'19:00',cool:'18:30',start:'12:00',budget:'50',acts:'م | لا | 60 | 80'})));
test('hs-33-scale',()=>assert.match(J(run(33,{target:'20',base:'4',ingredients:'أرز | 2 | كوب'})),/المعامل 5.*أرز: 10 كوب/s));
test('hs-33-fraction',()=>assert.match(J(run(33,{target:'6',base:'4',ingredients:'ملح | 1 | معلقة'})),/ملح: 1.5 معلقة/));
test('hs-33-spice-note',()=>assert.match(J(run(33,{target:'8',base:'4',ingredients:'ملح | 1 | معلقة'})),/ابدئي بأقل/));
test('hs-33-zero-base',()=>assert.throws(()=>run(33,{target:'8',base:'0',ingredients:'ملح | 1 | معلقة'})));
test('hs-33-empty-ing',()=>assert.throws(()=>run(33,{target:'8',base:'4',ingredients:''})));
test('hs-34-convert',()=>assert.match(J(run(34,{pct:'70',recipes:'ب | 40 | 200',drop:'10'})),/ب: ابدئي بـ28د على 190°، وافحصي عند 21د/));
test('hs-34-not-guarantee',()=>assert.match(J(run(34,{pct:'70',recipes:'ب | 40 | 200',drop:'10'})),/ليست مواعيد مضمونة/));
test('hs-34-drop-too-big',()=>assert.throws(()=>run(34,{pct:'70',recipes:'ب | 40 | 50',drop:'60'})));
test('hs-34-bad-pct',()=>assert.throws(()=>run(34,{pct:'5',recipes:'ب | 40 | 200',drop:'10'})));
test('hs-34-empty-pct',()=>assert.throws(()=>run(34,{pct:'',recipes:'ب | 40 | 200',drop:'10'})));
test('hs-36-grams',()=>assert.match(J(run(36,{pieces:'48',base:'24',ingredients:'دقيق | 500\nسكر | 150'})),/دقيق: 1000 جم.*سكر: 300 جم/s));
test('hs-36-per-piece',()=>assert.match(J(run(36,{pieces:'10',base:'10',ingredients:'دقيق | 100\nسكر | 50'})),/المجموع 150 جم، تقريبًا 15 جم للقطعة/));
test('hs-36-neg',()=>assert.throws(()=>run(36,{pieces:'10',base:'10',ingredients:'دقيق | -1'})));
test('hs-36-zero-base',()=>assert.throws(()=>run(36,{pieces:'10',base:'0',ingredients:'دقيق | 1'})));
test('hs-36-empty',()=>assert.throws(()=>run(36,{pieces:'',base:'10',ingredients:'دقيق | 1'})));
test('hs-56-cold',()=>assert.match(J(run(56,{places:'ت | 4 | نعم\nد | 4 | لا',items:'لبن | 2 | نعم\nرز | 2 | لا'})),/ت: لبن.*د: رز/s));
test('hs-56-unplaced',()=>assert.match(J(run(56,{places:'د | 1 | لا',items:'رز | 2 | لا'})),/لم يجد مكانًا: رز/));
test('hs-56-cold-no-cold-place',()=>assert.match(J(run(56,{places:'د | 5 | لا',items:'لبن | 1 | نعم'})),/لم يجد مكانًا: لبن/));
test('hs-56-bad-flag',()=>assert.throws(()=>run(56,{places:'د | 5 | ربما',items:'لبن | 1 | نعم'})));
test('hs-56-empty',()=>assert.throws(()=>run(56,{places:'',items:'لبن | 1 | نعم'})));
test('hs-81-merge',()=>assert.match(J(run(81,{entries:'ماما | طماطم | 2\nأحمد | طماطم | 1'})),/طماطم: 3 \(طلبها ماما، أحمد\)/));
test('hs-81-count',()=>assert.match(J(run(81,{entries:'ماما | طماطم | 2\nأحمد | لبن | 1'})),/2 أصناف من 2 طلبًا/));
test('hs-81-no-sync',()=>assert.match(J(run(81,{entries:'ماما | طماطم | 2'})),/لا مزامنة لحظية/));
test('hs-81-zero-qty',()=>assert.throws(()=>run(81,{entries:'ماما | طماطم | 0'})));
test('hs-81-empty',()=>assert.throws(()=>run(81,{entries:''})));
test('hs-98-stats',()=>assert.match(J(run(98,{item:'ف',log:'2026-11-01 | ف | 100\n2026-11-08 | ف | 90\n2026-11-15 | ف | 80'})),/أقل 80 \(2026-11-15\) وأعلى 100، المتوسط 90.*أقل من متوسطك/s));
test('hs-98-filter',()=>assert.match(J(run(98,{item:'ف',log:'2026-11-01 | ف | 100\n2026-11-08 | ل | 400'})),/1 قراءة/));
test('hs-98-few',()=>assert.match(J(run(98,{item:'ف',log:'2026-11-01 | ف | 100'})),/لا نمط ولا نصيحة توقيت/));
test('hs-98-unknown-item',()=>assert.throws(()=>run(98,{item:'ز',log:'2026-11-01 | ف | 100'})));
test('hs-98-empty',()=>assert.throws(()=>run(98,{item:'',log:'2026-11-01 | ف | 100'})));
test('hs-115-expiry',()=>assert.match(J(run(115,{asof:'2026-11-24',log:'2026-03-01 | م | 100 | غ | 24'})),/الضمان حتى 2028-03-01 \(باقي 463 يومًا\)/));
test('hs-115-expired',()=>assert.match(J(run(115,{asof:'2026-11-24',log:'2024-03-01 | م | 100 | غ | 12'})),/\(انتهى\)/));
test('hs-115-no-warranty',()=>assert.match(J(run(115,{asof:'2026-11-24',log:'2026-03-01 | م | 100 | غ | 0'})),/بلا ضمان مسجل/));
test('hs-115-future',()=>assert.throws(()=>run(115,{asof:'2026-11-24',log:'2026-12-01 | م | 100 | غ | 0'})));
test('hs-115-bad-date',()=>assert.throws(()=>run(115,{asof:'',log:'2026-03-01 | م | 100 | غ | 0'})));
test('hs-136-diff',()=>assert.match(J(run(136,{items:'أ | 100 | 150 | أنا\nب | 100 | 80 | هو'})),/أ: مخطط 100، فعلي 150 \(زيادة 50\).*ب: .*وفر 20/s));
test('hs-136-payers',()=>assert.match(J(run(136,{items:'أ | 100 | 150 | أنا\nب | 100 | 80 | هو'})),/دفعتِ 150 ودفع هو 80/));
test('hs-136-match',()=>assert.match(J(run(136,{items:'أ | 100 | 100 | أنا'})),/مطابق/));
test('hs-136-bad-payer',()=>assert.throws(()=>run(136,{items:'أ | 100 | 100 | هي'})));
test('hs-136-empty',()=>assert.throws(()=>run(136,{items:''})));
test('hs-140-day-cat',()=>assert.match(J(run(140,{entries:'2026-11-24 | خبز | 10 | أكل\n2026-11-24 | تاكسي | 30 | تنقل\n2026-11-25 | خضار | 40 | أكل'})),/2026-11-24: 40.*2026-11-25: 40.*أكل: 50.*تنقل: 30.*المجموع 80 في 2 أيام/s));
test('hs-140-no-voice',()=>assert.match(J(run(140,{entries:'2026-11-24 | خبز | 10 | أكل'})),/لا تسجيل صوتي/));
test('hs-140-bad-date',()=>assert.throws(()=>run(140,{entries:'غدا | خبز | 10 | أكل'})));
test('hs-140-neg',()=>assert.throws(()=>run(140,{entries:'2026-11-24 | خبز | -10 | أكل'})));
test('hs-140-empty',()=>assert.throws(()=>run(140,{entries:''})));
test('hs-31-match',()=>assert.match(J(run(31,{symptom:'هبطت',notes:'الكيكة هبطت | فتحت الفرن | استنيت'})),/السبب المحتمل عندك فتحت الفرن؛ الحل الذي جربتيه استنيت/));
test('hs-31-none',()=>assert.match(J(run(31,{symptom:'عجنت',notes:'الكيكة هبطت | س | ح'})),/لا ملاحظة عن عجنت/));
test('hs-31-no-invention',()=>assert.match(J(run(31,{symptom:'هبطت',notes:'الكيكة هبطت | س | ح'})),/لا نخترع أسبابًا/));
test('hs-31-wrong-cols',()=>assert.throws(()=>run(31,{symptom:'هبطت',notes:'الكيكة هبطت | س'})));
test('hs-31-empty',()=>assert.throws(()=>run(31,{symptom:'',notes:'الكيكة هبطت | س | ح'})));
test('hs-x1003-buy',()=>assert.match(J(run(1003,{ceilings:'ف | 100',prices:'ف | 90 | 2',budget:'300'})),/ف: اشتري، 90 ضمن السقف 100، التكلفة 180.*يتبقى 120/s));
test('hs-x1003-skip',()=>assert.match(J(run(1003,{ceilings:'ف | 100',prices:'ف | 110 | 2',budget:'300'})),/ف: مرري، 110 فوق السقف 100 بـ10.*ممرر عنها: ف/s));
test('hs-x1003-over-budget',()=>assert.match(J(run(1003,{ceilings:'ف | 100',prices:'ف | 100 | 5',budget:'300'})),/تزيد 200/));
test('hs-x1003-no-ceiling',()=>assert.match(J(run(1003,{ceilings:'ف | 100',prices:'ل | 400 | 1',budget:'300'})),/ل: لا سقف مكتوب/));
test('hs-x1003-zero-kilo',()=>assert.throws(()=>run(1003,{ceilings:'ف | 100',prices:'ف | 90 | 0',budget:'300'})));
test('hs-x1003-empty-ceilings',()=>assert.throws(()=>run(1003,{ceilings:'',prices:'ف | 90 | 1',budget:'300'})));
test('hs-89-change',()=>assert.match(J(run(89,{item:'ز',log:'2026-09-01 | أ | ز | 70\n2026-10-01 | أ | ز | 80'})),/زاد 10 \(14.29%\)/));
test('hs-89-single',()=>assert.match(J(run(89,{item:'ز',log:'2026-09-01 | أ | ز | 70'})),/قراءة واحدة/));
test('hs-89-order',()=>assert.match(J(run(89,{item:'ز',log:'2026-10-01 | أ | ز | 80\n2026-09-01 | أ | ز | 70'})),/2026-09-01: أ 70.*2026-10-01: أ 80/s));
test('hs-89-unknown',()=>assert.throws(()=>run(89,{item:'ك',log:'2026-09-01 | أ | ز | 70'})));
test('hs-89-empty',()=>assert.throws(()=>run(89,{item:'',log:'2026-09-01 | أ | ز | 70'})));
test('hs-92-total',()=>assert.match(J(run(92,{basket:'أ | 2',prices:'س | أ | 30',fees:'س | 20'})),/س: 80 بعد رسوم 20.*الأرخص لسلة كاملة: س بـ80/s));
test('hs-92-missing',()=>assert.match(J(run(92,{basket:'أ | 1\nب | 1',prices:'س | أ | 30\nص | أ | 10\nص | ب | 10',fees:'س | 0\nص | 5'})),/ص: 25 بعد رسوم 5.*س: 30.*ينقص: ب.*الأرخص لسلة كاملة: ص بـ25/s));
test('hs-92-none-full',()=>assert.match(J(run(92,{basket:'أ | 1\nب | 1',prices:'س | أ | 30',fees:'س | 0'})),/لا تطبيق يغطي السلة كلها/));
test('hs-92-zero-qty',()=>assert.throws(()=>run(92,{basket:'أ | 0',prices:'س | أ | 30',fees:'س | 0'})));
test('hs-92-empty',()=>assert.throws(()=>run(92,{basket:'',prices:'س | أ | 30',fees:'س | 0'})));
test('hs-103-offer',()=>assert.match(J(run(103,{item:'ز',pct:'10',log:'2026-09-01 | ز | 80\n2026-10-01 | ز | 100',current:'70'})),/متوسط ما سجلتيه لـز: 90.*ينزل عن متوسطك بـ22.22%/s));
test('hs-103-small',()=>assert.match(J(run(103,{item:'ز',pct:'10',log:'2026-09-01 | ز | 100\n2026-10-01 | ز | 100',current:'95'})),/5% فقط/));
test('hs-103-higher',()=>assert.match(J(run(103,{item:'ز',pct:'10',log:'2026-09-01 | ز | 100\n2026-10-01 | ز | 100',current:'110'})),/ليس أقل من متوسطك/));
test('hs-103-one-reading',()=>assert.throws(()=>run(103,{item:'ز',pct:'10',log:'2026-09-01 | ز | 100',current:'90'})));
test('hs-103-empty',()=>assert.throws(()=>run(103,{item:'',pct:'10',log:'2026-09-01 | ز | 100\n2026-10-01 | ز | 100',current:'90'})));
test('hs-144-turns',()=>assert.match(J(run(144,{amount:'1000',start:'2026-12-01',names:'أ\nب',fine:'50',guarantor:'ج'})),/يقبض صاحب الدور 2000.*الدور 1: أ في 2026-12.*الدور 2: ب في 2027-01.*الضامنة: ج/s));
test('hs-144-not-contract',()=>assert.match(J(run(144,{amount:'1000',start:'2026-12-01',names:'أ\nب',fine:'0',guarantor:'ج'})),/لا عقد قانوني/));
test('hs-144-one-member',()=>assert.throws(()=>run(144,{amount:'1000',start:'2026-12-01',names:'أ',fine:'0',guarantor:'ج'})));
test('hs-144-no-guarantor',()=>assert.throws(()=>run(144,{amount:'1000',start:'2026-12-01',names:'أ\nب',fine:'0',guarantor:''})));
test('hs-144-empty',()=>assert.throws(()=>run(144,{amount:'',start:'2026-12-01',names:'أ\nب',fine:'0',guarantor:'ج'})));
test('hs-155-zero-rate',()=>assert.match(J(run(155,{monthly:'100',members:'10',turn:'3',rate:'0'})),/إيداع القسط كل شهر: 1000.*متساويان/s));
test('hs-155-early',()=>assert.match(J(run(155,{monthly:'100',members:'10',turn:'1',rate:'12'})),/الجمعية أعلى/));
test('hs-155-late',()=>assert.match(J(run(155,{monthly:'100',members:'10',turn:'10',rate:'12'})),/الإيداع أعلى/));
test('hs-155-turn-over',()=>assert.throws(()=>run(155,{monthly:'100',members:'10',turn:'11',rate:'12'})));
test('hs-155-empty',()=>assert.throws(()=>run(155,{monthly:'',members:'10',turn:'3',rate:'12'})));
test('hs-259-cover',()=>assert.match(J(run(259,{needs:'ر, ف',plans:'أ | 600 | 6 | ر, ف\nب | 200 | 2 | ر'})),/أ: 100 شهريًا.*تغطي كل المطلوب.*ب: 100 شهريًا.*ينقص ف.*الأرخص شهريًا مع تغطية كاملة: أ/s));
test('hs-259-none',()=>assert.match(J(run(259,{needs:'ر, ف',plans:'ب | 200 | 2 | ر'})),/لا منصة تغطي كل المواد/));
test('hs-259-cheaper-sorted',()=>assert.match(J(run(259,{needs:'ر',plans:'أ | 300 | 1 | ر\nب | 100 | 1 | ر'})),/ب: 100.*أ: 300/s));
test('hs-259-zero-months',()=>assert.throws(()=>run(259,{needs:'ر',plans:'أ | 300 | 0 | ر'})));
test('hs-259-empty',()=>assert.throws(()=>run(259,{needs:'',plans:'أ | 300 | 1 | ر'})));
test('hs-285-flags',()=>assert.match(J(run(285,{app:'ل',ads:'نعم',iap:'نعم',chat:'لا',data:'لا'})),/فيه إعلانات، فيه شراء داخلي.*اقفلي الشراء/s));
test('hs-285-clean',()=>assert.match(J(run(285,{app:'ل',ads:'لا',iap:'لا',chat:'لا',data:'لا'})),/لا نقاط ظاهرة/));
test('hs-285-chat',()=>assert.match(J(run(285,{app:'ل',ads:'لا',iap:'لا',chat:'نعم',data:'لا'})),/دردشة مع غرباء/));
test('hs-285-bad',()=>assert.throws(()=>run(285,{app:'ل',ads:'ربما',iap:'لا',chat:'لا',data:'لا'})));
test('hs-285-empty',()=>assert.throws(()=>run(285,{app:'',ads:'لا',iap:'لا',chat:'لا',data:'لا'})));
test('hs-289-draft',()=>assert.match(J(run(289,{child:'س',hours:'2',day:'الجمعة',rules:'أ\nب'})),/مع س.*الساعات اليومية المتفق عليها: 2.*1\. أ\..*2\. ب\./s));
test('hs-289-no-covert',()=>assert.match(J(run(289,{child:'س',hours:'2',day:'الجمعة',rules:'أ'})),/لا مراقبة خفية/));
test('hs-289-hours',()=>assert.throws(()=>run(289,{child:'س',hours:'13',day:'الجمعة',rules:'أ'})));
test('hs-289-no-rules',()=>assert.throws(()=>run(289,{child:'س',hours:'2',day:'الجمعة',rules:''})));
test('hs-289-empty',()=>assert.throws(()=>run(289,{child:'',hours:'2',day:'الجمعة',rules:'أ'})));
test('hs-277-list',()=>assert.match(J(run(277,{topics:'حلويات | واحدة | الجدة\nشاشة | ساعة | الجد'})),/1\. حلويات: واحدة \(وافق: الجدة\).*2\. شاشة/s));
test('hs-277-review',()=>assert.match(J(run(277,{topics:'حلويات | واحدة | الجدة'})),/تُراجع الاتفاقات بعد شهر/));
test('hs-277-cols',()=>assert.throws(()=>run(277,{topics:'حلويات | واحدة'})));
test('hs-277-empty',()=>assert.throws(()=>run(277,{topics:''})));
test('hs-277-limit',()=>assert.throws(()=>run(277,{topics:Array.from({length:21},(_,i)=>`م${i} | ك | ج`).join('\n')})));
test('hs-299-due',()=>assert.match(J(run(299,{asof:'2026-11-24',interval:'90',apps:'ي | 2026-06-01\nل | 2026-11-10'})),/حان وقت مراجعة ي: مضى 176 يومًا.*ل \(76 يومًا متبقية\)/s));
test('hs-299-none',()=>assert.match(J(run(299,{asof:'2026-11-24',interval:'90',apps:'ل | 2026-11-10'})),/لا تطبيق حان موعده/));
test('hs-299-exact',()=>assert.match(J(run(299,{asof:'2026-11-24',interval:'10',apps:'ل | 2026-11-14'})),/حان وقت مراجعة ل: مضى 10 يومًا/));
test('hs-299-future',()=>assert.throws(()=>run(299,{asof:'2026-11-24',interval:'90',apps:'ل | 2026-12-01'})));
test('hs-299-empty',()=>assert.throws(()=>run(299,{asof:'',interval:'90',apps:'ل | 2026-11-10'})));
test('hs-105-in',()=>assert.match(J(run(105,{month:'11',items:'ب | 11 | 3\nط | 5 | 9'})),/في الشهر 11: ب.*خارج الموسم عندك: ط/s));
test('hs-105-wrap',()=>assert.match(J(run(105,{month:'2',items:'ب | 11 | 3'})),/في الشهر 2: ب/));
test('hs-105-none',()=>assert.match(J(run(105,{month:'7',items:'ب | 11 | 3'})),/لا صنف في موسمه/));
test('hs-105-bad-month',()=>assert.throws(()=>run(105,{month:'13',items:'ب | 11 | 3'})));
test('hs-105-empty',()=>assert.throws(()=>run(105,{month:'',items:'ب | 11 | 3'})));
test('hs-93-saving',()=>assert.match(J(run(93,{pairs:'أ | ب | 200 | 120 | نعم | 2'})),/توفير 160 شهريًا.*إجمالي 160/s));
test('hs-93-excluded',()=>assert.match(J(run(93,{pairs:'أ | ب | 200 | 120 | لا | 2'})),/لا تؤدي نفس الغرض عندك: أ/));
test('hs-93-increase',()=>assert.match(J(run(93,{pairs:'أ | ب | 100 | 120 | نعم | 1'})),/زيادة 20/));
test('hs-93-bad-flag',()=>assert.throws(()=>run(93,{pairs:'أ | ب | 200 | 120 | ربما | 2'})));
test('hs-93-empty',()=>assert.throws(()=>run(93,{pairs:''})));
test('hs-106-live',()=>assert.match(J(run(106,{query:'ز',asof:'2026-11-24',offers:'أ | ز | 75 | 2026-11-30\nب | ز | 70 | 2026-11-20'})),/ز: 75 في أ حتى 2026-11-30.*1 عروض منتهية/s));
test('hs-106-sorted',()=>assert.match(J(run(106,{query:'ز',asof:'2026-11-24',offers:'أ | ز | 75 | 2026-11-30\nب | ز | 70 | 2026-11-30'})),/ز: 70 في ب.*ز: 75 في أ/s));
test('hs-106-none',()=>assert.match(J(run(106,{query:'ك',asof:'2026-11-24',offers:'أ | ز | 75 | 2026-11-30'})),/لا عرض ساري/));
test('hs-106-same-day',()=>assert.match(J(run(106,{query:'-',asof:'2026-11-30',offers:'أ | ز | 75 | 2026-11-30'})),/ز: 75/));
test('hs-106-empty',()=>assert.throws(()=>run(106,{query:'',asof:'2026-11-24',offers:'أ | ز | 75 | 2026-11-30'})));
test('hs-263-match',()=>assert.match(J(run(263,{situation:'نوم',phrases:'موعد النوم | نام | الحكاية'})),/بدل «نام» قولي «الحكاية»/));
test('hs-263-none',()=>assert.match(J(run(263,{situation:'أكل',phrases:'موعد النوم | نام | الحكاية'})),/لا عبارة محفوظة عن أكل/));
test('hs-263-no-advice',()=>assert.match(J(run(263,{situation:'نوم',phrases:'موعد النوم | نام | الحكاية'})),/لا نكتب نصائح/));
test('hs-263-cols',()=>assert.throws(()=>run(263,{situation:'نوم',phrases:'موعد النوم | نام'})));
test('hs-263-empty',()=>assert.throws(()=>run(263,{situation:'',phrases:'موعد النوم | نام | الحكاية'})));
test('hs-279-years',()=>assert.match(J(run(279,{qs:'س | 2026 | ب\nس | 2025 | أ'})),/س: 2025 أ ثم 2026 ب/));
test('hs-279-two-q',()=>assert.equal(run(279,{qs:'س | 2026 | ب\nص | 2026 | ج'}).length,3));
test('hs-279-no-voice',()=>assert.match(J(run(279,{qs:'س | 2026 | ب'})),/لا تسجيل صوتي/));
test('hs-279-bad-year',()=>assert.throws(()=>run(279,{qs:'س | 1800 | ب'})));
test('hs-279-empty',()=>assert.throws(()=>run(279,{qs:''})));
test('hs-294-fit',()=>assert.match(J(run(294,{minutes:'30',videos:'أ | ق | 10 | نعم\nب | ق | 15 | نعم\nج | ق | 20 | نعم'})),/المجموع 25د من 30د.*لم يتسع: ج/s));
test('hs-294-excluded',()=>assert.match(J(run(294,{minutes:'30',videos:'أ | ق | 10 | لا'})),/لا فيديو موافق عليه يتسع.*1 غير موافق عليه/s));
test('hs-294-exact',()=>assert.match(J(run(294,{minutes:'10',videos:'أ | ق | 10 | نعم'})),/المجموع 10د من 10د/));
test('hs-294-bad-flag',()=>assert.throws(()=>run(294,{minutes:'10',videos:'أ | ق | 10 | ربما'})));
test('hs-294-empty',()=>assert.throws(()=>run(294,{minutes:'',videos:'أ | ق | 10 | نعم'})));
test('hs-286-rotate',()=>assert.match(J(run(286,{start:'2026-12-04',weeks:'3',ideas:'أ\nب'})),/الأسبوع 1 \(2026-12-04\): أ.*الأسبوع 2 \(2026-12-11\): ب.*الأسبوع 3 \(2026-12-18\): أ/s));
test('hs-286-count',()=>assert.equal(run(286,{start:'2026-12-04',weeks:'5',ideas:'أ'}).length,6));
test('hs-286-too-many',()=>assert.throws(()=>run(286,{start:'2026-12-04',weeks:'53',ideas:'أ'})));
test('hs-286-no-ideas',()=>assert.throws(()=>run(286,{start:'2026-12-04',weeks:'3',ideas:''})));
test('hs-286-bad-date',()=>assert.throws(()=>run(286,{start:'',weeks:'3',ideas:'أ'})));
test('hs-295-backwards',()=>assert.match(J(run(295,{bedtime:'21:00',steps:'ح | 15\nس | 5'})),/يبدأ 20:40 \(20 دقيقة\).*20:40 إلى 20:55: ح.*20:55 إلى 21:00: س/s));
test('hs-295-midnight',()=>assert.throws(()=>run(295,{bedtime:'00:10',steps:'ح | 15'})));
test('hs-295-bad-time',()=>assert.throws(()=>run(295,{bedtime:'25:00',steps:'ح | 15'})));
test('hs-295-long-step',()=>assert.throws(()=>run(295,{bedtime:'21:00',steps:'ح | 121'})));
test('hs-295-empty',()=>assert.throws(()=>run(295,{bedtime:'',steps:'ح | 15'})));
test('hs-298-match',()=>assert.match(J(run(298,{age:'7',minutes:'30',players:'2',games:'د | 6 | 12 | 20 | 2 | 4\nو | 8 | 14 | 30 | 2 | 6'})),/د: 20د، 2-4 لاعبين/));
test('hs-298-excludes',()=>assert.ok(!J(run(298,{age:'7',minutes:'30',players:'2',games:'د | 6 | 12 | 20 | 2 | 4\nو | 8 | 14 | 30 | 2 | 6'})).includes('و:')));
test('hs-298-none',()=>assert.match(J(run(298,{age:'3',minutes:'30',players:'2',games:'د | 6 | 12 | 20 | 2 | 4'})),/لا لعبة في قائمتك/));
test('hs-298-bad-range',()=>assert.throws(()=>run(298,{age:'7',minutes:'30',players:'2',games:'د | 12 | 6 | 20 | 2 | 4'})));
test('hs-298-empty',()=>assert.throws(()=>run(298,{age:'',minutes:'30',players:'2',games:'د | 6 | 12 | 20 | 2 | 4'})));
test('hs-273-mid',()=>assert.match(J(run(273,{items:'م | 100 | 150 | ج'})),/الفرق 50، الوسط 125/));
test('hs-273-agree',()=>assert.match(J(run(273,{items:'م | 100 | 100 | ج'})),/متفقان على 100.*1 من 1 بنود متفق عليها/s));
test('hs-273-not-advice',()=>assert.match(J(run(273,{items:'م | 100 | 150 | ج'})),/ليس توصية/));
test('hs-273-neg',()=>assert.throws(()=>run(273,{items:'م | -1 | 150 | ج'})));
test('hs-273-empty',()=>assert.throws(()=>run(273,{items:''})));
test('hs-x1004-rotate',()=>assert.match(J(run(1004,{kids:'أ | 10\nب | 10',chores:'م | 5',weeks:'2'})),/الأسبوع 1:\n  م: أ، يراجعها ب.*الأسبوع 2:\n  م: ب، يراجعها أ/s));
test('hs-x1004-age-limit',()=>assert.match(J(run(1004,{kids:'أ | 12\nب | 5',chores:'ح | 12',weeks:'2'})),/ح: أ\./));
test('hs-x1004-no-eligible',()=>assert.throws(()=>run(1004,{kids:'أ | 5',chores:'ح | 12',weeks:'1'})));
test('hs-x1004-dup-names',()=>assert.throws(()=>run(1004,{kids:'أ | 5\nأ | 6',chores:'ح | 5',weeks:'1'})));
test('hs-x1004-empty',()=>assert.throws(()=>run(1004,{kids:'',chores:'ح | 5',weeks:'1'})));
test('hs-20-return',()=>assert.match(J(run(20,{entries:'2026-11-01 | ك | نعم | لا\n2026-11-08 | ك | نعم | لا\n2026-11-09 | م | نعم | نعم'})),/ك: قُدمت 2 مرات، عجبتهم 2، مكلفة 0.*ترجعي لها.*: ك\..*وُسمت مكلفة: م/s));
test('hs-20-none',()=>assert.match(J(run(20,{entries:'2026-11-01 | ك | لا | لا'})),/لا أكلة عجبتهم كل مرة/));
test('hs-20-bad-flag',()=>assert.throws(()=>run(20,{entries:'2026-11-01 | ك | ربما | لا'})));
test('hs-20-bad-date',()=>assert.throws(()=>run(20,{entries:'غدا | ك | نعم | لا'})));
test('hs-20-empty',()=>assert.throws(()=>run(20,{entries:''})));
test('hs-159-weeks',()=>assert.match(J(run(159,{weekly:'10',kids:'س | د | 500 | 120'})),/يتبقى 380، حوالي 38 أسابيع/));
test('hs-159-done',()=>assert.match(J(run(159,{weekly:'10',kids:'م | ل | 80 | 80'})),/وصل لهدفه/));
test('hs-159-round-up',()=>assert.match(J(run(159,{weekly:'10',kids:'س | د | 25 | 0'})),/حوالي 3 أسابيع/));
test('hs-159-over-saved',()=>assert.throws(()=>run(159,{weekly:'10',kids:'س | د | 25 | 30'})));
test('hs-159-empty',()=>assert.throws(()=>run(159,{weekly:'',kids:'س | د | 25 | 0'})));
test('hs-231-due',()=>assert.match(J(run(231,{monthly:'2000',asof:'2026-11-24',start:'2026-09-01',months:'10',sent:'2026-09-01 | 2000'})),/المستحق حتى اليوم 3 شهور = 6000.*ينقص 4000.*الشهر القادم: 2026-12-01/s));
test('hs-231-match',()=>assert.match(J(run(231,{monthly:'100',asof:'2026-11-24',start:'2026-11-01',months:'3',sent:'2026-11-01 | 100'})),/مطابق/));
test('hs-231-over',()=>assert.match(J(run(231,{monthly:'100',asof:'2026-11-24',start:'2026-11-01',months:'3',sent:'2026-11-01 | 150'})),/أكثر بـ50/));
test('hs-231-ended',()=>assert.match(J(run(231,{monthly:'100',asof:'2027-11-24',start:'2026-11-01',months:'3',sent:'2026-11-01 | 100'})),/انتهت شهور الخطة/));
test('hs-231-empty',()=>assert.throws(()=>run(231,{monthly:'',asof:'2026-11-24',start:'2026-11-01',months:'3',sent:'2026-11-01 | 100'})));
test('hs-353-late',()=>assert.match(J(run(353,{asof:'2026-11-24',items:'غ | 30 | 2026-10-01'})),/غ: حان الموعد \(متأخر 24 يومًا\)/));
test('hs-353-future',()=>assert.match(J(run(353,{asof:'2026-11-24',items:'غ | 30 | 2026-11-20'})),/غ: بعد 26 يومًا/));
test('hs-353-today',()=>assert.match(J(run(353,{asof:'2026-11-24',items:'غ | 10 | 2026-11-14'})),/حان الموعد اليوم/));
test('hs-353-future-date',()=>assert.throws(()=>run(353,{asof:'2026-11-24',items:'غ | 30 | 2026-12-01'})));
test('hs-353-empty',()=>assert.throws(()=>run(353,{asof:'',items:'غ | 30 | 2026-10-01'})));
test('hs-200-days',()=>assert.match(J(run(200,{asof:'2026-11-24',meds:'د | 20 | 1 | 7'})),/د: يكفي 20 يومًا، حتى 2026-12-14\./));
test('hs-200-alert',()=>assert.match(J(run(200,{asof:'2026-11-24',meds:'د | 5 | 1 | 7'})),/حان وقت الشراء/));
test('hs-200-no-dosing',()=>assert.match(J(run(200,{asof:'2026-11-24',meds:'د | 5 | 1 | 7'})),/لا نغيرها ولا ننصح بها/));
test('hs-200-zero-dose',()=>assert.throws(()=>run(200,{asof:'2026-11-24',meds:'د | 5 | 0 | 7'})));
test('hs-200-empty',()=>assert.throws(()=>run(200,{asof:'',meds:'د | 5 | 1 | 7'})));
test('hs-206-pending',()=>assert.match(J(run(206,{filter:'بلا رد',entries:'2026-11-01 | غ | ط | -\n2026-11-10 | ش | س | رد'})),/غ\): ط. بلا رد.*1 ملاحظات بلا رد من 2/s));
test('hs-206-type',()=>assert.ok(!J(run(206,{filter:'ش',entries:'2026-11-01 | غ | ط | -\n2026-11-10 | ش | س | رد'})).includes('(غ)')));
test('hs-206-sorted',()=>assert.match(J(run(206,{filter:'-',entries:'2026-11-10 | ش | س | رد\n2026-11-01 | غ | ط | -'})),/2026-11-01.*2026-11-10/s));
test('hs-206-none',()=>assert.match(J(run(206,{filter:'ز',entries:'2026-11-01 | غ | ط | -'})),/لا ملاحظات بهذا العرض/));
test('hs-206-empty',()=>assert.throws(()=>run(206,{filter:'',entries:'2026-11-01 | غ | ط | -'})));
test('hs-216-late',()=>assert.match(J(run(216,{asof:'2026-11-24',books:'ق | 2026-11-20 | لا | لا'})),/لم يُقرأ، لم يُلخص، متأخر 4 يومًا/));
test('hs-216-done',()=>assert.match(J(run(216,{asof:'2026-11-24',books:'ق | 2026-11-30 | نعم | نعم'})),/ق \(تسليم 2026-11-30\): اكتمل\./));
test('hs-216-partial',()=>assert.match(J(run(216,{asof:'2026-11-24',books:'ق | 2026-11-30 | نعم | لا'})),/قُرئ، لم يُلخص، باقي 6 يومًا/));
test('hs-216-bad-flag',()=>assert.throws(()=>run(216,{asof:'2026-11-24',books:'ق | 2026-11-30 | ربما | لا'})));
test('hs-216-empty',()=>assert.throws(()=>run(216,{asof:'',books:'ق | 2026-11-30 | نعم | لا'})));
test('hs-213-sorted',()=>assert.match(J(run(213,{asof:'2026-11-24',schools:'أ | 2026-12-15 | ش\nب | 2026-11-20 | س'})),/ب: انتهى التقديم منذ 4 يومًا.*أ: باقي 21 يومًا/s));
test('hs-213-today',()=>assert.match(J(run(213,{asof:'2026-11-24',schools:'أ | 2026-11-24 | ش'})),/آخر يوم اليوم/));
test('hs-213-papers',()=>assert.match(J(run(213,{asof:'2026-11-24',schools:'أ | 2026-12-15 | شهادة، صور'})),/الأوراق: شهادة، صور/));
test('hs-213-bad-date',()=>assert.throws(()=>run(213,{asof:'2026-11-24',schools:'أ | قريبا | ش'})));
test('hs-213-empty',()=>assert.throws(()=>run(213,{asof:'',schools:'أ | 2026-12-15 | ش'})));
test('hs-157-reason',()=>assert.match(J(run(157,{reason:'الجامعة',goal:'10000',saved:'4000',withdraw:'500',wait:'3'})),/«الجامعة».*يصبح 3500 \(35%\).*بمقدار 6500.*انتظري 3 أيام/s));
test('hs-157-zero-withdraw',()=>assert.match(J(run(157,{reason:'ر',goal:'100',saved:'50',withdraw:'0',wait:'0'})),/يصبح 50/));
test('hs-157-over-withdraw',()=>assert.throws(()=>run(157,{reason:'ر',goal:'100',saved:'50',withdraw:'60',wait:'3'})));
test('hs-157-long-reason',()=>assert.throws(()=>run(157,{reason:'ر'.repeat(201),goal:'100',saved:'50',withdraw:'10',wait:'3'})));
test('hs-157-empty',()=>assert.throws(()=>run(157,{reason:'',goal:'100',saved:'50',withdraw:'10',wait:'3'})));
test('hs-71-newest-first',()=>assert.match(J(run(71,{events:'2026-10-10 | أ | 8 | م, ف | 4\n2026-11-14 | ب | 12 | ر | 5'})),/2026-11-14 ب.*2026-10-10 أ/s));
test('hs-71-best',()=>assert.match(J(run(71,{events:'2026-10-10 | أ | 8 | م | 4\n2026-11-14 | ب | 12 | ر | 5'})),/أعلى تقييم: ب \(5\).*متوسط تقييماتك 4.5/s));
test('hs-71-no-photos',()=>assert.match(J(run(71,{events:'2026-10-10 | أ | 8 | م | 4'})),/لا صور/));
test('hs-71-bad-rating',()=>assert.throws(()=>run(71,{events:'2026-10-10 | أ | 8 | م | 6'})));
test('hs-71-empty',()=>assert.throws(()=>run(71,{events:''})));
test('hs-x1005-timeline',()=>assert.match(J(run(1005,{leave:'07:30',buffer:'15',sleep:'10',steps:'ل | 10\nف | 15\nأ | 5',prep:'ش'})),/الاستيقاظ 06:45، والنوم 20:45 مساء اليوم السابق.*06:45 إلى 07:00: وقت استيقاظ هادئ.*07:00 إلى 07:10: ل.*07:30: الخروج.*الليلة السابقة: ش/s));
test('hs-x1005-no-prep',()=>assert.ok(!J(run(1005,{leave:'07:30',buffer:'0',sleep:'9',steps:'ل | 10',prep:''})).includes('الليلة السابقة')));
test('hs-x1005-too-early',()=>assert.throws(()=>run(1005,{leave:'00:30',buffer:'15',sleep:'10',steps:'ل | 30',prep:''})));
test('hs-x1005-bad-time',()=>assert.throws(()=>run(1005,{leave:'7:30',buffer:'15',sleep:'10',steps:'ل | 10',prep:''})));
test('hs-x1005-empty',()=>assert.throws(()=>run(1005,{leave:'',buffer:'15',sleep:'10',steps:'ل | 10',prep:''})));
test('hs-158-saving',()=>assert.match(J(run(158,{baseline:'700',meals:'1 | ف | 20\n2 | ع | 30'})),/اليوم 1: ف بـ20 \(وفر 80\).*2 أيام: صرفتِ 50 مقابل 200 معتادة، وفرتِ 150/s));
test('hs-158-over',()=>assert.match(J(run(158,{baseline:'70',meals:'1 | ف | 30'})),/زيادة 20.*زدتِ 20/s));
test('hs-158-zero-cost',()=>assert.match(J(run(158,{baseline:'700',meals:'1 | ف | 0'})),/وفر 100/));
test('hs-158-bad-baseline',()=>assert.throws(()=>run(158,{baseline:'0',meals:'1 | ف | 0'})));
test('hs-158-empty',()=>assert.throws(()=>run(158,{baseline:'',meals:'1 | ف | 0'})));
test('hs-186-due',()=>assert.match(J(run(186,{asof:'2026-11-24',items:'ن | 2026-01-10 | 12\nأ | 2026-06-01 | 6'})),/أ: الموعد التالي 2026-12-01، بعد 7 يومًا.*ن: الموعد التالي 2027-01-10/s));
test('hs-186-late',()=>assert.match(J(run(186,{asof:'2026-11-24',items:'ن | 2025-01-10 | 6'})),/متأخر \d+ يومًا/));
test('hs-186-no-intervals',()=>assert.match(J(run(186,{asof:'2026-11-24',items:'ن | 2026-01-10 | 12'})),/لا نحدد فترات/));
test('hs-186-future',()=>assert.throws(()=>run(186,{asof:'2026-11-24',items:'ن | 2026-12-10 | 12'})));
test('hs-186-empty',()=>assert.throws(()=>run(186,{asof:'',items:'ن | 2026-01-10 | 12'})));
test('hs-315-water',()=>assert.match(J(run(315,{asof:'2026-11-24',plants:'ن | 2026-11-01 | 2 | 2026-11-23'})),/عمرها 23 يومًا.*السقي بعد 1 يومًا \(2026-11-25\)/s));
test('hs-315-late',()=>assert.match(J(run(315,{asof:'2026-11-24',plants:'ب | 2026-11-10 | 3 | 2026-11-20'})),/السقي متأخر 1 يومًا/));
test('hs-315-today',()=>assert.match(J(run(315,{asof:'2026-11-24',plants:'ب | 2026-11-10 | 2 | 2026-11-22'})),/السقي اليوم/));
test('hs-315-watered-before-planting',()=>assert.throws(()=>run(315,{asof:'2026-11-24',plants:'ب | 2026-11-10 | 2 | 2026-11-01'})));
test('hs-315-empty',()=>assert.throws(()=>run(315,{asof:'',plants:'ب | 2026-11-10 | 2 | 2026-11-12'})));
test('hs-317-rotate',()=>assert.match(J(run(317,{start:'2026-12-04',weeks:'3',visits:'ج | غ\nخ | ك'})),/الأسبوع 1 \(2026-12-04\): ج، غ.*الأسبوع 2 \(2026-12-11\): خ، ك.*الأسبوع 3 \(2026-12-18\): ج/s));
test('hs-317-not-confirmed',()=>assert.match(J(run(317,{start:'2026-12-04',weeks:'1',visits:'ج | غ'})),/ليست مواعيد مؤكدة/));
test('hs-317-too-many-weeks',()=>assert.throws(()=>run(317,{start:'2026-12-04',weeks:'53',visits:'ج | غ'})));
test('hs-317-cols',()=>assert.throws(()=>run(317,{start:'2026-12-04',weeks:'2',visits:'ج'})));
test('hs-317-empty',()=>assert.throws(()=>run(317,{start:'',weeks:'2',visits:'ج | غ'})));
test('hs-356-split',()=>assert.match(J(run(356,{before:'60',after:'45',tasks:'س | 20 | قبل\nط | 30 | بعد'})),/قبل الإفطار \(س 20د\): باقي 40د.*بعد الإفطار \(ط 30د\): باقي 15د.*كل المهام اتسعت/s));
test('hs-356-any',()=>assert.match(J(run(356,{before:'60',after:'10',tasks:'أ | 20 | أي'})),/قبل الإفطار \(أ 20د\)/));
test('hs-356-overflow',()=>assert.match(J(run(356,{before:'10',after:'10',tasks:'أ | 20 | أي'})),/لا يتسع: أ/));
test('hs-356-bad-slot',()=>assert.throws(()=>run(356,{before:'10',after:'10',tasks:'أ | 20 | ظهر'})));
test('hs-356-empty',()=>assert.throws(()=>run(356,{before:'',after:'10',tasks:'أ | 20 | أي'})));
test('hs-373-group',()=>assert.match(J(run(373,{items:'ج | تبرع\nت | تبرع\nم | تدوير'})),/تبرع \(2\): ج، ت.*إعادة استخدام \(0\): لا شيء.*تدوير \(1\): م/s));
test('hs-373-bad',()=>assert.throws(()=>run(373,{items:'ج | بيع'})));
test('hs-373-cols',()=>assert.throws(()=>run(373,{items:'ج'})));
test('hs-373-limit',()=>assert.throws(()=>run(373,{items:Array.from({length:201},(_,i)=>`ق${i} | تبرع`).join('\n')})));
test('hs-373-empty',()=>assert.throws(()=>run(373,{items:''})));
test('hs-397-fit',()=>assert.match(J(run(397,{budget:'10000',items:'د | 6000 | 1\nم | 3000 | 1\nس | 2000 | 2'})),/م: 3000، المجموع 3000.*د: 6000، المجموع 9000.*المصروف 9000 من 10000.*مؤجل: س \(2000\)/s));
test('hs-397-priority-first',()=>assert.match(J(run(397,{budget:'100',items:'أ | 50 | 2\nب | 80 | 1'})),/ب: 80.*مؤجل: أ \(50\)/s));
test('hs-397-zero-budget',()=>assert.match(J(run(397,{budget:'0',items:'أ | 50 | 1'})),/المصروف 0 من 0.*مؤجل: أ/s));
test('hs-397-bad-priority',()=>assert.throws(()=>run(397,{budget:'100',items:'أ | 50 | 4'})));
test('hs-397-empty',()=>assert.throws(()=>run(397,{budget:'',items:'أ | 50 | 1'})));
test('hs-396-loss',()=>assert.match(J(run(396,{items:'ك | 500 | 300 | 10'})),/الصافي 270 بعد عمولة 10%، أقل من الشراء بـ230/));
test('hs-396-gain',()=>assert.match(J(run(396,{items:'م | 400 | 450 | 5'})),/فرق لصالحك 27.5.*المجموع: \+27.5/s));
test('hs-396-no-pricing',()=>assert.match(J(run(396,{items:'م | 400 | 450 | 5'})),/لا نسعّر/));
test('hs-396-high-fee',()=>assert.throws(()=>run(396,{items:'م | 400 | 450 | 60'})));
test('hs-396-empty',()=>assert.throws(()=>run(396,{items:''})));
test('hs-350-short',()=>assert.match(J(run(350,{items:'ص | 1 | 3\nخ | 2 | 1'})),/ص: عندك 1 والأقل 3، اشتري 2.*1 أصناف ناقصة من 2/s));
test('hs-350-none',()=>assert.match(J(run(350,{items:'خ | 2 | 1'})),/لا نواقص/));
test('hs-350-equal',()=>assert.match(J(run(350,{items:'خ | 1 | 1'})),/لا نواقص/));
test('hs-350-neg',()=>assert.throws(()=>run(350,{items:'خ | -1 | 1'})));
test('hs-350-empty',()=>assert.throws(()=>run(350,{items:''})));
test('hs-2-match',()=>assert.match(J(run(2,{pantry:'أرز, عدس, بصل',dishes:'ك | أرز, عدس, مكرونة, بصل\nع | عدس, بصل'})),/ع: كل مكوناتها موجودة.*ك: ينقصها مكرونة/s));
test('hs-2-limit-three',()=>assert.equal(run(2,{pantry:'أ',dishes:'1 | أ\n2 | أ\n3 | أ\n4 | أ'}).length,4));
test('hs-2-none',()=>assert.match(J(run(2,{pantry:'أ',dishes:'ك | ب, ج'})),/لا أكلة في قايمتك/));
test('hs-2-no-invention',()=>assert.match(J(run(2,{pantry:'أ',dishes:'ك | أ'})),/لا نخترع وصفات/));
test('hs-2-empty',()=>assert.throws(()=>run(2,{pantry:'',dishes:'ك | أ'})));
test('hs-x1006-per-hour',()=>assert.match(J(run(1006,{bills:'ي | 10 | 560',base:'260',planned:'5'})),/زيادة 300 عن الأساس، 1 لكل ساعة تكييف.*متوسط 1 لكل ساعة/s));
test('hs-x1006-estimate',()=>assert.match(J(run(1006,{bills:'ي | 10 | 560',base:'260',planned:'5'})),/تقدير 410 \(الأساس 260\)/));
test('hs-x1006-below-base',()=>assert.throws(()=>run(1006,{bills:'ي | 10 | 200',base:'260',planned:'5'})));
test('hs-x1006-zero-hours',()=>assert.throws(()=>run(1006,{bills:'ي | 0 | 300',base:'260',planned:'5'})));
test('hs-x1006-empty',()=>assert.throws(()=>run(1006,{bills:'',base:'260',planned:'5'})));
test('hs-162-wrap-midnight',()=>assert.match(J(run(162,{log:'2026-11-20 | 22:00 | 06:00'})),/المدة 8 س 0 د/));
test('hs-162-stats',()=>assert.match(J(run(162,{log:'2026-11-20 | 20:00 | 06:00\n2026-11-21 | 21:00 | 06:00'})),/المتوسط 9 س 30 د، الأطول 10 س 0 د \(2026-11-20\)، الأقصر 9 س 0 د/));
test('hs-162-bad-time',()=>assert.throws(()=>run(162,{log:'2026-11-20 | 25:00 | 06:00'})));
test('hs-162-bad-date',()=>assert.throws(()=>run(162,{log:'غدا | 20:00 | 06:00'})));
test('hs-162-empty',()=>assert.throws(()=>run(162,{log:''})));
test('hs-173-slots',()=>assert.match(J(run(173,{ws:'08:00',we:'16:00',gap:'180',len:'20'})),/جلسة 1: 11:00 حتى 11:20.*جلسة 2: 14:00 حتى 14:20.*2 جلسة/s));
test('hs-173-none',()=>assert.match(J(run(173,{ws:'08:00',we:'09:00',gap:'180',len:'20'})),/لا جلسة تتسع/));
test('hs-173-len-over-gap',()=>assert.throws(()=>run(173,{ws:'08:00',we:'16:00',gap:'30',len:'30'})));
test('hs-173-end-before',()=>assert.throws(()=>run(173,{ws:'16:00',we:'08:00',gap:'180',len:'20'})));
test('hs-173-empty',()=>assert.throws(()=>run(173,{ws:'',we:'16:00',gap:'180',len:'20'})));
test('hs-185-gaps',()=>assert.match(J(run(185,{log:'نزلة | 2026-01-01\nنزلة | 2026-01-11\nنزلة | 2026-01-31'})),/نزلة: 3 مرة.*الفواصل بالأيام: 10، 20 \(المتوسط 15\)/s));
test('hs-185-unsorted',()=>assert.match(J(run(185,{log:'ح | 2026-03-01\nح | 2026-01-01'})),/من 2026-01-01 إلى 2026-03-01/));
test('hs-185-no-diagnosis',()=>assert.match(J(run(185,{log:'ح | 2026-03-01'})),/لا تشخيص/));
test('hs-185-bad-date',()=>assert.throws(()=>run(185,{log:'ح | 2026-13-45'})));
test('hs-185-empty',()=>assert.throws(()=>run(185,{log:''})));
test('hs-179-tally',()=>assert.match(J(run(179,{log:'03:00 | جوع | رضاعة\n04:00 | جوع | رضاعة\n05:00 | نوم | حضن'})),/قبل البكاء: جوع 2، نوم 1.*ما هدّأ: رضاعة 2، حضن 1.*3 تسجيلة/s));
test('hs-179-bad-time',()=>assert.throws(()=>run(179,{log:'3 | جوع | رضاعة'})));
test('hs-179-no-claim',()=>assert.match(J(run(179,{log:'03:00 | جوع | رضاعة'})),/لا نترجم البكاء/));
test('hs-179-wrong-cols',()=>assert.throws(()=>run(179,{log:'03:00 | جوع'})));
test('hs-179-empty',()=>assert.throws(()=>run(179,{log:''})));
test('hs-195-card',()=>assert.match(J(run(195,{who:'نور',complaint:'كحة',since:'يومين',meds:'أ\nب',tests:''})),/الأدوية الحالية: أ؛ ب.*لا شيء مسجل/s));
test('hs-195-optional',()=>assert.match(J(run(195,{who:'نور',complaint:'كحة',since:'يومين'})),/لا شيء مسجل/));
test('hs-195-missing-complaint',()=>assert.throws(()=>run(195,{who:'نور',complaint:'',since:'يومين'})));
test('hs-195-missing-since',()=>assert.throws(()=>run(195,{who:'نور',complaint:'كحة',since:''})));
test('hs-195-empty',()=>assert.throws(()=>run(195,{who:'',complaint:'كحة',since:'يومين'})));
test('hs-197-diff',()=>assert.match(J(run(197,{rows:'2026-09-01 | ه | 12\n2026-03-01 | ه | 10'})),/2026-03-01: 10\n.*2026-09-01: 12، الفرق عن السابق 2/s));
test('hs-197-text-no-diff',()=>assert.doesNotMatch(J(run(197,{rows:'2026-03-01 | ب | سليمة\n2026-09-01 | ب | سليمة'})),/الفرق/));
test('hs-197-no-judgement',()=>assert.match(J(run(197,{rows:'2026-03-01 | ه | 10'})),/لا نقول إن رقمًا طبيعي/));
test('hs-197-bad-date',()=>assert.throws(()=>run(197,{rows:'x | ه | 10'})));
test('hs-197-empty',()=>assert.throws(()=>run(197,{rows:''})));
test('hs-194-due',()=>assert.match(J(run(194,{asof:'2026-11-24',start:'2026-12-15',items:'أ | 14 | لا'})),/موعدك 2026-12-01، بعد 7 يومًا/));
test('hs-194-late',()=>assert.match(J(run(194,{asof:'2026-12-10',start:'2026-12-15',items:'أ | 14 | لا'})),/متأخر 9 يومًا/));
test('hs-194-done',()=>assert.match(J(run(194,{asof:'2026-11-24',start:'2026-12-15',items:'أ | 14 | نعم'})),/تم 1 من 1/));
test('hs-194-bad-flag',()=>assert.throws(()=>run(194,{asof:'2026-11-24',start:'2026-12-15',items:'أ | 14 | ربما'})));
test('hs-194-empty',()=>assert.throws(()=>run(194,{asof:'',start:'2026-12-15',items:'أ | 14 | لا'})));
test('hs-187-days',()=>assert.match(J(run(187,{asof:'2026-11-24',ev:'ي | سقطت سن | 2026-11-14'})),/آخر تسجيل قبل 10 يومًا/));
test('hs-187-groups',()=>assert.match(J(run(187,{asof:'2026-11-24',ev:'ي | أ | 2026-11-14\nم | ب | 2026-11-20\nي | ج | 2026-11-01'})),/ي: ج 2026-11-01، أ 2026-11-14.*م: ب/s));
test('hs-187-future',()=>assert.throws(()=>run(187,{asof:'2026-11-24',ev:'ي | أ | 2026-12-14'})));
test('hs-187-no-schedule',()=>assert.match(J(run(187,{asof:'2026-11-24',ev:'ي | أ | 2026-11-14'})),/لا نذكر جداول تبديل/));
test('hs-187-empty',()=>assert.throws(()=>run(187,{asof:'2026-11-24',ev:''})));
test('hs-282-rank',()=>assert.match(J(run(282,{criteria:'أ, ب',ch:'ق1 | أ\nق2 | أ, ب'})),/ق2: 2 من 2، كل المعايير.*ق1: 1 من 2، ينقصها: ب.*1 قناة حققت/s));
test('hs-282-ignores-unknown',()=>assert.match(J(run(282,{criteria:'أ',ch:'ق | أ, زائد'})),/1 من 1/));
test('hs-282-no-criteria',()=>assert.throws(()=>run(282,{criteria:'',ch:'ق | أ'})));
test('hs-282-no-judgement',()=>assert.match(J(run(282,{criteria:'أ',ch:'ق | أ'})),/لا نحكم على أي قناة/));
test('hs-282-empty',()=>assert.throws(()=>run(282,{criteria:'أ',ch:''})));
test('hs-38-never-first',()=>assert.match(J(run(38,{asof:'2026-11-24',dishes:'أ | 2026-01-01\nب | لا'})),/ب: لم تُطبخ بعد.*أ: آخر مرة قبل 327 يومًا/s));
test('hs-38-top-three',()=>assert.equal(run(38,{asof:'2026-11-24',dishes:'أ | 2026-01-01\nب | 2026-02-01\nج | 2026-03-01\nد | 2026-04-01'}).length,5));
test('hs-38-future',()=>assert.throws(()=>run(38,{asof:'2026-11-24',dishes:'أ | 2027-01-01'})));
test('hs-38-no-recipes',()=>assert.match(J(run(38,{asof:'2026-11-24',dishes:'أ | لا'})),/لا نضيف أكلات ولا طرق عمل/));
test('hs-38-empty',()=>assert.throws(()=>run(38,{asof:'2026-11-24',dishes:''})));
test('hs-x1007-oldest-first',()=>assert.match(J(run(1007,{asof:'2026-11-24',items:'ب | خضار | 2026-11-10 | 1\nأ | لحمة | 2026-09-01 | 2'})),/أ \(لحمة\): 2، من 2026-09-01، قبل 84 يومًا.*ب \(خضار\)/s));
test('hs-x1007-category-sum',()=>assert.match(J(run(1007,{asof:'2026-11-24',items:'أ | ل | 2026-09-01 | 2\nب | ل | 2026-09-02 | 3'})),/حسب الفئة: ل 5/));
test('hs-x1007-future',()=>assert.throws(()=>run(1007,{asof:'2026-11-24',items:'أ | ل | 2027-01-01 | 1'})));
test('hs-x1007-negative',()=>assert.throws(()=>run(1007,{asof:'2026-11-24',items:'أ | ل | 2026-09-01 | -1'})));
test('hs-x1007-empty',()=>assert.throws(()=>run(1007,{asof:'',items:'أ | ل | 2026-09-01 | 1'})));
test('hs-x1008-left',()=>assert.match(J(run(1008,{budget:'1000',items:'ي | ش | 0\nي | ك | 250'})),/ي: صرفتِ 250، باقي 750.*ش \(من العام الماضي\)/s));
test('hs-x1008-over',()=>assert.match(J(run(1008,{budget:'500',items:'م | ح | 600'})),/تجاوزتِ بـ100/));
test('hs-x1008-total',()=>assert.match(J(run(1008,{budget:'1000',items:'ي | ش | 100\nم | ك | 200'})),/2 أطفال، الإجمالي 300/));
test('hs-x1008-negative',()=>assert.throws(()=>run(1008,{budget:'1000',items:'ي | ش | -5'})));
test('hs-x1008-empty',()=>assert.throws(()=>run(1008,{budget:'',items:'ي | ش | 5'})));
test('hs-422-overdue',()=>assert.match(J(run(422,{asof:'2026-11-24',bills:'ك | 2026-11-20 | 100 | لا'})),/متأخرة 4 يومًا/));
test('hs-422-sorted-total',()=>assert.match(J(run(422,{asof:'2026-11-24',bills:'ب | 2026-12-01 | 50 | لا\nأ | 2026-11-25 | 100 | لا\nج | 2026-11-26 | 70 | نعم'})),/أ: 100.*ب: 50.*غير مدفوع 2 بإجمالي 150، ومدفوع 1/s));
test('hs-422-all-paid',()=>assert.match(J(run(422,{asof:'2026-11-24',bills:'أ | 2026-11-25 | 100 | نعم'})),/لا فواتير غير مدفوعة/));
test('hs-422-bad-flag',()=>assert.throws(()=>run(422,{asof:'2026-11-24',bills:'أ | 2026-11-25 | 100 | ربما'})));
test('hs-422-empty',()=>assert.throws(()=>run(422,{asof:'',bills:'أ | 2026-11-25 | 100 | لا'})));
test('hs-435-months',()=>assert.match(J(run(435,{rows:'2026-10-03 | ك | 100 | 1\n2026-10-20 | م | 50 | 2\n2026-11-01 | ك | 10 | 3'})),/2026-10: 2 إيصال، 150.*2026-11: 1 إيصال، 10.*الإجمالي 160/s));
test('hs-435-sorted',()=>assert.match(J(run(435,{rows:'2026-11-01 | ب | 10 | 3\n2026-10-03 | أ | 100 | 1'})),/2026-10-03 أ.*2026-11-01 ب/s));
test('hs-435-negative',()=>assert.throws(()=>run(435,{rows:'2026-10-03 | أ | -1 | 1'})));
test('hs-435-bad-date',()=>assert.throws(()=>run(435,{rows:'x | أ | 1 | 1'})));
test('hs-435-empty',()=>assert.throws(()=>run(435,{rows:''})));
test('hs-443-expired',()=>assert.match(J(run(443,{asof:'2026-11-24',lead:'30',meds:'أ | 2026-11-14'})),/التاريخ مضى منذ 10 يومًا/));
test('hs-443-soon',()=>assert.match(J(run(443,{asof:'2026-11-24',lead:'30',meds:'أ | 2026-12-04\nب | 2027-12-04'})),/بعد 10 يومًا \(داخل التنبيه\).*مضى تاريخها 0، داخل التنبيه 1، من 2/s));
test('hs-443-no-ruling',()=>assert.match(J(run(443,{asof:'2026-11-24',lead:'30',meds:'أ | 2026-12-04'})),/لا نحكم على صلاحية الاستخدام/));
test('hs-443-bad-date',()=>assert.throws(()=>run(443,{asof:'2026-11-24',lead:'30',meds:'أ | x'})));
test('hs-443-empty',()=>assert.throws(()=>run(443,{asof:'',lead:'30',meds:'أ | 2026-12-04'})));
test('hs-447-days',()=>assert.match(J(run(447,{asof:'2026-11-24',lead:'7',items:'ش | 20 | 4'})),/يكفي 5 يومًا \(حتى 2026-11-29\)، اشتري قبل ذلك/));
test('hs-447-order',()=>assert.match(J(run(447,{asof:'2026-11-24',lead:'7',items:'أ | 100 | 1\nب | 10 | 1'})),/ب: يكفي 10.*أ: يكفي 100/s));
test('hs-447-zero-use',()=>assert.throws(()=>run(447,{asof:'2026-11-24',lead:'7',items:'أ | 10 | 0'})));
test('hs-447-negative',()=>assert.throws(()=>run(447,{asof:'2026-11-24',lead:'7',items:'أ | -1 | 1'})));
test('hs-447-empty',()=>assert.throws(()=>run(447,{asof:'2026-11-24',lead:'7',items:''})));
test('hs-458-monthly',()=>assert.match(J(run(458,{meds:'أ | 100 | 20\nب | 30 | 30'})),/أ: 150 في الشهر.*ب: 30 في الشهر.*الإجمالي الشهري 180/s));
test('hs-458-zero-price',()=>assert.match(J(run(458,{meds:'أ | 0 | 30'})),/الإجمالي الشهري 0/));
test('hs-458-zero-days',()=>assert.throws(()=>run(458,{meds:'أ | 10 | 0'})));
test('hs-458-negative',()=>assert.throws(()=>run(458,{meds:'أ | -10 | 30'})));
test('hs-458-empty',()=>assert.throws(()=>run(458,{meds:''})));
test('hs-462-balanced',()=>assert.match(J(run(462,{start:'2026-12-04',weeks:'4',sibs:'أ |\nب |'})),/عدد الزيارات: أ 2، ب 2/));
test('hs-462-unavailable',()=>assert.match(J(run(462,{start:'2026-12-04',weeks:'2',sibs:'أ | 1\nب |'})),/الأسبوع 1 \(2026-12-04\): ب/));
test('hs-462-nobody',()=>assert.match(J(run(462,{start:'2026-12-04',weeks:'1',sibs:'أ | 1\nب | 1'})),/لا أحد متاح/));
test('hs-462-one-sibling',()=>assert.throws(()=>run(462,{start:'2026-12-04',weeks:'2',sibs:'أ |'})));
test('hs-462-empty',()=>assert.throws(()=>run(462,{start:'',weeks:'2',sibs:'أ |\nب |'})));
test('hs-418-card',()=>assert.match(J(run(418,{title:'أرقام',rows:'أ | 0100\nب | +2011'})),/بطاقة للتعليق: أرقام.*أ: 0100.*ب: \+2011/s));
test('hs-418-bad-phone',()=>assert.throws(()=>run(418,{title:'أرقام',rows:'أ | abc'})));
test('hs-418-no-title',()=>assert.throws(()=>run(418,{title:'',rows:'أ | 0100'})));
test('hs-418-no-rows',()=>assert.throws(()=>run(418,{title:'أرقام',rows:''})));
test('hs-418-review-note',()=>assert.match(J(run(418,{title:'أرقام',rows:'أ | 0100'})),/راجعيها قبل الطباعة/));
test('hs-445-verbatim',()=>assert.match(J(run(445,{meds:'ب | كما كتب الطبيب | 20:00, 08:00'})),/ب: كما كتب الطبيب \| 08:00، 20:00/));
test('hs-445-sorted',()=>assert.match(J(run(445,{meds:'ج | أ | 08:00\nأ | ب | 09:00'})),/أ: ب.*ج: أ/s));
test('hs-445-bad-time',()=>assert.throws(()=>run(445,{meds:'أ | ب | 8am'})));
test('hs-445-no-advice',()=>assert.match(J(run(445,{meds:'أ | ب | 08:00'})),/لا نغير جرعة ولا ننصح/));
test('hs-445-empty',()=>assert.throws(()=>run(445,{meds:''})));
test('hs-460-every-day',()=>assert.equal(run(460,{meds:'أ | ق | 08:00 | كل يوم'}).filter(l=>/08:00 أ/.test(l)).length,7));
test('hs-460-some-days',()=>assert.match(J(run(460,{meds:'ب | ن | 12:00 | 1, 4'})),/السبت: 12:00 ب.*الأحد: لا شيء.*الثلاثاء: 12:00 ب/s));
test('hs-460-bad-day',()=>assert.throws(()=>run(460,{meds:'أ | ق | 08:00 | 9'})));
test('hs-460-bad-time',()=>assert.throws(()=>run(460,{meds:'أ | ق | 25:00 | كل يوم'})));
test('hs-460-empty',()=>assert.throws(()=>run(460,{meds:''})));
test('hs-450-next',()=>assert.match(J(run(450,{asof:'2026-11-24',items:'س | 2026-08-24 | 6 | صيام'})),/الموعد 2027-02-24، بعد 92 يومًا، التجهيز: صيام/));
test('hs-450-late',()=>assert.match(J(run(450,{asof:'2026-11-24',items:'س | 2026-01-01 | 3 | ص'})),/الموعد 2026-04-01، متأخر 237 يومًا/));
test('hs-450-future',()=>assert.throws(()=>run(450,{asof:'2026-11-24',items:'س | 2027-01-01 | 3 | ص'})));
test('hs-450-no-prep',()=>assert.throws(()=>run(450,{asof:'2026-11-24',items:'س | 2026-01-01 | 3'})));
test('hs-450-empty',()=>assert.throws(()=>run(450,{asof:'',items:'س | 2026-01-01 | 3 | ص'})));
test('hs-464-group',()=>assert.match(J(run(464,{rows:'أ | دواء | 2026-10-01 | س\nأ | تحليل | 2026-09-01 | ص\nب | ملاحظة | 2026-11-01 | ع'})),/أ \(2\):.*دواء: 2026-10-01 س.*تحليل: 2026-09-01 ص.*ب \(1\)/s));
test('hs-464-sorted',()=>assert.match(J(run(464,{rows:'أ | دواء | 2026-10-01 | ب\nأ | دواء | 2026-01-01 | أ'})),/2026-01-01 أ؛ 2026-10-01 ب/));
test('hs-464-bad-type',()=>assert.throws(()=>run(464,{rows:'أ | حالة | 2026-10-01 | ب'})));
test('hs-464-bad-date',()=>assert.throws(()=>run(464,{rows:'أ | دواء | x | ب'})));
test('hs-464-empty',()=>assert.throws(()=>run(464,{rows:''})));
test('hs-453-groups',()=>assert.match(J(run(453,{rows:'أ | بعد الأكل | ق\nب | قبل الأكل | ن'})),/قبل الأكل: ب \(ن\).*بعد الأكل: أ \(ق\).*2 دواء/s));
test('hs-453-bad-timing',()=>assert.throws(()=>run(453,{rows:'أ | أحيانًا | ق'})));
test('hs-453-no-add',()=>assert.match(J(run(453,{rows:'أ | مع الأكل | ق'})),/لا نغير ولا نضيف/));
test('hs-453-missing-col',()=>assert.throws(()=>run(453,{rows:'أ | مع الأكل'})));
test('hs-453-empty',()=>assert.throws(()=>run(453,{rows:''})));
test('hs-454-by-patient',()=>assert.match(J(run(454,{rows:'2026-09-01 | د1 | أ | ص1\n2026-08-01 | د2 | أ | ص2\n2026-07-01 | د1 | ب | ص3'})),/ب \(1\):.*أ \(2\):\n  2026-08-01 د2.*2026-09-01 د1.*د1 2، د2 1/s));
test('hs-454-no-read',()=>assert.match(J(run(454,{rows:'2026-09-01 | د1 | أ | ص1'})),/لا نقرأ الصور/));
test('hs-454-bad-date',()=>assert.throws(()=>run(454,{rows:'x | د | أ | ص'})));
test('hs-454-cols',()=>assert.throws(()=>run(454,{rows:'2026-09-01 | د | أ'})));
test('hs-454-empty',()=>assert.throws(()=>run(454,{rows:''})));
test('hs-455-course',()=>assert.match(J(run(455,{start:'2026-11-24',rows:'ق | 3 | 7 | 08:00, 14:00, 20:00'})),/من 2026-11-24 إلى 2026-11-30، 21 مرة/));
test('hs-455-one-day',()=>assert.match(J(run(455,{start:'2026-11-24',rows:'ق | 1 | 1 | 08:00'})),/إلى 2026-11-24، 1 مرة/));
test('hs-455-count-mismatch',()=>assert.throws(()=>run(455,{start:'2026-11-24',rows:'ق | 3 | 7 | 08:00, 14:00'})));
test('hs-455-bad-time',()=>assert.throws(()=>run(455,{start:'2026-11-24',rows:'ق | 1 | 7 | 8'})));
test('hs-455-empty',()=>assert.throws(()=>run(455,{start:'',rows:'ق | 1 | 7 | 08:00'})));
test('hs-409-this-month',()=>assert.match(J(run(409,{asof:'2026-11-24',rows:'س | 11 | لا'})),/س: هذا الشهر، آخر مرة لم تسجل/));
test('hs-409-next-year',()=>assert.match(J(run(409,{asof:'2026-11-24',rows:'ت | 5 | 2026-05-02'})),/مايو 2027.*آخر مرة 2026-05-02/));
test('hs-409-same-year',()=>assert.match(J(run(409,{asof:'2026-11-24',rows:'ت | 12 | لا'})),/ديسمبر 2026 \(بعد 7 يومًا\)/));
test('hs-409-bad-month',()=>assert.throws(()=>run(409,{asof:'2026-11-24',rows:'ت | 13 | لا'})));
test('hs-409-empty',()=>assert.throws(()=>run(409,{asof:'',rows:'ت | 5 | لا'})));
test('hs-461-board',()=>assert.match(J(run(461,{asof:'2026-11-24',rows:'أ | 2026-11-10 | 2026-12-01 | ش'})),/آخر زيارة قبل 14 يومًا.*الدكتور بعد 7 يومًا.*الاحتياج: ش/s));
test('hs-461-no-appt',()=>assert.match(J(run(461,{asof:'2026-11-24',rows:'أ | 2026-11-10 | لا | ش'})),/لا موعد دكتور مسجل/));
test('hs-461-past-appt',()=>assert.throws(()=>run(461,{asof:'2026-11-24',rows:'أ | 2026-11-10 | 2026-11-01 | ش'})));
test('hs-461-future-visit',()=>assert.throws(()=>run(461,{asof:'2026-11-24',rows:'أ | 2026-12-10 | لا | ش'})));
test('hs-461-empty',()=>assert.throws(()=>run(461,{asof:'2026-11-24',rows:''})));
test('hs-470-due',()=>assert.match(J(run(470,{asof:'2026-11-24',rows:'خ | 3 | 2026-11-20'})),/خ: متأخر 1 يومًا \(2026-11-23\).*1 من 1 حان/s));
test('hs-470-order',()=>assert.match(J(run(470,{asof:'2026-11-24',rows:'أ | 30 | 2026-11-24\nب | 1 | 2026-11-24'})),/ب: بعد 1.*أ: بعد 30/s));
test('hs-470-today',()=>assert.match(J(run(470,{asof:'2026-11-24',rows:'أ | 2 | 2026-11-22'})),/أ: اليوم/));
test('hs-470-zero-days',()=>assert.throws(()=>run(470,{asof:'2026-11-24',rows:'أ | 0 | 2026-11-22'})));
test('hs-470-empty',()=>assert.throws(()=>run(470,{asof:'2026-11-24',rows:''})));
test('hs-471-counts',()=>assert.match(J(run(471,{rows:'2026-11-10 | ن | ب\n2026-11-01 | ن | أ\n2026-11-15 | ت | ج'})),/2026-11-01 ن: أ\n2026-11-10 ن: ب.*ن 2، ت 1.*من 2026-11-01 إلى 2026-11-15/s));
test('hs-471-no-diagnosis',()=>assert.match(J(run(471,{rows:'2026-11-10 | ن | ب'})),/لا نفسر ولا نشخص/));
test('hs-471-bad-date',()=>assert.throws(()=>run(471,{rows:'x | ن | ب'})));
test('hs-471-cols',()=>assert.throws(()=>run(471,{rows:'2026-11-10 | ن'})));
test('hs-471-empty',()=>assert.throws(()=>run(471,{rows:''})));
test('hs-441-per-person',()=>assert.match(J(run(441,{rows:'أ | د1 | ق | 20:00, 08:00\nب | د2 | ن | 12:00'})),/أ: 08:00 د1 \(ق\)، 20:00 د1 \(ق\).*ب: 12:00 د2 \(ن\)/s));
test('hs-441-merge-same-person',()=>assert.match(J(run(441,{rows:'أ | د1 | ق | 09:00\nأ | د2 | ن | 08:00'})),/أ: 08:00 د2 \(ن\)، 09:00 د1 \(ق\)/));
test('hs-441-bad-time',()=>assert.throws(()=>run(441,{rows:'أ | د1 | ق | 9'})));
test('hs-441-no-advice',()=>assert.match(J(run(441,{rows:'أ | د1 | ق | 09:00'})),/لا نغير جرعة ولا ننصح/));
test('hs-441-empty',()=>assert.throws(()=>run(441,{rows:''})));
test('hs-456-split',()=>assert.match(J(run(456,{rows:'ف | لا |\nد | نعم | استمري'})),/لم تسألي عنها \(1\): ف.*سألتِ عنها \(1\): د \(رد الطبيب كما سمعتِه: استمري\)/s));
test('hs-456-two-cols',()=>assert.match(J(run(456,{rows:'ف | نعم'})),/سألتِ عنها \(1\): ف\./));
test('hs-456-bad-flag',()=>assert.throws(()=>run(456,{rows:'ف | ربما'})));
test('hs-456-no-decision',()=>assert.match(J(run(456,{rows:'ف | لا'})),/لا نقرر ما يحتاج استشارة/));
test('hs-456-empty',()=>assert.throws(()=>run(456,{rows:''})));
test('hs-x1009-income-ratio',()=>assert.match(J(run(1009,{inc:'أ | 4000\nب | 6000',mode:'بنسبة الدخل',pct:'',exp:'إيجار | 1000'})),/أ: 40% = 400.*ب: 60% = 600/s));
test('hs-x1009-equal',()=>assert.match(J(run(1009,{inc:'أ | 4000\nب | 6000',mode:'بالتساوي',pct:'',exp:'إيجار | 1000'})),/أ: 50% = 500.*10% من دخله|أ: 50% = 500.*ب: 50% = 500/s));
test('hs-x1009-custom',()=>assert.match(J(run(1009,{inc:'أ | 4000\nب | 6000',mode:'نسب تحددينها',pct:'أ | 30\nب | 70',exp:'إيجار | 1000'})),/أ: 30% = 300.*ب: 70% = 700/s));
test('hs-x1009-bad-sum',()=>assert.throws(()=>run(1009,{inc:'أ | 4000\nب | 6000',mode:'نسب تحددينها',pct:'أ | 30\nب | 60',exp:'إيجار | 1000'})));
test('hs-x1009-bad-mode',()=>assert.throws(()=>run(1009,{inc:'أ | 4000\nب | 6000',mode:'عشوائي',pct:'',exp:'إيجار | 1000'})));
test('hs-x1009-zero-income-total',()=>assert.throws(()=>run(1009,{inc:'أ | 0\nب | 0',mode:'بنسبة الدخل',pct:'',exp:'إيجار | 1000'})));
test('hs-x1009-empty',()=>assert.throws(()=>run(1009,{inc:'',mode:'بالتساوي',pct:'',exp:'إيجار | 1000'})));
test('hs-x1010-counts',()=>assert.match(J(run(1010,{log:'2026-11-20 | 08:30 | أ | صداع\n2026-11-21 | 21:00 | أ | تعب\n2026-11-22 | 14:00 | ب | مغص'})),/أ: 2 مرة، آخرها 2026-11-21 21:00؛ الأسباب: صداع، تعب.*ب: 1 مرة.*3 تسجيلة/s));
test('hs-x1010-last-by-time',()=>assert.match(J(run(1010,{log:'2026-11-21 | 21:00 | أ | ص\n2026-11-21 | 08:00 | أ | ص'})),/آخرها 2026-11-21 21:00/));
test('hs-x1010-bad-time',()=>assert.throws(()=>run(1010,{log:'2026-11-21 | 9 | أ | ص'})));
test('hs-x1010-no-limit',()=>assert.match(J(run(1010,{log:'2026-11-21 | 09:00 | أ | ص'})),/لا نحدد جرعة ولا حدًا/));
test('hs-x1010-empty',()=>assert.throws(()=>run(1010,{log:''})));
console.log(JSON.stringify({tests:results.length,passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed),results},null,2));if(results.some(r=>!r.passed))process.exitCode=1;
