import { preview } from 'vite';
import { chromium } from 'playwright-core';
import { strict as assert } from 'node:assert';
export async function inApp(suite, widths=[320,390,1280]) {
  async function standalone(){
    const {appServer}=await import('../deploy/server.mjs');
    const httpServer=appServer();
    await new Promise(resolve=>httpServer.listen(0,'127.0.0.1',resolve));
    return {httpServer,close:()=>httpServer.close()};
  }
  const server = await standalone();
  let browser;
  try {
    browser = await chromium.launch({executablePath:process.env.CHROME || '/usr/bin/google-chrome',headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
    for (const width of widths) {
      const page = await browser.newPage({locale:'ar-EG',viewport:{width,height:844}, reducedMotion:'reduce',acceptDownloads:true});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.setDefaultTimeout(7500);
      await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/#/pricing');
      await page.locator('.seb-plan-card.is-featured').getByTestId('preview-full').click();
      await page.getByText('معاينة مؤقتة مفتوحة',{exact:true}).waitFor();
      const btn=(name)=>page.getByRole('button',{name,exact:true});
      const go=async id=>{
        await page.evaluate(n=>{location.hash='#/tool/'+n},id);
        await page.waitForFunction(n=>{
          const hidden=document.body?.innerText.includes('هذه الأداة غير معروضة في الإطلاق الحالي');
          if(hidden) throw new Error('tool '+n+' is hidden for launch');
          return document.querySelector('.seb-crumbs')?.textContent.trim().endsWith('· '+n)&&!document.querySelector('.seb-loading')&&document.querySelector('.seb-toolhead h1');
        },id);
      };
      const fits=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'overflow at '+width+' on '+page.url());
      await suite({page,width,go,btn,fits,calc:btn('احسبي أو جهزي النص'),reset:btn('مسح المدخلات من الشاشة'),example:btn('تجربة بمثال جاهز')});
      assert.deepEqual(errors,[]);
      console.log('Passed on',width);
      await page.close();
    }
  } finally {
    await browser?.close();
    server.httpServer.closeAllConnections?.();
    await server.close();
  }
}
