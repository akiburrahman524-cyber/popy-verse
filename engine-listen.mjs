import puppeteer from 'puppeteer-core';
const B=process.argv[2]||'http://127.0.0.1:8825';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const out={};
const mk=async(pref)=>{
  const c=await br.createBrowserContext();const pg=await c.newPage();
  await pg.setViewport({width:390,height:844});
  await pg.setRequestInterception(true);
  pg.on('request',r=>{ if(/\/(rest|auth)\/|\/api\//.test(r.url())) return r.abort('failed'); r.continue(); });
  await pg.evaluateOnNewDocument((pref)=>{
    localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_theme','light');localStorage.setItem('popy_lang','bn');
    localStorage.setItem('popy',JSON.stringify(pref));
  },pref);
  return {c,pg};
};

// correct run
{
  const {c,pg}=await mk({lsIdx:0});
  await pg.goto(B+'/#/listen',{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,1400));
  const qs=await pg.evaluate(()=>{
    const set=window.LISTEN_SETS[0];
    return [{a:set.r1.a}].concat((set.r1.d||[]).map(q=>({a:q.a}))).map(q=>q.a);
  });
  for(let i=0;i<qs.length;i++) await pg.click(`.opt[data-i="${i}"][data-j="${qs[i]}"]`);
  await pg.click('#lsub');
  await new Promise(x=>setTimeout(x,700));
  out.correct=await pg.evaluate(()=>{
    const set=window.LISTEN_SETS[0];
    const quotes=[...document.querySelectorAll('.explist li')].map(li=>{
      const m=li.innerText.match(/রেকর্ডিংয়ে বলা হয়েছে: “(.+?)”/);
      const q=m?m[1]:null;
      return q?{q,inScript:set.r1.say.indexOf(q)>=0}:{q,noQuote:true};
    });
    return {
      res:document.querySelector('#lres .res')?.textContent.trim(),
      quotes,
      stored:JSON.parse(localStorage.getItem('popy')||'{}').listen,
      lessonTouched:!!(JSON.parse(localStorage.getItem('popy')||'{}').lessons||{})[1]
    };
  });
  // next set advances
  await pg.click('#lnext');
  await new Promise(x=>setTimeout(x,900));
  out.nextSet=await pg.evaluate(()=>({idx:JSON.parse(localStorage.getItem('popy')||'{}').lsIdx}));
  await c.close();
}

// wrong run + partial submit
{
  const {c,pg}=await mk({lsIdx:0});
  await pg.goto(B+'/#/listen',{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,1400));
  await pg.click('.opt[data-i="0"][data-j="0"]');
  await pg.click('#lsub');
  await new Promise(x=>setTimeout(x,400));
  out.partial=await pg.evaluate(()=>({note:(document.getElementById('lres')||{}).innerText?.trim(),stored:JSON.parse(localStorage.getItem('popy')||'{}').listen||null}));
  const qs=await pg.evaluate(()=>{
    const set=window.LISTEN_SETS[0];
    return [{a:set.r1.a,o:set.r1.opts.length}].concat((set.r1.d||[]).map(q=>({a:q.a,o:q.o.length}))).map(q=>({a:q.a,o:q.o}));
  });
  for(let i=0;i<qs.length;i++){ const wrong=(qs[i].a+1)%qs[i].o; await pg.click(`.opt[data-i="${i}"][data-j="${wrong}"]`); }
  await pg.click('#lsub');
  await new Promise(x=>setTimeout(x,600));
  out.wrong=await pg.evaluate(()=>({res:document.querySelector('#lres .res')?.textContent.trim(),stored:JSON.parse(localStorage.getItem('popy')||'{}').listen}));
  await pg.screenshot({path:'/downloads/LISTEN-390.png'});
  await c.close();
}
console.log(JSON.stringify(out,null,1));
await br.close();
