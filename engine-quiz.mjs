import puppeteer from 'puppeteer-core';
const B=process.argv[2]||'http://127.0.0.1:8825';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const fresh=async()=>{
  const c=await br.createBrowserContext();const pg=await c.newPage();
  await pg.setViewport({width:390,height:844});
  await pg.setRequestInterception(true);
  pg.on('request',r=>{ if(/\/(rest|auth)\/|\/api\//.test(r.url())) return r.abort('failed'); r.continue(); });
  await pg.evaluateOnNewDocument(()=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_theme','light');localStorage.setItem('popy_lang','bn')});
  return {c,pg};
};
const out={};

// A: all answers correct
{
  const {c,pg}=await fresh();
  await pg.goto(B+'/#/lesson/1',{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,1200));
  const n=await pg.evaluate(()=>window.LESSONS[0].quiz.length);
  for(let i=0;i<n;i++){
    const correct=await pg.evaluate(i=>window.LESSONS[0].quiz[i].a,i);
    await pg.click(`.q[data-i="${i}"] .opt[data-j="${correct}"]`);
  }
  await pg.click('#sub');
  await new Promise(x=>setTimeout(x,700));
  out.allCorrect=await pg.evaluate(()=>({
    res:document.querySelector('#qres .res')?.textContent.trim(),
    stored:JSON.parse(localStorage.getItem('popy')||'{}').lessons
  }));
  // persistence across reload
  await pg.reload({waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,1200));
  out.afterReload=await pg.evaluate(()=>{
    const s=JSON.parse(localStorage.getItem('popy')||'{}');
    return {lesson1:s.lessons&&s.lessons[1]};
  });
  await pg.goto(B+'/#/me',{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,1200));
  out.meAfterQuizPass=await pg.evaluate(()=>{
    const t=document.body.innerText;
    const rows=[...document.querySelectorAll('#meProg tr')].slice(0,2).map(r=>r.innerText.replace(/\s+/g,' '));
    return {completed:(t.match(/সম্পূর্ণ পাঠ:\s*\S+/)||[])[0],rows};
  });
  await c.close();
}

// B: all answers wrong
{
  const {c,pg}=await fresh();
  await pg.goto(B+'/#/lesson/1',{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,1200));
  const n=await pg.evaluate(()=>window.LESSONS[0].quiz.length);
  for(let i=0;i<n;i++){
    const idx=await pg.evaluate(i=>{const q=window.LESSONS[0].quiz[i];return (q.a+1)%q.o.length},i);
    await pg.click(`.q[data-i="${i}"] .opt[data-j="${idx}"]`);
  }
  await pg.click('#sub');
  await new Promise(x=>setTimeout(x,700));
  out.allWrong=await pg.evaluate(()=>({
    res:document.querySelector('#qres .res')?.textContent.trim(),
    stored:JSON.parse(localStorage.getItem('popy')||'{}').lessons
  }));
  await c.close();
}

// C: partial answers refused, and lesson 2 stays locked
{
  const {c,pg}=await fresh();
  await pg.goto(B+'/#/lesson/1',{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,1200));
  await pg.click('.q[data-i="0"] .opt[data-j="0"]');
  await pg.click('#sub');
  await new Promise(x=>setTimeout(x,400));
  out.partial=await pg.evaluate(()=>({note:(document.querySelector('#qres')||{}).innerText||'',stored:JSON.parse(localStorage.getItem('popy')||'{}').lessons||null}));
  await pg.goto(B+'/#/lesson/2',{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,900));
  out.lesson2Locked=await pg.evaluate(()=>({locked:/তালা দেওয়া/.test(document.body.innerText),unlockBtn:!!document.getElementById('unl')}));
  await pg.click('#unl').catch(()=>{});
  await new Promise(x=>setTimeout(x,900));
  out.afterUnlock=await pg.evaluate(()=>({locked:/তালা দেওয়া/.test(document.body.innerText),hasQuiz:!!document.querySelector('#quiz .q')}));
  await c.close();
}
console.log(JSON.stringify(out,null,1));
await br.close();
