import puppeteer from 'puppeteer-core';
const B=process.argv[2]||'http://127.0.0.1:8825';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const out={};
for(const [tag,theme,lang,q] of [['en-empty','light','en','zzzz'],['bn-empty','dark','bn','zzzz'],['en-hit','light','en','hello'],['bn-hit','dark','bn','নাম']]){
  const c=await br.createBrowserContext();const pg=await c.newPage();
  await pg.setViewport({width:390,height:844});
  await pg.evaluateOnNewDocument((t,l)=>{
    localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_theme',t);localStorage.setItem('popy_lang',l);
  },theme,lang);
  await pg.goto(B+'/#/vocab',{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,900));
  const before=await pg.evaluate(()=>({count:document.querySelector('#vn')?.textContent,empty:document.querySelector('#vempty')?document.querySelector('#vempty').hidden:null,placeholder:document.querySelector('#vq')?.placeholder}));
  await pg.type('#vq',q);
  await new Promise(x=>setTimeout(x,500));
  const after=await pg.evaluate(()=>{
    const em=document.querySelector('#vempty');
    const vis=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
    return {count:document.querySelector('#vn')?.textContent,emptyHidden:em?em.hidden:null,emptyVisible:vis(em),emptyText:em?em.textContent.trim():null,shown:[...document.querySelectorAll('.vitem')].filter(e=>e.style.display!=='none').length};
  });
  out[tag]={before,after};
  await pg.screenshot({path:`/downloads/VOC-${tag}.png`});
  await c.close();
}
console.log(JSON.stringify(out,null,1));
await br.close();
