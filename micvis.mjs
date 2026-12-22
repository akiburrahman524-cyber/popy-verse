import puppeteer from 'puppeteer-core';
const B=process.argv[2];
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const pg=await br.newPage();await pg.setViewport({width:390,height:844});
await pg.setRequestInterception(true);
pg.on('request',r=>{ if(/\/(rest|auth)\/|\/api\//.test(r.url())) return r.abort('failed'); r.continue(); });
await pg.evaluateOnNewDocument(()=>{
  Object.defineProperty(window,'SpeechRecognition',{value:undefined,configurable:false});
  Object.defineProperty(window,'webkitSpeechRecognition',{value:undefined,configurable:false});
  localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_lang','bn');
  localStorage.setItem('popy',JSON.stringify({lessons:{1:{pass:true,best:100,ts:Date.now()}},sp:{},unl:{}}));
});
await pg.goto(B+'/#/speak/1',{waitUntil:'domcontentloaded'});
await new Promise(x=>setTimeout(x,1500));
console.log(JSON.stringify(await pg.evaluate(()=>{
  const m=document.getElementById('mic');
  const r=m?m.getBoundingClientRect():null;
  return {display:m?getComputedStyle(m).display:null,w:r?Math.round(r.width):null,h:r?Math.round(r.height):null};
})));
await br.close();
