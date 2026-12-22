import puppeteer from 'puppeteer-core';
const B='https://dev.a1ieltslifeskills.pages.dev';
const routes=['#/','#/dashboard','#/courses','#/a1','#/a2','#/lesson/1','#/lesson/7','#/guide','#/topics','#/practice','#/speak','#/listen','#/mock','#/quiz','#/results','#/planner','#/vocab','#/bookmarks','#/certificate','#/classroom','#/session/1','#/buy','#/course/a1-live','#/admin','#/profile','#/help','#/privacy','#/about','#/login'];
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
function state(){const d=new Date(),k=n=>{const x=new Date(d.getTime()-n*86400000);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};return JSON.stringify({lessons:{1:{best:80,pass:1,ts:Date.now()}},sp:{1:{best:4,pass:1}},unl:{},mock:{pass:1,li:5},mockHist:[{ts:Date.now(),pass:1,sp:6,li:5,role:'solo'}],streak:{n:3,d:k(0)},name:'',act:{[k(0)]:4},goal:{perDay:2},bm:[{k:'1-0',en:'Hello',bn:'হ্যালো'}]})}
for(const w of [320,1440]){
  const out=[];
  for(const route of routes){
    const p=await b.newPage(); await p.setViewport({width:w,height:900});
    const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,60))});
    await p.evaluateOnNewDocument((st)=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy',st)},state());
    await p.goto(B+'/'+route,{waitUntil:'domcontentloaded',timeout:30000});
    await new Promise(x=>setTimeout(x,700));
    const r=await p.evaluate(()=>{
      const vw=document.documentElement.clientWidth;
      const off=[...document.querySelectorAll('#app *')].filter(e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;const cs=getComputedStyle(e);if(cs.position==='fixed'||cs.visibility==='hidden')return false;return r.right>vw+2}).slice(0,3).map(e=>e.tagName.toLowerCase()+'.'+String(e.className||'').split(' ')[0]+':'+Math.round(e.getBoundingClientRect().right));
      const small=[...document.querySelectorAll('a,button,select,input[type=checkbox]')].filter(e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;return r.height<44||r.width<24}).length;
      return {sw:document.documentElement.scrollWidth,vw,off,small,h1:(document.querySelector('h1')||{}).textContent};
    });
    out.push({route,...r,errs});
    await p.close();
  }
  console.log('=== width',w);
  out.forEach(o=>{const flag=(o.sw>o.vw+1||o.off.length||o.errs.length)?'!!':'  ';console.log(flag,o.route,'sw',o.sw,'small',o.small,o.off.length?JSON.stringify(o.off):'',o.errs.length?JSON.stringify(o.errs):'')});
}
await b.close();
