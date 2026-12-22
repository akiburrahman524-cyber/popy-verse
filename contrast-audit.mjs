import puppeteer from 'puppeteer-core';
const B=process.argv[2]||'http://127.0.0.1:8825';
const THEME=process.argv[3]||'dark';
const P={base:15000,discount:5000,payable:10000,currency:'BDT',offer_live:true,ends_at:'2027-01-31T23:59:59+06:00',label:{bn:'x',en:'x'}};
const routes=['','dashboard','courses','topics','practice','results','help','guide','buy','quiz','lesson/1','login','bookmarks','planner','classroom','session/1','a1'];
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const all=[];
for(const w of [390,1440])for(const r of routes){
  const ctx=await br.createBrowserContext(); const p=await ctx.newPage();
  await p.setViewport({width:w,height:900});
  await p.evaluateOnNewDocument((t)=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_theme',t)},THEME);
  await p.goto(B+'/#'+('/'+r),{waitUntil:'domcontentloaded',timeout:25000});
  await p.evaluate((pr)=>{window.PRICE=pr},P);
  await new Promise(x=>setTimeout(x,1800));
  const bad=await p.evaluate(()=>{
    const lum=(c)=>{const [r,g,b]=c.map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});return 0.2126*r+0.7152*g+0.0722*b};
    const parse=(s)=>{const m=s.match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(',').map(x=>parseFloat(x));return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}};
    const blend=(f,b)=>({r:f.r*f.a+b.r*(1-f.a),g:f.g*f.a+b.g*(1-f.a),b:f.b*f.a+b.b*(1-f.a),a:1});
    const eff=(el)=>{
      let cur=el, stack=[];
      while(cur&&cur!==document.documentElement){
        const cs=getComputedStyle(cur);
        if(cs.backgroundImage&&cs.backgroundImage!=='none')return {img:true};
        const c=parse(cs.backgroundColor);
        if(c&&c.a>0){stack.push(c); if(c.a>=1)break;}
        cur=cur.parentElement;
      }
      let base={r:11,g:21,b:38,a:1};
      for(let i=stack.length-1;i>=0;i--)base=blend(stack[i],base);
      return base;
    };
    const out=[];
    const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    const seen=new Set();
    while(walk.nextNode()){
      const t=walk.currentNode; const txt=t.textContent.trim();
      if(!txt||txt.length<2)continue;
      const el=t.parentElement; if(!el)continue;
      const cs=getComputedStyle(el);
      if(cs.visibility==='hidden'||cs.display==='none')continue;
      const r0=el.getBoundingClientRect(); if(r0.width<2||r0.height<2)continue;
      const fg=parse(cs.color); if(!fg)continue;
      const bg=eff(el);
      if(bg.img){const key='IMG|'+(el.className||el.tagName); if(!seen.has(key)){seen.add(key);out.push({sel:(el.tagName+'.'+el.className).slice(0,60),txt:txt.slice(0,28),ratio:'image',color:cs.color,size:cs.fontSize})}continue}
      const f=blend(fg,bg);
      const L1=lum([f.r,f.g,f.b]),L2=lum([bg.r,bg.g,bg.b]);
      const ratio=(Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
      const fs=parseFloat(cs.fontSize), bold=parseInt(cs.fontWeight)>=700;
      const large=fs>=24||(fs>=18.66&&bold);
      const need=large?3:4.5;
      if(ratio<need){
        const key=el.tagName+'.'+el.className+'|'+cs.color+'|'+Math.round(ratio*10);
        if(seen.has(key))continue; seen.add(key);
        out.push({sel:(el.tagName+'.'+String(el.className).replace(/\s+/g,'.')).slice(0,60),txt:txt.slice(0,28),ratio:+ratio.toFixed(2),need,color:cs.color,bg:`rgb(${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)})`,fs:cs.fontSize});
      }
    }
    return out;
  });
  if(bad.length)all.push({w,r:r||'home',bad});
  await p.close(); await ctx.close();
}
console.log(JSON.stringify(all,null,0));
await br.close();
