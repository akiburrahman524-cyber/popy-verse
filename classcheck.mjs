import puppeteer from 'puppeteer-core';
const B=process.argv[2]||'https://a1ieltslifeskills.pages.dev';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const out={};
for(const w of [390,1440]){
  const c=await br.createBrowserContext();const pg=await c.newPage();
  await pg.setViewport({width:w,height:w===390?844:900});
  await pg.evaluateOnNewDocument(()=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_theme','light');localStorage.setItem('popy_lang','bn')});
  await pg.goto(B+'/#/classroom',{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,3000));
  const grid=await pg.evaluate(()=>({
    cards:document.querySelectorAll('.vcard').length,
    titles:[...document.querySelectorAll('.vcard b')].map(b=>b.textContent.trim().slice(0,60)),
    thumbOk:[...document.querySelectorAll('.vcard img')].map(i=>i.complete&&i.naturalWidth>0),
    meta:[...document.querySelectorAll('.vmeta')].map(m=>m.textContent.trim()),
    err:!!document.querySelector('.state-error')
  }));
  await pg.screenshot({path:`/downloads/CLASS-${w}.png`,fullPage:false});
  await pg.evaluate(()=>{const b=document.querySelector('.vcard');if(b)b.click()});
  await new Promise(x=>setTimeout(x,2500));
  const player=await pg.evaluate(()=>{
    const wrap=document.getElementById('playerWrap');
    const fr=document.querySelector('#player iframe');
    return {wrapShown:wrap?!wrap.hidden:null, iframe:fr?fr.getAttribute('src'):null, title:(document.getElementById('playerTitle')||{}).textContent||null};
  });
  await pg.screenshot({path:`/downloads/CLASS-${w}-player.png`,fullPage:false});
  out[w]={grid,player};
  await c.close();
}
console.log(JSON.stringify(out,null,1));
await br.close();
