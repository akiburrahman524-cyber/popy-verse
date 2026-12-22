import puppeteer from 'puppeteer-core';
const B=process.env.BASE||'https://dev.a1ieltslifeskills.pages.dev';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const mode of ['online','offline']){
  const p=await b.newPage(); await p.setViewport({width:390,height:844});
  if(mode==='offline'){await p.setRequestInterception(true);p.on('request',r=>r.url().includes('/api/')?r.abort():r.continue())}
  await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
  await p.goto(B+'/#/buy',{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,1500));
  console.log(mode,JSON.stringify(await p.evaluate(()=>{const s=document.querySelector('.state');const cs=getComputedStyle(s);return {cls:s.className,bg:cs.backgroundColor,border:cs.borderColor,pay:(document.querySelector('#payInfo')||{}).innerText}})));
  await p.screenshot({path:'/tmp/B-'+mode+'.png'});
  await p.close();
}
await b.close();
