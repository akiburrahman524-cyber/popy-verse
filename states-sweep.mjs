import puppeteer from 'puppeteer-core';
const B=process.argv[2]||'http://127.0.0.1:8825';
const LANG=process.argv[4]||'en';
const routes=process.argv[3]?process.argv[3].split(','):['/classroom','/buy','/admin','/me','/dashboard','/certificate','/profile'];
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const out={};
for(const r of routes){
  const c=await br.createBrowserContext();const pg=await c.newPage();
  await pg.setViewport({width:390,height:844});
  await pg.setRequestInterception(true);
  pg.on('request',req=>{ if(/\/(rest|auth)\/|\/api\//.test(req.url())) return req.abort('failed'); req.continue(); });
  await pg.evaluateOnNewDocument((LANG)=>{
    localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_theme','light');localStorage.setItem('popy_lang',LANG);
    localStorage.setItem('popy_auth',JSON.stringify({uid:'test-uid',login:'teststudent',dn:'Test Student',code:'A1-0001',at:'fake-token',rt:'fake-refresh',exp:Date.now()+86400000}));
  },LANG);
  const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,140)));
  await pg.goto(B+'/#'+r,{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,3800));
  const st=await pg.evaluate(()=>{
    const vis=e=>{const q=e.getBoundingClientRect();const cs=getComputedStyle(e);return q.width>0&&q.height>0&&cs.display!=='none'&&cs.visibility!=='hidden'};
    const box=[...document.querySelectorAll('.state')].filter(vis).map(e=>({cls:e.className,text:e.textContent.replace(/\s+/g,' ').trim().slice(0,90)}));
    const loading=[...document.querySelectorAll('.state-loading')].filter(vis).length;
    const txt=document.body.innerText.replace(/\s+/g,' ').trim();
    return {loadingVisible:loading,states:box,len:txt.length,head:txt.slice(0,160)};
  });
  out[r]={...st,errs};
  await pg.screenshot({path:`/downloads/ST-${LANG}${r.replace(/[^a-z0-9]/gi,'_')}.png`});
  await c.close();
}
console.log(JSON.stringify(out,null,1));
await br.close();
