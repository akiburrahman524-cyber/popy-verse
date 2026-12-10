// Welcome video: animated slides with Bangla voice-over. Voice clips are looked up in window.AUDIO by "bn|<text>".
// Script is a draft for teacher review. Exam facts follow the published IELTS Life Skills A1 format.
(function(){
var WBNM=(window.BRAND&&window.BRAND.nameBn)||"আইইএলটিএস লাইফ স্কিলস";
var W=[
 {e:"1f44b",t:"স্বাগতম!",l:WBNM+"ে আপনাকে স্বাগত। এখানে বাংলায় বুঝে ইংরেজি শিখবেন।"},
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
var KEY="popy_welcome_seen",box=null;
function closeW(){if(box){var v=box.querySelector("video");try{v.pause()}catch(e){}box.remove();box=null}document.body.style.overflow="";try{localStorage.setItem(KEY,"1")}catch(e){}}
window.popyWelcome=function(force){
 if(box)return;if(!force){try{if(localStorage.getItem(KEY))return}catch(e){}}
 box=document.createElement("div");box.className="wvv";box.setAttribute("role","dialog");box.setAttribute("aria-label","স্বাগত ভিডিও");
 box.style.cssText="position:fixed;inset:0;z-index:9999;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center";
 box.innerHTML='<div style="position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:12px 16px;z-index:2"><span id="wvHint" style="font-size:14px;color:#42527a"></span><button id="wvSkip" class="btn ghost sm" style="font-size:16px;padding:10px 18px">এড়িয়ে যান ✕</button></div><video id="wvVid" src="welcome.mp4" poster="welcome-poster.jpg" autoplay muted playsinline preload="auto" style="width:100%;max-width:1100px;max-height:78vh;background:#fff"></video><div style="margin-top:12px"><button id="wvSnd" class="btn" style="font-size:18px;padding:12px 22px">🔊 শব্দ চালু করুন</button></div>';
 document.body.appendChild(box);document.body.style.overflow="hidden";
 var v=box.querySelector("#wvVid"),snd=box.querySelector("#wvSnd");
 box.querySelector("#wvSkip").onclick=closeW;
 v.onended=closeW;
 snd.onclick=function(){v.muted=false;v.currentTime=0;v.play();snd.hidden=true};
 var p=v.play();if(p&&p.catch)p.catch(function(){snd.textContent="▶ ভিডিও চালু করুন";snd.onclick=function(){v.muted=false;v.play();snd.hidden=true}});
 document.addEventListener("keydown",function k(e){if(!box){document.removeEventListener("keydown",k);return}if(e.key==="Escape")closeW()});
};
window.addEventListener("load",function(){setTimeout(function(){window.popyWelcome(false)},300)});
})();
