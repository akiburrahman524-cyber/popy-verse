import puppeteer from 'puppeteer-core';
const run=async(host,args,label,testFlag)=>{
  const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox',...args]});
  const c=await br.createBrowserContext();const pg=await c.newPage();
  await pg.setViewport({width:390,height:844});
  await pg.setRequestInterception(true);
  pg.on('request',req=>{ if(/\/(rest|auth)\/|\/api\//.test(req.url())) return req.abort('failed'); req.continue(); });
  await pg.evaluateOnNewDocument((tf)=>{
    if(tf)window.POPY_TEST=true;
    localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_theme','light');localStorage.setItem('popy_lang','bn');
    localStorage.setItem('popy_auth',JSON.stringify({uid:'test-uid',login:'teststudent',dn:'Test Student',code:'A1-0001',at:'fake-token',rt:'fake-refresh',exp:Date.now()+86400000}));
  },testFlag);
  await pg.goto(`http://${host}:8825/#/me`,{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,1500));
  const r=await pg.evaluate(()=>({
    host:location.hostname,
    paidBlock:/আসন্ন পেইড|পেইড কোর্স/.test(document.body.innerText),
    buyLinks:document.querySelectorAll('a[href="#/buy"]').length,
    bodyLen:document.body.innerText.length
  }));
  await pg.screenshot({path:`/downloads/ME-${label}.png`,fullPage:false});
  console.log(label,JSON.stringify(r));
  await br.close();
};
await run('127.0.0.1',[],'off',false);
await run('127.0.0.1',[],'teston',true);
