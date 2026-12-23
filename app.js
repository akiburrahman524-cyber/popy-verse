(function(){
"use strict";
var L=window.LESSONS, $=function(s,r){return (r||document).querySelector(s)}, app=$("#app");
var PASS=70;
var BNAME=(window.BRAND&&window.BRAND.name)||"A1 IELTS Life Skills";
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function load(){try{return JSON.parse(localStorage.getItem("popy")||"{}")}catch(e){return {}}}
function save(d){try{localStorage.setItem("popy",JSON.stringify(d))}catch(e){}try{sync()}catch(e){}}
var S=load(); S.lessons=S.lessons||{}; S.mock=S.mock||null; S.streak=S.streak||{n:0,d:""}; S.name=S.name||""; S.sp=S.sp||{}; S.unl=S.unl||{};
function qdone(id){return !!(S.lessons[id]&&S.lessons[id].pass)}
function sdone(id){return !!(S.sp[id]&&S.sp[id].pass)}
function done(id){return qdone(id)&&sdone(id)}
function unlocked(id){return id===1||done(id-1)||!!S.unl[id]}
function nDone(){return L.filter(function(l){return done(l.id)}).length}
// ---- speech
var voices=[];function loadV(){if("speechSynthesis" in window)voices=speechSynthesis.getVoices()}
if("speechSynthesis" in window){loadV();speechSynthesis.onvoiceschanged=loadV}
function pick(lang){var p=lang.slice(0,2);return voices.find(function(v){return v.lang.replace("_","-")===lang})||voices.find(function(v){return v.lang.slice(0,2)===p})}
function say(text,lang,cb,rate,role){
  try{if(window._aud){window._aud.onended=null;window._aud.pause()}}catch(e){}
  role=role||(lang==="bn"?"bn":"en");var f=window.AUDIO&&window.AUDIO[role+"|"+text];
  if(f){var a=new Audio("audio/"+f);window._aud=a;a.onended=function(){cb&&cb(true)};a.onerror=function(){tts(text,lang,cb,rate)};var pr=a.play();if(pr&&pr.catch)pr.catch(function(){cb&&cb(false)});return}
  tts(text,lang,cb,rate);
}
function tts(text,lang,cb,rate){
  if(!("speechSynthesis" in window)){cb&&cb(false);return}
  speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(text);var v=pick(lang==="bn"?"bn-BD":"en-GB")||pick(lang==="bn"?"bn-IN":"en-US");
  if(v){u.voice=v;u.lang=v.lang}else{u.lang=lang==="bn"?"bn-BD":"en-GB"}
  u.rate=rate||(lang==="bn"?0.95:0.8);u.onend=function(){cb&&cb(true)};u.onerror=function(){cb&&cb(false)};speechSynthesis.speak(u);
}
function hasBn(){return !!window.AUDIO|| !!pick("bn-BD")||!!pick("bn-IN")}
document.addEventListener("click",function(e){var b=e.target.closest("[data-say]");if(b){say(b.getAttribute("data-say"),b.getAttribute("data-lang")||"en",null,null,b.getAttribute("data-role")||null)}});
function today(){return new Date().toISOString().slice(0,10)}
function setTitle(t){document.title=(t.indexOf(BNAME)===0||t.indexOf("IELTS Life Skills")>=0?t:t+" · "+BNAME)}
function hero(){
 return '<section class="hero"><div class="wrap"><div><span class="kicker">বিনামূল্যে · সহজ বাংলায়</span><h1>বাংলায় বুঝুন,<br>ইংরেজিতে বলুন</h1><p class="lead">IELTS Life Skills A1 পরীক্ষার জন্য ধাপে ধাপে প্রস্তুতি। প্রতিটি পাঠে আগে বাংলায় ব্যাখ্যা, তারপর ইংরেজি প্র্যাক্টিস, শেষে বাংলা অনুবাদ। ছবি, অ্যানিমেশন ও শোনার অনুশীলনসহ।</p><div class="row"><a class="btn sun" href="#/a1">A1 কোর্স শুরু করুন</a><a class="btn ghost" href="#/guide">পরীক্ষা কীভাবে হয় দেখুন</a></div></div>'+
 '<div class="stage" aria-hidden="true"><span class="big" style="left:14%;top:56%">🎤</span><span class="big" style="left:64%;top:58%;animation-delay:-2s">🎧</span><span class="big" style="left:42%;top:14%;font-size:3rem;animation-delay:-1s">📖</span><span class="big" style="left:78%;top:12%;font-size:2.6rem;animation-delay:-3s">🇬🇧</span>'+
 '<div class="bubble" style="left:8%;top:18%;animation-delay:.4s">What is your name?</div><div class="bubble" style="left:40%;top:36%;animation-delay:1.6s;background:#fff4de">My name is Nadia.</div><div class="bubble" style="left:50%;top:82%;animation-delay:2.8s;font-size:.95rem">আমার নাম নাদিয়া।</div></div></div></section>';
}
var EMO=window.EMO||{};var ERX=/(?:[\u{1F1E6}-\u{1F1FF}]{2})|(?:[\u00a9\u00ae\u203c-\u3299\u{1F000}-\u{1FAFF}](?:\ufe0f|[\u{1F3FB}-\u{1F3FF}])?(?:\u200d[\u2190-\u3299\u{1F000}-\u{1FAFF}]\ufe0f?)*)/gu;
function emojify(root){
 var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),nodes=[],n;
 while((n=w.nextNode())){var p=n.parentNode.nodeName;if(p==="SCRIPT"||p==="TEXTAREA"||p==="STYLE")continue;ERX.lastIndex=0;if(ERX.test(n.nodeValue))nodes.push(n)}
 nodes.forEach(function(t){var s=t.nodeValue,f=document.createDocumentFragment(),last=0,m;ERX.lastIndex=0;
  while((m=ERX.exec(s))){var k=EMO[m[0]];if(!k)continue;if(m.index>last)f.appendChild(document.createTextNode(s.slice(last,m.index)));var im=document.createElement("img");im.src="emoji/"+k+".svg";im.alt=m[0];im.className="emo";im.setAttribute("aria-hidden","true");im.alt="";f.appendChild(im);last=m.index+m[0].length}
  if(last===0)return;if(last<s.length)f.appendChild(document.createTextNode(s.slice(last)));t.parentNode.replaceChild(f,t)});
}
var V={};
V.home=function(){
 setTitle("IELTS Life Skills A1 বাংলায়");
 var h='<div class="wrap home">';
 h+='<section class="hero-band home-hero"><div class="hb-txt"><p class="kicker2">বিনামূল্যে · সহজ বাংলায়</p><h1>বাংলায় বুঝুন,<br>ইংরেজিতে বলুন</h1><p>IELTS Life Skills A1 পরীক্ষার জন্য ধাপে ধাপে প্রস্তুতি। আগে বাংলায় ব্যাখ্যা, তারপর ইংরেজি প্র্যাক্টিস, শেষে কুইজ।</p><div class="row"><a class="btn sun" href="#/dashboard">শেখা শুরু করুন →</a><a class="btn ghost light" href="#/guide">পরীক্ষার গাইড</a></div></div></section>';
 h+='<section class="blk"><h2>আপনার লেভেল বেছে নিন</h2><div class="grid lvls">';
 h+='<a class="card lvl" href="#/a1"><span class="ic">🎓</span><h3>IELTS Life Skills A1</h3><p>UK স্বামী/স্ত্রী ভিসার জন্য বলা ও শোনার পরীক্ষা। ১০টি পাঠ, কুইজ, মক পরীক্ষা।</p><span class="tag done">চালু</span></a>';
 h+='<a class="card lvl" href="#/a2"><span class="ic">🇬🇧</span><h3>IELTS Life Skills A2</h3><p>শুধু UK-তে দেওয়া যায়। এখানে বাক্য প্র্যাক্টিস আছে, পূর্ণ কোর্স নেই।</p><span class="tag">প্র্যাক্টিস</span></a>';
 h+='<div class="card lvl soon"><span class="ic">📚</span><h3>IELTS Life Skills B1</h3><p>স্থায়ী বসবাস ও নাগরিকত্বের জন্য। কনটেন্ট এখনো লেখা হচ্ছে।</p><span class="tag soon">শিগগিরই</span></div>';
 h+='</div></section>';
 h+='<section class="blk soft"><h2>শুরু করার জন্য পাঠ</h2><div class="grid">'+L.slice(0,3).map(function(l){return '<a class="card" href="#/lesson/'+l.id+'"><span class="ic">'+l.emoji+'</span><h3>পাঠ '+l.id+': '+esc(l.en)+'</h3><p>'+esc(l.bn)+'</p><span class="tag">'+l.phrases.length+' বাক্য · কুইজ</span></a>'}).join('')+'</div><div class="row"><a class="btn ghost" href="#/courses">সব ১০টি পাঠ →</a></div></section>';
 h+='<section class="blk"><h2>জনপ্রিয় টপিক</h2><p class="muted">পরীক্ষায় যেসব বিষয়ে প্রশ্ন আসে।</p><div class="grid">'+TOPIC_BANK.slice(0,4).map(function(t){return '<div class="card topic"><h3>'+t.e+' '+esc(t.t.split(" · ")[0])+'</h3><p class="muted small">'+esc(t.t.split(" · ")[1]||"")+'</p><ul class="tlist">'+t.qs.slice(0,2).map(function(q){return '<li>'+esc(q)+'</li>'}).join('')+'</ul></div>'}).join('')+'</div><div class="row"><a class="btn ghost" href="#/topics">সব টপিক →</a></div></section>';
 h+='<section class="blk soft"><h2>যা যা আছে</h2><div class="grid">';
 h+='<a class="card" href="#/practice"><span class="ic">🎤</span><h3>বলা প্র্যাক্টিস</h3><p>মাইক দিয়ে বলুন, স্কোর দেখুন, মডেল উত্তর শুনুন।</p></a>';
 h+='<a class="card" href="#/practice"><span class="ic">🎧</span><h3>শোনার প্র্যাক্টিস</h3><p>ছোট রেকর্ডিং শুনে প্রশ্নের উত্তর দিন।</p></a>';
 h+='<a class="card" href="#/classroom"><span class="ic">🎥</span><h3>ভিডিও ক্লাসরুম</h3><p>ইউটিউব চ্যানেলের নতুন ভিডিও সাইটেই দেখুন।</p></a>';
 h+='<a class="card" href="#/session/1"><span class="ic">👥</span><h3>লাইভ প্র্যাক্টিস</h3><p>সাথীর সাথে কথা বলুন, ক্যামেরা চালু করে।</p></a>';
 h+='<a class="card" href="#/mock"><span class="ic">🧪</span><h3>মক পরীক্ষা</h3><p>আসল পরীক্ষার মতো চার ধাপ, টাইমারসহ।</p></a>';
 h+='<a class="card" href="#/results"><span class="ic">📈</span><h3>ফলাফল ও অগ্রগতি</h3><p>কী শেষ, কী বাকি, কোথায় দুর্বল—সব এক জায়গায়।</p></a>';
 h+='</div></section>';
 h+='<section class="blk"><h2>সাধারণ প্রশ্ন</h2><div class="panel faq">';
 h+='<details><summary>কোর্সের টাকা লাগে?</summary><p>না। সব পাঠ, কুইজ ও মক পরীক্ষা বিনামূল্যে।</p></details>';
 h+='<details><summary>স্কোর কি অফিসিয়াল?</summary><p>না। এটি প্র্যাক্টিসের স্কোর। অফিসিয়াল পরীক্ষা IDP বা British Council থেকে দিতে হয়।</p></details>';
 h+='<details><summary>লগইন না করলে কী হয়?</summary><p>অগ্রগতি শুধু এই ব্রাউজারে থাকে। লগইন করলে যেকোনো ফোন থেকে দেখা যাবে।</p></details>';
 h+='</div><div class="row"><a class="btn ghost" href="#/help">সব প্রশ্ন →</a></div></section>';
 h+='<section class="blk"><div class="panel ctaband"><div><h2>আজই শুরু করুন</h2><p class="muted">দিনে ১০ মিনিটে এক পাঠ।</p></div><a class="btn sun" href="#/dashboard">শেখা শুরু করুন →</a></div></section>';
 h+='</div>';
 app.innerHTML=h;
};

V.a1=function(){
 setTitle("IELTS Life Skills A1");var n=nDone();
 var h='<div class="wrap"><div class="crumb"><a href="#/">হোম</a> › A1 কোর্স</div><section class="blk" style="padding-top:20px"><h1>IELTS Life Skills A1</h1><p style="color:var(--mute);max-width:40em">শুধু বলা ও শোনা। বিষয়: ব্যক্তিগত তথ্য, পরিবার, কেনাকাটা, কাজ, স্বাস্থ্য, অবসর, শিক্ষা, যাতায়াত, বাসস্থান, আবহাওয়া।</p><div class="bar" style="max-width:420px"><i style="width:'+(n*10)+'%"></i></div><p><b>'+n+'/10</b> পাঠ শেষ</p><div class="row" style="margin:0 0 24px"><a class="btn ghost sm" href="#/guide">📋 পরীক্ষার গাইড</a><a class="btn ghost sm" href="#/topics">🗂️ টপিক ব্যাংক</a><a class="btn sm" href="#/mock">🎯 মক পরীক্ষা</a></div><div class="grid">';
 L.forEach(function(l){var ok=done(l.id),un=unlocked(l.id),qd=qdone(l.id),sd=sdone(l.id);
  h+='<a href="#/lesson/'+l.id+'" class="card'+(un?'':' lock')+'" style="border-top:6px solid '+l.color+'"><div class="ic">'+l.emoji+'</div><h3>পাঠ '+l.id+': '+esc(l.en)+'</h3><p class="bn">'+esc(l.bn)+'</p><span class="tag '+(qd?'done':'red')+'">'+(qd?'🟢':'🔴')+' কুইজ</span> <span class="tag '+(sd?'done':'red')+'">'+(sd?'🟢':'🔴')+' বলা</span>'+(un?'':' <span class="tag soon">🔒 তালা</span>')+'</a>'});
 h+='</div></section></div>';app.innerHTML=h;
};
var narr=0;
V.lesson=function(id){
 id=+id;try{S.last=id;save(S)}catch(e){}
 id=+id;var l=L[id-1];if(!l){location.hash="#/a1";return}
 if(!unlocked(id)){setTitle("পাঠ "+id);app.innerHTML='<div class="wrap"><section class="blk" style="max-width:560px;margin:0 auto"><h1>🔒 পাঠ '+id+' তালা দেওয়া</h1><div class="panel"><p>পাঠ '+(id-1)+' (<b>'+esc((L[id-2]||{}).en||"")+'</b>) এর কুইজ ও বলার প্র্যাকটিস (সবুজ চিহ্ন) শেষ হলে এই পাঠটি নিজে খুলবে। চাইলে এখনই আনলক করে অনুশীলন করতে পারেন। তখন সিস্টেম শিক্ষকের মতো আপনাকে প্রশ্ন করবে।</p><div class="row"><button class="btn" id="unl">🔓 আনলক করে শুরু করুন</button><a class="btn ghost" href="#/a1">← কোর্স</a></div></div></section></div>';$("#unl").onclick=function(){S.unl[id]=true;save(S);V.lesson(id)};return}
 setTitle("পাঠ "+id+": "+l.en);
 var h='<div class="lhead" style="background:linear-gradient(120deg,'+l.color+',#14183f)"><span class="em" aria-hidden="true">'+l.emoji+'</span><div class="wrap"><div style="opacity:.85"><a href="#/a1" style="color:#fff">← A1 কোর্স</a> · পাঠ '+id+'/10</div><h1>'+esc(l.en)+'</h1><p class="bn">'+esc(l.bn)+'</p></div></div><div class="wrap">';
 h+='<div class="wrap"><div class="vslot-wrap">'+videoSlot('lesson-'+id)+'</div></div>';
 h+='<div class="method" id="meth"><span class="on" data-m="1">১ বাংলায় ব্যাখ্যা</span><span data-m="2">২ ইংরেজি প্র্যাক্টিস</span><span data-m="3">৩ বাংলা অনুবাদ</span><span data-m="4">৪ কুইজ</span></div>';
 h+='<div class="row" style="margin:0 0 10px"><button class="btn sun" id="playAll">▶ পুরো পাঠ চালান (অ্যানিমেটেড)</button><button class="btn ghost" id="saveLesson" aria-pressed="false">🔖 পাঠ সেভ করুন</button><a class="btn" href="#/speak/'+id+'">🎤 বলার প্র্যাকটিস (মাইক) '+(sdone(id)?"🟢":"🔴")+'</a> <a class="btn ghost" href="#/live/'+id+'">📽️ লাইভ ক্লাস</a><span id="vnote" class="note" style="display:none"></span></div>';
 h+='<section id="s1"><h2>১. বাংলায় ব্যাখ্যা</h2><div class="expl">'+l.explain.map(function(p){return '<p>'+esc(p)+'</p>'}).join('')+'</div></section>';
 h+='<section id="s2"><h2>২. ইংরেজি প্র্যাক্টিস</h2><p style="color:var(--mute)">কার্ডে ক্লিক করলে ইংরেজি উচ্চারণ শুনবেন। শুনে নিজে বলুন।</p><div class="pgrid">'+l.phrases.map(function(p){return '<button class="ph" data-say="'+esc(p.en)+'"><span class="e" aria-hidden="true">'+p.e+'</span><span><div class="en">'+esc(p.en)+'</div><div class="bn" style="display:none">'+esc(p.bn)+'</div></span><span class="play" aria-hidden="true">🔊</span></button>'}).join('')+'</div>';
 h+='<h3 style="margin-top:28px">কথোপকথন</h3><div class="chat" id="chat">'+l.dialogue.map(function(d){return '<div class="msg '+d.w+'"><div class="av" aria-hidden="true">'+(d.w==="A"?"🧑":"👩")+'</div><div class="t"><div class="en">'+esc(d.en)+' <button class="btn sm ghost" data-say="'+esc(d.en)+'" data-role="'+(d.w==="A"?"q":"a")+'" aria-label="শুনুন" style="padding:2px 10px">🔊</button></div><div class="bn">'+esc(d.bn)+'</div></div></div>'}).join('')+'</div>';
 h+='<div class="rec noprint" data-key="lesson-'+id+'"></div></section>';
 h+='<section id="s3"><h2>৩. বাংলা অনুবাদ</h2><div class="panel" style="padding:8px 26px"><table>'+l.phrases.map(function(p){return '<tr><td style="width:46%"><b>'+p.e+' '+esc(p.en)+'</b></td><td class="bn">'+esc(p.bn)+'</td></tr>'}).join('')+'</table></div><button class="btn ghost sm" id="trBtn">কথোপকথনের বাংলা অর্থ দেখান</button></section>';
 h+='<section id="s4"><h2>৪. পাঠ-শেষ কুইজ</h2><div class="panel" id="quiz"></div></section>';
 h+='<div class="row" style="justify-content:space-between;margin-bottom:50px">'+(id>1?'<a class="btn ghost" href="#/lesson/'+(id-1)+'">← আগের পাঠ</a>':'<span></span>')+(id<10?'<a class="btn '+(done(id)?'':'ghost')+'" href="#/lesson/'+(id+1)+'">পরের পাঠ →</a>':'<a class="btn" href="#/mock">মক পরীক্ষায় যান →</a>')+'</div></div>';
 app.innerHTML=h;
 mountVideoSlots(app);
 (function(){
  var b=$("#saveLesson");if(!b)return;
  var k="lesson:"+id;
  function paint(){var on=(S.bm||[]).some(function(x){return x.k===k});b.classList.toggle("on",on);b.setAttribute("aria-pressed",on?"true":"false");b.textContent=on?"🔖 সেভ করা আছে":"🔖 পাঠ সেভ করুন"}
  b.onclick=function(){
   S.bm=S.bm||[];var i=S.bm.findIndex(function(x){return x.k===k});
   if(i>=0)S.bm.splice(i,1);else S.bm.push({k:k,en:l.en,bn:l.bn,type:"lesson",lesson:id});
   save(S);if(window.sync)sync();paint();
  };
  paint();
 })();
 app.querySelectorAll(".ph").forEach(function(b){b.addEventListener("click",function(){b.querySelector(".bn").style.display="block"})});
 $("#trBtn").onclick=function(){$("#chat").classList.toggle("tr")};
 app.querySelectorAll(".msg").forEach(function(m){m.classList.add("show")});
 renderQuiz(l);
 if(window.RecUI)RecUI.mountAll(app);
 $("#playAll").onclick=function(){playLesson(l)};
 app.querySelectorAll("#meth span").forEach(function(s){s.onclick=function(){var t=$("#s"+s.dataset.m);t&&t.scrollIntoView({behavior:"smooth"})}});
};
function setM(n){app.querySelectorAll("#meth span").forEach(function(s){s.classList.toggle("on",s.dataset.m==String(n))})}
function playLesson(l){
 var my=++narr,note=$("#vnote"),bn=hasBn();
 if(!bn){note.style.display="inline-block";note.textContent="এই ডিভাইসে বাংলা ভয়েস নেই। বাংলা অংশ লেখায় দেখানো হবে, ইংরেজি অংশ শোনা যাবে।"}
 var seq=[];
 seq.push({m:1,sec:"s1",txt:l.explain,lang:"bn"});
 l.phrases.forEach(function(p,i){seq.push({m:2,sec:"s2",card:i,txt:[p.en],lang:"en"})});
 l.dialogue.forEach(function(d,i){seq.push({m:2,sec:"chat",msg:i,txt:[d.en],lang:"en",role:d.w==="A"?"q":"a"})});
 seq.push({m:3,sec:"s3",txt:l.phrases.map(function(p){return p.bn}),lang:"bn"});
 var i=0;
 (function next(){
  if(my!==narr||i>=seq.length)return;
  var s=seq[i++];setM(s.m);var el=$("#"+s.sec);el&&el.scrollIntoView({behavior:"smooth",block:"center"});
  if(s.card!=null){var c=app.querySelectorAll(".ph")[s.card];c.querySelector(".bn").style.display="block";c.style.borderColor="var(--sun)"}
  if(s.msg!=null){app.querySelectorAll(".msg")[s.msg].classList.add("show")}
  var parts=s.txt.slice();(function sp(){
   if(my!==narr)return; if(!parts.length){setTimeout(next,500);return}
   var t=parts.shift();
   if(s.lang==="bn"&&!bn){setTimeout(sp,Math.min(5000,1200+t.length*35));return}
   say(t,s.lang,function(){setTimeout(sp,300)},null,s.role);
  })();
 })();
}
function renderQuiz(l){
 var box=$("#quiz"),ans={},locked=false;
 var h=l.quiz.map(function(q,i){return '<div class="q" data-i="'+i+'"><b>'+(i+1)+'. '+esc(q.q)+'</b>'+q.o.map(function(o,j){return '<button class="opt" data-j="'+j+'">'+esc(o)+'</button>'}).join('')+'</div>'}).join('');
 h+='<button class="btn" id="sub">উত্তর জমা দিন</button><div id="qres"></div>';box.innerHTML=h;
 box.querySelectorAll(".opt").forEach(function(b){b.onclick=function(){if(locked)return;var q=b.closest(".q");q.querySelectorAll(".opt").forEach(function(x){x.classList.remove("sel")});b.classList.add("sel");ans[q.dataset.i]=+b.dataset.j}});
 $("#sub").onclick=function(){
  if(Object.keys(ans).length<l.quiz.length){$("#qres").innerHTML='<div class="note" style="margin-top:14px">সবগুলো প্রশ্নের উত্তর দিন।</div>';return}
  locked=true;var c=0;
  l.quiz.forEach(function(q,i){var qe=box.querySelector('.q[data-i="'+i+'"]');qe.querySelectorAll(".opt").forEach(function(b,j){if(j===q.a)b.classList.add("right");else if(ans[i]===j)b.classList.add("wrong")});if(ans[i]===q.a)c++});
  var pct=Math.round(c/l.quiz.length*100),ok=pct>=PASS,prev=S.lessons[l.id]||{};
  S.lessons[l.id]={pass:prev.pass||ok,best:Math.max(prev.best||0,pct),ts:Date.now()};save(S);logAct(1);
  $("#qres").innerHTML='<div class="res '+(ok?'pass':'fail')+'">'+(ok?'✅ পাস! ':'আরেকবার চেষ্টা করুন। ')+c+'/'+l.quiz.length+' ('+pct+'%) · পাস মার্ক '+PASS+'%</div><button class="btn ghost" id="again">আবার দিন</button> '+(ok&&l.id<10?'<a class="btn" href="#/lesson/'+(l.id+1)+'">পরের পাঠ →</a>':'')+(ok&&l.id===10?'<a class="btn" href="#/mock">মক পরীক্ষা দিন →</a>':'');
  $("#sub").style.display="none";$("#again").onclick=function(){renderQuiz(l)};
 };
}
V.guide=function(){
 setTitle("A1 পরীক্ষার গাইড");
 var h='<div class="wrap"><div class="crumb"><a href="#/">হোম</a> › পরীক্ষার গাইড</div><section class="blk" style="padding-top:20px"><h1>A1 পরীক্ষা A থেকে Z</h1><p style="color:var(--mute);max-width:42em">সবকিছু সহজ বাংলায়। পরীক্ষা কীভাবে হয়, কতক্ষণ লাগে, পরীক্ষক কীভাবে প্রশ্ন করেন, কী করবেন, কী করবেন না।</p>';
 h+='<div class="grid" style="margin-bottom:30px"><div class="card"><div class="ic">👥</div><h3>কারা থাকে?</h3><p>১ জন পরীক্ষক + ২ জন প্রার্থী (আপনি ও আরেকজন)। প্রার্থীরা একে অপরের সাথেও কথা বলেন।</p></div><div class="card"><div class="ic">⏱️</div><h3>কত সময়?</h3><p>সর্বোচ্চ প্রায় ১৮ মিনিট। (অফিসিয়াল পেজে মোটামুটি ২০ মিনিট লেখা আছে।)</p></div><div class="card"><div class="ic">🗣️</div><h3>কী পরীক্ষা?</h3><p>শুধু বলা (Speaking) ও শোনা (Listening)। লেখা ও পড়া নেই।</p></div><div class="card"><div class="ic">🇬🇧</div><h3>কার জন্য?</h3><p>UK-তে স্থায়ী বসবাসকারীর পরিবার হিসেবে ভিসার জন্য (family of a settled person)।</p></div></div>';
 h+='<h2>চার ধাপে পরীক্ষা</h2><div class="tl">'+PHASES.map(function(p){return '<div class="it"><h3>'+p.e+' '+esc(p.en)+' <span class="tag">'+p.min+' মিনিট</span></h3><p class="bn" style="color:var(--mute);margin:0 0 6px">'+esc(p.bn)+'</p><p>'+esc(p.what)+'</p><ul>'+p.how.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>'}).join('')+'</div>';
 h+='<h2 style="margin-top:36px">পরীক্ষক কীভাবে প্রশ্ন করেন</h2><div class="panel"><p>পরীক্ষক একটা লিখিত স্ক্রিপ্ট দেখে কথা বলেন। প্রায় একই ধরনের বাক্য ব্যবহার করেন:</p><ul><li>"Can you tell me your name, please?" (নাম বলুন)</li><li>"I\'d like you to ask your partner about …" (পার্টনারকে জিজ্ঞেস করুন …)</li><li>"You have one and a half minutes to think." (ভাবার জন্য দেড় মিনিট)</li><li>"Are you ready?" (প্রস্তুত?)</li><li>"Thank you." (ধন্যবাদ, মানে আপনার পালা শেষ)</li></ul><p>উত্তর না বুঝলে বলুন "Can you say that again, please?" পরীক্ষক আবার বলবেন। লজ্জা পাবেন না।</p></div>';
 h+='<h2>কী কী দেখা হয়</h2><div class="panel"><p>অফিসিয়াল বিবরণ অনুযায়ী পরীক্ষায় দেখা হয় আপনি:</p><ul><li>শুনে উত্তর দিতে পারেন কি না (সহজ বিবরণ, প্রশ্ন, এক ধাপের নির্দেশ)</li><li>পরিচিত বিষয়ে সহজ তথ্য, অনুভূতি ও মতামত জানাতে পারেন কি না</li><li>পরিচিত বিষয়ে আরেকজনের সাথে কথা বলতে পারেন কি না</li></ul><p>কাজের ধরন: বর্ণনা, মতামত, ব্যক্তিগত তথ্য, পছন্দ, মন্তব্য, তথ্য জানতে চাওয়া, একমত/ভিন্নমত, কারণ বলা, সিদ্ধান্ত, প্রস্তাব, বেছে নেওয়া।</p><p style="color:var(--mute)">অফিসিয়াল পরীক্ষার ফল পরীক্ষা কর্তৃপক্ষ ঠিক করে। এই সাইটের মক পরীক্ষার নম্বর শুধু অনুশীলনের জন্য।</p></div>';
 h+='<h2>করণীয় ও বর্জনীয়</h2><div class="grid"><div class="card"><h3>✅ করুন</h3><ul>'+EXAM_TIPS.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div><div class="card"><h3>🙅 করবেন না</h3><ul><li>একদম চুপ থাকবেন না। ভুল হলেও বলুন।</li><li>পার্টনারের কথা কেটে দেবেন না।</li><li>মুখস্থ করা লম্বা উত্তর আওড়াবেন না। প্রশ্ন শুনে উত্তর দিন।</li><li>প্রশ্ন না বুঝে অনুমানে উত্তর দেবেন না। আবার বলতে বলুন।</li><li>কেন্দ্রের নিয়মের বাইরে ফোন বা নিজের নোট ব্যবহার করবেন না।</li></ul></div></div>';
 h+='<h2 style="margin-top:36px">পরীক্ষায় কাজে লাগে এমন বাক্য</h2><div class="pgrid">'+HELP_PHRASES.map(function(p){return '<button class="ph" data-say="'+esc(p.en)+'"><span class="e">'+p.e+'</span><span><div class="en">'+esc(p.en)+'</div><div class="bn">'+esc(p.bn)+'</div></span><span class="play">🔊</span></button>'}).join('')+'</div>';
 h+='<h2 style="margin-top:36px">আসল পরীক্ষা কীভাবে বুক করবেন</h2><div class="panel"><p>আসল পরীক্ষা শুধু অনুমোদিত কেন্দ্রে হয়। বাংলাদেশে IDP ও British Council দেয়। ফি, তারিখ ও নিয়ম বদলায়, তাই অফিসিয়াল পেজ দেখে নিন:</p><ul><li><a href="https://ielts.org/take-a-test/test-types/ielts-tests-for-uk-visas-and-immigration/ielts-life-skills-test/life-skills-test-format-in-detail" target="_blank" rel="noopener">IELTS অফিসিয়াল: Life Skills test format</a></li><li><a href="https://www.britishcouncil.org.bd/" target="_blank" rel="noopener">British Council Bangladesh</a></li><li><a href="https://www.idp.com/bangladesh/ielts/" target="_blank" rel="noopener">IDP Bangladesh</a></li></ul><div class="note">সূত্র: IELTS অফিসিয়াল স্যাম্পল টেস্ট ফ্রেম ও টেস্ট ফরম্যাট পেজ (ielts.org)। এই সাইটের সব প্রশ্ন নিজেদের লেখা, অফিসিয়াল প্রশ্ন কপি করা নয়।</div></div>';
 h+='<div class="row"><a class="btn" href="#/mock">🎯 মক পরীক্ষা দিন</a><a class="btn ghost" href="#/topics">🗂️ টপিক ব্যাংক</a></div></section></div>';
 app.innerHTML=h;
};
V.topics=function(){
 setTitle("টপিক ব্যাংক");
 var cats=TOPIC_BANK.map(function(t){return t.t.split("·")[0].trim()});
 var h='<div class="wrap"><div class="crumb"><a href="#/">হোম</a> › টপিক ব্যাংক</div><section class="blk" style="padding-top:20px"><h1>টপিক ব্যাংক</h1><p style="color:var(--mute);max-width:42em">A1 পরীক্ষায় যেসব বিষয় ও প্রশ্নের ধরন আসতে পারে সব এক জায়গায়। প্রশ্ন শুনতে 🔊 চাপুন, সেভ করতে 🔖 চাপুন, তারপর নিজে উত্তর বলুন।</p>';
 h+='<div class="tsearch"><input type="search" id="tq" placeholder="প্রশ্ন বা বিষয় খুঁজুন…" aria-label="টপিক খুঁজুন"><span id="tn" class="muted small"></span></div>';
 h+='<div class="tchips" id="tchips"><button class="chip on" data-c="">সব</button>'+cats.map(function(c){return '<button class="chip" data-c="'+esc(c)+'">'+esc(c)+'</button>'}).join('')+'</div>';
 h+='<h2>ধাপ ১ক: পরীক্ষকের প্রশ্ন (১০টি বিষয়)</h2><div class="grid" id="tgrid">'+TOPIC_BANK.map(function(t){return '<div class="card tcard" data-cat="'+esc(t.t.split("·")[0].trim())+'" data-t="'+esc((t.t+" "+t.qs.join(" ")).toLowerCase())+'"><div class="ic">'+t.e+'</div><h3>'+esc(t.t)+'</h3><ul style="padding-left:18px">'+t.qs.map(function(q){return '<li>'+esc(q)+' <button class="btn sm ghost" data-say="'+esc(q)+'" style="padding:0 8px" aria-label="শুনুন">🔊</button> <button class="qbm" data-q="'+esc(q)+'" aria-label="প্রশ্ন সেভ করুন">🔖</button></li>'}).join('')+'</ul></div>'}).join('')+'</div>';
 h+='<div id="tnone" hidden>'+stateEmpty("এই খোঁজে কিছু পাওয়া যায়নি","অন্য শব্দ দিয়ে খুঁজুন বা সব চিপে ফিরে যান।")+'</div>';
 h+='<h2 style="margin-top:36px">ধাপ ১খ: পার্টনারকে জিজ্ঞেস করুন</h2><div class="panel"><p>পরীক্ষক বলবেন "Ask your partner about …"। নিচের যেকোনো ধরনের বিষয় আসতে পারে। প্রশ্ন বানানো অভ্যাস করুন।</p><div class="method">'+ASK_PARTNER.map(function(a){return '<span>'+esc(a)+'</span>'}).join('')+'</div><p><b>প্রশ্ন বানানোর ছাঁচ:</b></p><ul><li>Do you … ? (আপনি কি … করেন?)</li><li>Is your … big / small / nice? (আপনার … কি …?)</li><li>What / Where / When / Who / How … ?</li><li>Why do you like it? (কেন পছন্দ করেন?)</li></ul><p>উদাহরণ: বিষয় "neighbours" → <i>Do you have good neighbours? Where do they live? Do you talk to them? What are their names?</i></p></div>';
 h+='<h2>ধাপ ২ক: শোনার ধরন</h2><div class="panel"><p>দুটি ছোট রেকর্ডিং। প্রথমবার সাধারণ প্রশ্ন (কী বিষয়, কোথায়, কে)। দ্বিতীয়বার দুটি তথ্য (সময়, দাম, সংখ্যা, নাম, দিন)।</p><div class="method"><span>⏰ সময়</span><span>💷 দাম</span><span>🔢 সংখ্যা</span><span>📅 দিন</span><span>📍 জায়গা</span><span>👤 কে</span></div><a class="btn" href="#/practice">শোনার প্র্যাক্টিস করুন →</a></div>';
 h+='<h2 style="margin-top:36px">ধাপ ২খ: আলোচনার থিম</h2><div class="grid">'+TALK_THEMES.map(function(t){return '<div class="card"><h3>💬 '+esc(t.t)+'</h3><ul style="padding-left:18px">'+t.qs.map(function(q){return '<li>'+esc(q)+'</li>'}).join('')+'</ul></div>'}).join('')+'</div></section></div>';
 app.innerHTML=h;
 var q=$("#tq"),chip="";
 function apply(){
  var v=(q.value||"").toLowerCase().trim(),n=0;
  app.querySelectorAll(".tcard").forEach(function(c){
   var ok=(!chip||c.dataset.cat===chip)&&(!v||c.dataset.t.indexOf(v)>=0);
   c.style.display=ok?"":"none"; if(ok)n++;
  });
  $("#tn").textContent=n+" / "+TOPIC_BANK.length+" বিষয়";
  $("#tnone").hidden=n>0;
 }
 q.oninput=apply;
 app.querySelectorAll("#tchips .chip").forEach(function(b){b.onclick=function(){
  app.querySelectorAll("#tchips .chip").forEach(function(x){x.classList.remove("on")});
  b.classList.add("on"); chip=b.dataset.c||""; apply();
 }});
 app.querySelectorAll(".qbm").forEach(function(b){b.onclick=function(){
  S.bm=S.bm||[];
  var k="q:"+b.dataset.q, i=S.bm.findIndex(function(x){return x.k===k});
  if(i>=0)S.bm.splice(i,1); else S.bm.push({k:k,en:b.dataset.q,bn:"",type:"q"});
  save(S); b.classList.toggle("on",i<0); b.textContent=(i<0)?"🔖":"🔖";
  if(window.sync)sync();
 }});
 app.querySelectorAll(".qbm").forEach(function(b){var k="q:"+b.dataset.q;if((S.bm||[]).some(function(x){return x.k===k}))b.classList.add("on")});
 apply();
};
V.practice=function(){
 setTitle("আজকের প্র্যাক্টিস");
 var off=(S.practiceDay|0)||0;
 var base=new Date();base.setDate(base.getDate()-off);
 var d=base.getDate(),lesson=L[d%L.length],ph=lesson.phrases[d%lesson.phrases.length],tq=TOPIC_BANK[d%TOPIC_BANK.length],ls=LISTEN_SETS[d%LISTEN_SETS.length];
 var h='<div class="wrap"><div class="crumb"><a href="#/">হোম</a> › আজকের প্র্যাক্টিস</div><section class="blk" style="padding-top:20px"><h1>আজকের ৫ মিনিটের প্র্যাক্টিস</h1><p style="color:var(--mute)">প্রতিদিন নতুন সেট। ধারাবাহিক দিন: <b id="stk">'+S.streak.n+'</b> 🔥</p>';
 h+='<div class="tchips" id="days">'+[0,1,2,3,4,5,6].map(function(k){
  var dd=new Date();dd.setDate(dd.getDate()-k);
  var lbl=k===0?"আজ":dd.toLocaleDateString("bn-BD",{day:"numeric",month:"short"});
  return '<button class="chip'+(k===off?" on":"")+'" data-off="'+k+'">'+esc(lbl)+'</button>';
 }).join('')+'</div>';
 h+='<div class="panel"><h3>'+(off?'দিনের প্র্যাক্টিস ('+esc(base.toLocaleDateString("bn-BD",{day:"numeric",month:"long"}))+')':'১. আজকের বাক্য')+'</h3><button class="ph" data-say="'+esc(ph.en)+'"><span class="e">'+ph.e+'</span><span><div class="en">'+esc(ph.en)+'</div><div class="bn">'+esc(ph.bn)+'</div></span><span class="play">🔊</span></button><p style="color:var(--mute)">৩ বার শুনে ৩ বার জোরে বলুন।</p></div>';
 h+='<div class="panel"><h3>২. আজকের প্রশ্ন ('+esc(tq.t)+')</h3><ul>'+tq.qs.slice(0,3).map(function(q){return '<li>'+esc(q)+' <button class="btn sm ghost" data-say="'+esc(q)+'" style="padding:0 8px">🔊</button></li>'}).join('')+'</ul><p style="color:var(--mute)">প্রতিটির উত্তর ইংরেজিতে জোরে বলুন।</p></div>';
 h+='<div class="panel"><h3>৩. শোনার প্র্যাক্টিস</h3><div id="lis"></div></div><button class="btn" id="mark">✓ আজকের প্র্যাক্টিস শেষ</button></section></div>';app.innerHTML=h;
 listenTask($("#lis"),ls,function(){});
 app.querySelectorAll("#days .chip").forEach(function(b){b.onclick=function(){S.practiceDay=+b.dataset.off;save(S);V.practice()}});
 $("#mark").onclick=function(){var t=today();if(S.streak.d!==t){var y=new Date(Date.now()-864e5).toISOString().slice(0,10);S.streak.n=(S.streak.d===y)?S.streak.n+1:1;S.streak.d=t;save(S)}$("#stk").textContent=S.streak.n;this.textContent="✓ হয়ে গেছে, কাল আবার আসুন";this.disabled=true};
};
function listenTask(box,set,cb){
 var items=[];
 [set.r1,set.r2].forEach(function(r,k){items.push({r:k+1,q:r.gist,o:r.opts,a:r.a});r.d.forEach(function(d){items.push({r:k+1,q:d.q,o:d.o,a:d.a})})});
 var ans={},cnt={1:0,2:0};
 var h='<p style="color:var(--mute)">প্রতিটি রেকর্ডিং দুইবার শুনুন। নোট নিতে পারেন।</p>';
 [1,2].forEach(function(k){h+='<div class="q"><h3>রেকর্ডিং '+k+'</h3><button class="btn sm" data-r="'+k+'">▶ শুনুন</button> <span class="tag" id="cnt'+k+'">০ বার শোনা</span>';
  items.forEach(function(it,i){if(it.r!==k)return;h+='<div class="q" data-i="'+i+'" style="border:0;margin:10px 0 0"><b>'+esc(it.q)+'</b>'+it.o.map(function(o,j){return '<button class="opt" data-j="'+j+'">'+esc(o)+'</button>'}).join('')+'</div>'});h+='</div>'});
 h+='<button class="btn" id="chk">উত্তর দেখুন</button><div id="lres"></div>';box.innerHTML=h;
 box.querySelectorAll("[data-r]").forEach(function(b){b.onclick=function(){var k=+b.dataset.r;cnt[k]++;$("#cnt"+k,box).textContent=cnt[k]+" বার শোনা";say((k===1?set.r1:set.r2).say,"en",null,0.85)}});
 box.querySelectorAll(".opt").forEach(function(b){b.onclick=function(){var q=b.closest(".q");q.querySelectorAll(".opt").forEach(function(x){x.classList.remove("sel")});b.classList.add("sel");ans[q.dataset.i]=+b.dataset.j}});
 $("#chk",box).onclick=function(){
  if(Object.keys(ans).length<items.length){$("#lres",box).innerHTML='<div class="note">সবগুলো প্রশ্নের উত্তর দিন।</div>';return}
  var c=0;items.forEach(function(it,i){var q=box.querySelector('.q[data-i="'+i+'"]');q.querySelectorAll(".opt").forEach(function(b,j){if(j===it.a)b.classList.add("right");else if(ans[i]===it.a?false:ans[i]===j)b.classList.add("wrong")});if(ans[i]===it.a)c++});
  $("#lres",box).innerHTML='<div class="res '+(c>=Math.ceil(items.length*0.7)?'pass':'fail')+'">স্কোর: '+c+'/'+items.length+'</div><details><summary>রেকর্ডিংয়ের লেখা (বুঝতে না পারলে দেখুন)</summary><p>1) '+esc(set.r1.say)+'</p><p>2) '+esc(set.r2.say)+'</p></details>';this.style.display="none";cb(c,items.length);
 };
}
V.a2=function(){
 setTitle("A2 প্র্যাক্টিস");
 app.innerHTML='<div class="wrap"><div class="crumb"><a href="#/">হোম</a> › A2 প্র্যাক্টিস</div><section class="blk" style="padding-top:20px"><h1>A2 শুধু প্র্যাক্টিস</h1><div class="note">A2 লেভেলের Life Skills পরীক্ষা শুধু UK-তে দেওয়া যায়। তাই এখানে পূর্ণ কোর্স নেই, শুধু ছোট প্র্যাক্টিস, যারা UK-তে আছেন তাদের জন্য।</div><br><div class="pgrid">'+A2_PRACTICE.map(function(p){return '<button class="ph" data-say="'+esc(p.en)+'"><span class="e">🇬🇧</span><span><div class="en">'+esc(p.en)+'</div><div class="bn">'+esc(p.bn)+'</div></span><span class="play">🔊</span></button>'}).join('')+'</div></section></div>';
};
var M=null,tmr=null;
V.mock=function(){
 setTitle("মক পরীক্ষা");M=null;
 var h='<div class="wrap"><div class="crumb"><a href="#/">হোম</a> › মক পরীক্ষা</div><section class="blk" style="padding-top:20px"><h1>মক পরীক্ষা (A1)</h1><p style="color:var(--mute);max-width:42em">আসল পরীক্ষার মতো চার ধাপ। দুজনে মিলে করলে সবচেয়ে ভালো: একজন পরীক্ষক, একজন প্রার্থী।</p>';
 h+='<div class="vslot-wrap">'+videoSlot('mock-a1')+'</div>';
 if(S.mock)h+='<div class="note">আপনার শেষ মক ফল: <b>'+(S.mock.pass?'পাস':'ফেল')+'</b> · বলা '+S.mock.sp+'/8 · শোনা '+S.mock.li+'/6 · '+esc(S.mock.date)+'</div><br>';
 if(nDone()<10)h+='<div class="note">পরামর্শ: আগে ১০টি পাঠ শেষ করুন ('+nDone()+'/10 হয়েছে)। চাইলে এখনই মক দিয়ে দেখতে পারেন।</div><br>';
 h+='<div class="grid"><div class="card"><div class="ic">🧑‍🏫</div><h3>আমি পরীক্ষক</h3><p>স্ক্রিপ্ট ও টাইমার দেখে প্রার্থীকে প্রশ্ন করুন, রুব্রিক অনুযায়ী নম্বর দিন।</p><button class="btn" data-role="ex">পরীক্ষকের ভূমিকা</button></div><div class="card"><div class="ic">🙋‍♀️</div><h3>আমি প্রার্থী</h3><p>পরীক্ষকের সাথে কলে কথা বলুন। শোনার অংশ এখানেই হবে।</p><button class="btn sun" data-role="ca">প্রার্থীর ভূমিকা</button></div><div class="card"><div class="ic">🎧</div><h3>একা প্র্যাক্টিস</h3><p>পার্টনার নেই? একা প্রশ্ন শুনে নিজের উত্তর রেকর্ড করুন, নিজে মিলিয়ে নিন।</p><button class="btn ghost" data-role="solo">একা শুরু করুন</button></div></div>';
 h+='<div class="panel"><h3>দুজনের ভিডিও কল (ঐচ্ছিক, বিনামূল্যে)</h3><p>দুজন একই কোড দিয়ে ঢুকুন। ফ্রি পাবলিক সার্ভার (meet.jit.si), ভিড়ে মান কমতে পারে।</p><input type="text" id="room" placeholder="যেমন: popy-mock-7391" aria-label="রুম কোড"> <button class="btn sm" id="newRoom">নতুন কোড বানান</button></div></section></div>';
 app.innerHTML=h;
 mountVideoSlots(app);
 $("#newRoom").onclick=function(){$("#room").value="popy-mock-"+Math.floor(1000+Math.random()*9000)};
 app.querySelectorAll("[data-role]").forEach(function(b){b.onclick=function(){startMock(b.dataset.role,($("#room")||{}).value||"")}});
};
function rnd(a){return a[Math.floor(Math.random()*a.length)]}
function startMock(role,room){
 var qs=[];for(var i=0;i<4;i++){qs.push(rnd(rnd(TOPIC_BANK).qs))}
 M={role:role,room:room.trim(),step:0,topic:rnd(ASK_PARTNER),topicB:rnd(ASK_PARTNER),theme:rnd(TALK_THEMES),set:rnd(LISTEN_SETS),qs:qs,li:null};
 mockStep();window.scrollTo(0,0);
}
function timer(box,secs){clearInterval(tmr);var t=secs;function draw(){box.textContent=String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0");if(t<=0){clearInterval(tmr);box.style.color="var(--bad)"}t--}box.style.color="";draw();tmr=setInterval(draw,1000)}
function video(){if(!M.room)return '';if(!/^[A-Za-z0-9_-]{4,40}$/.test(M.room))return '<div class="note">রুম কোডে শুধু ইংরেজি অক্ষর, সংখ্যা, - ও _ দিন (৪–৪০ অক্ষর)।</div>';return '<details class="noprint"><summary><b>📹 ভিডিও কল খুলুন</b></summary><iframe title="ভিডিও কল" src="https://meet.jit.si/'+M.room+'" allow="camera; microphone; fullscreen" style="width:100%;height:420px;border:0;border-radius:12px;margin-top:10px"></iframe></details>'}
function mockStep(){
 var m=M,s=m.step,ex=m.role==="ex",solo=m.role==="solo",ph=PHASES[s];
 var h='<div class="wrap"><div class="crumb"><a href="#/mock">← মক পরীক্ষা</a></div><section class="blk" style="padding-top:20px">';
 if(s<4){
  h+='<div class="method">'+PHASES.map(function(p,i){return '<span class="'+(i===s?'on':'')+'">'+p.id+'</span>'}).join('')+'</div><h2>'+ph.e+' '+esc(ph.en)+'</h2><p class="bn" style="color:var(--mute)">'+esc(ph.bn)+' · সর্বোচ্চ '+ph.min+' মিনিট</p><div class="row" style="align-items:center;margin:0 0 10px"><span class="timer" id="tm">--:--</span><button class="btn sm ghost" id="tstart">⏱ টাইমার চালু</button></div>'+video()+'<div class="panel">';
  if(s===0){
   if(ex)h+='<h3>পরীক্ষকের জন্য: প্রতিজনকে ২–৩টি করে প্রশ্ন করুন</h3><ol>'+m.qs.map(function(q){return '<li>'+esc(q)+'</li>'}).join('')+'</ol><p style="color:var(--mute)">আস্তে ও স্পষ্ট করে বলুন। প্রয়োজনে প্রশ্ন আবার বলুন।</p>';
   else if(solo)h+='<h3>প্রশ্ন শুনুন, উত্তর জোরে বলুন</h3><ol>'+m.qs.map(function(q){return '<li>'+esc(q)+' <button class="btn sm ghost" data-say="'+esc(q)+'" style="padding:0 8px">🔊</button></li>'}).join('')+'</ol>';
   else h+='<h3>প্রার্থীর জন্য</h3><p>পরীক্ষকের প্রশ্নের উত্তর দিন। শান্ত থাকুন, আস্তে বলুন। না বুঝলে "Can you say that again, please?" বলুন।</p>';
  }
  if(s===1){
   if(ex)h+='<h3>পরীক্ষকের জন্য</h3><p>প্রার্থী A-কে বলুন: "Ask your partner about <b>'+esc(m.topic)+'</b>."<br>প্রার্থী B-কে বলুন: "Ask your partner about <b>'+esc(m.topicB)+'</b>."</p><p>১½ মিনিট ভাবার সময় দিন। তারপর প্রত্যেকে সর্বোচ্চ ২ মিনিট প্রশ্ন করবে।</p>';
   else h+='<h3>'+(solo?'অনুশীলন':'প্রার্থীর জন্য')+'</h3><p>বিষয়: পার্টনারকে জিজ্ঞেস করুন <b>'+esc(m.topic)+'</b> সম্পর্কে।</p><p>১½ মিনিট প্রশ্ন লিখুন, তারপর ২ মিনিট প্রশ্ন করুন।'+(solo?' একা হলে প্রশ্নগুলো জোরে বলুন ও রেকর্ড করুন।':'')+'</p><textarea style="width:100%;min-height:110px;font:inherit;padding:10px;border:2px solid var(--line);border-radius:12px" placeholder="এখানে প্রশ্ন লিখুন (শুধু আপনার জন্য)"></textarea>';
  }
  if(s===2){h+='<div id="lis"></div>'}
  if(s===3){h+='<h3>থিম: '+esc(m.theme.t)+'</h3>'+(ex?'<p>দুজনকে কথা বলতে দিন। থেমে গেলে এই প্রশ্ন করুন:</p>':'<p>পার্টনারের সাথে এই বিষয়ে কথা বলুন। এই প্রশ্নগুলো সাহায্য করবে:</p>')+'<ul>'+m.theme.qs.map(function(q){return '<li>'+esc(q)+'</li>'}).join('')+'</ul>'}
  h+='</div><div class="rec noprint" data-key="mock"></div><div class="row"><button class="btn" id="next" '+(s===2?'disabled':'')+'>'+(s===3?'ফল দেখুন →':'পরের ধাপ →')+'</button></div>';
 } else h+=resultView();
 h+='</section></div>';app.innerHTML=h;
 if(s<4){
  var len=[300,420,240,240][s];$("#tstart").onclick=function(){timer($("#tm"),len)};
  if(s===2)listenTask($("#lis"),m.set,function(c){m.li=c;$("#next").disabled=false});
  $("#next").onclick=function(){clearInterval(tmr);M.step++;mockStep();window.scrollTo(0,0)};
  if(window.RecUI)RecUI.mountAll(app);
 } else bindResult();
}
function resultView(){
 var m=M;
 var h='<h2>ফলাফল</h2><div class="panel"><h3>বলার নম্বর (পরীক্ষক দেবেন'+(m.role==="solo"?'; একা হলে নিজে মিলিয়ে দিন':'')+')</h3><p style="color:var(--mute)">প্রতিটি ০ (পারেনি), ১ (কিছুটা), ২ (ভালো)। মোট ৮।</p>';
 ['বোঝা: সহজ প্রশ্ন বুঝেছে?','উত্তর: প্রশ্নের উত্তর দিয়েছে?','স্পষ্টতা: কথা বোঝা যায়?','কথোপকথন: পার্টনারকে প্রশ্ন করেছে ও সাড়া দিয়েছে?'].forEach(function(r,i){h+='<div class="q"><b>'+esc(r)+'</b><div style="margin-top:6px">'+[0,1,2].map(function(v){return '<button class="opt" style="width:auto;display:inline-block;margin-right:8px" data-rb="'+i+'" data-v="'+v+'">'+v+'</button>'}).join('')+'</div></div>'});
 h+='<p><b>শোনা:</b> '+(m.li==null?'শোনার অংশ এই ভূমিকায় নেই। প্রার্থীর শোনার স্কোর (০–৬) দিন:':m.li+'/6')+'</p>';
 if(m.li==null)h+='<input type="text" id="liIn" placeholder="০–৬" style="max-width:100px" inputmode="numeric">';
 return h+'<div class="row"><button class="btn" id="calc">ফল হিসাব করুন</button></div><div id="fin"></div></div>';
}
function bindResult(){
 var rb={};app.querySelectorAll("[data-rb]").forEach(function(b){b.onclick=function(){var i=b.dataset.rb;app.querySelectorAll('[data-rb="'+i+'"]').forEach(function(x){x.classList.remove("sel")});b.classList.add("sel");rb[i]=+b.dataset.v}});
 $("#calc").onclick=function(){
  if(Object.keys(rb).length<4){$("#fin").innerHTML='<div class="note" style="margin-top:12px">চারটি রুব্রিকেই নম্বর দিন।</div>';return}
  var sp=0;for(var k in rb)sp+=rb[k];var li=M.li;if(li==null){li=Math.max(0,Math.min(6,parseInt(($("#liIn")||{}).value,10)||0))}
  var pass=sp>=5&&li>=4;
  S.mock={pass:pass,sp:sp,li:li,date:new Date().toLocaleDateString("en-GB")};if(pass)S.mockPass=true;
  S.mockHist=(S.mockHist||[]).concat([{ts:Date.now(),pass:pass,sp:sp,li:li,role:M.role||"solo"}]).slice(-10);
  save(S);
  $("#fin").innerHTML='<p class="muted small" style="margin:0 0 8px">এটি প্র্যাক্টিস পরীক্ষা। এটি অফিসিয়াল IELTS Life Skills পরীক্ষা নয়, কোনো সার্টিফিকেটের সমান নয়।</p><div class="res '+(pass?'pass':'fail')+'">'+(pass?'🎉 পাস':'এবার হয়নি, আবার চেষ্টা করুন')+' · বলা '+sp+'/8 · শোনা '+li+'/6</div><div class="note">পাস মার্ক (বলা ৫/৮, শোনা ৪/৬) সাময়িক। '+BNAME+'-এর শিক্ষক চূড়ান্ত করবেন। এটি অফিসিয়াল ফল নয়।</div>'+(pass?'<div class="row"><a class="btn sun" href="#/certificate">🏅 সার্টিফিকেট</a></div>':'<div class="row"><a class="btn" href="#/mock">আবার মক দিন</a><a class="btn ghost" href="#/a1">পাঠ দেখুন</a></div>');
 };
}
V.certificate=function(){
 setTitle("সার্টিফিকেট");
 if(!(S.mockPass&&nDone()===10)){app.innerHTML='<div class="wrap"><section class="blk"><h1>সার্টিফিকেট</h1><div class="note">সার্টিফিকেট পেতে ১০টি পাঠের কুইজে পাস এবং মক পরীক্ষায় পাস করতে হবে। আপনার অবস্থা: পাঠ '+nDone()+'/10, মক পরীক্ষা: '+(S.mockPass?'পাস':'বাকি')+'.</div><div class="row"><a class="btn" href="#/a1">কোর্সে যান</a><a class="btn ghost" href="#/mock">মক পরীক্ষা</a></div></section></div>';return}
 if(AU&&AU.code){S.certId="A1LS-"+AU.code.replace(/^STU-/,"")}if(!S.certId){S.certId="A1LS-"+Math.random().toString(36).slice(2,8).toUpperCase();S.certDate=new Date().toISOString().slice(0,10);save(S)}
 app.innerHTML='<div class="wrap"><section class="blk"><h1 class="noprint">আপনার সার্টিফিকেট</h1><p class="noprint">নাম লিখুন, তারপর প্রিন্ট করুন বা PDF হিসেবে সেভ করুন।</p><div class="noprint"><input type="text" id="nm" placeholder="আপনার নাম (ইংরেজিতে)" value="'+esc(S.name)+'" maxlength="60"> <button class="btn" id="pr">🖨️ প্রিন্ট / PDF</button></div><div class="cert"><img src="logo.png" width="64" height="64" alt="A1 IELTS Life Skills"><p style="letter-spacing:.2em;margin:6px 0">'+BNAME.toUpperCase()+'</p><h2>Certificate of Completion</h2><p>This is to certify that</p><div class="nm" id="cn">'+esc(S.name||"Your Name")+'</div><p>has completed the course</p><h3 style="font-size:1.4rem">IELTS Life Skills A1 · Speaking and Listening Practice</h3><p>and passed the '+BNAME+' mock exam.</p><p>Date: '+S.certDate+' · Certificate ID: <b>'+S.certId+'</b></p><p style="font-size:.85rem;color:#666;max-width:34em;margin:14px auto 0">This is a completion certificate from '+BNAME+'. It is not an official IELTS, UKVI, IDP or British Council certificate and is not accepted for a visa application. '+BNAME+' is not affiliated with IELTS, IDP or British Council.</p></div></section></div>';
 $("#nm").oninput=function(){S.name=this.value;save(S);$("#cn").textContent=this.value||"Your Name"};
 $("#pr").onclick=function(){window.print()};
};
// The paid-course block on My Progress is a test-mode block only. The owner never asked for
// it, and an unexplained paid block on a student's own progress page is not in the launch path.
// It renders only when a test harness sets window.POPY_TEST before the page scripts run; no
// deployed host sets it, so the block is not reachable on the live site.
V.me=function(skip){
 setTitle("আমার অগ্রগতি");var n=nDone();
 var h='<div class="wrap"><section class="blk"><h1>আমার অগ্রগতি</h1>';
 if(AU){h+='<div class="panel" style="margin-bottom:18px"><p><b>স্টুডেন্ট আইডি:</b> '+esc(AU.code||"...")+' · <b>লগইন:</b> '+esc(AU.login)+(AU.dn?' · '+esc(AU.dn):'')+'</p><p style="color:var(--mute)">আপনার অগ্রগতি আপনার অ্যাকাউন্টে জমা থাকে।</p><button class="btn ghost sm" id="lo">লগআউট</button></div>'}
 else h+='<div class="note" style="margin-bottom:18px">লগইন করলে অগ্রগতি আপনার নামে সেভ থাকবে ও যেকোনো ফোন থেকে দেখা যাবে। <a href="#/login"><b>লগইন</b></a> · <a href="#/login/new"><b>নতুন অ্যাকাউন্ট</b></a></div>';
 h+='<h2>A1 কোর্স: কী শেষ, কী বাকি</h2><div class="panel" id="meProg"><p><b>সম্পূর্ণ পাঠ:</b> '+n+'/10</p><div class="bar"><i style="width:'+n*10+'%"></i></div><table style="margin-top:14px">';
 L.forEach(function(l){h+='<tr><td><a href="#/lesson/'+l.id+'">পাঠ '+l.id+': '+esc(l.en)+'</a></td><td>'+(qdone(l.id)?'🟢':'🔴')+' কুইজ</td><td>'+(sdone(l.id)?'🟢':'🔴')+' বলা</td></tr>'});
 h+='</table><p><b>মক পরীক্ষা:</b> '+(S.mock?(S.mock.pass?'🟢 পাস':'🔴 ফেল')+' (বলা '+S.mock.sp+'/8, শোনা '+S.mock.li+'/6)':'🔴 এখনো দেননি')+'</p><p><b>ধারাবাহিক প্র্যাক্টিস:</b> '+S.streak.n+' দিন 🔥</p><div class="row"><a class="btn" href="#/a1">কোর্সে যান</a><a class="btn ghost" href="#/certificate">সার্টিফিকেট</a></div></div>';
 if(window.POPY_TEST)h+='<h2 style="margin-top:28px">আসন্ন পেইড কোর্স</h2><div class="grid">'+(window.PRICES||[]).map(function(c){return '<div class="card"><h3>'+esc(c.name)+'</h3><p>'+(c.id==='a1-live'?a1PriceTag():'<b>'+esc(c.price)+'</b>')+'</p><span class="tag soon">'+esc(c.note)+'</span>'+(c.id==='a1-live'?'<div class="row" style="margin-top:10px"><a class="btn ghost sm" href="#/buy">কিনুন</a></div>':'')+'</div>'}).join('')+'</div><p style="color:var(--mute);font-size:.9rem">মূল্য এখনো চূড়ান্ত নয়। এখানে কোনো টাকা নেওয়া হয় না ও পেমেন্টের ব্যবস্থা নেই।</p>';
 h+='<div class="note">এই সংস্করণের পাস মার্ক ও প্রশ্ন শিক্ষকের অনুমোদনের অপেক্ষায়।</div>'+(AU?'':'<div class="row"><button class="btn ghost sm" id="reset">অগ্রগতি মুছুন</button></div>')+'</section></div>';
 app.innerHTML=h;
 if(AU){$("#lo").onclick=logout;if(skip!==true)pull().then(function(){if(location.hash==="#/me")V.me(true)}).catch(function(){})}else $("#reset").onclick=function(){if(confirm("সব অগ্রগতি মুছে যাবে। নিশ্চিত?")){freshS();V.me()}};
};

// ---- price and offer: one place, fed by the server, so the page and the order agree ---------
window.PRICE=null;
function priceNow(){return window.PRICE||{base:15000,discount:0,payable:15000,offer_live:false,ends_at:'',label:{bn:'',en:''}}}
function bdNum(n){var s=String(n).replace(/\B(?=(\d{3})+(?!\d))/g,",");return isEN()?s:s.replace(/[0-9]/g,function(d){return "০১২৩৪৫৬৭৮৯"[+d]})}
function money(n){return "৳ "+bdNum(n)}
function offerEndText(){var t=Date.parse(priceNow().ends_at);if(!t)return "";var d=new Date(t);var o={day:"numeric",month:"long",year:"numeric",timeZone:"Asia/Dhaka"};try{return d.toLocaleDateString(isEN()?"en-GB":"bn-BD",o)}catch(e){try{return d.toLocaleDateString("en-GB",o)}catch(e2){return d.toISOString().slice(0,10)}}}
function offerLine(){var p=priceNow();if(!p.offer_live)return "";var lab=isEN()?((p.label&&p.label.en)||""):((p.label&&p.label.bn)||"");var end=offerEndText();return lab+(end?" · "+T("শেষ","ends")+" "+end:"")}
function priceBlock(){
 var p=priceNow(),h='<div class="pricebox">';
 if(p.offer_live){h+='<p class="price-was"><s>'+money(p.base)+'</s></p><p class="price-now">'+money(p.payable)+'</p><p class="price-offer">'+esc(offerLine())+'</p>'}
 else{h+='<p class="price-now">'+money(p.payable)+'</p>'}
 return h+'</div>';
}
function a1PriceTag(){var p=priceNow();return p.offer_live?'<span class="tag done">'+money(p.payable)+'</span> <span class="tag"><s>'+money(p.base)+'</s></span>':'<span class="tag">'+money(p.payable)+'</span>'}

// ---- course purchase ----------------------------------------------------------------------
V.buy=function(){
 setTitle(T("কোর্স কিনুন","Buy the course"));
 var q=new URLSearchParams((location.hash.split("?")[1]||""));
 var orderId=q.get("order")||"";
 var p=priceNow();
 var h='<div class="wrap"><div class="crumb"><a href="#/">'+T("হোম","Home")+'</a> › '+T("কোর্স কিনুন","Buy the course")+'</div><section class="blk"><h1>'+T("কোর্স কিনুন","Buy the course")+'</h1>';
 h+='<div class="panel"><h2 style="margin-top:0">IELTS Life Skills A1 ('+T("লাইভ ক্লাস সহ","with live classes")+')</h2><div id="priceBox">'+priceBlock()+'</div><p class="muted">'+T("একবার পেমেন্ট, আজীবন অ্যাক্সেস। লাইভ ক্লাস, ভিডিও ক্লাসরুম ও সব পাঠ অন্তর্ভুক্ত।","One payment, lifetime access. Live classes, the video classroom and every lesson included.")+'</p><div class="row"><button class="btn" id="buyBtn">'+T("অর্ডার তৈরি করুন","Create order")+' · '+money(p.payable)+'</button><a class="btn ghost" href="#/courses">'+T("কোর্স দেখুন","See the course")+'</a></div><p class="muted small" id="buyMsg"></p></div>';
 h+='<div id="orderBox"></div><div id="payInfo"></div></section></div>';
 app.innerHTML=h;
 var msg=$("#buyMsg");
 var buyBtn=$("#buyBtn");
 if(buyBtn)buyBtn.disabled=true; // stays disabled until the server says a number is set
 function showOrder(){
  if(!orderId){return}
  $("#orderBox").innerHTML=stateLoading(T("অর্ডারের অবস্থা দেখা হচ্ছে…","Checking the order…"),T("এক মুহূর্ত অপেক্ষা করুন।","One moment."));
  tok().then(function(t){return api("/api/checkout/status?order="+encodeURIComponent(orderId),{},t)}).then(function(j){
   if(j.error){$("#orderBox").innerHTML=stateError(T("অর্ডার পাওয়া যায়নি","Order not found"),T("লগইন করা আছে কি না দেখে আবার চেষ্টা করুন।","Check that you are signed in and try again."));return}
   var o=j.order,paid=o.status==="paid";
   $("#orderBox").innerHTML='<div class="panel"><h3 style="margin-top:0">'+(paid?"✅ "+T("পেমেন্ট সফল","Payment confirmed"):"⏳ "+T("পেমেন্ট এখনো নিশ্চিত হয়নি","Payment not confirmed yet"))+'</h3>'+
    '<table><tr><td>'+T("অর্ডার","Order")+'</td><td><b>'+esc(o.id)+'</b></td></tr><tr><td>'+T("পরিমাণ","Amount")+'</td><td>'+money(o.amount)+'</td></tr><tr><td>'+T("অবস্থা","Status")+'</td><td>'+esc(orderStatus(o.status))+'</td></tr><tr><td>'+T("সময়","Time")+'</td><td>'+esc(o.paid_at||o.created_at)+'</td></tr></table>'+
    (paid?'<p>'+T("কোর্সটি আপনার অ্যাকাউন্টে খুলে গেছে। রসিদ ড্যাশবোর্ডে দেখা যাবে।","The course is open on your account. The receipt is on your dashboard.")+'</p><div class="row"><a class="btn" href="#/courses">'+T("কোর্সে যান","Go to the course")+'</a></div>':'<p>'+T("আমরা এখনো টাকাটা মিলিয়ে দেখিনি। মিলে গেলে কোর্স খুলে দেওয়া হবে।","We have not matched the payment yet. The course opens once we do.")+'</p><div class="row"><button class="btn ghost" id="retryPay">'+T("অর্ডার নম্বর আবার দেখুন","Show the order number again")+'</button></div>')+'</div>';
   var rp=$("#retryPay");if(rp)rp.onclick=function(){location.hash="#/buy?order="+encodeURIComponent(orderId)};
  }).catch(function(){$("#orderBox").innerHTML=stateError(T("অর্ডারের অবস্থা আনা গেল না","Could not check the order"),T("ইন্টারনেট দেখে আবার চেষ্টা করুন।","Check your connection and try again."))});
 }
 if(buyBtn)buyBtn.onclick=function(){
  var b=this;b.disabled=true;msg.textContent=T("অর্ডার তৈরি হচ্ছে…","Creating the order…");
  tok().then(function(t){return api("/api/checkout/create",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({course:"a1-live"})},t)}).then(function(j){
   if(j.error){b.disabled=false;msg.textContent=j.error==="sign_in_required"?T("কিনতে আগে লগইন করুন।","Sign in first to buy."):j.error==="payment_not_open"?T("পেমেন্ট এখনো চালু হয়নি, তাই অর্ডার নেওয়া যাচ্ছে না।","Payment is not open yet, so no order can be placed."):T("অর্ডার তৈরি করা গেল না।","The order could not be created.");return}
   if(j.redirect_url){location.href=j.redirect_url;return}
   if(j.order_id){location.hash="#/buy?order="+encodeURIComponent(j.order_id);return}
   b.disabled=false;msg.textContent=T("অর্ডার নম্বর পাওয়া গেল না।","No order number came back.");
  }).catch(function(){b.disabled=false;msg.textContent=T("ইন্টারনেট সমস্যা। আবার চেষ্টা করুন।","Connection problem. Try again.")});
 };
 showOrder();
 function showInstructions(){
  fetch("/api/checkout/instructions").then(function(r){return r.json()}).then(function(j){
   var box=document.getElementById("payInfo");if(!box)return;
   if(j.price)window.PRICE=j.price;
   var pb0=document.getElementById("priceBox");if(pb0)pb0.innerHTML=priceBlock();
   var t=(j.text&&(isEN()?j.text.en:j.text.bn))||{};
   var labels=t.labels||{};
   var price=j.price||priceNow();
   var amt=money(price.payable);
   var num=(j.number&&j.number!=="SET-ME")?String(j.number):"";
   var sup=(j.support&&j.support!=="SET-ME")?String(j.support):"";
   var notset=esc(t.notset||T("এখনো দেওয়া হয়নি","Not provided yet"));
   function row(label,val,cls){return '<div class="payrow'+(cls?' '+cls:'')+'"><dt>'+esc(label)+'</dt><dd>'+(val||('<span class="notset">'+notset+'</span>'))+'</dd></div>'}
   function plain(v){return (v&&v!=="SET-ME")?esc(v):''}
   var steps=(t.steps||[]).map(function(st){
     return esc(st.replace("{number}",num||(t.notset||"")).replace("{amount}",amt).replace("{order}",orderId||(t.noorder||"")).replace("{support}",sup||(t.notset||"")));
   });
   var after=t.after?esc(String(t.after).replace("{support}",sup||(t.notset||""))):"";
   var h='<div class="panel paypanel"><h3 style="margin-top:0">'+esc(t.title||T("টাকা পাঠানোর নিয়ম","How to send the money"))+'</h3>';
   if(!j.ready)h+='<div class="paywarn">'+T("পেমেন্টের তথ্য এখনো সম্পূর্ণ নয়, তাই এখন টাকা পাঠাবেন না। বাকি তথ্য যোগ হলেই এই পাতায় দেখা যাবে।","The payment details are not complete yet, so please do not send money now. They will appear here once they are added.")+'</div>';
   if(!j.ready){
    box.innerHTML=h+'</div>';
    var bb0=document.getElementById("buyBtn");
    if(bb0){bb0.disabled=true;bb0.textContent=T("পেমেন্ট এখনো চালু হয়নি","Payment is not open yet")}
    return;
   }
   h+='<p class="muted">'+esc(t.lead||"")+'</p><dl class="paydet">';
   h+=row(labels.amount||T("পরিমাণ","Amount"),'<b class="payamt">'+amt+'</b>');
   h+=row(labels.number||T("বিকাশ নম্বর","bKash number"),num?('<b>'+esc(num)+'</b> <button class="btn ghost sm paycopy" type="button">'+esc(t.copy||T("নম্বর কপি করুন","Copy number"))+'</button>'):'');
   h+=row(labels.account||T("অ্যাকাউন্টের নাম","Account name"),plain(j.account_name));
   h+=row(labels.institution||T("প্রতিষ্ঠানের নাম","Institution"),plain(j.institution_name));
   h+=row(labels.address||T("ঠিকানা","Address"),plain(j.institution_address));
   h+=row(labels.order||T("অর্ডার নম্বর","Order number"),orderId?('<b>'+esc(orderId)+'</b>'):('<span class="muted small">'+esc(t.noorder||"")+'</span>'));
   if(sup)h+=row(labels.support||T("সাহায্য","Help"),esc(sup));
   h+='</dl>';
   if(steps.length&&j.ready)h+='<ol class="paysteps">'+steps.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ol>';
   if(after)h+='<p class="muted small">'+after+'</p>';
   h+='</div>';
   box.innerHTML=h;
   var cp=box.querySelector(".paycopy");
   if(cp)cp.onclick=function(){
     var done=function(){cp.textContent=t.copied||T("কপি হয়েছে","Copied");setTimeout(function(){cp.textContent=t.copy||T("নম্বর কপি করুন","Copy number")},1600)};
     try{navigator.clipboard.writeText(num).then(done,function(){})}catch(e){}
   };
   if(buyBtn&&j.ready){buyBtn.disabled=false;buyBtn.textContent=T("অর্ডার তৈরি করুন","Create order")+" · "+amt}
   else if(buyBtn&&!j.ready){buyBtn.disabled=true;buyBtn.textContent=T("পেমেন্ট এখনো চালু হয়নি","Payment is not open yet")}
  }).catch(function(){
   // the price is only known from this call: do not leave the base price on screen as if it were today's
   var pb=document.getElementById("priceBox");
   if(pb)pb.innerHTML='<p class="price-now" style="font-size:1.15rem">'+T("মূল্য আনা গেল না","Price could not be loaded")+'</p>';
   var bb=document.getElementById("buyBtn");
   if(bb){bb.disabled=true;bb.textContent=T("অর্ডার তৈরি করুন","Create order")}
   var box=document.getElementById("payInfo");if(!box)return;
   box.innerHTML=stateError(T("পেমেন্টের তথ্য আনা গেল না","Could not load the payment details"),T("ইন্টারনেট দেখে আবার চেষ্টা করুন।","Check your connection and try again."),'<button class="btn ghost sm" id="payRetry">'+T("আবার চেষ্টা করুন","Try again")+'</button>');
   var rb=document.getElementById("payRetry");if(rb)rb.onclick=function(){box.innerHTML=stateLoading(T("পেমেন্টের তথ্য আনা হচ্ছে…","Loading payment details…"),"");showInstructions()};
  });
 }
 showInstructions();
};

// Admin: mark a bank or bKash transfer as paid. The server checks the role; this page only hides it.
V.admin=function(){
 setTitle("অ্যাডমিন");
 app.innerHTML='<div class="wrap"><section class="blk"><h1>'+T("অ্যাডমিন · অর্ডার","Admin · Orders")+'</h1><div id="admBox">'+stateLoading(T("অর্ডার আনা হচ্ছে…","Loading orders…"),"")+'</div></section></div>';
 fetch("/api/checkout/all-orders").then(function(r){return r.json()}).then(function(j){
  var box=$("#admBox");
  if(j.error){box.innerHTML=stateError(T("অর্ডার দেখা যাচ্ছে না","Orders are not visible"),T("এই পেজ শুধু অ্যাডমিনের জন্য।","This page is for the admin only."));return}
  var list=j.orders||[];
  if(!list.length){box.innerHTML=stateEmpty(T("এখনো কোনো অর্ডার নেই","No orders yet"),T("কেউ কিনতে শুরু করলে এখানে দেখা যাবে।","Orders will appear here once someone starts buying."));return}
  box.innerHTML='<div class="panel"><table><tr><th>অর্ডার</th><th>স্টুডেন্ট</th><th>টাকা</th><th>অবস্থা</th><th></th></tr>'+list.map(function(o){
   var dis=(o.discount_amount>0)?'<br><small class="muted">'+T("ছাড়","discount")+' '+money(o.discount_amount)+'</small>':'';
   return '<tr><td>'+esc(o.id)+'</td><td>'+esc((o.user_id||"").slice(0,8))+'</td><td>'+money(o.amount)+dis+'</td><td>'+esc(orderStatus(o.status))+(o.marked_by?' · '+esc(o.marked_by.slice(0,8)):'')+'</td><td>'+(o.status==="paid"?'<span class="tag done">পরিশোধিত</span>':'<button class="btn sm" data-paid="'+esc(o.id)+'">পরিশোধিত করুন</button>')+'</td></tr>'}).join('')+'</table></div>';
  box.querySelectorAll("[data-paid]").forEach(function(b){b.onclick=function(){
   b.disabled=true;b.textContent="সেভ হচ্ছে…";
   fetch("/api/checkout/mark-paid",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({order_id:b.dataset.paid})})
    .then(function(r){return r.json()}).then(function(res){ if(res.ok){V.admin()} else {b.disabled=false;b.textContent="হয়নি, আবার চেষ্টা করুন"} })
    .catch(function(){b.disabled=false;b.textContent="হয়নি, আবার চেষ্টা করুন"});
  }});
 }).catch(function(){$("#admBox").innerHTML=stateError(T("অর্ডার আনা গেল না","Could not load the orders"),T("ইন্টারনেট দেখে আবার চেষ্টা করুন।","Check your connection and try again."))});
};

// Receipts: only orders that actually exist on the server, never sample rows.
function orderStatus(s){return s==="paid"?T("পরিশোধিত","Paid"):s==="pending"?T("অপেক্ষায়","Pending"):s==="canceled"?T("বাতিল","Canceled"):s==="failed"?T("হয়নি","Failed"):s}
function renderReceipts(host,quiet){
 if(!host)return;
 host.innerHTML=stateLoading(T("রসিদ আনা হচ্ছে…","Loading your receipts…"),"");
 tok().then(function(t){return api("/api/checkout/orders",{},t)}).then(function(j){
  var list=(j&&j.orders)||[];
  if(!list.length){host.innerHTML=quiet?"":stateEmpty(T("এখনো কোনো রসিদ নেই","No receipts yet"),T("কোর্স কিনলে রসিদ এখানে দেখা যাবে।","Receipts appear here once you buy the course."));return}
  host.innerHTML='<div class="panel"><h3 style="margin-top:0">'+T("রসিদ","Receipts")+'</h3><table>'+list.map(function(o){
   var dis=(o.discount_amount>0)?'<br><small class="muted">'+T("ছাড়","discount")+' '+money(o.discount_amount)+'</small>':'';
   return '<tr><td>'+esc(o.id)+'</td><td>'+money(o.amount)+dis+'</td><td>'+esc(orderStatus(o.status))+'</td><td>'+esc((o.paid_at||o.created_at).slice(0,10))+'</td></tr>';
  }).join('')+'</table></div>';
 }).catch(function(e){var auth=!!(e&&e.status&&(e.status===401||e.status===403));host.innerHTML=auth?stateError(T("রসিদ আনা গেল না","Could not load your receipts"),T("লগইন করা আছে কি না দেখুন।","Check that you are logged in.")):stateError(T("রসিদ আনা গেল না","Could not load your receipts"),T("ইন্টারনেট দেখে আবার চেষ্টা করুন।","Check your connection and try again."))});
}

V.privacy=function(){setTitle("গোপনীয়তা");app.innerHTML='<div class="wrap"><section class="blk"><h1>গোপনীয়তা</h1><div class="panel"><ul><li>অ্যাকাউন্ট ঐচ্ছিক। খুললে শুধু আপনার আইডি, নাম ও অগ্রগতি জমা হয়। ফোন নম্বর, ঠিকানা বা পাসপোর্ট তথ্য চাওয়া হয় না। পাসওয়ার্ড কেউ দেখতে পারে না (এনক্রিপ্টেড হ্যাশ হয়ে থাকে)।</li><li>লগইন না করলে অগ্রগতি শুধু আপনার ব্রাউজারে থাকে। লগইন করলে তা আপনার অ্যাকাউন্টে সার্ভারে জমা হয় এবং শুধু আপনিই দেখতে পারেন।</li><li>নিজের কণ্ঠের রেকর্ডিং শুধু আপনার ডিভাইসে থাকে। আপলোড হয় না।</li><li>মক পরীক্ষায় ভিডিও কল চালু করলে meet.jit.si (তৃতীয় পক্ষ) আপনার ক্যামেরা/মাইক ব্যবহার করবে। এটি ঐচ্ছিক।</li><li>শোনার অডিও আপনার ব্রাউজারের নিজস্ব ভয়েস দিয়ে বাজে।</li></ul></div></section></div>'};
V.about=function(){setTitle("আমাদের সম্পর্কে");app.innerHTML='<div class="wrap"><section class="blk"><h1>'+BNAME+' সম্পর্কে</h1><div class="panel"><p>'+BNAME+' বাংলাভাষী শিক্ষার্থীদের জন্য সহজ বাংলায় ইংরেজি শেখার বিনামূল্যের প্ল্যাটফর্ম। প্রথম কোর্স: IELTS Life Skills A1।</p><div class="note"><b>বর্তমান অবস্থা:</b> পাঠ, কুইজ, শোনার প্র্যাক্টিস ও মক পরীক্ষা নিজেদের লেখা খসড়া। শিক্ষক এখনো যাচাই করেননি। বাংলা ভয়েস-ওভার ভিডিও পরে যোগ হবে।</div><p>'+BNAME+' অফিসিয়াল IELTS, IDP বা British Council-এর সাথে সম্পর্কিত নয়।</p></div></section></div>'};
// ===== v2: cloud login, voice practice, live class =====
var CFG=window.POPY_CFG||{};
var AU=null;try{AU=JSON.parse(localStorage.getItem("popy_auth")||"null")}catch(e){}
function saveAu(){try{if(AU)localStorage.setItem("popy_auth",JSON.stringify(AU));else localStorage.removeItem("popy_auth")}catch(e){}}
function hdr(tok){return {"apikey":CFG.key,"Authorization":"Bearer "+(tok||CFG.key),"Content-Type":"application/json"}}
function api(path,opt,tok){opt=opt||{};opt.headers=Object.assign(hdr(tok),opt.headers||{});return fetch(CFG.url+path,opt).then(function(r){return r.text().then(function(t){var j=null;try{j=JSON.parse(t)}catch(e){}if(!r.ok)throw {status:r.status,body:j||t};return j})})}
function mailOf(id){id=String(id).trim().toLowerCase();return id.indexOf("@")>0?id:"u."+id.replace(/[^a-z0-9._-]/g,"")+"@"+CFG.domain}
function errBn(e){var m=e&&e.body&&(e.body.msg||e.body.error_description||e.body.message||"")||"";m=String(m).toLowerCase();
 if(/already|registered/.test(m))return "এই আইডি আগেই নেওয়া হয়েছে। অন্য আইডি দিন বা লগইন করুন।";
 if(/invalid login|credentials/.test(m))return "আইডি বা পাসওয়ার্ড ভুল।";
 if(/rate|too many|seconds/.test(m))return "একটু পরে আবার চেষ্টা করুন (অনেকবার চেষ্টা হয়েছে)।";
 if(/password/.test(m))return "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।";
 if(/email/.test(m))return "আইডি সঠিক নয়। শুধু ইংরেজি অক্ষর ও সংখ্যা ব্যবহার করুন।";
 return "সংযোগে সমস্যা হয়েছে। ইন্টারনেট দেখে আবার চেষ্টা করুন।"}
function setAuth(j){AU={at:j.access_token,rt:j.refresh_token,exp:Date.now()+((j.expires_in||3600)-60)*1000,uid:j.user.id,login:(j.user.user_metadata&&j.user.user_metadata.login_name)||"",code:(AU&&AU.code)||""};saveAu()}
function tok(){if(!AU)return Promise.reject({});if(Date.now()<AU.exp)return Promise.resolve(AU.at);
 return api("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:JSON.stringify({refresh_token:AU.rt})}).then(function(j){var c=AU.code;setAuth(j);AU.code=c;saveAu();return AU.at}).catch(function(e){if(e&&e.status&&e.status<500){AU=null;saveAu()}throw e})}
function items(){var a=[],now=new Date().toISOString(),u=AU.uid;
 for(var k in S.lessons)a.push({user_id:u,course:"a1",item:"quiz:"+k,done:!!S.lessons[k].pass,score:S.lessons[k].best,total:100,updated_at:now});
 for(var k in S.sp)a.push({user_id:u,course:"a1",item:"speak:"+k,done:!!S.sp[k].pass,score:S.sp[k].best,total:5,updated_at:now});
 a.push({user_id:u,course:"pref",item:"theme",done:document.documentElement.getAttribute("data-theme")==="dark",score:0,total:0,updated_at:now});
 a.push({user_id:u,course:"pref",item:"lang",done:!!(window.popyLang&&window.popyLang()==="en"),score:0,total:0,updated_at:now});
 if(S.mock)a.push({user_id:u,course:"a1",item:"mock",done:!!S.mock.pass,score:S.mock.sp,total:S.mock.li,updated_at:now});
 return a}
var pushT=null;function sync(){if(!AU)return;clearTimeout(pushT);pushT=setTimeout(function(){tok().then(function(t){var b=items();if(!b.length)return;return api("/rest/v1/progress?on_conflict=user_id,course,item",{method:"POST",headers:{"Prefer":"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(b)},t)}).then(function(){syncOK=true;setSt()}).catch(function(){syncOK=false;setSt()})},800)}
var syncOK=null;function setSt(){
 var txt=syncOK===false?"সেভ হয়নি, ইন্টারনেট দেখুন":syncOK?"সেভ হয়েছে":"";
 // also say it on the page where the save happened, and only for a signed-in student
 var host=document.getElementById("app");
 if(!host)return;
 var line=host.querySelector(".saveline");
 if(!AU||!txt){if(line)line.remove();return}
 if(!line){line=document.createElement("div");line.className="saveline";line.setAttribute("role","status");host.prepend(line)}
 line.textContent=txt;
}
// the student's own copy is still on screen when a load fails, so say quietly that it may be stale
var pullFailed=false;
function setPullNote(failed){
 pullFailed=!!failed;
 document.querySelectorAll(".pullnote").forEach(function(e){e.remove()});
 if(!pullFailed||!AU)return;
 var host=document.getElementById("meProg")||document.querySelector(".ringcard")||document.querySelector(".stats")||document.querySelector(".dashwrap");
 if(!host)return;
 var line=document.createElement("p");
 line.className="pullnote";
 line.setAttribute("role","status");
 line.textContent=T("অগ্রগতি এখন আনা গেল না, তাই যা দেখছেন তা পুরোনো হতে পারে।","Progress could not be loaded just now, so what you see may not be the latest.");
 host.insertAdjacentElement(host.id==="meProg"?"afterbegin":"afterend",line);
}
function pull(){return tok().then(function(t){return Promise.all([api("/rest/v1/profiles?select=student_code,display_name,role&id=eq."+AU.uid,{},t),api("/rest/v1/progress?select=course,item,done,score,total&user_id=eq."+AU.uid,{},t)])}).then(function(r){
 var p=r[0][0];if(p){AU.code=p.student_code;AU.dn=p.display_name||"";AU.role=p.role;saveAu()}
 r[1].forEach(function(x){var m=x.item.split(":");
  if(m[0]==="quiz"){var o=S.lessons[m[1]]||{};S.lessons[m[1]]={pass:o.pass||x.done,best:Math.max(o.best||0,x.score||0)}}
  else if(m[0]==="speak"){var o=S.sp[m[1]]||{};S.sp[m[1]]={pass:o.pass||x.done,best:Math.max(o.best||0,x.score||0)}}
  else if(x.course==="pref"&&x.item==="theme"){applyTheme(x.done)}
  else if(x.course==="pref"&&x.item==="lang"){if(window.popySetLang)window.popySetLang(x.done?"en":"bn",true)}
  else if(x.item==="mock"&&!S.mock){S.mock={pass:x.done,sp:x.score||0,li:x.total||0,date:""};if(x.done)S.mockPass=true}});
 save(S);setPullNote(false)}).catch(function(e){setPullNote(true);throw e})}

function applyTheme(d){if(d)document.documentElement.setAttribute("data-theme","dark");else document.documentElement.removeAttribute("data-theme");try{localStorage.setItem("popy_theme",d?"dark":"light")}catch(e){}}
function freshS(){S={lessons:{},sp:{},unl:{},mock:null,streak:{n:0,d:""},name:""};try{localStorage.setItem("popy",JSON.stringify(S))}catch(e){}}
V.login=function(){
 setTitle("লগইন");var mode=(location.hash.split("/")[2]==="new")?"new":"in";
 if(AU){location.hash="#/me";return}
 if(CFG.on===false){app.innerHTML='<div class="wrap"><section class="blk"><div class="note">লগইন এখনো চালু হয়নি।</div></section></div>';return}
 app.innerHTML='<div class="wrap"><section class="blk" style="max-width:520px;margin:0 auto"><h1>'+(mode==="new"?"নতুন অ্যাকাউন্ট":"লগইন")+'</h1><div class="panel"><p style="color:var(--mute)">নিজের আইডি দিয়ে লগইন করলে যেকোনো সময়, যেকোনো ফোন থেকে পাঠে ফিরতে পারবেন। কী শেষ হয়েছে ও কী বাকি, সব আপনার নামে জমা থাকবে।</p>'+
 '<label for="lid">আইডি (ইংরেজি অক্ষর/সংখ্যা, অথবা ইমেইল)</label><input type="text" id="lid" autocomplete="username" autocapitalize="none" maxlength="60">'+
 (mode==="new"?'<label for="lnm">আপনার নাম</label><input type="text" id="lnm" maxlength="60" autocomplete="name">':'')+
 '<label for="lpw">পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)</label><input type="password" id="lpw" autocomplete="'+(mode==="new"?"new-password":"current-password")+'" maxlength="72">'+
 '<div id="lerr" class="note" style="display:none;margin-top:12px"></div><div class="row"><button class="btn" id="lgo">'+(mode==="new"?"অ্যাকাউন্ট খুলুন":"লগইন")+'</button><a class="btn ghost" href="#/login'+(mode==="new"?"":"/new")+'">'+(mode==="new"?"আগে থেকে অ্যাকাউন্ট আছে":"নতুন অ্যাকাউন্ট খুলুন")+'</a></div>'+
 '<p style="color:var(--mute);font-size:.88rem">পাসওয়ার্ড ভুলে গেলে রিসেট করার সুবিধা এখনো নেই। মনে রাখার মতো পাসওয়ার্ড দিন। কোনো টাকা লাগে না।</p></div></section></div>';
 function go(){var id=$("#lid").value.trim(),pw=$("#lpw").value,er=$("#lerr");er.style.display="none";
  if(!id||pw.length<6){er.textContent="আইডি দিন এবং ৬ অক্ষরের পাসওয়ার্ড দিন।";er.style.display="block";return}
  var b=$("#lgo");b.disabled=true;b.textContent="অপেক্ষা করুন...";
  var req=mode==="new"?api("/auth/v1/signup",{method:"POST",body:JSON.stringify({email:mailOf(id),password:pw,data:{login_name:id,display_name:($("#lnm")||{}).value||""}})}):api("/auth/v1/token?grant_type=password",{method:"POST",body:JSON.stringify({email:mailOf(id),password:pw})});
  req.then(function(j){if(!j.access_token)throw {body:{msg:"email"}};var prev=S;AU=null;setAuth(j);freshS();var keep=prev;
   ["lessons","sp"].forEach(function(k){for(var i in (keep[k]||{}))S[k][i]=keep[k][i]});if(keep.mock)S.mock=keep.mock;
   return pull().then(function(){sync();location.hash="#/dashboard"})}).catch(function(e){b.disabled=false;b.textContent=mode==="new"?"অ্যাকাউন্ট খুলুন":"লগইন";er.textContent=errBn(e);er.style.display="block"})}
 $("#lgo").onclick=go;app.querySelectorAll("input").forEach(function(i){i.onkeydown=function(e){if(e.key==="Enter")go()}});
};
function logout(){var t=AU&&AU.at;AU=null;saveAu();freshS();if(t)api("/auth/v1/logout",{method:"POST"},t).catch(function(){});location.hash="#/"}
// ---- voice practice
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
var STOP={a:1,an:1,the:1,is:1,am:1,are:1,to:1,of:1,and:1,please:1,thank:1,you:1,i:1,my:1,it:1};
function words(s){return String(s).toLowerCase().replace(/o'clock/g,"oclock").replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(Boolean)}
var NUMW={"1":"one","2":"two","3":"three","4":"four","5":"five","6":"six","7":"seven","8":"eight","9":"nine","10":"ten","12":"twelve","28":"twentyeight"};
function norm(ws){return ws.map(function(w){return NUMW[w]||w})}
function expect(a){var raw=String(a).replace(/[,.?!]/g,function(c){return " "+c+" "}).split(/\s+/),out=[];raw.forEach(function(w,i){if(!/^[A-Za-z0-9']+$/.test(w))return;var prev=raw[i-1]||".";if(/^[A-Z]/.test(w)&&!/^(I|A)$/.test(w)&&!/[.?!]/.test(prev)&&i>0&&w!=="Yes"&&w!=="No")return;if(/^[A-Z]/.test(w)&&/^(Sara|Nadia|London|Bangladesh|Park|Road|Monday|Friday|Manchester)$/.test(w))return;var l=w.toLowerCase();if(!STOP[l])out.push(l)});return norm(out)}
function grade(said,model){var ex=expect(model),sw=norm(words(said));if(!ex.length)return sw.length>0?1:0;var hit=0;ex.forEach(function(w){if(sw.indexOf(w)>=0)hit++});return hit/ex.length}
function playClip(role,text,cb){say(text,role==="bn"?"bn":"en",cb,null,role)}
V.speak=function(id){
 id=+id;var l=L[id-1],Q=(window.SPEAK||{})[id];if(!l||!Q){location.hash="#/a1";return}
 if(!unlocked(id)){location.hash="#/lesson/"+id;return}
 setTitle("বলার প্র্যাকটিস: "+l.en);var i=0,res=[],tries=0;
 function head(){return '<div class="wrap"><div class="crumb"><a href="#/a1">A1 কোর্স</a> › <a href="#/lesson/'+id+'">পাঠ '+id+'</a> › বলার প্র্যাকটিস</div>'}
 function draw(){
  if(i>=Q.length){var ok=res.filter(function(x){return x}).length,pass=ok>=3,prev=S.sp[id]||{};S.sp[id]={pass:prev.pass||pass,best:Math.max(prev.best||0,ok)};save(S);logAct(1);
   app.innerHTML=head()+'<section class="blk" style="padding-top:10px"><h1>'+(pass?'🟢 পাস':'🔴 আরেকবার')+'</h1><div class="res '+(pass?'pass':'fail')+'">'+ok+'/'+Q.length+' সঠিক · পাস করতে কমপক্ষে ৩টি</div><p>'+(pass?'চমৎকার! এই পাঠের বলার প্র্যাকটিস সবুজ হয়ে গেছে।':'কোনো সমস্যা নেই। মডেল উত্তর শুনে আবার চেষ্টা করুন।')+'</p><div class="row"><a class="btn ghost" href="#/speak/'+id+'">আবার দিন</a>'+(done(id)&&id<10?'<a class="btn" href="#/lesson/'+(id+1)+'">পরের পাঠ →</a>':'<a class="btn" href="#/lesson/'+id+'">পাঠে ফিরুন (কুইজ বাকি থাকলে দিন)</a>')+'</div></section></div>';return}
  var q=Q[i];tries=0;
  app.innerHTML=head()+'<section class="blk" style="padding-top:10px"><h1>🎤 পাঠ '+id+': বলার প্র্যাকটিস</h1><div class="bar"><i style="width:'+(i/Q.length*100)+'%"></i></div><p style="color:var(--mute)">প্রশ্ন '+(i+1)+'/'+Q.length+'</p>'+
  '<div class="vslot-wrap">'+videoSlot('speak-'+id)+'</div>'+
  '<div class="panel"><div class="who">🧑‍🏫 পরীক্ষক</div><div class="bigq">'+esc(q.q)+'</div><p class="bn" style="color:var(--mute)">'+esc(q.bn)+'</p><div class="row"><button class="btn ghost sm" id="hear">🔊 প্রশ্ন আবার শুনুন</button></div>'+
  '<div class="micwrap"><button class="mic" id="mic" aria-label="মাইক চাপুন ও ইংরেজিতে উত্তর বলুন">🎤</button><div id="mst" class="note" style="margin-top:10px">মাইক চাপুন, তারপর ইংরেজিতে উত্তর বলুন।</div></div><div class="rec noprint" data-key="speak-'+id+'-'+i+'"></div><div id="out"></div></div></section></div>';
  $("#hear").onclick=function(){playClip("q",q.q)};setTimeout(function(){if(location.hash==="#/speak/"+id)playClip("q",q.q)},300);
  if(window.RecUI)RecUI.mountAll(app);
  mountVideoSlots(app);
  function after(ok,said,self){res[i]=ok;var last=i===Q.length-1;
   $("#out").innerHTML='<div class="ans"><div class="who">👩 মডেল উত্তর</div><div class="biga">'+esc(q.a)+'</div><button class="btn ghost sm" id="hm">🔊 মডেল উত্তর শুনুন</button></div>'+(said?'<p>আপনি বলেছেন: <i>"'+esc(said)+'"</i></p>':'')+'<div class="res '+(ok?'pass':'fail')+'">'+(ok?'✅ ঠিক আছে'+(self?' (নিজে মিলিয়েছেন)':''):'আরেকবার চেষ্টা করুন বা মডেল শুনে এগিয়ে যান')+'</div><div class="row">'+(ok?'':'<button class="btn ghost" id="retry">আবার বলুন</button>')+'<button class="btn" id="nx">'+(last?'ফল দেখুন':'পরের প্রশ্ন →')+'</button></div>';
   $("#hm").onclick=function(){playClip("a",q.a)};if(!ok)setTimeout(function(){playClip("a",q.a)},400);
   $("#nx").onclick=function(){i++;draw()};var r=$("#retry");if(r)r.onclick=function(){$("#out").innerHTML="";$("#mst").textContent="মাইক চাপুন, তারপর আবার বলুন।"}}
  var mic=$("#mic");
  if(!SR){$("#mst").innerHTML='এই ব্রাউজারে কথা শনাক্তকরণ নেই (Chrome বা iPhone Safari ব্যবহার করুন)। নিজে বলে তারপর মডেল দেখুন:<div class="row"><button class="btn" id="said">আমি বলেছি, মডেল দেখান</button></div>';mic.style.display="none";$("#said").onclick=function(){var s=$("#said");s.disabled=true;after(false,"",false);res[i]=false;$("#out").querySelector(".res").outerHTML='<div class="note">নিজে বলেছেন, তাই এটি স্কোরে গোনা হয়নি। মাইক-সমর্থিত ব্রাউজারে স্কোর হবে।</div>'};return}
  var rec=null,on=false;
  mic.onclick=function(){
   if(on&&rec){rec.stop();return}
   try{speechSynthesis.cancel()}catch(e){}
   rec=new SR();rec.lang="en-GB";rec.interimResults=false;rec.maxAlternatives=3;var got="",err="";
   rec.onstart=function(){on=true;mic.classList.add("on");$("#mst").textContent="শুনছি... বলুন (আবার চাপলে থামবে)"};
   rec.onresult=function(e){var best="",sc=-1;for(var a=0;a<e.results[0].length;a++){var t=e.results[0][a].transcript,g=grade(t,q.a);if(g>sc){sc=g;best=t}}got=best};
   rec.onerror=function(e){err=e.error||"error"};
   rec.onend=function(){on=false;mic.classList.remove("on");
    if(err==="not-allowed"||err==="service-not-allowed"){$("#mst").textContent="মাইকের অনুমতি দেওয়া হয়নি। ব্রাউজারের সেটিংসে মাইক চালু করুন।";return}
    if(!got){tries++;$("#mst").textContent=(err==="network"?"ইন্টারনেট বা স্পিচ সার্ভিসে সমস্যা। ":"কিছু শুনতে পাইনি। ")+"আবার মাইক চাপুন।";return}
    $("#mst").textContent="";after(grade(got,q.a)>=0.6,got,false)};
   try{rec.start()}catch(e){$("#mst").textContent="মাইক চালু করা গেল না। আবার চেষ্টা করুন।"}};
 }
 draw();
};
// ---- teacher live class (slides)
V.live=function(id){
 id=+id;var l=L[id-1];if(!l){location.hash="#/a1";return}
 setTitle("লাইভ ক্লাস: "+l.en);document.body.classList.add("livemode");
 var S_=[],Q=(window.SPEAK||{})[id]||[];
 S_.push({h:'<div class="sl-em">'+l.emoji+'</div><h1>'+esc(l.en)+'</h1><div class="sl-bn">'+esc(l.bn)+'</div><p class="sl-s">পাঠ '+id+' · '+BNAME+' লাইভ ক্লাস</p>',say:null});
 l.explain.forEach(function(p,k){S_.push({tag:"১ বাংলায় ব্যাখ্যা",h:'<p class="sl-p">'+esc(p)+'</p>',say:["bn",p]})});
 l.phrases.forEach(function(p){S_.push({tag:"২ ইংরেজি প্র্যাক্টিস",h:'<div class="sl-em sm">'+p.e+'</div><div class="sl-en">'+esc(p.en)+'</div>',rev:'<div class="sl-bn">৩ '+esc(p.bn)+'</div>',say:["en",p.en],say2:["bn",p.bn]})});
 l.dialogue.forEach(function(d){S_.push({tag:"কথোপকথন",h:'<div class="sl-who">'+(d.w==="A"?"🧑 A":"👩 B")+'</div><div class="sl-en">'+esc(d.en)+'</div>',rev:'<div class="sl-bn">'+esc(d.bn)+'</div>',say:[d.w==="A"?"q":"a",d.en],say2:["bn",d.bn]})});
 Q.forEach(function(q,k){S_.push({tag:"প্রশ্ন "+(k+1)+"/"+Q.length,h:'<div class="sl-who">🧑‍🏫 পরীক্ষক</div><div class="sl-en">'+esc(q.q)+'</div><div class="sl-bn" style="opacity:.8">'+esc(q.bn)+'</div>',rev:'<div class="sl-who" style="margin-top:28px">👩 মডেল উত্তর</div><div class="sl-en ans">'+esc(q.a)+'</div>',say:["q",q.q],say2:["a",q.a]})});
 S_.push({h:'<div class="sl-em">🎉</div><h1>পাঠ শেষ</h1><p class="sl-s">এবার কুইজ ও বলার প্র্যাকটিস করুন</p>',say:null});
 var n=0,shown=false;
 app.innerHTML='<div class="live" id="live"><div class="lv-top"><span id="lvtag"></span><span><button class="lvb" id="lvfs" title="ফুল স্ক্রিন (F)">⛶</button><button class="lvb" id="lvx" title="বের হন (Esc)">✕</button></span></div><div class="lv-body" id="lvbody"></div><div class="lv-bar"><button class="lvb" id="lvp">← আগে</button><button class="lvb on" id="lvr">উত্তর দেখান (Space)</button><button class="lvb" id="lvh">🔊 শুনুন (P)</button><button class="lvb" id="lvn">পরে →</button><span id="lvc"></span></div></div>';
 function show(){var s=S_[n];narr++;try{speechSynthesis.cancel();if(window._aud)window._aud.pause()}catch(e){}shown=false;
  $("#lvtag").textContent=s.tag||"";$("#lvbody").innerHTML='<div class="sl">'+s.h+(s.rev?'<div class="rev" id="rev" style="visibility:hidden">'+s.rev+'</div>':'')+'</div>';
  $("#lvr").style.display=s.rev?"":"none";$("#lvh").style.display=s.say?"":"none";$("#lvc").textContent=(n+1)+" / "+S_.length;$("#lvp").disabled=n===0;$("#lvn").disabled=n===S_.length-1;emojify($("#live"));
  if(s.say)setTimeout(function(){if(S_[n]===s&&document.getElementById("live"))say(s.say[1],s.say[0]==="bn"?"bn":"en",null,null,s.say[0])},250)}
 function rev(){var s=S_[n];if(!s.rev||shown)return false;shown=true;var r=$("#rev");r.style.visibility="visible";r.classList.add("pop");if(s.say2)say(s.say2[1],s.say2[0]==="bn"?"bn":"en",null,null,s.say2[0]);return true}
 function next(){if(!rev()&&n<S_.length-1){n++;show()}}
 function prev(){if(n>0){n--;show()}}
 function hear(){var s=S_[n];if(s.say)say(s.say[1],s.say[0]==="bn"?"bn":"en",null,null,s.say[0])}
 function exit(){document.body.classList.remove("livemode");if(document.fullscreenElement)document.exitFullscreen();location.hash="#/lesson/"+id}
 $("#lvn").onclick=next;$("#lvp").onclick=prev;$("#lvr").onclick=rev;$("#lvh").onclick=hear;$("#lvx").onclick=exit;
 $("#lvfs").onclick=function(){var e=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else if(e.requestFullscreen)e.requestFullscreen()};
 window._lk=function(e){if(!document.getElementById("live")){document.removeEventListener("keydown",window._lk);return}
  if(e.key==="ArrowRight"||e.key==="PageDown"||e.key===" "||e.key==="Enter"){e.preventDefault();next()}else if(e.key==="ArrowLeft"||e.key==="PageUp"){e.preventDefault();prev()}else if(e.key==="r"||e.key==="R"){rev()}else if(e.key==="p"||e.key==="P"){hear()}else if(e.key==="f"||e.key==="F"){$("#lvfs").onclick()}else if(e.key==="Escape"){exit()}};
 document.addEventListener("keydown",window._lk);show();
};

// ===== redesign pages (brief.txt sections 3-6) =====
function todayKey(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function logAct(n){S.act=S.act||{};var k=todayKey();S.act[k]=(S.act[k]||0)+(n||1);save(S)}
function last7(off){off=off||0;var out=[],d=new Date();for(var i=6;i>=0;i--){var x=new Date(d.getTime()-(i+off*7)*86400000);var k=x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0");out.push({k:k,d:x.getDay(),n:(S.act&&S.act[k])||0})}return out}
var WKD=["রবি","সোম","মঙ্গল","বুধ","বৃহঃ","শুক্র","শনি"],MKD=["র","সো","ম","বু","বৃ","শু","শ"];
var WKD_EN=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],MKD_EN=["S","M","T","W","T","F","S"];
function isEN(){try{if(window.popyLang)return window.popyLang()==="en";return localStorage.getItem("popy_lang")==="en"}catch(e){return false}}
function T(bn,en){return isEN()?en:bn}
function dname(d,mini){return isEN()?(mini?MKD_EN[d]:WKD_EN[d]):(mini?MKD[d]:WKD[d])}
// one weekly chart for every page: bars on top, day labels in their own row underneath
function weekChart(week,emptyText,mini,emptyEN){
 var max=Math.max(1,Math.max.apply(null,week.map(function(d){return d.n})));
 var total=week.reduce(function(a,b){return a+b.n},0);
 var lab=week.map(function(d){return dname(d.d)+" "+d.n}).join(", ");
 // an empty week draws no plot: a 96px band with seven dashed baselines says nothing
 var plot=total?'<div class="cbars" role="img" aria-label="'+T("সাত দিনের কার্যক্রম: ","Activity over seven days: ")+lab+'">'+week.map(function(d){return '<div class="cbar"><i class="'+(d.n?"":"zero")+'" style="height:'+(d.n?Math.max(6,Math.round(d.n/max*100)):0)+'%" title="'+dname(d.d)+': '+d.n+'"></i></div>'}).join('')+'</div>':'';
 var h='<div class="chart weekchart'+(total?'':' noact')+'">'+plot+'<div class="cdays'+(total?'':' noact')+'"'+(total?' aria-hidden="true"':'')+'>'+week.map(function(d){return '<span'+(mini?' class="mini" title="'+dname(d.d)+'"':'')+'>'+dname(d.d,mini)+'</span>'}).join('')+'</div></div>';
 h+=total?'<p class="muted small">'+T("মোট: ","Total: ")+total+T(" কার্যক্রম"," activities")+'</p>':'<p class="muted small">'+esc(isEN()?(emptyEN||"No activity yet."):(emptyText||"কোনো কার্যক্রম নেই।"))+'</p>';
 return h;
}
function ring(pct,size,label){
 var r=(size-14)/2,c=2*Math.PI*r,off=c-(Math.min(100,Math.max(0,pct))/100)*c;
 return '<div class="ring" style="width:'+size+'px;height:'+size+'px"><svg viewBox="0 0 '+size+' '+size+'" width="'+size+'" height="'+size+'" aria-hidden="true"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="#E3EAF3" stroke-width="10"/><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="url(#rg)" stroke-width="10" stroke-linecap="round" stroke-dasharray="'+c+'" stroke-dashoffset="'+off+'" transform="rotate(-90 '+size/2+' '+size/2+')"/><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#13B8A6"/><stop offset="100%" stop-color="#F5B84B"/></linearGradient></defs></svg><div class="ring-t"><b>'+Math.round(pct)+'%</b><span>'+(label||"")+'</span></div></div>';
}
function nextLesson(){for(var i=0;i<L.length;i++){var id=L[i].id;if(!qdone(id)||!sdone(id))return L[i]}return null}
function resumeLesson(){
 var last=S.last&&L[L.findIndex(function(l){return l.id===+S.last})];
 if(last&&(!qdone(last.id)||!sdone(last.id)))return last;
 return nextLesson();
}

// Shared loading / empty / error blocks so every module speaks the same way.

// Listening explanation: quote the sentence from the recording that answers the question.

// Video slot. Click to load: nothing is fetched from YouTube until the student presses play,
// so a slow or blocked video can never hold up the lesson text.
function videoSlot(key, opts){
 var o=(window.VIDEOS||{})[key]||{};
 var title=(opts&&opts.title)||o.title||"";
 var mins=o.minutes||0;
 if(!o.id){
  return '<div class="vslot vslot-soon" role="note"><div class="vslot-frame"><div class="vslot-ph"><span class="vslot-ic" aria-hidden="true">🎬</span><b>ভিডিও তৈরি হচ্ছে</b><span class="vslot-sub">'+esc(title)+'</span></div></div><p class="vslot-note">এই পাঠের ভিডিও এখন বানানো হচ্ছে। তৈরি হলে ঠিক এই জায়গাতেই দেখা যাবে। এখন নিচের লেখা ও অডিও দিয়েই পড়া চালিয়ে যান।</p></div>';
 }
 var poster='https://i.ytimg.com/vi/'+encodeURIComponent(o.id)+'/hqdefault.jpg';
 return '<div class="vslot" data-vid="'+esc(o.id)+'"><button class="vslot-frame vslot-play" type="button" aria-label="ভিডিও চালান"><img class="vslot-poster" src="'+poster+'" alt="" loading="lazy" onerror="this.classList.add(\'noimg\')" width="480" height="270"><span class="vslot-btn" aria-hidden="true">▶</span>'+((o.length||mins)?'<span class="vslot-dur">'+(o.length||(mins+' মিনিট'))+'</span>':'')+'</button><p class="vslot-note">'+esc(title)+'</p></div>';
}
function mountVideoSlots(root){
 (root||document).querySelectorAll('.vslot[data-vid]').forEach(function(box){
  var btn=box.querySelector('.vslot-play'); if(!btn||btn.dataset.ready)return; btn.dataset.ready='1';
  btn.onclick=function(){
   var id=box.dataset.vid;
   var wrap=document.createElement('div');
   wrap.className='vslot-frame';
   wrap.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1&rel=0" title="lesson video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe>';
   btn.replaceWith(wrap);
  };
 });
}

function scriptSentence(say, option){
 var sents=String(say).split(/(?<=[.!?])\s+/);
 var words=String(option||"").toLowerCase().replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(function(w){return w.length>2});
 for(var i=0;i<sents.length;i++){
  var low=sents[i].toLowerCase();
  for(var w=0;w<words.length;w++){if(low.indexOf(words[w])>=0)return sents[i].trim()}
 }
 return sents[0]?sents[0].trim():String(say);
}

function stateBox(kind,title,text,action){
 var icon=kind==='loading'?'⏳':kind==='error'?'⚠️':'🗂️';
 return '<div class="state state-'+kind+'"><div class="state-ic" aria-hidden="true">'+icon+'</div><div class="state-tx"><b>'+esc(title)+'</b>'+(text?'<p>'+esc(text)+'</p>':'')+'</div>'+(action||'')+'</div>';
}
function stateLoading(title,text){return stateBox('loading',title||'লোড হচ্ছে…',text||'এক মুহূর্ত অপেক্ষা করুন।')}
function stateEmpty(title,text,action){return stateBox('empty',title||'এখনো কিছু নেই',text||'',action)}
function stateError(title,text,action){return stateBox('error',title||T('কিছু একটা ভুল হয়েছে','Something went wrong'),text||T('ইন্টারনেট দেখে আবার চেষ্টা করুন।','Check your connection and try again.'),action||('<button class="btn ghost sm" onclick="location.reload()">'+T("আবার চেষ্টা করুন","Try again")+'</button>'))}
function quizRows(){return L.map(function(l){var q=S.lessons[l.id]||{},s=S.sp[l.id]||{};return {id:l.id,en:l.en,bn:l.bn,q:q,s:s}})}
function pctAll(){var n=0;L.forEach(function(l){if(qdone(l.id))n+=0.5;if(sdone(l.id))n+=0.5});return Math.round(n/L.length*100)}
function greeting(){var h=new Date().getHours();if(h<12)return "শুভ সকাল";if(h<17)return "শুভ অপরাহ্ন";return "শুভ সন্ধ্যা"}
function who(){return (AU&&(AU.dn||AU.login))||""}

var wkOff=0;
function wkEmpty(){return wkOff?"গত সপ্তাহে কোনো কার্যক্রম নেই।":"আপনি আজ একটি পাঠ, কুইজ বা প্র্যাক্টিস শেষ করলে এখানে প্রথম বার দেখা যাবে।"}
function wkEmptyEN(){return wkOff?"No activity last week.":"Finish a lesson, quiz or practice today and it will show up here."}
V.dashboard=function(){
 setTitle("ড্যাশবোর্ড");
 wkOff=0;
 var pct=pctAll(),nl=resumeLesson(),week=last7(),max=Math.max(1,Math.max.apply(null,week.map(function(d){return d.n})));
 var doneN=L.filter(function(l){return qdone(l.id)&&sdone(l.id)}).length;
 var todayN=(S.act&&S.act[todayKey()])||0,goalN=(S.goal&&S.goal.perDay)||1;
 var speakPct=Math.round(L.filter(function(l){return sdone(l.id)}).length/L.length*100);
 var listenPct=S.mock&&S.mock.li?Math.round(S.mock.li/6*100):0;
 var rec=L.map(function(l){var q=S.lessons[l.id]||{};return {id:l.id,en:l.en,best:q.best,pass:q.pass,ts:q.ts}}).filter(function(r){return r.best!=null}).sort(function(a,b){return (b.ts||0)-(a.ts||0)}).slice(0,3);
 function ago(ts){if(!ts)return "";var m=Math.round((Date.now()-ts)/60000);if(m<1)return "এইমাত্র";if(m<60)return m+" মিনিট আগে";var h=Math.round(m/60);if(h<24)return h+" ঘণ্টা আগে";return Math.round(h/24)+" দিন আগে"}
 var h='<div class="wrap dashwrap">';
 h+='<div class="hello"><div><h1>স্বাগতম'+(who()?", "+esc(who()):"")+' 👋</h1><p>শিখতে থাকুন, প্র্যাক্টিস করতে থাকুন, লক্ষ্যে পৌঁছান।</p></div><div class="hello-r"><button class="bell" id="bellBtn" aria-label="নোটিফিকেশন" aria-expanded="false">🔔</button><a class="avatar" href="#/profile" aria-label="প্রোফাইল">'+(((who()||"A")[0])||"A").toUpperCase()+'</a></div></div>';
 h+='<div class="bellpanel" id="bellPanel" hidden></div>';
 h+='<section class="hero-band"><div class="hb-txt"><h2>আপনার IELTS Life Skills যাত্রা এখানেই শুরু</h2><p>শিখুন · প্র্যাক্টিস করুন · এগিয়ে যান</p><div class="row"><a class="btn sun" href="'+(nl?"#/lesson/"+nl.id:"#/mock")+'">শেখা চালিয়ে যান →</a></div></div></section>';
 h+='<div class="lvtabs" role="tablist"><a class="on" href="#/courses">A1</a><a href="#/a2">A2</a><a href="#/courses">B1</a></div>';
 h+='<div class="dgrid">';
 h+='<div class="panel ringcard">'+ring(pct,120,"")+'<div><b>শেখার অগ্রগতি</b><p class="muted small">'+(pct>=60?"দারুণ এগোচ্ছেন, চালিয়ে যান!":pct>0?"ভালো শুরু! প্রতিদিন একটু করে এগিয়ে যান।":"আজ প্রথম পাঠটি দিয়ে শুরু করুন।")+'</p><a class="link" href="#/results">বিস্তারিত →</a></div></div>';
 h+='<div class="panel chartcard"><div class="pc-head"><b>সাপ্তাহিক কার্যক্রম</b><select id="wkSel" aria-label="সপ্তাহ"><option value="0">'+T("এই সপ্তাহ","This week")+'</option><option value="1">'+T("গত সপ্তাহ","Last week")+'</option></select></div><div id="wkBody">'+weekChart(week,wkEmpty(),1,wkEmptyEN())+'</div></div>';
 h+='<div class="panel contcard">'+(nl?'<b>শেখা চালিয়ে যান</b><p class="muted small">পাঠ '+nl.id+'</p><h3>'+esc(nl.en)+'</h3><p class="muted small">'+esc(nl.bn)+'</p><a class="btn sm" href="#/lesson/'+nl.id+'">আবার শুরু →</a>':'<b>শেখা চালিয়ে যান</b><h3>সব পাঠ শেষ!</h3><p class="muted small">মক পরীক্ষা দিয়ে নিজেকে যাচাই করুন।</p><a class="btn sm" href="#/mock">মক পরীক্ষা →</a>')+'</div>';
 h+='<div class="panel rescard"><div class="pc-head"><b>সাম্প্রতিক কুইজ ফলাফল</b></div>'+(rec.length?'<ul class="rlist">'+rec.map(function(r){return '<li><span class="tick">✓</span><div><b>পাঠ '+r.id+'</b><small>'+esc(r.en)+'</small></div><span class="pct">'+r.best+'%</span><small class="ago">'+ago(r.ts)+'</small></li>'}).join('')+'</ul>':'<p class="muted small">এখনো কোনো কুইজ দেওয়া হয়নি। প্রথম পাঠ দিয়ে শুরু করুন।</p>')+'<a class="link" href="#/results">সব ফলাফল →</a></div>';
 h+='<div class="panel minicard"><div class="mc-h"><span>🎯</span><b>আজকের লক্ষ্য</b></div><p>একটি কুইজ শেষ করুন</p><div class="bar"><i style="width:'+Math.min(100,Math.round(todayN/Math.max(1,goalN)*100))+'%"></i></div><p class="muted small">'+Math.min(todayN,goalN)+' / '+goalN+'</p></div>';
 h+='<div class="panel minicard"><div class="mc-h"><span>🎤</span><b>বলা প্র্যাক্টিস</b></div><p class="big">'+speakPct+'%</p><div class="bar"><i style="width:'+speakPct+'%"></i></div><a class="link" href="#/practice">প্র্যাক্টিস করুন →</a></div>';
 h+='<div class="panel minicard"><div class="mc-h"><span>🎧</span><b>শোনার প্র্যাক্টিস</b></div><p class="big">'+listenPct+'%</p><div class="bar"><i style="width:'+listenPct+'%"></i></div><p class="muted small">'+(S.mock?"মক পরীক্ষার শোনার স্কোর":"মক পরীক্ষা দিলে এখানে স্কোর দেখা যাবে")+'</p></div>';
 h+='<div class="panel minicard livecard"><div class="mc-h"><span>📅</span><b>পরের লাইভ প্র্যাক্টিস</b></div><p class="muted small">এখনো কোনো নির্দিষ্ট সেশন নেই। নিজের রুম খুলে এখনই শুরু করতে পারেন।</p><a class="btn sm" href="#/session/1">এখনই শুরু করুন</a></div>';
 h+='</div>';
 h+='<div class="row"><a class="btn ghost sm" href="#/planner">'+T("স্টাডি প্ল্যানার","Study planner")+'</a><a class="btn ghost sm" href="#/vocab">'+T("শব্দভাণ্ডার","Vocabulary")+'</a><a class="btn ghost sm" href="#/classroom">'+T("ভিডিও ক্লাসরুম","Video classroom")+'</a></div>';
 h+='<div id="rcBox"></div>';
 h+='</div>';
 app.innerHTML=h;
 if(AU)renderReceipts($("#rcBox"),true);
 var wsel=$("#wkSel");
 if(wsel){wsel.value=String(wkOff);wsel.onchange=function(){wkOff=+wsel.value;var wb=$("#wkBody");if(wb)wb.innerHTML=weekChart(last7(wkOff),wkEmpty(),1,wkEmptyEN())}}
 var bb=$("#bellBtn"),bp=$("#bellPanel");
 if(bb&&bp){
  bb.onclick=function(){
   var items=[];
   var nx=resumeLesson(); if(nx)items.push({t:"পরের পাঠ বাকি",d:"পাঠ "+nx.id+": "+nx.en,href:"#/lesson/"+nx.id});
   if(!S.mock)items.push({t:"মক পরীক্ষা দেওয়া হয়নি",d:"একবার মক দিলে ফলাফল এখানেই দেখা যাবে।",href:"#/mock"});
   if(!(S.bm||[]).length)items.push({t:"শব্দভাণ্ডার থেকে সেভ করুন",d:"★ চেপে বাক্য সেভ করলে এখানে দেখতে পাবেন।",href:"#/vocab"});
   if(!(S.streak&&S.streak.n))items.push({t:"আজকের প্র্যাক্টিস বাকি",d:"দিনে পাঁচ মিনিট হলেও প্র্যাক্টিস করুন।",href:"#/practice"});
   bp.innerHTML=items.length?items.map(function(x){return '<a class="bitem" href="'+x.href+'"><b>'+esc(x.t)+'</b><span>'+esc(x.d)+'</span></a>'}).join(''):stateEmpty('নতুন কিছু নেই','সব কাজ শেষ। নতুন কিছু এলে এখানে দেখতে পাবেন।');
   bp.hidden=!bp.hidden;
   bb.setAttribute("aria-expanded",bp.hidden?"false":"true");
  };
 }
};


V.courses=function(){
 setTitle("আমার কোর্স");
 var h='<div class="wrap"><section class="blk"><div class="crumb"><a href="#/">হোম</a> › আমার কোর্স</div><h1>আমার কোর্স</h1><p class="lead">A1 এখন সম্পূর্ণ খোলা। A2 শুধু প্র্যাক্টিস। B1 এখনো তৈরি হচ্ছে।</p>';
 h+='<div class="panel"><div class="lvl-head"><h2>IELTS Life Skills A1</h2><span class="tag done">চালু</span></div><div class="bar" style="margin:8px 0 18px"><i style="width:'+pctAll()+'%"></i></div>';
 h+='<div class="lgrid">'+L.map(function(l){var q=S.lessons[l.id]||{},s=S.sp[l.id]||{},done=q.pass&&s.pass;return '<a class="lcard'+(done?' done':'')+'" href="#/lesson/'+l.id+'"><span class="le">'+l.emoji+'</span><b>পাঠ '+l.id+'</b><span>'+esc(l.en)+'</span><span class="lmeta">'+(q.pass?'✅ কুইজ':'⬜ কুইজ')+' · '+(s.pass?'✅ বলা':'⬜ বলা')+'</span></a>'}).join('')+'</div></div>';
 h+='<div class="panel"><div class="lvl-head"><h2>লাইভ ক্লাস কোর্স</h2>'+a1PriceTag()+'</div><p class="muted">লাইভ সেশন ও রেকর্ডিংসহ A1 কোর্স।</p><div class="row"><a class="btn ghost sm" href="#/course/a1-live">কোর্স দেখুন</a><a class="btn sm" href="#/buy">কিনুন</a></div></div>';
 h+='<div class="panel"><div class="lvl-head"><h2>IELTS Life Skills A2</h2><span class="tag">প্র্যাক্টিস</span></div><p>A2 পরীক্ষা শুধু UK-তে দেওয়া যায়। এখানে পূর্ণ কোর্স নেই, শুধু বাক্য প্র্যাক্টিস।</p><div class="row"><a class="btn ghost" href="#/a2">A2 প্র্যাক্টিস দেখুন</a></div></div>';
 h+='<div class="panel"><div class="lvl-head"><h2>IELTS Life Skills B1</h2><span class="tag soon">শিগগিরই</span></div><p>B1 কোর্স এখনো লেখা হয়নি। ভুয়া কনটেন্ট না দিয়ে খোলাখুলি বলছি: এটি তৈরি হলে এখানেই আসবে।</p></div>';
 h+='</section></div>';app.innerHTML=h;
};

V.quiz=function(){
 setTitle("কুইজ সেন্টার");
 var rows=quizRows();
 var h='<div class="wrap"><section class="blk"><div class="crumb"><a href="#/">হোম</a> › কুইজ সেন্টার</div><h1>কুইজ সেন্টার</h1><p class="lead">প্রতিটি পাঠের কুইজ আলাদা। ৭০% পেলে পাঠটি পাস।</p><div class="panel tblpanel"><table class="tbl stack"><thead><tr><th>পাঠ</th><th>কুইজ</th><th>সেরা স্কোর</th><th>বলা</th><th></th></tr></thead><tbody>';
 h+=rows.map(function(r){return '<tr><td data-label="পাঠ"><b>'+r.id+'.</b> '+esc(r.en)+'</td><td data-label="কুইজ">'+(r.q.pass?'<span class="tag done">পাস</span>':(r.q.best!=null?'<span class="tag red">আবার দিন</span>':'<span class="tag">শুরু হয়নি</span>'))+'</td><td data-label="সেরা স্কোর">'+(r.q.best!=null?r.q.best+'%':'—')+'</td><td data-label="বলা">'+(r.s.pass?'<span class="tag done">হয়েছে</span>':'—')+'</td><td><a class="btn sm ghost" href="#/lesson/'+r.id+'">'+(r.q.best!=null?'আবার':'শুরু')+'</a></td></tr>'}).join('');
 h+='</tbody></table></div><div class="note">স্কোরগুলো এই সাইটের প্র্যাক্টিস স্কোর। IELTS-এর অফিসিয়াল স্কোর নয়।</div></section></div>';app.innerHTML=h;
};

V.results=function(){
 setTitle("ফলাফল ও বিশ্লেষণ");
 var rows=quizRows();
 var qdoneN=rows.filter(function(r){return r.q.pass}).length,sdoneN=rows.filter(function(r){return r.s.pass}).length;
 var avg=rows.filter(function(r){return r.q.best!=null}).reduce(function(a,r){return a+r.q.best},0)/Math.max(1,rows.filter(function(r){return r.q.best!=null}).length);
 var h='<div class="wrap"><section class="blk"><div class="crumb"><a href="#/">হোম</a> › ফলাফল</div><h1>ফলাফল ও বিশ্লেষণ</h1>';
 h+='<div class="stats"><div class="stat"><span class="stat-i">📝</span><b>'+qdoneN+'/'+rows.length+'</b><span>কুইজে পাস</span></div><div class="stat"><span class="stat-i">🎤</span><b>'+sdoneN+'/'+rows.length+'</b><span>বলায় পাস</span></div><div class="stat"><span class="stat-i">🎯</span><b>'+(isNaN(avg)?0:Math.round(avg))+'%</b><span>কুইজ গড়</span></div><div class="stat"><span class="stat-i">✅</span><b>'+(S.mock?(S.mock.pass?"পাস":"ফেল"):"—")+'</b><span>মক পরীক্ষা</span></div></div>';
 h+='<div class="panel tblpanel"><h3>পাঠভিত্তিক ফলাফল</h3><table class="tbl stack"><thead><tr><th>পাঠ</th><th>কুইজ সেরা</th><th>বলা সেরা</th><th>অবস্থা</th></tr></thead><tbody>'+rows.map(function(r){return '<tr><td data-label="পাঠ">'+r.id+'. '+esc(r.en)+'</td><td data-label="কুইজ সেরা">'+(r.q.best!=null?r.q.best+'%':'—')+'</td><td data-label="বলা সেরা">'+(r.s.best!=null?r.s.best+'/5':'—')+'</td><td data-label="অবস্থা">'+(r.q.pass&&r.s.pass?'<span class="tag done">সম্পূর্ণ</span>':(r.q.pass||r.s.best!=null?'<span class="tag">চলছে</span>':'<span class="tag">শুরু হয়নি</span>'))+'</td></tr>'}).join('')+'</tbody></table></div>';
 h+='<div class="panel"><h3>সাপ্তাহিক কার্যক্রম</h3>'+weekChart(last7(0),"এই সপ্তাহে কোনো কার্যক্রম নেই। একটি কুইজ বা প্র্যাক্টিস শেষ করলে এখানে দেখা যাবে।",0,"No activity this week. Finish a quiz or a practice session and it will show here.")+'</div>';
 var hist=(S.mockHist||[]).slice().reverse();
 h+='<div class="panel"><h3>মক পরীক্ষার ইতিহাস</h3>'+(hist.length?'<p class="muted small">সর্বশেষ '+hist.length+'টি চেষ্টা, এই ডিভাইসে সেভ করা।</p><table class="tbl"><thead><tr><th>তারিখ</th><th>ভূমিকা</th><th>বলা</th><th>শোনা</th><th>ফল</th></tr></thead><tbody>'+hist.map(function(m){return '<tr><td>'+new Date(m.ts).toLocaleDateString("bn-BD",{day:"numeric",month:"short"})+'</td><td>'+esc(m.role==="examiner"?"পরীক্ষক":m.role==="candidate"?"প্রার্থী":"একা")+'</td><td>'+m.sp+'/8</td><td>'+m.li+'/6</td><td>'+(m.pass?'🟢 পাস':'🔴 ফেল')+'</td></tr>'}).join('')+'</tbody></table>':stateEmpty("এখনো কোনো মক পরীক্ষা দেননি","একবার মক দিলে এখানে ইতিহাস দেখা যাবে।","<a class=\"btn ghost sm\" href=\"#/mock\">মক পরীক্ষা দিন</a>"))+'</div>';
 h+='<div class="note">এই ফলাফল প্র্যাক্টিসের জন্য, অফিসিয়াল IELTS স্কোর নয়।</div></section></div>';app.innerHTML=h;
};

V.planner=function(){
 setTitle(T("স্টাডি প্ল্যানার","Study planner"));
 var goal=S.goal||{perDay:1,target:10};
 var week=last7();
 var h='<div class="wrap"><section class="blk"><div class="crumb"><a href="#/">'+T("হোম","Home")+'</a> › '+T("স্টাডি প্ল্যানার","Study planner")+'</div><h1>'+T("স্টাডি প্ল্যানার","Study planner")+'</h1><p class="lead">'+T("দিনে কতটুকু করবেন ঠিক করুন, তারপর সপ্তাহে কতদিন পেরেছেন দেখুন।","Set how much you will do each day, then see how many days you managed this week.")+'</p>';
 h+='<div class="panel"><label for="pd">'+T("দিনে কতটি পাঠ বা প্র্যাক্টিস?","How many lessons or practice sessions a day?")+'</label><select id="pd"><option value="1">'+T("১টি","1 a day")+'</option><option value="2">'+T("২টি","2 a day")+'</option><option value="3">'+T("৩টি","3 a day")+'</option></select><p class="muted small">'+T("লক্ষ্য আপনার ব্রাউজারে সেভ থাকে।","Your goal is saved in this browser.")+'</p></div>';
 h+='<div class="panel"><h3>'+T("শেষ ৭ দিন","Last 7 days")+'</h3><div class="week">'+week.map(function(d){return '<div class="wday'+(d.n?' on':'')+'"><b>'+dname(d.d)+'</b><span>'+(d.n?d.n+T(" কাজ"," done"):"—")+'</span></div>'}).join('')+'</div><p class="muted small">'+T("ধারাবাহিক দিন: ","Streak: ")+(S.streak?S.streak.n:0)+' 🔥</p></div>';
 var nx=nextLesson();
 h+='<div class="panel"><h3>'+T("পরের ধাপ","Next step")+'</h3>'+(nx?'<p>'+T("পরবর্তী পাঠ: ","Next lesson: ")+'<b>'+nx.id+'. '+esc(nx.en)+'</b></p><div class="row"><a class="btn" href="#/lesson/'+nx.id+'">'+T("এখনই শুরু","Start now")+'</a></div>':'<p>'+T("সব পাঠ শেষ। মক পরীক্ষা দিন।","All lessons done. Take the mock test.")+'</p>')+'</div>';
 h+='</section></div>';app.innerHTML=h;
 var sel=$("#pd");if(sel){sel.value=String(goal.perDay||1);sel.onchange=function(){S.goal=S.goal||{};S.goal.perDay=+sel.value;save(S)}};
};

function vCount(n){return T(n+" বাক্য",n+(n===1?" phrase":" phrases"))}
V.vocab=function(){
 setTitle("শব্দভাণ্ডার");
 var all=[];L.forEach(function(l){l.phrases.forEach(function(p,i){all.push({l:l.id,e:p.e,en:p.en,bn:p.bn,k:l.id+"-"+i})})});
 var h='<div class="wrap"><section class="blk"><div class="crumb"><a href="#/">হোম</a> › শব্দভাণ্ডার</div><h1>শব্দভাণ্ডার</h1><p class="lead">১০টি পাঠের সব বাক্য এক জায়গায়। শুনুন, বলুন, দরকার হলে সেভ করুন।</p>';
 h+='<div class="vsearch"><input type="text" id="vq" placeholder="'+T("বাংলা বা ইংরেজিতে খুঁজুন","Search in Bengali or English")+'" aria-label="'+T("শব্দ খুঁজুন","Search phrases")+'"><span class="muted small" id="vn" role="status" aria-live="polite">'+vCount(all.length)+'</span></div>';
 h+='<div class="vlist" id="vlist">'+all.map(function(p){var bm=(S.bm||[]).some(function(x){return x.k===p.k});return '<div class="vitem" data-t="'+esc((p.en+" "+p.bn).toLowerCase())+'"><button class="vsay" data-say="'+esc(p.en)+'" aria-label="শুনুন">🔊</button><div><b>'+esc(p.en)+'</b><span>'+esc(p.bn)+'</span></div><button class="vbm'+(bm?' on':'')+'" data-k="'+p.k+'" data-en="'+esc(p.en)+'" data-bn="'+esc(p.bn)+'" aria-label="সেভ করুন">'+(bm?'★':'☆')+'</button></div>'}).join('')+'</div>';
 h+='<p class="muted" id="vempty" hidden>'+T("এই শব্দে কিছু পাওয়া গেল না। অন্য শব্দে খুঁজুন।","Nothing matched that word. Try another.")+'</p>';
 h+='</section></div>';app.innerHTML=h;
 var q=$("#vq");if(q)q.oninput=function(){var v=q.value.toLowerCase(),n=0;app.querySelectorAll(".vitem").forEach(function(el){var ok=el.dataset.t.indexOf(v)>=0;el.style.display=ok?"":"none";if(ok)n++});$("#vn").textContent=vCount(n);var em=$("#vempty");if(em)em.hidden=n>0};
 app.querySelectorAll(".vbm").forEach(function(b){b.onclick=function(){S.bm=S.bm||[];var k=b.dataset.k,i=S.bm.findIndex(function(x){return x.k===k});if(i>=0)S.bm.splice(i,1);else S.bm.push({k:k,en:b.dataset.en,bn:b.dataset.bn});save(S);b.classList.toggle("on");b.textContent=b.classList.contains("on")?"★":"☆"}});
};

V.bookmarks=function(){
 setTitle("সেভ করা");
 var bm=S.bm||[];
 var h='<div class="wrap"><section class="blk"><div class="crumb"><a href="#/">হোম</a> › সেভ করা</div><h1>সেভ করা</h1>';
 if(!bm.length)h+=stateEmpty('এখনো কিছু সেভ করা হয়নি','শব্দভাণ্ডার বা টপিক ব্যাংক থেকে 🔖 বা ★ চেপে সেভ করুন। সেভ করা জিনিস এই ডিভাইসে থাকে।','<a class="btn ghost sm" href="#/vocab">শব্দভাণ্ডার</a>');
 else h+='<div class="panel"><div class="vlist">'+bm.map(function(x){
  var label=x.type==='lesson'?('<a href="#/lesson/'+esc(x.lesson||x.k.split(":")[1])+'"><b>'+esc(x.en)+'</b></a>'):('<b>'+esc(x.en)+'</b>');
  var sub=x.type==='lesson'?('পাঠ '+esc(String(x.lesson||x.k.split(":")[1]))):esc(x.bn||(x.type==='q'?'সেভ করা প্রশ্ন':''));
  return '<div class="vitem"><button class="vsay" data-say="'+esc(x.en)+'" aria-label="শুনুন">🔊</button><div>'+label+'<span>'+sub+'</span></div><button class="vbm on" data-k="'+esc(x.k)+'" aria-label="সরান">★</button></div>'}).join('')+'</div></div>';
 h+='</section></div>';app.innerHTML=h;
 app.querySelectorAll(".vbm").forEach(function(b){b.onclick=function(){S.bm=(S.bm||[]).filter(function(x){return x.k!==b.dataset.k});save(S);V.bookmarks()}});
};

V.profile=function(){
 setTitle("প্রোফাইল");
 var dark=document.documentElement.getAttribute("data-theme")==="dark";
 var h='<div class="wrap"><section class="blk"><div class="crumb"><a href="#/">হোম</a> › প্রোফাইল</div><h1>প্রোফাইল</h1>';
 if(AU){h+='<div class="panel"><div class="prow"><div class="pav">'+((AU.dn||AU.login||"?")[0]||"?").toUpperCase()+'</div><div><b>'+esc(AU.dn||AU.login)+'</b><p class="muted small">লগইন: '+esc(AU.login)+' · স্টুডেন্ট আইডি: '+esc(AU.code||"—")+'</p></div></div><div class="row"><button class="btn ghost sm" id="pf-lo">লগআউট</button><a class="btn ghost sm" href="#/results">আমার ফলাফল</a>'+(AU.role==="admin"?'<a class="btn ghost sm" href="#/admin">অর্ডার অ্যাডমিন</a>':'')+'</div></div>'}
 else h+='<div class="panel"><p>আপনি লগইন করা নেই। লগইন করলে অগ্রগতি যেকোনো ফোন থেকে দেখা যাবে।</p><div class="row"><a class="btn" href="#/login">লগইন</a><a class="btn ghost" href="#/login/new">নতুন অ্যাকাউন্ট</a></div></div>';
 h+='<div class="panel"><h3>পছন্দ</h3><div class="set"><span>থিম</span><button class="btn ghost sm" id="pf-theme">'+(dark?"ডার্ক":"লাইট")+'</button></div><div class="set"><span>ভাষা</span><button class="btn ghost sm" id="pf-lang">'+(window.popyLang&&window.popyLang()==="en"?"English":"বাংলা")+'</button></div></div>';
 h+='<div class="panel"><h3>তথ্য</h3><div class="row"><a class="btn ghost sm" href="#/privacy">গোপনীয়তা</a><a class="btn ghost sm" href="#/about">আমাদের সম্পর্কে</a><a class="btn ghost sm" href="#/help">সাহায্য</a></div></div>';
 h+='</section></div>';app.innerHTML=h;
 var lo=$("#pf-lo");if(lo)lo.onclick=logout;
 var th=$("#pf-theme");if(th)th.onclick=function(){$("#themeBtn").click();V.profile()};
 var lg=$("#pf-lang");if(lg)lg.onclick=function(){$("#langBtn").click();setTimeout(V.profile,120)};
};

V.help=function(){
 setTitle("সাহায্য");
 var faq=[
  ["কোর্সের টাকা লাগে?","না। সাইটে সব পাঠ, কুইজ ও মক পরীক্ষা বিনামূল্যে। ভবিষ্যতে লাইভ ক্লাস আলাদা করে দেওয়া হতে পারে, এখন কোনো পেমেন্ট নেই।"],
  ["লগইন না করলে কী হয়?","অগ্রগতি শুধু আপনার ব্রাউজারে থাকে। লগইন করলে তা আপনার অ্যাকাউন্টে সেভ হয় এবং অন্য ফোন থেকেও দেখা যায়।"],
  ["পাস মার্ক কত?","কুইজে ৭০%। পাঠ সম্পূর্ণ হতে কুইজ ও বলা—দুটোই লাগবে।"],
  ["স্কোর কি অফিসিয়াল?","না। এটি প্র্যাক্টিসের স্কোর। অফিসিয়াল পরীক্ষা IDP বা British Council থেকে দিতে হয়।"],
  ["মাইক কাজ করছে না কেন?","ব্রাউজারে মাইকের অনুমতি দিতে হবে। Chrome বা iPhone Safari-তে ভালো চলে। মাইক ছাড়াও মডেল উত্তর শুনে প্র্যাক্টিস করা যায়।"],
  ["পাসওয়ার্ড ভুলে গেছি","এখনো রিসেট করার ব্যবস্থা নেই। নতুন অ্যাকাউন্ট খুলে নিতে হবে। এটি যোগ করা দরকার।"],
  ["B1 কোর্স কখন?","এখনো লেখা হয়নি। তৈরি হলে কোর্স পেজে দেখা যাবে।"]
 ];
 var h='<div class="wrap"><section class="blk"><div class="crumb"><a href="#/">হোম</a> › সাহায্য</div><h1>সাহায্য</h1><p class="lead">সাধারণ প্রশ্নের উত্তর।</p><div class="panel faq">'+faq.map(function(f){return '<details><summary>'+esc(f[0])+'</summary><p>'+esc(f[1])+'</p></details>'}).join('')+'</div><div class="note">সরাসরি সহায়তা এখনো চালু হয়নি। জরুরি কিছু হলে সাইটের মালিকের সাথে যোগাযোগ করুন।</div></section></div>';app.innerHTML=h;
};


// ===== video classroom: reads the channel feed from /api/videos =====
V.classroom=function(){
 setTitle("ভিডিও ক্লাসরুম");
 var h='<div class="wrap"><section class="blk"><div class="crumb"><a href="#/">হোম</a> › ভিডিও ক্লাসরুম</div><h1>ভিডিও ক্লাসরুম</h1><p class="lead">ইউটিউব চ্যানেলের নতুন ভিডিওগুলো এখানেই দেখা যাবে। সাইট ছেড়ে যেতে হবে না।</p>';
 h+='<div class="player-wrap" id="playerWrap" hidden><div class="player" id="player"></div><div class="player-bar"><b id="playerTitle"></b><button class="btn ghost sm" id="playerClose">বন্ধ করুন</button></div></div>';
 h+='<div id="vbody">'+stateLoading(T('ভিডিও তালিকা আনা হচ্ছে…','Loading the video list…'),T('চ্যানেল থেকে সর্বশেষ ভিডিও দেখা হচ্ছে।','Fetching the latest videos from the channel.'))+'</div>';
 h+='<div class="row"><a class="btn ghost" href="https://www.youtube.com/@A1IELTSLifeSkills" target="_blank" rel="noopener">ইউটিউব চ্যানেলে যান ↗</a></div>';
 h+='</section></div>';
 app.innerHTML=h;
 var wrap=$("#playerWrap"),box=$("#player"),body=$("#vbody");
 $("#playerClose").onclick=function(){box.innerHTML="";wrap.hidden=true};
 function play(v){
  box.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(v.id)+'?autoplay=1&rel=0" title="'+esc(v.title)+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe>';
  $("#playerTitle").textContent=v.title;wrap.hidden=false;wrap.scrollIntoView({behavior:"smooth",block:"start"});
 }
 function when(iso){try{var d=new Date(iso);return d.toLocaleDateString("bn-BD",{day:"numeric",month:"long",year:"numeric"})}catch(e){return""}}
 function failed(){
  body.innerHTML=stateError(T('ভিডিও তালিকা এখন আনা গেল না','Could not load the video list'),T('ভিডিওগুলো চ্যানেলে আছে। ইন্টারনেট সংযোগ বা ইউটিউবের ফিডে সমস্যা হতে পারে।','The videos are still on the channel. The connection or the YouTube feed may be having trouble.'),'<button class="btn ghost sm" id="vretry">'+T("আবার চেষ্টা করুন","Try again")+'</button>');
  var r=$("#vretry");if(r)r.onclick=V.classroom;
 }
 fetch("/api/videos",{headers:{"accept":"application/json"}}).then(function(r){return r.json()}).then(function(j){
  // a read that failed is not an empty channel: /api/videos answers 200 with an error field
  if(j&&j.error)return failed();
  var vids=(j&&j.videos)||[];
  if(!vids.length){
   body.innerHTML=stateEmpty(T('এখনো কোনো ভিডিও প্রকাশ হয়নি','No videos published yet'),T('চ্যানেলে প্রথম ভিডিও আসামাত্র এখানে নিজে থেকেই দেখা যাবে।','As soon as the first video goes up on the channel it will appear here by itself.'),'<a class="btn ghost sm" href="https://www.youtube.com/@A1IELTSLifeSkills" target="_blank" rel="noopener">'+T("চ্যানেল দেখুন ↗","Open the channel ↗")+'</a>');
   return;
  }
  body.innerHTML='<div class="videos">'+vids.map(function(v,i){return '<button class="vcard" data-i="'+i+'"><span class="vthumb"><img src="'+esc(v.thumb)+'" alt="" loading="lazy" width="480" height="270"><span class="vplay">▶</span></span><b>'+esc(v.title)+'</b><span class="vmeta">'+esc(when(v.published))+'</span></button>'}).join('')+'</div>';
  body.querySelectorAll(".vcard").forEach(function(b){b.onclick=function(){play(vids[+b.dataset.i])}});
 }).catch(failed);
};


var REDUCE=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function enterMotion(){
 if(REDUCE)return;
 var el=$("#app");if(!el)return;
 el.classList.remove("view-enter");void el.offsetWidth;el.classList.add("view-enter");
 var items=el.querySelectorAll(".card,.panel,.stat,.lcard,.vcard,.qcard,.cont");
 var i=0;
 items.forEach(function(n){
  if(i>11)return;
  try{ n.animate([{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],{duration:220,delay:Math.min(i*24,180),easing:"cubic-bezier(.22,.61,.36,1)",fill:"both"}); }catch(e){}
  i++;
 });
}
// ===== live practice session screen: your camera + partner tile + topic card =====
V.session=function(id){
 setTitle("লাইভ প্র্যাক্টিস");
 var lid=Math.max(1,Math.min(L.length,+id||1)),l=L[lid-1];
 var room="A1LifeSkills-L"+lid;
 var topic=ASK_PARTNER[(new Date().getDate()+lid)%ASK_PARTNER.length];
 var t0=Date.now(),stream=null,micOn=true,camOn=true,timer=null;
 var h='<div class="wrap sess"><div class="sess-head"><div><div class="crumb"><a href="#/dashboard">ড্যাশবোর্ড</a> › লাইভ প্র্যাক্টিস</div><h1>লাইভ প্র্যাক্টিস · পাঠ '+lid+'</h1></div><div class="sess-live"><span class="dot"></span>লাইভ <b id="sessTimer">00:00</b></div></div>';
 h+='<div class="sess-grid"><div class="tiles">';
 h+='<div class="tile"><video id="selfVid" autoplay playsinline muted></video><div class="tile-empty" id="selfEmpty"><span>📷</span><p>আপনার ক্যামেরা বন্ধ</p><button class="btn sm" id="camStart">ক্যামেরা চালু করুন</button></div><span class="tile-name">আপনি</span></div>';
 h+='<div class="tile tile-partner"><div class="tile-empty" id="partnerBox"><span>👥</span><p>সাথী এখনো আসেননি</p><p class="muted small">নিচের বাটন চেপে রুমে ঢুকুন। লিংক পাঠিয়ে সাথীকে ডাকতে পারেন।</p><button class="btn sm" id="joinRoom">রুমে ঢুকুন</button></div><span class="tile-name">সাথী</span></div>';
 h+='</div>';
 h+='<aside class="topiccard"><div class="tc-h"><span>💬</span><b>আজকের টপিক</b></div><h3>'+esc(topic)+'</h3><p class="muted small">এই বিষয়ে ১-২ মিনিট ইংরেজিতে বলুন, তারপর সাথীকে প্রশ্ন করুন।</p><ul class="tc-qs">'+l.phrases.slice(0,3).map(function(p){return '<li>'+esc(p.en)+' <button class="vsay" data-say="'+esc(p.en)+'" aria-label="শুনুন">🔊</button></li>'}).join('')+'</ul></aside>';
 h+='</div>';
 h+='<div class="sess-ctl"><button class="ctl" id="cMic" aria-pressed="true"><b>🎤</b>মাইক</button><button class="ctl" id="cCam" aria-pressed="true"><b>📹</b>ক্যামেরা</button><button class="ctl" id="cShare"><b>🔗</b>লিংক</button><button class="ctl leave" id="cLeave"><b>✕</b>শেষ</button></div>';
 h+='<div class="note">লাইভ রুম চলছে meet.jit.si-তে (তৃতীয় পক্ষ, বিনামূল্যে)। ক্যামেরা বা মাইক না চালু করলেও রুমে ঢোকা যায়। কিছুই রেকর্ড হয় না।</div>';
 h+='</div>';
 app.innerHTML=h;
 var selfVid=$("#selfVid"),selfEmpty=$("#selfEmpty"),pb=$("#partnerBox");
 function startCam(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
   selfEmpty.innerHTML='<span>📷</span><p>এই ব্রাউজারে ক্যামেরা চালু করা যাচ্ছে না।</p>';return;
  }
  navigator.mediaDevices.getUserMedia({video:true,audio:true}).then(function(s){
   stream=s;selfVid.srcObject=s;selfVid.style.display="block";selfEmpty.style.display="none";
  }).catch(function(e){
   var msg=e&&e.name==="NotAllowedError"?"ক্যামেরার অনুমতি দেওয়া হয়নি। ব্রাউজারের ঠিকানা বারে ক্যামেরা অনুমতি দিন।":"ক্যামেরা চালু করা গেল না।";
   selfEmpty.innerHTML='<span>📷</span><p>'+msg+'</p><button class="btn sm" id="camStart">আবার চেষ্টা</button>';
   var b=$("#camStart");if(b)b.onclick=startCam;
  });
 }
 var cs=$("#camStart");if(cs)cs.onclick=startCam;
 $("#joinRoom").onclick=function(){
  pb.innerHTML='<iframe src="https://meet.jit.si/'+encodeURIComponent(room)+'#config.prejoinPageEnabled=false&config.startWithAudioMuted=true" allow="camera; microphone; fullscreen; display-capture; autoplay" title="লাইভ রুম"></iframe>';
 };
 $("#cMic").onclick=function(){micOn=!micOn;if(stream)stream.getAudioTracks().forEach(function(t){t.enabled=micOn});this.setAttribute("aria-pressed",micOn);this.classList.toggle("off",!micOn)};
 $("#cCam").onclick=function(){camOn=!camOn;if(stream)stream.getVideoTracks().forEach(function(t){t.enabled=camOn});this.setAttribute("aria-pressed",camOn);this.classList.toggle("off",!camOn);if(!camOn)selfVid.style.visibility="hidden";else selfVid.style.visibility="visible"};
 $("#cShare").onclick=function(){var url=location.origin+location.pathname+"#/session/"+lid;var done=function(){var b=$("#cShare");b.classList.add("ok");b.innerHTML="<b>✓</b>কপি হয়েছে";setTimeout(function(){b.classList.remove("ok");b.innerHTML="<b>🔗</b>লিংক"},1600)};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(done).catch(function(){prompt("লিংক কপি করুন:",url)});else prompt("লিংক কপি করুন:",url)};
 $("#cLeave").onclick=function(){if(stream)stream.getTracks().forEach(function(t){t.stop()});clearInterval(timer);location.hash="#/dashboard"};
 timer=setInterval(function(){var s=Math.floor((Date.now()-t0)/1000);var e=$("#sessTimer");if(e)e.textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")},1000);
};


// ===== listening practice: audio player, questions, replay, review =====
V.listen=function(){
 setTitle("শোনার প্র্যাক্টিস");
 var si=(S.lsIdx||0)%LISTEN_SETS.length,set=LISTEN_SETS[si];
 var h='<div class="wrap"><div class="crumb"><a href="#/practice">প্র্যাক্টিস</a> › শোনার প্র্যাক্টিস</div><h1>শোনার প্র্যাক্টিস</h1><p class="lead">রেকর্ডিং শুনুন, তারপর প্রশ্নের উত্তর দিন। যতবার দরকার ততবার শুনতে পারবেন।</p>';
 h+='<div class="panel audio"><div class="aud-head"><b>রেকর্ডিং ১</b><span class="muted small" id="audState">চালু হয়নি</span></div><div class="aud-row"><button class="btn sm" id="play1">▶ শুনুন</button><button class="btn ghost sm" id="slow1">ধীরে শুনুন</button><button class="btn ghost sm" id="stop1">থামান</button><div class="bar aud-bar"><i id="audProg" style="width:0%"></i></div></div></div>';
 h+='<div class="panel"><h3>প্রশ্ন</h3><div id="lq"></div><div class="row"><button class="btn" id="lsub">উত্তর জমা দিন</button></div><div id="lres"></div></div>';
 h+='<div id="lexp"></div>';
 h+='<div class="row"><button class="btn ghost sm" id="lnext">আরেকটি সেট</button><a class="btn ghost sm" href="#/practice">আজকের প্র্যাক্টিস</a></div>';
 h+='</div>';
 app.innerHTML=h;
 var qs=[{q:set.r1.gist,o:set.r1.opts,a:set.r1.a}].concat(set.r1.d||[]);
 var ans={};
 $("#lq").innerHTML=qs.map(function(q,i){return '<div class="q" data-i="'+i+'"><b>'+(i+1)+'. '+esc(q.q)+'</b>'+q.o.map(function(o,j){return '<button class="opt" data-i="'+i+'" data-j="'+j+'">'+esc(o)+'</button>'}).join('')+'</div>'}).join('');
 app.querySelectorAll(".opt").forEach(function(b){b.onclick=function(){var i=b.dataset.i;app.querySelectorAll('.opt[data-i="'+i+'"]').forEach(function(x){x.classList.remove("sel")});b.classList.add("sel");ans[i]=+b.dataset.j}});
 function speak(slow){
  var st=$("#audState");st.textContent=slow?"ধীরে চলছে…":"চলছে…";
  try{speechSynthesis.cancel()}catch(e){}
  var u=new SpeechSynthesisUtterance(set.r1.say);u.lang="en-GB";u.rate=slow?0.72:0.95;
  var bar=$("#audProg");bar.style.width="0%";
  var t0=Date.now(),dur=set.r1.say.split(/\s+/).length*380;
  var iv=setInterval(function(){var p=Math.min(100,(Date.now()-t0)/dur*100);bar.style.width=p+"%";if(p>=100){clearInterval(iv);st.textContent="শেষ"}},120);
  u.onend=function(){clearInterval(iv);bar.style.width="100%";st.textContent="শেষ"};
  speechSynthesis.speak(u);
 }
 $("#play1").onclick=function(){speak(false)};
 $("#slow1").onclick=function(){speak(true)};
 $("#stop1").onclick=function(){try{speechSynthesis.cancel()}catch(e){};$("#audState").textContent="থামানো হয়েছে"};
 $("#lsub").onclick=function(){
  if(Object.keys(ans).length<qs.length){$("#lres").innerHTML='<div class="note">সব প্রশ্নের উত্তর দিন।</div>';return}
  var c=0;
  qs.forEach(function(q,i){
   var box=app.querySelector('.q[data-i="'+i+'"]');
   box.querySelectorAll(".opt").forEach(function(b,j){if(j===q.a)b.classList.add("right");else if(ans[i]===j)b.classList.add("wrong")});
   if(ans[i]===q.a)c++;
  });
  var pct=Math.round(c/qs.length*100);
  var expl=qs.map(function(q,i){
   var said=scriptSentence(set.r1.say,q.o[q.a]);
   return '<li><b>'+(i+1)+'. '+esc(q.q)+'</b><br>সঠিক উত্তর: <b>'+esc(q.o[q.a])+'</b>'+(ans[i]===q.a?' <span class="ok">(আপনি ঠিক করেছেন)</span>':'')+'<br><span class="muted">রেকর্ডিংয়ে বলা হয়েছে: “'+esc(said)+'”</span></li>';
  }).join('');
  $("#lexp").innerHTML='<div class="panel"><h3 style="margin-top:0">উত্তরের ব্যাখ্যা</h3><ol class="explist">'+expl+'</ol></div>';
  $("#lres").innerHTML='<div class="res '+(pct>=70?"pass":"fail")+'">'+(pct>=70?"✅ ভালো! ":"আবার শুনে চেষ্টা করুন। ")+c+'/'+qs.length+' ('+pct+'%)</div><p class="muted small">সঠিক উত্তরগুলো সবুজ দেখানো হয়েছে। রেকর্ডিং আবার শুনে মিলিয়ে নিন।</p>';
  S.lsIdx=si+1;S.listen={best:Math.max((S.listen&&S.listen.best)||0,pct)};save(S);logAct(1);
 };
 $("#lnext").onclick=function(){S.lsIdx=si+1;save(S);V.listen()};
};


// wide tables scroll inside their panel instead of being clipped at 320
function wrapTables(){document.querySelectorAll("table").forEach(function(t){var par=t.parentElement;if(!par||par.classList.contains("tblwrap"))return;var w=document.createElement("div");w.className="tblwrap";par.insertBefore(w,t);w.appendChild(t)})}
function route(){
 document.body.classList.remove("livemode");if(window._lk)document.removeEventListener("keydown",window._lk);
 narr++;if("speechSynthesis" in window)speechSynthesis.cancel();clearInterval(tmr);
 var p=location.hash.replace(/^#\/?/,"").split("/"),name=p[0]||"home";
 (V[name]||V.home)(p[1]);emojify(document.body);wrapTables();if(pullFailed)setPullNote(true);
 var SHELL={listen:1,dashboard:1,courses:1,buy:1,course:1,admin:1,topics:1,practice:1,results:1,profile:1,help:1,quiz:1,planner:1,vocab:1,bookmarks:1,classroom:1,session:1,lesson:1,guide:1,mock:1,certificate:1,a1:1,a2:1};
 document.body.classList.toggle("app-shell",!!SHELL[name]);
 if(!SHELL[name])document.body.classList.remove("side-open");
 document.querySelectorAll("#nav a,#bottomnav a,#side a").forEach(function(a){a.classList.toggle("on",a.getAttribute("href")==="#/"+name)});
 $("#nav").classList.remove("open");$("#menuBtn").setAttribute("aria-expanded","false");window.scrollTo(0,0);enterMotion();
}
window.addEventListener("hashchange",route);route();
// the server owns the price; this only fetches it so the page shows the same number the order will use
fetch("/api/checkout/price").then(function(r){return r.json()}).then(function(p){if(p&&p.payable){window.PRICE=p;var n=(location.hash.replace(/^#\/?/,"").split("/")[0]||"home");if(n==="buy"||n==="courses"||n==="me")route()}}).catch(function(){});
try{new MutationObserver(wrapTables).observe(document.getElementById("app"),{childList:true,subtree:true})}catch(e){}
var pend=false;new MutationObserver(function(){if(pend)return;pend=true;setTimeout(function(){pend=false;emojify(app)},0)}).observe(app,{childList:true,subtree:true,characterData:true});
window.popyLangChanged=function(){
 sync();
 try{themeLabel()}catch(e){}
 // Redraw the page you are on so the switch is complete in both directions.
 // Interactive views (a lesson in progress, a quiz, the mock, the recorder) are
 // left alone: redrawing them would throw away work in progress.
 var name=(location.hash.replace(/^#\/?/,"").split("/")[0]||"home");
 var SAFE={home:1,dashboard:1,courses:1,a1:1,a2:1,guide:1,topics:1,practice:1,results:1,planner:1,vocab:1,bookmarks:1,certificate:1,classroom:1,buy:1,course:1,admin:1,profile:1,help:1,privacy:1,about:1,login:1};
 if(SAFE[name]){try{route()}catch(e){}}
};
function themeLabel(){
 // the button says what pressing it does, like the language button does
 var b=$("#themeBtn");if(!b)return;
 var dark=document.documentElement.getAttribute("data-theme")==="dark";
 var en=!!(window.popyLang&&window.popyLang()==="en");
 b.textContent=dark?"Light":"Dark";
 var lbl=dark?(en?"Switch to light mode":"লাইট মোডে যান"):(en?"Switch to dark mode":"ডার্ক মোডে যান");
 b.setAttribute("aria-label",lbl);b.title=lbl;
}
window.popyThemeLabel=themeLabel;
$("#themeBtn").onclick=function(){var d=document.documentElement.getAttribute("data-theme")==="dark";if(d)document.documentElement.removeAttribute("data-theme");else document.documentElement.setAttribute("data-theme","dark");try{localStorage.setItem("popy_theme",d?"light":"dark")}catch(e){}themeLabel();sync()};
themeLabel();
$("#menuBtn").onclick=function(){var o=$("#nav").classList.toggle("open");this.setAttribute("aria-expanded",o)};
var sb=$("#sideBtn");
function closeSide(returnFocus){
 document.body.classList.remove("side-open");
 if(sb)sb.setAttribute("aria-expanded","false");
 if(returnFocus&&sb)sb.focus();
}
if(sb)sb.onclick=function(){
 var o=document.body.classList.toggle("side-open");
 sb.setAttribute("aria-expanded",o);
 if(o){var first=document.querySelector("#side .side-nav a");if(first)first.focus()}
};
document.addEventListener("keydown",function(e){
 if(e.key!=="Escape")return;
 if(document.body.classList.contains("side-open")){e.preventDefault();closeSide(true)}
});
var scrim=document.querySelector(".side-scrim");
if(scrim)scrim.addEventListener("click",function(){closeSide(true)});
var sc=$("#sideScrim");if(sc)sc.onclick=function(){document.body.classList.remove("side-open");if(sb)sb.setAttribute("aria-expanded","false")};
})();
