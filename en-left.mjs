import puppeteer from 'puppeteer-core';
const B=process.env.BASE||'https://dev.a1ieltslifeskills.pages.dev';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const route of ['#/planner','#/results','#/lesson/1','#/profile']){
  const p=await b.newPage(); await p.setViewport({width:390,height:844});
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_lang','en')});
  await p.goto(B+'/'+route,{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,1000));
  const r=await p.evaluate(()=>{
    const out=[];
    const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    while(w.nextNode()){const t=w.currentNode.nodeValue.trim();if(/[\u0980-\u09FF]/.test(t))out.push(t.slice(0,60))}
    return [...new Set(out)];
  });
  console.log(route,JSON.stringify(r));
  await p.close();
}
await b.close();
