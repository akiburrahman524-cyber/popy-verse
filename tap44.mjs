import puppeteer from 'puppeteer-core';
const B=process.argv[2]||'http://127.0.0.1:8825';
const routes=(process.argv[3]?process.argv[3].split(','):['/','/dashboard','/courses','/topics','/practice','/quiz','/results','/mock','/certificate','/me','/buy','/planner','/vocab','/bookmarks','/profile','/help','/classroom','/a2','/lesson/1','/guide','/login','/live/1']);
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const out={};
for(const r of routes){
  const c=await br.createBrowserContext();const pg=await c.newPage();
  await pg.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  await pg.setRequestInterception(true);
  pg.on('request',req=>{ if(/\/(rest|auth)\/|\/api\//.test(req.url())) return req.abort('failed'); req.continue(); });
  await pg.evaluateOnNewDocument(()=>{
    localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_theme','light');localStorage.setItem('popy_lang','bn');
    localStorage.setItem('popy_auth',JSON.stringify({uid:'test-uid',login:'teststudent',dn:'Test Student',code:'A1-0001',at:'fake-token',rt:'fake-refresh',exp:Date.now()+86400000}));
  });
  await pg.goto(B+'/#'+r,{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,1400));
  const st=await pg.evaluate(()=>{
    const small=[];
    document.querySelectorAll('a,button,input,select,summary,[role="button"]').forEach(e=>{
      const q=e.getBoundingClientRect();const cs=getComputedStyle(e);
      if(q.width===0||q.height===0||cs.visibility==='hidden')return;
      if(q.height<44||q.width<24){
        small.push({t:e.tagName.toLowerCase(),c:(e.className||'').toString().slice(0,36),txt:(e.textContent||e.value||'').replace(/\s+/g,' ').trim().slice(0,28),w:Math.round(q.width),h:Math.round(q.height)});
      }
    });
    return {n:small.length,small:small.slice(0,8)};
  });
  out[r]=st;
  await c.close();
}
console.log(JSON.stringify(out,null,1));
await br.close();
