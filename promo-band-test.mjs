import puppeteer from 'puppeteer-core';
const B='http://127.0.0.1:8821';
const P={base:15000,discount:5000,payable:10000,currency:'BDT',offer_live:true,ends_at:'2027-01-31T23:59:59+06:00',label:{bn:'x',en:'x'}};
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const routes=['','dashboard','courses','topics','practice','results','help','guide','bookmarks','buy'];
for(const w of [390,1440]){
  for(const r of routes){
    const ctx=await br.createBrowserContext(); const p=await ctx.newPage();
    await p.setViewport({width:w,height:900});
    const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,70))});
    await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
    await p.goto(B+'/#/'+r,{waitUntil:'domcontentloaded',timeout:20000});
    await p.evaluate((pr)=>{window.PRICE=pr},P);
    await new Promise(x=>setTimeout(x,2400));
    const st=await p.evaluate(()=>{
      const hdr=document.querySelector('header.top');
      const burgers=[...hdr.querySelectorAll('button')].filter(b=>b.offsetParent!==null&&b.textContent.trim()==='☰').map(b=>b.id);
      const band=document.getElementById('promoCard');
      let bandInfo=null;
      if(band){const r=band.getBoundingClientRect(),hr=hdr.getBoundingClientRect();
        const pts=[];for(let i=1;i<=4;i++){const x=Math.round(r.left+r.width*i/5),y=Math.round(r.top+r.height/2);
          const el=document.elementFromPoint(x,y);pts.push(el?(band.contains(el)||el===band?'band':(el.className||el.tagName)):'none')}
        bandInfo={top:Math.round(r.top),h:Math.round(r.height),belowHeader:Math.round(r.top)>=Math.round(hr.bottom)-1,hits:[...new Set(pts)],
          text:band.innerText.replace(/\s+/g,' ').slice(0,90),ctaH:Math.round(band.querySelector('.promo-cta').getBoundingClientRect().height),
          xH:Math.round(band.querySelector('.promo-x').getBoundingClientRect().height)};}
      return {burgers,band:bandInfo,sw:document.documentElement.scrollWidth,iw:window.innerWidth,body:document.body.className};
    });
    console.log(w,r||'home',JSON.stringify(st),errs.length?'ERR:'+JSON.stringify(errs.slice(0,2)):'');
    if((r===''||r==='dashboard')&&w===390)await p.screenshot({path:`/tmp/BAND-${r||'home'}-390.png`});
    if((r===''||r==='dashboard')&&w===1440)await p.screenshot({path:`/tmp/BAND-${r||'home'}-1440.png`});
    await p.close(); await ctx.close();
  }
}
await br.close();
