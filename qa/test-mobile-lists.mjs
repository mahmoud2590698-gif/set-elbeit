// Static layout pass. Interactive flows are exercised by the browser suites.
import {chromium} from 'playwright-core';
import {appServer} from '../deploy/server.mjs';
export async function mobileLists(forms) {
  const server=appServer();
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try{
    browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});
    const page=await browser.newPage({locale:'ar-EG',isMobile:true,hasTouch:true});
    await page.goto('http://127.0.0.1:'+server.address().port+'/');
    await page.waitForSelector('.seb-main');
    await page.evaluate(async()=>{
      await document.fonts.ready;
      document.body.innerHTML='<div class="seb-shell" dir="rtl"><main class="seb-main"><section class="seb-panel"></section></main></div>';
    });
    for(const width of [320,390]){
      const failures=[];
      await page.setViewportSize({width,height:844});
      for(let i=0;i<forms.length;i+=24){
        const overflow=await page.evaluate(async html=>{
          const panel=document.querySelector('.seb-panel');
          panel.innerHTML=html;
          await document.fonts.ready;
          return Array.from(panel.querySelectorAll('.seb-env,.seb-rec-row,.rec-field,.rec-field input,.rec-field select')).filter(el=>
            el.clientWidth && (el.getBoundingClientRect().left<-1 || el.getBoundingClientRect().right>innerWidth+1 ||
            (!el.matches('input,select') && el.scrollWidth>el.clientWidth+1))
          ).map(el=>[el.closest('[data-tool]').dataset.tool,el.className,el.scrollWidth-el.clientWidth]);
        },forms.slice(i,i+24).join(''));
        failures.push(...overflow);
      }
      console.log({width,forms:forms.length,overflow:failures.length,examples:failures.slice(0,8)});
      if(failures.length)process.exitCode=1;
    }
  }finally{
    await browser?.close();
    server.closeAllConnections?.();
    server.close();
  }
}
