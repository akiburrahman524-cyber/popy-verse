import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
const B='http://127.0.0.1:8812';
const srv=spawn('npx',['--yes','wrangler@3.114.0','pages','dev','.','--port','8812','--ip','127.0.0.1','--d1','DB','--binding','AUTH_SECRET=devsecret123','--binding','PAY_PROVIDER=manual','--binding','PAY_STORE=d1','--binding','PAY_CONFIG={"number":"+880 1700 000000"}','--persist-to','/tmp/wrstate3'],{cwd:process.cwd(),stdio:'ignore'});
for(let i=0;i<45;i++){try{if((await fetch(B+'/')).status===200)break}catch{}await new Promise(r=>setTimeout(r,1000))}
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
async function go(route,{w=390,lang='bn',pre=null,act=null,shot=null}={}){
  const p=await br.newPage(); await p.setViewport({width:w,height:900});
  const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,70))});
  await p.evaluateOnNewDocument((l,pr)=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_lang',l);if(pr)localStorage.setItem('popy_promo',pr)},lang,pre);
  await p.goto(B+'/'+route,{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,4500));
  const st=await p.evaluate(()=>{const c=document.getElementById('promoCard');if(!c)return{shown:false};const r=c.getBoundingClientRect();return{shown:true,text:c.innerText.replace(/\s+/g,' ').slice(0,120),w:Math.round(r.width),h:Math.round(r.height),bottom:Math.round(window.innerHeight-r.bottom),left:Math.round(r.left)}});
  if(act)await act(p);
  if(shot)await p.screenshot({path:shot});
  console.log(route,w,JSON.stringify(st),errs.length?JSON.stringify(errs):'');
  await p.close();
}
await go('#/',{shot:'/tmp/PR-home390.png'});
await go('#/',{w:1440,shot:'/tmp/PR-home1440.png'});
await go('#/buy',{});
await go('#/lesson/1',{});
await go('#/',{pre:'2027-launch-1'});
await go('#/',{shot:'/tmp/PR-dismiss.png',act:async p=>{await p.click('.promo-x');await new Promise(r=>setTimeout(r,400));const gone=await p.evaluate(()=>!document.getElementById('promoCard'));const key=await p.evaluate(()=>localStorage.getItem('popy_promo'));console.log('  after close: card gone',gone,'stored',key)}});
await go('#/',{pre:'2027-launch-1',act:async p=>{console.log('  reload after dismissal shows card:',await p.evaluate(()=>!!document.getElementById('promoCard')))}});
await br.close(); srv.kill(); process.exit(0);
