import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
const B='http://127.0.0.1:8811';
const srv=spawn('npx',['--yes','wrangler@3.114.0','pages','dev','.','--port','8811','--ip','127.0.0.1','--d1','DB','--binding','AUTH_SECRET=devsecret123','--binding','PAY_PROVIDER=manual','--binding','PAY_STORE=d1','--binding','PAY_CONFIG={"number":"+880 1700 000000"}','--persist-to','/tmp/wrstate3'],{cwd:process.cwd(),stdio:'ignore'});
for(let i=0;i<45;i++){try{if((await fetch(B+'/')).status===200)break}catch{}await new Promise(r=>setTimeout(r,1000))}
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const [w,lang] of [[390,'bn'],[1440,'bn'],[390,'en']]){
  const p=await br.newPage(); await p.setViewport({width:w,height:900});
  const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,70))});
  await p.evaluateOnNewDocument((l)=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_lang',l)},lang);
  await p.goto(B+'/#/buy',{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,1600));
  const r=await p.evaluate(()=>{
    const now=document.querySelector('.price-now'),was=document.querySelector('.price-was'),off=document.querySelector('.price-offer');
    const rows=[...document.querySelectorAll('.payrow')].map(x=>[x.querySelector('dt').textContent,x.querySelector('dd').textContent.trim().slice(0,40)]);
    const btn=document.querySelector('#buyBtn');
    return {now:now&&now.textContent,was:was&&was.textContent,offer:off&&off.textContent,rows,steps:document.querySelectorAll('.paysteps li').length,btn:btn&&btn.textContent,disabled:btn&&btn.disabled,warn:!!document.querySelector('.paywarn'),scrollW:document.documentElement.scrollWidth};
  });
  console.log(w,lang,JSON.stringify(r),errs.length?JSON.stringify(errs):'');
  await p.screenshot({path:`/tmp/BUY-${w}-${lang}.png`,fullPage:false});
  await p.close();
}
await br.close(); srv.kill(); process.exit(0);
