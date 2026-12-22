import puppeteer from 'puppeteer-core';
const B=process.env.BASE||'https://dev.a1ieltslifeskills.pages.dev';
const routes=['#/dashboard','#/courses','#/a1','#/lesson/1','#/guide','#/topics','#/practice','#/mock','#/quiz','#/results','#/planner','#/vocab','#/bookmarks','#/certificate','#/classroom','#/session/1','#/buy','#/course/a1-live','#/profile','#/help'];
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const route of routes){
  const p=await b.newPage(); await p.setViewport({width:390,height:844});
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy',JSON.stringify({lessons:{1:{best:80,pass:1,ts:Date.now()}},sp:{1:{best:4,pass:1}},unl:{},mock:null,streak:{n:1,d:''},name:'',act:{},goal:{perDay:1},bm:[]}))});
  await p.goto(B+'/'+route,{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,900));
  const r=await p.evaluate(()=>{
    const out=[];
    document.querySelectorAll('button,select,input').forEach(e=>{
      if(e.type==='hidden')return;
      const hasOnclick=!!e.onclick;
      const attrs=[...e.attributes].map(a=>a.name).filter(n=>n.startsWith('data-'));
      const id=e.id?'#'+e.id:'';
      if(!hasOnclick&&!attrs.length&&!e.closest('form'))out.push((e.tagName.toLowerCase()+id+' "'+(e.textContent||e.value||'').trim().slice(0,20)+'"'));
    });
    return [...new Set(out)];
  });
  console.log(route,r.length?JSON.stringify(r):'ok');
  await p.close();
}
await b.close();
