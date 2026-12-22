import puppeteer from 'puppeteer-core';
const B=process.argv[2]||'http://127.0.0.1:8825';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const c=await br.createBrowserContext();const pg=await c.newPage();
await pg.setViewport({width:390,height:844});
await pg.setRequestInterception(true);
pg.on('request',r=>{ if(/\/(rest|auth)\/|\/api\//.test(r.url())) return r.abort('failed'); r.continue(); });
await pg.evaluateOnNewDocument(()=>{
  delete window.SpeechRecognition; delete window.webkitSpeechRecognition;
  Object.defineProperty(window,'SpeechRecognition',{value:undefined,configurable:false});
  Object.defineProperty(window,'webkitSpeechRecognition',{value:undefined,configurable:false});
  localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_theme','light');localStorage.setItem('popy_lang','bn');
  localStorage.setItem('popy',JSON.stringify({lessons:{1:{pass:true,best:100,ts:Date.now()}},sp:{},unl:{},streak:{n:0},act:{}}));
});
const out={};
await pg.goto(B+'/#/speak/1',{waitUntil:'domcontentloaded'});
await new Promise(x=>setTimeout(x,1500));
out.start=await pg.evaluate(()=>({
  hasSR:!!(window.SpeechRecognition||window.webkitSpeechRecognition),
  mic:!!document.getElementById('mic'),
  fallback:!!document.getElementById('said'),
  note:(document.getElementById('mst')||{}).innerText
}));
const qn=await pg.evaluate(()=>((window.SPEAK||{})[1]||[]).length);
for(let i=0;i<qn;i++){
  await pg.click('#said').catch(()=>{});
  await new Promise(x=>setTimeout(x,450));
  if(i===0) out.firstAnswer=await pg.evaluate(()=>({out:(document.getElementById('out')||{}).innerText?.replace(/\s+/g,' ').slice(0,200)}));
  await pg.click('#nx').catch(()=>{});
  await new Promise(x=>setTimeout(x,450));
}
out.final=await pg.evaluate(()=>({
  text:document.body.innerText.replace(/\s+/g,' ').slice(0,220),
  sp:JSON.parse(localStorage.getItem('popy')||'{}').sp
}));
await pg.goto(B+'/#/me',{waitUntil:'domcontentloaded'});
await new Promise(x=>setTimeout(x,1200));
out.me=await pg.evaluate(()=>{
  const tr=document.querySelectorAll('#meProg tr')[0];
  return {row:tr?[...tr.querySelectorAll('td')].map(td=>(td.querySelector('img')||{}).getAttribute?.('src')+' '+td.textContent.trim()):null,
          completed:(document.body.innerText.match(/সম্পূর্ণ পাঠ:\s*\S+/)||[])[0]};
});
await pg.screenshot({path:'/downloads/SPEAK-390.png'});
console.log(JSON.stringify(out,null,1));
await br.close();
