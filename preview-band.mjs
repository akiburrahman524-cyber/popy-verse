import puppeteer from 'puppeteer-core';
const B='https://dev.a1ieltslifeskills.pages.dev';
// wait for the new build to be live
let live=false;
for(let i=0;i<40;i++){
  const css=await (await fetch(B+'/theme.css?cb='+Date.now())).text();
  if(css.includes('launch-offer band')){live=true;break}
  await new Promise(r=>setTimeout(r,5000));
}
console.log('new css live:',live);
if(!live) process.exit(2);
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const w of [390,1440])for(const r of ['','dashboard','buy','help']){
  const ctx=await br.createBrowserContext(); const p=await ctx.newPage();
  await p.setViewport({width:w,height:900,deviceScaleFactor:w===390?2:1});
  const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,80))});
  await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
  await p.goto(B+'/#'+('/'+r),{waitUntil:'domcontentloaded',timeout:40000});
  await new Promise(x=>setTimeout(x,4200));
  const st=await p.evaluate(()=>{
    const hdr=document.querySelector('header.top');
    const burgers=[...hdr.querySelectorAll('button')].filter(b=>b.offsetParent!==null&&b.textContent.trim()==='☰').map(b=>b.id);
    const band=document.getElementById('promoCard'); let bi=null;
    if(band){const r=band.getBoundingClientRect(),hr=hdr.getBoundingClientRect();
      const pts=[];for(let i=1;i<=4;i++){const el=document.elementFromPoint(Math.round(r.left+r.width*i/5),Math.round(r.top+r.height/2));pts.push(el?(band.contains(el)||el===band?'band':(el.className||el.tagName)):'none')}
      bi={top:Math.round(r.top),bottom:Math.round(hr.bottom),h:Math.round(r.height),hits:[...new Set(pts)],text:band.innerText.replace(/\s+/g,' ')};}
    return {burgers,band:bi,sw:document.documentElement.scrollWidth,iw:innerWidth,price:window.PRICE&&{payable:window.PRICE.payable,live:window.PRICE.offer_live}};
  });
  console.log(w,r||'home',JSON.stringify(st),errs.length?'ERR:'+JSON.stringify(errs.slice(0,2)):'');
  if(w===390&&r==='')await p.screenshot({path:'/downloads/student-offer-390.png'});
  if(w===1440&&r==='')await p.screenshot({path:'/downloads/student-offer-1440.png'});
  if(w===390&&r==='dashboard')await p.screenshot({path:'/downloads/band-dashboard-390.png'});
  await p.close(); await ctx.close();
}
await br.close();
