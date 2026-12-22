import puppeteer from 'puppeteer-core';
const B=process.argv[2]||'http://127.0.0.1:8825';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const out={};
for(const [tag,theme,lang,w,h] of [['390-dark-bn','dark','bn',390,844],['390-light-en','light','en',390,844],['1440-light-en','light','en',1440,900],['1440-dark-bn','dark','bn',1440,900]]){
  const c=await br.createBrowserContext();const pg=await c.newPage();
  await pg.setViewport({width:w,height:h});
  await pg.setRequestInterception(true);
  pg.on('request',req=>{ if(/\/(rest|auth)\//.test(req.url())) return req.abort('failed'); req.continue(); });
  await pg.evaluateOnNewDocument((t,l)=>{
    localStorage.setItem('popy_welcome_seen','1');
    localStorage.setItem('popy_theme',t);
    localStorage.setItem('popy_lang',l);
    localStorage.setItem('popy_auth',JSON.stringify({uid:'test-uid',login:'teststudent',dn:'Test Student',code:'A1-0001',at:'fake-token',rt:'fake-refresh',exp:Date.now()+86400000}));
  },theme,lang);
  await pg.goto(B+'/#/me',{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,1800));
  const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,120)));
  await pg.click('#themeBtn').catch(e=>errs.push('click:'+e.message));
  await new Promise(x=>setTimeout(x,2200));
  out[tag+'-errs']=errs;
  const st=await pg.evaluate(()=>{
    const vis=e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.display!=='none'&&cs.visibility!=='hidden'};
    const hits=[];
    document.querySelectorAll('body *').forEach(e=>{
      if(e.children.length)return;
      const t=(e.textContent||'').trim();
      if(/সেভ হয়নি|Not saved/.test(t)&&vis(e))hits.push({tag:e.tagName,id:e.id,cls:e.className,text:t.slice(0,60),top:Math.round(e.getBoundingClientRect().top)});
    });
    const saveline=[...document.querySelectorAll('.saveline')].filter(vis).length;
    const syncSt=[...document.querySelectorAll('#syncSt')].filter(vis).length;
    const hdr=document.querySelector('.top #syncSt');
    return {hits,saveline,syncSt,headerChipVisible:hdr?vis(hdr):null,cardSyncRow:!!document.getElementById('syncRow')};
  });
  out[tag]=st;
  await pg.screenshot({path:`/downloads/DUP-${tag}.png`});
  await c.close();
}
console.log(JSON.stringify(out,null,1));
await br.close();
