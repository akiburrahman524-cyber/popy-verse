import puppeteer from 'puppeteer-core';
const B=process.argv[2];
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const run=async(pref,label)=>{
  const c=await br.createBrowserContext();const pg=await c.newPage();
  await pg.setViewport({width:390,height:844});
  await pg.setRequestInterception(true);
  pg.on('request',r=>{ if(/\/(rest|auth)\/|\/api\//.test(r.url())) return r.abort('failed'); r.continue(); });
  await pg.evaluateOnNewDocument((pref)=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_lang','bn');localStorage.setItem('popy',JSON.stringify(pref))},pref);
  await pg.goto(B+'/#/certificate',{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,1200));
  const r=await pg.evaluate(()=>({
    hasCert:!!document.querySelector('.cert'),
    text:document.body.innerText.replace(/\s+/g,' ').slice(0,180),
    certId:(JSON.parse(localStorage.getItem('popy')||'{}').certId)||null
  }));
  await pg.screenshot({path:`/downloads/CERT-${label}.png`});
  console.log(label,JSON.stringify(r));
  await c.close();
};
const allLessons={};for(let i=1;i<=10;i++)allLessons[i]={pass:true,best:100};
const allSp={};for(let i=1;i<=10;i++)allSp[i]={pass:true,best:5};
await run({lessons:{},sp:{},unl:{},streak:{n:0},act:{}},'empty');
await run({lessons:allLessons,sp:allSp,unl:{},streak:{n:0},act:{},mockPass:true,mock:{pass:true,sp:6,li:5,date:'22/12/2026'}},'complete');
await br.close();
