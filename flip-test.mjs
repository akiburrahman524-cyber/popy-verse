import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
const B='http://127.0.0.1:8818';
// no PAY_CONFIG override: the page must work from the file config alone
const srv=spawn('npx',['--yes','wrangler@3.114.0','pages','dev','.','--port','8818','--ip','127.0.0.1','--d1','DB','--binding','AUTH_SECRET=devsecret123','--binding','PAY_PROVIDER=manual','--binding','PAY_STORE=d1','--persist-to','/tmp/wrstate3'],{cwd:process.cwd(),stdio:'ignore'});
for(let i=0;i<45;i++){try{if((await fetch(B+'/')).status===200)break}catch{}await new Promise(r=>setTimeout(r,1000))}
const post=(p,b,h={})=>fetch(B+p,{method:'POST',headers:{'content-type':'application/json',...h},body:JSON.stringify(b)});
const S=await (await post('/auth/v1/signup',{email:`fl${Date.now()}@example.com`,password:'TestPass123',data:{login_name:'flipx',display_name:'Flip X'}})).json();
const AU={uid:S.user.id,at:S.access_token,rt:S.refresh_token,exp:Date.now()+3000*1000,login:'flipx',dn:'Flip X',code:'A1LS-FLIP',role:'student'};
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const p=await br.newPage(); await p.setViewport({width:390,height:900});
const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,80))});
const reqs=[];p.on('response',r=>{if(r.url().includes('/api/checkout/'))reqs.push(r.status()+' '+r.url().replace(B,''))});
await p.evaluateOnNewDocument((au)=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_auth',JSON.stringify(au))},AU);
await p.goto(B+'/#/buy',{waitUntil:'domcontentloaded',timeout:30000});
await new Promise(x=>setTimeout(x,2500));
console.log('1 as a visitor sees it:',JSON.stringify(await p.evaluate(()=>{
  const rows=[...document.querySelectorAll('.payrow')].map(x=>[x.querySelector('dt').textContent,x.querySelector('dd').textContent.trim().slice(0,40)]);
  const b=document.querySelector('#buyBtn');
  return {now:(document.querySelector('.price-now')||{}).textContent,was:(document.querySelector('.price-was')||{}).textContent,offer:(document.querySelector('.price-offer')||{}).textContent,rows,steps:document.querySelectorAll('.paysteps li').length,btn:b.textContent,disabled:b.disabled,warn:!!document.querySelector('.paywarn')};
})));
await p.click('#buyBtn'); await new Promise(x=>setTimeout(x,3000));
const after=await p.evaluate(()=>({hash:location.hash,orderRow:(document.querySelectorAll('.payrow')[5]||{}).innerText,orderBox:(document.querySelector('#orderBox')||{}).innerText}));
console.log('2 after clicking the enabled button:',JSON.stringify(after));
console.log('3 api calls:',JSON.stringify(reqs));
console.log('4 console errors:',errs.length?JSON.stringify(errs):'none');
await p.screenshot({path:'/tmp/FL-buy-after.png'});
await br.close(); srv.kill(); process.exit(0);
