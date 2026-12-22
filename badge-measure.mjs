import puppeteer from 'puppeteer-core';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const p=await br.newPage();
await p.setContent('<html><body style="margin:0"><div id="w"></div></body></html>');
await p.addScriptTag({path:'promo.js'}).catch(()=>{});
const out=await p.evaluate(()=>{
  const mk=(small)=>{
    const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
    s.setAttribute('viewBox','0 0 96 96');s.setAttribute('width','96');s.setAttribute('height','96');
    s.innerHTML='<text x="48" y="'+(small?56:62)+'" text-anchor="middle" font-family="\'Noto Sans Bengali\',system-ui,sans-serif" font-size="'+(small?34:26)+'" font-weight="700">৫,০০০</text>'+
      (small?'':'<text x="48" y="79" text-anchor="middle" font-family="\'Noto Sans Bengali\',system-ui,sans-serif" font-size="16" font-weight="600">ছাড়</text>');
    document.body.appendChild(s);
    const t=[...s.querySelectorAll('text')].map(n=>{const b=n.getBBox();return {txt:n.textContent,x1:Math.round(b.x),x2:Math.round(b.x+b.width),y1:Math.round(b.y),y2:Math.round(b.y+b.height)}});
    s.remove(); return t;
  };
  return {normal:mk(false),small:mk(true)};
});
console.log(JSON.stringify(out,null,1));
await br.close();
