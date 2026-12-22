import puppeteer from 'puppeteer-core';
const B=process.argv[2]||'http://127.0.0.1:8825';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const out={};
const mk=async()=>{
  const c=await br.createBrowserContext();const pg=await c.newPage();
  await pg.setViewport({width:390,height:844});
  await pg.setRequestInterception(true);
  pg.on('request',r=>{ if(/\/(rest|auth)\/|\/api\//.test(r.url())) return r.abort('failed'); r.continue(); });
  await pg.evaluateOnNewDocument(()=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_theme','light');localStorage.setItem('popy_lang','bn');localStorage.setItem('popy',JSON.stringify({lessons:{},sp:{},unl:{},streak:{n:0},act:{}}))});
  return {c,pg};
};
const run=async(pickRubric,li)=>{
  const {c,pg}=await mk();
  await pg.goto(B+'/#/mock',{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,1300));
  const roles=await pg.evaluate(()=>[...document.querySelectorAll('[data-role]')].map(b=>b.dataset.role));
  await pg.click('[data-role="solo"]');
  await new Promise(x=>setTimeout(x,900));
  for(const step of [0,1]){
    await pg.evaluate(()=>{const b=document.getElementById('next');if(b)b.click()});
    await new Promise(x=>setTimeout(x,800));
  }
  // listening step: answer whatever is offered, then submit inside #lis
  const lis=await pg.evaluate(()=>{
    const box=document.getElementById('lis');
    if(!box)return null;
    return {opts:box.querySelectorAll('.opt').length, buttons:[...box.querySelectorAll('button')].map(b=>b.id||b.className)};
  });
  if(lis&&lis.opts){
    const idxs=await pg.evaluate(()=>[...document.querySelectorAll('#lis div.q[data-i]')].map(q=>q.dataset.i));
    await pg.evaluate(()=>{document.querySelectorAll('#lis div.q[data-i]').forEach(q=>{const o=q.querySelector('.opt[data-j="0"]');if(o)o.click()})});
    await pg.evaluate(()=>{const b=document.getElementById('chk');if(b)b.click()});
    await new Promise(x=>setTimeout(x,700));
    // read which options the checker marked right, then answer them for a full listening score
    const right=await pg.evaluate(()=>[...document.querySelectorAll('#lis div.q[data-i]')].map(q=>{
      const r=q.querySelector('.opt.right');return {i:q.dataset.i,j:r?r.dataset.j:null};
    }));
    await pg.evaluate((right)=>{right.forEach(r=>{const o=document.querySelector(`#lis div.q[data-i="${r.i}"] .opt[data-j="${r.j}"]`);if(o)o.click()})},right);
    await pg.evaluate(()=>{const b=document.getElementById('chk');if(b)b.click()});
    await new Promise(x=>setTimeout(x,700));
    out.lisScore=await pg.evaluate(()=>{const e=document.querySelector('#lis .res');return e?e.textContent.trim():null});
  }
  out.roles=roles; out.lis=lis;
  const enabled=await pg.evaluate(()=>!document.getElementById('next').disabled);
  out.listeningUnlocksNext=enabled;
  for(let k=0;k<3;k++){
    const has=await pg.evaluate(()=>!!document.getElementById('calc'));
    if(has)break;
    const nb=await pg.evaluate(()=>{const b=document.getElementById('next');return b&&!b.disabled});
    if(!nb)break;
    await pg.evaluate(()=>{const b=document.getElementById('next');if(b)b.click()});
    await new Promise(x=>setTimeout(x,900));
  }
  // result view
  const rubric=await pg.evaluate(()=>{
    const q={};
    document.querySelectorAll('[data-rb]').forEach(b=>{const k=b.dataset.rb;(q[k]=q[k]||[]).push(b.dataset.v)});
    return q;
  });
  out.rubric=rubric;
  for(const k of Object.keys(rubric)){
    const vals=rubric[k];
    const v=pickRubric==='max'?vals[vals.length-1]:(pickRubric==='min'?vals[0]:vals[0]);
    await pg.evaluate((k,v)=>{const b=document.querySelector(`[data-rb="${k}"][data-v="${v}"]`);if(b)b.click()},k,v);
  }
  const liIn=await pg.evaluate(()=>!!document.getElementById('liIn'));
  if(liIn){ await pg.click('#liIn'); await pg.type('#liIn',String(li)); }
  await pg.evaluate(()=>{const b=document.getElementById('calc');if(b)b.click()});
  await new Promise(x=>setTimeout(x,700));
  out[pickRubric+'_result']=await pg.evaluate(()=>({
    fin:(document.getElementById('fin')||{}).innerText?.replace(/\s+/g,' ').slice(0,260),
    mock:JSON.parse(localStorage.getItem('popy')||'{}').mock,
    hist:(JSON.parse(localStorage.getItem('popy')||'{}').mockHist||[]).length,
    liInput:!!document.getElementById('liIn')
  }));
  if(pickRubric==='max')await pg.screenshot({path:'/downloads/MOCK-result.png'});
  await c.close();
};
await run('max',6);
await run('min',0);
console.log(JSON.stringify(out,null,1));
await br.close();
