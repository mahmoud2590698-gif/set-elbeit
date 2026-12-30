// Exercise the actual preview while available. Local browser suites for
// unrelated tools still need a full-plan fixture after the campaign ends.
export async function localPlan(page){
  if(!['127.0.0.1','localhost'].includes(new URL(page.url()).hostname))throw Error('Local QA only');
  await page.evaluate(()=>{
    localStorage.setItem('seb.entitlement.v1',JSON.stringify({plan:'full',cycle:'once',activatedAt:new Date().toISOString(),isPreview:false}));
    window.dispatchEvent(new CustomEvent('seb-entitlement-change'));
  });
}
export async function openPlan(page){
  await page.locator('.seb-plan-card.is-featured').waitFor();
  if(await page.evaluate(()=>Date.now()>=Date.parse('2027-01-18T00:00:00+02:00'))){
    await page.locator('.offer-end').waitFor();
    return localPlan(page);
  }
  await page.locator('.seb-plan-card.is-featured').getByTestId('preview-full').click();
  await page.getByText('معاينة مؤقتة مفتوحة',{exact:true}).waitFor();
}
