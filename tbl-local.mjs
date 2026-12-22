import puppeteer from 'puppeteer-core';
const B='http://127.0.0.1:8899';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
function state(){const d=new Date(),k=n=>{const x=new Date(d.getTime()-n*86400000);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};return JSON.stringify({lessons:{1:{best:80,pass:1,ts:Date.now()},2:{best:50,ts:Date.now()}},sp:{1:{best:4,pass:1}},unl:{},mock:{pass:1,li:5},mockHist:[{ts:Date.now(),pass:1,sp:6,li:5,role:'solo'}],streak:{n:3,d:k(0)},name:'',act:{[k(6)]:1},goal:{perDay:2},bm:[]})}
for(const [w,route] of [[320,'#/results'],[320,'#/quiz'],[390,'#/results'],[1440,'#/results']]){
  const p=await b.newPage(); await p.setViewport({width:w,height:800});
  await p.evaluateOnNewDocument((st)=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy',st)},state());
  await p.goto(B+'/'+route,{waitUntil:'domcontentloaded',timeout:20000});
  await new Promise(x=>setTimeout(x,900));
  const r=await p.evaluate(()=>{
    const ws=[...document.querySelectorAll('.tblwrap')].map(w=>({cw:w.clientWidth,sw:w.scrollWidth,canScroll:w.scrollWidth>w.clientWidth}));
    const clipped=[...document.querySelectorAll('table')].filter(t=>{const r=t.getBoundingClientRect();return r.right>document.documentElement.clientWidth+1}).length;
    return {wraps:ws,clippedTables:clipped,scrollW:document.documentElement.scrollWidth};
  });
  console.log(w,route,JSON.stringify(r));
  if(w===320&&route==='#/results'){await p.evaluate(()=>document.querySelector('.tblwrap').scrollIntoView({block:'center'}));await p.screenshot({path:'/tmp/T-res320.png'})}
  await p.close();
}
await b.close();
