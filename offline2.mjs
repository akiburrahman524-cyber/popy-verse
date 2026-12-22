import puppeteer from 'puppeteer-core';
const B=process.env.BASE||'https://dev.a1ieltslifeskills.pages.dev';
const routes=['#/dashboard','#/classroom','#/buy','#/course/a1-live','#/admin','#/profile','#/certificate'];
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const route of routes){
  const p=await b.newPage(); await p.setViewport({width:390,height:844});
  await p.setRequestInterception(true);
  p.on('request',r=>{const u=r.url();if(u.includes('/api/')||u.includes('supabase'))return r.abort();r.continue()});
  const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,60))});
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_auth',JSON.stringify({uid:'u1',login:'demo',dn:'Demo',code:'A1LS-DEMO',role:'student',token:'x'}))});
  await p.goto(B+'/'+route,{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,1600));
  const r=await p.evaluate(()=>{
    const t=document.querySelector('#app').innerText.replace(/\s+/g,' ');
    const spinners=document.querySelectorAll('.state-loading,.stateLoading').length;
    return {len:t.length,spinners,head:t.slice(0,150)};
  });
  console.log(route,JSON.stringify({r,errs:errs.slice(0,2)}));
  await p.close();
}
await b.close();
