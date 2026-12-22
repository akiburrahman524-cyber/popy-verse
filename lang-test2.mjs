import puppeteer from 'puppeteer-core';
const B=process.env.BASE||'https://dev.a1ieltslifeskills.pages.dev';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
async function page(lang,route){
  const p=await b.newPage(); await p.setViewport({width:390,height:844});
  const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,80))});
  await p.evaluateOnNewDocument((l)=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_lang',l)},lang);
  await p.goto(B+'/'+route,{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,1100));
  const r=await p.evaluate(()=>{
    const t=document.querySelector('#app').innerText.replace(/\s+/g,' ');
    const bn=(t.match(/[\u0980-\u09FF]/g)||[]).length, en=(t.match(/[A-Za-z]/g)||[]).length;
    return {bn,en,head:t.slice(0,140)};
  });
  return {p,errs,r};
}
for(const route of ['#/planner','#/results','#/lesson/1','#/dashboard']){
  const en=await page('en',route); console.log('EN',route,JSON.stringify(en.r));
  if(route==='#/lesson/1'){await en.p.screenshot({path:'/tmp/LN-lesson-en.png'})}
  await en.p.close();
  const bn=await page('bn',route); console.log('BN',route,JSON.stringify(bn.r),'errs',bn.errs.length);
  await bn.p.close();
}
// toggle on lesson page (excluded from re-render) and back
const p=await b.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
await p.goto(B+'/#/lesson/1',{waitUntil:'domcontentloaded',timeout:30000});
await new Promise(x=>setTimeout(x,900));
const rec=()=>p.evaluate(()=>({btns:[...document.querySelectorAll('.rec button')].map(b=>b.textContent.trim()),hint:(document.querySelector('.rechint')||{}).textContent}));
console.log('lesson BN rec',JSON.stringify(await rec()));
await p.click('#langBtn'); await new Promise(x=>setTimeout(x,700));
console.log('lesson EN rec',JSON.stringify(await rec()));
await p.click('#langBtn'); await new Promise(x=>setTimeout(x,700));
console.log('lesson BN again',JSON.stringify(await rec()));
await b.close();
