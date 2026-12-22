import puppeteer from 'puppeteer-core';
const B='https://dev.a1ieltslifeskills.pages.dev';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const route of ['#/vocab','#/topics','#/dashboard','#/']){
  const p=await b.newPage(); await p.setViewport({width:390,height:844});
  const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,70))});
  await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
  await p.goto(B+'/'+route,{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,900));
  const r=await p.evaluate(()=>{
    const m={};
    [...document.querySelectorAll('a,button,select')].forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return;if(r.height>=44&&r.width>=24)return;const k=e.tagName.toLowerCase()+'.'+String(e.className||'').split(' ')[0]+' '+Math.round(r.width)+'x'+Math.round(r.height);m[k]=(m[k]||0)+1});
    const f=[...document.querySelectorAll('footer a')].map(a=>Math.round(a.getBoundingClientRect().height));
    return {m,footerHeights:f,scrollW:document.documentElement.scrollWidth};
  });
  console.log(route,JSON.stringify({r,errs}));
  if(route==='#/vocab'){await p.screenshot({path:'/tmp/F-vocab390.png'})}
  if(route==='#/dashboard'){await p.screenshot({path:'/tmp/F-dash390.png'})}
  await p.close();
}
const p=await b.newPage(); await p.setViewport({width:640,height:900});
await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
await p.goto(B+'/#/dashboard',{waitUntil:'domcontentloaded',timeout:30000});
await new Promise(x=>setTimeout(x,900));
console.log('header640',JSON.stringify(await p.evaluate(()=>{const t=document.querySelector('.top').getBoundingClientRect();const br=document.querySelector('.brand').getBoundingClientRect();return {topH:Math.round(t.height),brandW:Math.round(br.width),scrollW:document.documentElement.scrollWidth}})));
await p.screenshot({path:'/tmp/F-head640.png'});
await b.close();
