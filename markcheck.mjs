import puppeteer from 'puppeteer-core';
const B=process.argv[2]||'http://127.0.0.1:8825';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const c=await br.createBrowserContext();const pg=await c.newPage();
await pg.setViewport({width:390,height:844});
await pg.setRequestInterception(true);
pg.on('request',r=>{ if(/\/(rest|auth)\/|\/api\//.test(r.url())) return r.abort('failed'); r.continue(); });
await pg.evaluateOnNewDocument(()=>{
  localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_theme','light');localStorage.setItem('popy_lang','bn');
  localStorage.setItem('popy',JSON.stringify({lessons:{1:{pass:true,best:100,ts:Date.now()}},sp:{},unl:{},streak:{n:0},act:{}}));
});
await pg.goto(B+'/#/me',{waitUntil:'domcontentloaded'});
await new Promise(x=>setTimeout(x,1400));
const r=await pg.evaluate(()=>{
  const rows=[...document.querySelectorAll('#meProg tr')].slice(0,2);
  return rows.map(tr=>[...tr.querySelectorAll('td')].map(td=>{
    const img=td.querySelector('img,svg,span.emo');
    return (img?(img.getAttribute('alt')||img.getAttribute('data-e')||img.getAttribute('src')||'img'):'')+' | '+td.textContent.replace(/\s+/g,' ').trim();
  }));
});
console.log(JSON.stringify(r,null,1));
await pg.screenshot({path:'/downloads/MARKS-390.png'});
await br.close();
