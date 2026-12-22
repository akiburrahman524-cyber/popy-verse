import puppeteer from 'puppeteer-core';
const B='https://dev.a1ieltslifeskills.pages.dev';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
async function pg(role){
  const p=await b.newPage(); await p.setViewport({width:390,height:844});
  await p.evaluateOnNewDocument((r)=>{
    localStorage.setItem('popy_welcome_seen','1');
    localStorage.setItem('popy_auth',JSON.stringify({uid:'u1',login:'demo',dn:'Demo',code:'A1LS-DEMO',role:r,token:'x'}));
  },role);
  await p.goto(B+'/#/profile',{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,1000));
  const links=await p.evaluate(()=>[...document.querySelectorAll('a')].map(a=>a.getAttribute('href')).filter(h=>h&&h.indexOf('admin')>=0));
  await p.close(); return links;
}
console.log('admin profile links:',JSON.stringify(await pg('admin')));
console.log('student profile links:',JSON.stringify(await pg('student')));
const p=await b.newPage(); await p.setViewport({width:320,height:700});
await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
await p.goto(B+'/#/planner',{waitUntil:'domcontentloaded',timeout:30000});
await new Promise(x=>setTimeout(x,900));
console.log('planner320:',JSON.stringify(await p.evaluate(()=>{
  const w=document.querySelector('.week'); if(!w)return{missing:1};
  const cells=[...w.querySelectorAll('.wday')];
  return {cols:getComputedStyle(w).gridTemplateColumns,cells:cells.map(c=>Math.round(c.getBoundingClientRect().width)),overflow:cells.filter(c=>[...c.children].some(e=>e.scrollWidth>e.clientWidth+1)).length,scrollW:document.documentElement.scrollWidth};
})));
await p.evaluate(()=>document.querySelector('.week').scrollIntoView({block:'center'}));
await p.screenshot({path:'/tmp/L-planner.png'});
await b.close();
