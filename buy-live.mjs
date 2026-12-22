import puppeteer from 'puppeteer-core';
const B='https://dev.a1ieltslifeskills.pages.dev';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const mode of ['online','offline']){
  const p=await b.newPage(); await p.setViewport({width:390,height:844});
  if(mode==='offline'){await p.setRequestInterception(true);p.on('request',r=>r.url().includes('/api/')?r.abort():r.continue())}
  const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,60))});
  await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
  await p.goto(B+'/#/buy',{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,1800));
  console.log(mode,JSON.stringify(await p.evaluate(()=>({cls:(document.querySelector('.state')||{}).className,pay:(document.querySelector('#payInfo')||{}).innerText||'',btnW:(document.querySelector('#payInfo .btn')||{}).getBoundingClientRect?Math.round(document.querySelector('#payInfo .btn').getBoundingClientRect().height):null}))),errs.length);
  await p.screenshot({path:'/tmp/BL-'+mode+'.png'});
  await p.close();
}
await b.close();
