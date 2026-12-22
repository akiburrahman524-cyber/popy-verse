import puppeteer from 'puppeteer-core';
const B='https://dev.a1ieltslifeskills.pages.dev';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
function state(){const d=new Date(),k=n=>{const x=new Date(d.getTime()-n*86400000);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};return JSON.stringify({lessons:{1:{best:80,pass:1,ts:Date.now()},2:{best:50,ts:Date.now()}},sp:{1:{best:4,pass:1}},unl:{},mock:{pass:1,li:5},mockHist:[{ts:Date.now(),pass:1,sp:6,li:5,role:'solo'}],streak:{n:3,d:k(0)},name:'',act:{[k(6)]:1,[k(5)]:3,[k(3)]:2,[k(0)]:4},goal:{perDay:2},bm:[{k:'1-0',en:'Hello',bn:'হ্যালো'}]})}
for(const route of ['#/results','#/quiz','#/classroom','#/bookmarks','#/topics','#/vocab','#/practice']){
  const p=await b.newPage(); await p.setViewport({width:320,height:700});
  await p.evaluateOnNewDocument((st)=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy',st)},state());
  await p.goto(B+'/'+route,{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,900));
  const r=await p.evaluate(()=>{
    const t=[...document.querySelectorAll('table')].map(tb=>{const r=tb.getBoundingClientRect();const par=tb.parentElement.getBoundingClientRect();return {w:Math.round(r.width),parentW:Math.round(par.width),over:tb.scrollWidth>tb.clientWidth+1}});
    const wide=[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>document.documentElement.clientWidth+1&&getComputedStyle(e).position!=='fixed').slice(0,4).map(e=>e.tagName+'.'+(e.className||'').toString().slice(0,24)+' '+Math.round(e.getBoundingClientRect().right));
    return {tables:t,scrollW:document.documentElement.scrollWidth,wide};
  });
  console.log(route,JSON.stringify(r));
  await p.close();
}
await b.close();
