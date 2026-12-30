export const recipeUnits=['كوب','ملعقة كبيرة','ملعقة صغيرة','مل','جرام'];
export function recipeMeasures(from,to){
  const a=String(from??'').trim(),b=String(to??'').trim();
  if(!recipeUnits.includes(a)||!recipeUnits.includes(b)||a===b)return [];
  const keys=['cup','tablespoon','teaspoon'];
  const measures=keys.filter((_,i)=>[a,b].includes(recipeUnits[i]));
  if(a==='جرام'||b==='جرام')measures.push('density');
  return measures;
}
