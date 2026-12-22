import puppeteer from 'puppeteer-core';
const B='https://dev.a1ieltslifeskills.pages.dev';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
function state(){
  const d=new Date(),k=n=>{const x=new Date(d.getTime()-n*86400000);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
  return JSON.stringify({lessons:{1:{best:80,pass:1,ts:Date.now()}},sp:{1:{best:4,pass:1}},unl:{},mock:null,streak:{n:3,d:k(0)},name:'',act:{[k(6)]:1,[k(5)]:3,[k(3)]:2,[k(0)]:4},goal:{perDay:2}});
}
async function go(w,h,route,name,after){
  const p=await b.newPage(); await p.setViewport({width:w,height:h});
  const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,100))});
  await p.evaluateOnNewDocument((st)=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy',st)},state());
  await p.goto(B+'/'+route,{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,1200));
  if(after)await after(p);
  const g=await p.evaluate(()=>{
    const c=document.querySelector('.chart.weekchart'); if(!c)return{missing:1};
    const cb=c.querySelector('.cbars').getBoundingClientRect(),cd=c.querySelector('.cdays').getBoundingClientRect();
    return {barsW:Math.round(cb.width),stacked:cd.y>=cb.bottom-2,days:[...c.querySelectorAll('.cdays span')].map(s=>s.textContent).join(' '),bars:[...c.querySelectorAll('.cbars i')].map(i=>Math.round(i.getBoundingClientRect().height)),note:(c.parentElement.querySelector('p.muted')||{}).textContent,scrollW:document.documentElement.scrollWidth,clientW:document.documentElement.clientWidth};
  });
  const card=await p.evaluateHandle(()=>{const c=document.querySelector('.chart.weekchart');return c?c.closest('.panel'):null});
  try{await card.asElement().screenshot({path:'/tmp/L-'+name+'.png'})}catch(e){}
  console.log(name,JSON.stringify({g,errs}));
  await p.close();
}
await go(1440,900,'#/dashboard','dash1440');
await go(390,844,'#/dashboard','dash390');
await go(1440,900,'#/results','res1440');
await go(390,844,'#/results','res390');
await go(1440,900,'#/dashboard','last',async p=>{await p.select('#wkSel','1');await new Promise(x=>setTimeout(x,400))});
await go(320,700,'#/planner','plan320');
await b.close();
