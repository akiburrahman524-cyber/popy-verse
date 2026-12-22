import puppeteer from 'puppeteer-core';
const B=process.env.BASE||'https://dev.a1ieltslifeskills.pages.dev';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_lang','en')});
await p.goto(B+'/#/dashboard',{waitUntil:'domcontentloaded',timeout:30000});
await new Promise(x=>setTimeout(x,1100));
console.log(JSON.stringify(await p.evaluate(()=>{
  const out=[];const w=document.createTreeWalker(document.querySelector('#app'),NodeFilter.SHOW_TEXT);
  while(w.nextNode()){const t=w.currentNode.nodeValue.trim();if(/[\u0980-\u09FF]/.test(t))out.push(t.slice(0,60))}
  return [...new Set(out)];
})));
await b.close();
