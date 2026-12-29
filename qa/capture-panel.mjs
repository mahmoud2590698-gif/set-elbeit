export async function snap(locator,filename){
    const {width}=locator.page().viewportSize();
    if(!process.env.EVIDENCE||width!==390)return;
    const tab=locator.page(),size=tab.viewportSize();
    try{
      await tab.setViewportSize({width,height:Math.ceil((await locator.boundingBox()).height)+300});
      await locator.evaluate(async el=>{
        await document.fonts.ready;
        el.scrollIntoView({block:'center',behavior:'instant'});
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      });
      await locator.screenshot({path:process.env.EVIDENCE+'/'+filename+'.png',animations:'disabled'});
    }finally{await tab.setViewportSize(size)}
  }
