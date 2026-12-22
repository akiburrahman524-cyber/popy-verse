import puppeteer from 'puppeteer-core';
const B=process.env.BASE||'https://dev.a1ieltslifeskills.pages.dev';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const route of ['#/vocab','#/topics','#/dashboard','#/practice','#/guide','#/']){
  const p=await b.newPage(); await p.setViewport({width:390,height:844});
  await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
  await p.goto(B+'/'+route,{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,800));
  const r=await p.evaluate(()=>{
    const seen={};
    [...document.querySelectorAll('a,button,select')].forEach(e=>{
      const r=e.getBoundingClientRect(); if(!r.width||!r.height)return;
      if(r.height>=44&&r.width>=24)return;
      const k=e.tagName.toLowerCase()+'.'+String(e.className||'').split(' ')[0]+' '+Math.round(r.width)+'x'+Math.round(r.height);
      seen[k]=(seen[k]||0)+1;
    });
    return seen;
  });
  console.log(route,JSON.stringify(r));
  await p.close();
}
await b.close();
