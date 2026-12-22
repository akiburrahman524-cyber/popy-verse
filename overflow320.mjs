import puppeteer from 'puppeteer-core';
const B=process.argv[2]||'http://127.0.0.1:8825';
const LANG=process.argv[3]||'bn';
const routes=['/','/dashboard','/courses','/topics','/practice','/quiz','/results','/mock','/certificate','/me','/buy','/admin','/planner','/vocab','/bookmarks','/profile','/help','/classroom','/a2','/lesson/1','/lesson/2','/guide','/privacy','/about','/login','/login/new','/live/1','/session/1','/course/a1-live'];
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const out={};
for(const r of routes){
  const c=await br.createBrowserContext();const pg=await c.newPage();
  await pg.setViewport({width:320,height:640});
  await pg.setRequestInterception(true);
  pg.on('request',req=>{ if(/\/(rest|auth)\/|\/api\//.test(req.url())) return req.abort('failed'); req.continue(); });
  await pg.evaluateOnNewDocument((LANG)=>{
    localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_theme','light');localStorage.setItem('popy_lang',LANG);
    localStorage.setItem('popy_auth',JSON.stringify({uid:'test-uid',login:'teststudent',dn:'Test Student',code:'A1-0001',at:'fake-token',rt:'fake-refresh',exp:Date.now()+86400000}));
  },LANG);
  await pg.goto(B+'/#'+r,{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,1500));
  const st=await pg.evaluate(()=>{
    const vw=document.documentElement.clientWidth;
    const sw=Math.max(document.documentElement.scrollWidth,document.body.scrollWidth);
    const wide=[];
    document.querySelectorAll('body *').forEach(e=>{
      const q=e.getBoundingClientRect();
      if(q.width>0&&q.right>vw+1){
        const cs=getComputedStyle(e);
        if(cs.position==='fixed')return;
        wide.push({t:e.tagName.toLowerCase(),c:(e.className||'').toString().slice(0,40),right:Math.round(q.right),w:Math.round(q.width)});
      }
    });
    return {vw,sw,over:sw-vw,wide:wide.slice(0,6)};
  });
  out[r]=st;
  await c.close();
}
console.log(JSON.stringify(out,null,1));
await br.close();
