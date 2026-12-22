import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
const B='http://127.0.0.1:8813';
const srv=spawn('npx',['--yes','wrangler@3.114.0','pages','dev','.','--port','8813','--ip','127.0.0.1','--d1','DB','--binding','AUTH_SECRET=devsecret123','--binding','PAY_PROVIDER=manual','--binding','PAY_STORE=d1','--binding','PAY_CONFIG={"number":"+880 1700 000000"}','--persist-to','/tmp/wrstate3'],{cwd:process.cwd(),stdio:'ignore'});
for(let i=0;i<45;i++){try{if((await fetch(B+'/')).status===200)break}catch{}await new Promise(r=>setTimeout(r,1000))}
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const ctx=await br.createBrowserContext(); const p=await ctx.newPage(); await p.setViewport({width:390,height:900});
await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
await p.goto(B+'/#/',{waitUntil:'domcontentloaded',timeout:30000});
await new Promise(x=>setTimeout(x,4200));
console.log('1 shown:',await p.evaluate(()=>!!document.getElementById('promoCard')));
await p.click('.promo-x'); await new Promise(x=>setTimeout(x,400));
console.log('2 after close: gone',await p.evaluate(()=>!document.getElementById('promoCard')),'stored',await p.evaluate(()=>localStorage.getItem('popy_promo')));
await p.reload({waitUntil:'domcontentloaded'}); await new Promise(x=>setTimeout(x,4200));
console.log('3 after reload: card',await p.evaluate(()=>!!document.getElementById('promoCard')));
await p.goto(B+'/#/courses',{waitUntil:'domcontentloaded'}); await new Promise(x=>setTimeout(x,3000));
console.log('4 courses after dismissal:',await p.evaluate(()=>!!document.getElementById('promoCard')));
await br.close(); srv.kill(); process.exit(0);
