import puppeteer from 'puppeteer-core';
const B=process.argv[2]||'http://127.0.0.1:8825';
const jobs=[['help','/help','light','bn'],['me','/me','light','bn']];
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const [tag,r,theme,lang] of jobs){
  const c=await br.createBrowserContext();const pg=await c.newPage();
  await pg.setViewport({width:390,height:844});
  await pg.setRequestInterception(true);
  pg.on('request',req=>{ if(/\/(rest|auth)\/|\/api\//.test(req.url())) return req.abort('failed'); req.continue(); });
  await pg.evaluateOnNewDocument((t,l)=>{
    localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_theme',t);localStorage.setItem('popy_lang',l);
    localStorage.setItem('popy_auth',JSON.stringify({uid:'test-uid',login:'teststudent',dn:'Test Student',code:'A1-0001',at:'fake-token',rt:'fake-refresh',exp:Date.now()+86400000}));
  },theme,lang);
  await pg.goto(B+'/#'+r,{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,1200));
  await pg.screenshot({path:`/downloads/TAP-${tag}.png`});
  if(tag==='me'){
    const g=await pg.evaluate(()=>{
      const rows=[...document.querySelectorAll('#meProg tr')].slice(0,4).map(tr=>({h:Math.round(tr.getBoundingClientRect().height),a:Math.round((tr.querySelector('a')||{getBoundingClientRect:()=>({height:0})}).getBoundingClientRect().height)}));
      return rows;
    });
    console.log(JSON.stringify(g));
  }
  await c.close();
}
await br.close();
