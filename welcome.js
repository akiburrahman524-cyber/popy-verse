// Welcome video: animated slides with Bangla voice-over. Voice clips are looked up in window.AUDIO by "bn|<text>".
// Script is a draft for teacher review. Exam facts follow the published IELTS Life Skills A1 format.
(function(){
var W=[
 {e:"1f44b",t:"স্বাগতম!",l:"পপি ভার্সে আপনাকে স্বাগত। এখানে বাংলায় বুঝে ইংরেজি শিখবেন।"},
 {e:"1f393",t:"কেন A1?",l:"স্বামী বা স্ত্রীর ভিসায় ইউকে যেতে অনেকের ক্ষেত্রে একটি ইংরেজি পরীক্ষা দিতে হয়। এই পরীক্ষার নাম আইইএলটিএস লাইফ স্কিলস, লেভেল এ ওয়ান। আপনার দরকার আছে কি না, সরকারি ওয়েবসাইটে দেখে নিন।"},
 {e:"1f3a4",t:"শুধু বলা আর শোনা",l:"এ ওয়ান পরীক্ষায় পড়া বা লেখা নেই। শুধু বলা আর শোনা। সাথে একজন পরীক্ষক আর আরেকজন পরীক্ষার্থী থাকেন।"},
 {e:"1f4ac",t:"পরীক্ষা কেমন হয়",l:"পরীক্ষা মোট প্রায় আঠারো মিনিটের। প্রথমে পরীক্ষক সহজ প্রশ্ন করেন। তারপর আপনি পার্টনারকে প্রশ্ন করেন। শেষে ছোট রেকর্ডিং শুনে উত্তর দেন।"},
 {e:"1f4da",t:"১০টি সহজ পাঠ",l:"এই সাইটে দশটি পাঠ আছে। প্রতিটি পাঠে আগে বাংলায় ব্যাখ্যা, তারপর ইংরেজি প্র্যাকটিস, তারপর বাংলা অনুবাদ।"},
 {e:"2705",t:"কুইজ ও মাইকে বলা",l:"পাঠের শেষে কুইজ আছে, আর মাইকে নিজের মুখে উত্তর দেওয়ার প্র্যাকটিস আছে। ভালো করলে সবুজ চিহ্ন পাবেন, না করলে লাল থাকবে।"},
 {e:"1f512",t:"ধাপে ধাপে",l:"একটি পাঠ শেষ হলে পরের পাঠ খুলবে। চাইলে আগেই খুলে অনুশীলন করতে পারেন।"},
 {e:"1f3af",t:"মক পরীক্ষা",l:"সব পাঠ শেষ হলে মক পরীক্ষা দিন। একজন পরীক্ষক আর একজন পরীক্ষার্থী হয়ে আসল পরীক্ষার মতো অভ্যাস করুন।"},
 {e:"1f642",t:"পরীক্ষার দিনের টিপস",l:"শান্ত থাকুন, পরিষ্কার করে বলুন। বুঝতে না পারলে বলুন, \"Sorry, can you say that again, please?\""},
 {e:"1f469",t:"শুরু করা যাক",l:"নিজের অ্যাকাউন্ট খুলে লগইন করুন, তাহলে আপনার অগ্রগতি জমা থাকবে। এই সাইট অফিসিয়াল নয় এবং পাসের নিশ্চয়তা দেয় না, এটি অনুশীলনে সাহায্য করে। এবার শুরু করা যাক!"}
];
window.WELCOME_LINES=W.map(function(x){return x.l});
var KEY="popy_welcome_seen",box=null,i=0,aud=null,tm=null,paused=false;
function closeW(){clearTimeout(tm);try{if(aud){aud.onended=null;aud.pause()}}catch(e){}if(box){box.remove();box=null}document.body.style.overflow="";try{localStorage.setItem(KEY,"1")}catch(e){}}
function draw(){
 var s=W[i];clearTimeout(tm);try{if(aud){aud.onended=null;aud.pause()}}catch(e){}
 box.querySelector(".wv-stage").innerHTML='<div class="wv-slide" key="'+i+'"><img class="wv-em" src="emoji/'+s.e+'.svg" alt=""><h2>'+s.t+'</h2><p class="wv-cap">'+s.l.replace(/&/g,"&amp;").replace(/</g,"&lt;")+'</p></div>';
 box.querySelector(".wv-bar i").style.width=((i+1)/W.length*100)+"%";box.querySelector(".wv-n").textContent=(i+1)+" / "+W.length;
 var f=window.AUDIO&&window.AUDIO["bn|"+s.l],dur=Math.max(5000,s.l.length*95);
 if(f){aud=new Audio("audio/"+f);aud.onended=function(){tm=setTimeout(next,900)};var p=aud.play();if(p&&p.catch)p.catch(function(){tm=setTimeout(next,dur)})}
 else if(!paused)tm=setTimeout(next,dur);
}
function next(){if(i<W.length-1){i++;draw()}else closeW()}
function prev(){if(i>0){i--;draw()}}
window.popyWelcome=function(force){
 if(box)return;if(!force){try{if(localStorage.getItem(KEY))return}catch(e){}}
 i=0;box=document.createElement("div");box.className="wv";box.setAttribute("role","dialog");box.setAttribute("aria-label","স্বাগত ভিডিও");
 box.innerHTML='<div class="wv-in"><div class="wv-top"><b style="display:flex;align-items:center;gap:10px"><img src="logo.svg" width="36" height="36" alt="">POPY Verse</b><button class="wv-skip" id="wvSkip">এড়িয়ে যান ✕</button></div><div class="wv-start" id="wvStart"><img class="wv-em" src="emoji/1f44b.svg" alt=""><h2>স্বাগতম!</h2><p class="wv-cap">৯০ সেকেন্ডের ছোট ভিডিওতে জেনে নিন সাইট কীভাবে কাজ করে ও পরীক্ষায় কী হয়।</p><button class="btn" id="wvGo">▶ ভিডিও চালু করুন (সাউন্ড সহ)</button></div><div class="wv-stage" hidden></div><div class="wv-bar" hidden><i></i></div><div class="wv-ctl" hidden><button class="btn ghost sm" id="wvP">← আগে</button><span class="wv-n"></span><button class="btn sm" id="wvN">পরে →</button></div></div>';
 document.body.appendChild(box);document.body.style.overflow="hidden";
 box.querySelector("#wvSkip").onclick=closeW;
 box.querySelector("#wvGo").onclick=function(){box.querySelector("#wvStart").hidden=true;["wv-stage","wv-bar","wv-ctl"].forEach(function(c){box.querySelector("."+c).hidden=false});draw()};
 box.querySelector("#wvP").onclick=prev;box.querySelector("#wvN").onclick=next;
 document.addEventListener("keydown",function k(e){if(!box){document.removeEventListener("keydown",k);return}if(e.key==="Escape")closeW();if(e.key==="ArrowRight")next();if(e.key==="ArrowLeft")prev()});
};
window.addEventListener("load",function(){setTimeout(function(){window.popyWelcome(false)},400)});
})();
