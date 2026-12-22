import puppeteer from 'puppeteer-core';
const B=process.env.BASE||'https://dev.a1ieltslifeskills.pages.dev';
const routes=['#/','#/dashboard','#/courses','#/a1','#/a2','#/lesson/1','#/guide','#/topics','#/practice','#/speak','#/listen','#/mock','#/quiz','#/results','#/planner','#/vocab','#/bookmarks','#/certificate','#/classroom','#/session/1','#/buy','#/course/a1-live','#/profile','#/help','#/privacy','#/about','#/login'];
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const route of routes){
  const p=await b.newPage(); await p.setViewport({width:390,height:844});
  await p.evaluateOnNewDocument(()=>{localStorage.clear();localStorage.setItem('popy_welcome_seen','1')});
  await p.goto(B+'/'+route,{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,900));
  const r=await p.evaluate(()=>{
    const t=document.querySelector('#app').innerText||'';
    const bad=[];
    ['undefined','NaN','[object Object]','null%','Infinity'].forEach(k=>{if(t.includes(k))bad.push(k)});
    return {len:t.length,bad,head:t.replace(/\s+/g,' ').slice(0,80)};
  });
  console.log((r.bad.length?'!! ':'   ')+route,JSON.stringify(r));
  await p.close();
}
await b.close();
