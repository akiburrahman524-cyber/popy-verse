// Exam guide + question banks. Structure follows the published IELTS Life Skills A1 sample test frames (ielts.org).
// All practice questions below are original, written for POPY Verse. Not copied from official papers.
window.PHASES = [
 {id:"1a", min:"4–5", en:"Phase 1a · Questions from the examiner", bn:"ধাপ ১ক · পরীক্ষকের প্রশ্ন", e:"🧑‍🏫",
  what:"পরীক্ষক আপনাকে ও আপনার পার্টনারকে একজন একজন করে সহজ প্রশ্ন করবেন। বিষয়: নাম, দেশ, কাজ বা পড়াশোনা, কোথায় থাকেন, অবসরে কী করেন।",
  how:["পরীক্ষক প্রশ্ন করলে একটু ভেবে উত্তর দিন। পুরো বাক্যে বলা ভালো, কিন্তু ছোট উত্তরও চলে।","বুঝতে না পারলে বলুন: \"Sorry, can you say that again, please?\" (দুঃখিত, আবার বলবেন?)","এখানে নম্বর কাটার ভয় নেই। শান্ত থাকুন, হাসুন, পরীক্ষকের দিকে তাকিয়ে বলুন।"]},
 {id:"1b", min:"5", en:"Phase 1b · Ask your partner", bn:"ধাপ ১খ · পার্টনারকে প্রশ্ন", e:"🗨️",
  what:"পরীক্ষক আপনাকে একটি বিষয় দেবেন, যেমন \"পার্টনারের প্রতিবেশী সম্পর্কে জিজ্ঞেস করুন\"। আপনি প্রশ্ন বানান, পার্টনার উত্তর দেন। তারপর পালা বদল।",
  how:["প্রশ্ন ভাবার জন্য প্রায় দেড় মিনিট (১½ মিনিট) পাবেন। কাগজে কলমে প্রশ্ন লিখে নিতে পারেন।","প্রশ্নের শুরু হয় Do / Is / What / Where / When / Who / How দিয়ে। কমপক্ষে ৩–৪টি প্রশ্ন তৈরি করুন।","প্রতিজনের জন্য সর্বোচ্চ প্রায় ২ মিনিট। পার্টনারের উত্তর শুনে আরেকটা প্রশ্ন করা খুব ভালো।"]},
 {id:"2a", min:"4", en:"Phase 2a · Listen and answer", bn:"ধাপ ২ক · শুনে উত্তর", e:"🎧",
  what:"আপনারা দুটি ছোট রেকর্ডিং শুনবেন। প্রথমবার শুনে একটি সহজ প্রশ্নের উত্তর দেবেন (তিনটি ছবি বা অপশন থেকে বাছাই)। দ্বিতীয়বার শুনে দুটি তথ্য বলবেন, যেমন সংখ্যা, দাম, সময় বা নাম।",
  how:["শোনার সময় নোট নিতে পারেন। সংখ্যা ও নাম লিখে রাখুন।","উত্তর পুরো বাক্যে দিতে হবে না। শুধু \"seven o'clock\" বা \"£7\" বললেই হবে।","প্রশ্নগুলো শোনার আগেই বলে দেওয়া হয়। তাই কী শুনতে হবে আগে থেকেই মাথায় রাখুন।"]},
 {id:"2b", min:"3–4", en:"Phase 2b · Talk together", bn:"ধাপ ২খ · পার্টনারের সাথে আলোচনা", e:"💬",
  what:"শোনার বিষয়ের সাথে মিল রেখে পরীক্ষক একটি থিম দেবেন, যেমন \"সপ্তাহান্তে কোথায় যান\"। আপনারা দুজন নিজেদের মধ্যে কথা বলবেন।",
  how:["শুধু নিজের কথা না বলে পার্টনারকে জিজ্ঞেস করুন: \"And you?\" \"What do you think?\"","একমত হলে: \"I agree.\" ভিন্নমত হলে: \"I think ... \" কারণ বলুন: \"because ...\"","থেমে গেলে পরীক্ষক সাহায্য করার প্রশ্ন করবেন। ভয় পাবেন না।"]}
];
window.EXAM_TIPS = [
 "পরীক্ষা একজন পরীক্ষকের সাথে এবং আরেকজন পরীক্ষার্থীর সাথে হয়। সব মিলিয়ে সর্বোচ্চ প্রায় ১৮ মিনিট (পুরো সেশন প্রায় ২০ মিনিট ধরা হয়)।",
 "A1 পরীক্ষা শুধু বলা ও শোনা। লেখা বা পড়ার পরীক্ষা নেই।",
 "পরীক্ষার আগের রাতে ভালো ঘুমান। পরীক্ষার দিন অনুমোদিত পরিচয়পত্র (যেই পাসপোর্ট দিয়ে বুক করেছেন) সাথে নিন।",
 "কেন্দ্রে নির্ধারিত সময়ের আগে পৌঁছান। কী কী সাথে আনতে হবে তা বুকিংয়ের সময় IDP বা British Council-এর নির্দেশে দেখে নিন।",
 "আস্তে ও স্পষ্ট করে বলুন। ভুল হলে থামবেন না, আবার বলুন। একটু ভুল ইংরেজিতেও যোগাযোগ করা গেলে ভালো।",
 "পার্টনারকে সম্মান করুন। তাকে কথা বলার সুযোগ দিন, তার উত্তর মন দিয়ে শুনুন।",
 "বুঝতে না পারলে প্রশ্ন করা ঠিক আছে: \"Sorry, I don't understand.\" / \"Can you repeat, please?\"",
 "আসল পরীক্ষার ফি, বুকিং ও নিয়ম পরিবর্তন হতে পারে। সবসময় IDP বা British Council-এর অফিসিয়াল পেজে মিলিয়ে নিন।"
];
window.HELP_PHRASES = [
 {e:"🙋",en:"Sorry, can you say that again, please?",bn:"দুঃখিত, আবার বলবেন?"},
 {e:"🐢",en:"Can you speak more slowly, please?",bn:"একটু আস্তে বলবেন?"},
 {e:"🤷",en:"Sorry, I don't understand.",bn:"দুঃখিত, বুঝতে পারিনি।"},
 {e:"🤔",en:"Just a moment, please. I am thinking.",bn:"একটু সময় দিন, আমি ভাবছি।"},
 {e:"🔤",en:"How do you say this in English?",bn:"এটা ইংরেজিতে কী বলে?"},
 {e:"✅",en:"I agree with you.",bn:"আমি আপনার সাথে একমত।"},
 {e:"💭",en:"I think so too. And you?",bn:"আমিও তাই মনে করি। আর আপনি?"},
 {e:"🙂",en:"I am ready.",bn:"আমি প্রস্তুত।"}
];
// Phase 1a banks by official topic list.
window.TOPIC_BANK = [
 {t:"Personal details · ব্যক্তিগত তথ্য", e:"🪪", qs:["What is your name?","How do you spell your first name?","Where are you from?","What nationality are you?","How old are you?","What languages do you speak?"]},
 {t:"Family and friends · পরিবার ও বন্ধু", e:"👨‍👩‍👧", qs:["Do you have any brothers or sisters?","Tell me about your family.","Do you have children?","Who is your best friend?","What do you do with your friends?"]},
 {t:"Buying goods · কেনাকাটা", e:"🛍️", qs:["Where do you buy food?","Do you like shopping? Why?","What did you buy last week?","How do you pay in shops?","What do you want to buy next?"]},
 {t:"Work and study · কাজ ও পড়াশোনা", e:"💼", qs:["Do you work or study?","What do you do every day?","What time do you start?","Do you like your work?","What would you like to learn?"]},
 {t:"Health · স্বাস্থ্য", e:"🩺", qs:["Are you healthy?","What do you do to stay healthy?","Do you eat fruit and vegetables?","What do you do when you are ill?","Do you walk every day?"]},
 {t:"Leisure · অবসর", e:"🎵", qs:["What do you do in your free time?","Do you like music or TV?","What do you do at the weekend?","Do you like cooking?","Do you play any sport?"]},
 {t:"Education · শিক্ষা", e:"🎓", qs:["Did you go to school?","What was your favourite subject?","Are you learning English now?","How do you practise English?","Do you use a computer?"]},
 {t:"Transport · যাতায়াত", e:"🚌", qs:["How do you go to the shops?","Do you like travelling by bus?","Is there a station near your home?","Do you have a car or a bike?","How long does it take to get to the town?"]},
 {t:"Housing · বাসস্থান", e:"🏠", qs:["Where do you live?","Do you live in a house or a flat?","How many rooms do you have?","What is your favourite room?","Who do you live with?"]},
 {t:"Weather · আবহাওয়া", e:"⛅", qs:["What is the weather like today?","What is your favourite season?","Do you like rain?","Is it hot or cold in your country?","What do you wear when it is cold?"]}
];
// Phase 1b prompts: "Ask your partner about ..." (topics follow the pattern used in published sample frames).
window.ASK_PARTNER = ["their neighbours","their favourite time of year","a child they know","what they do in their quiet time","what they use a computer for","a park they like to visit","the weather they like","their favourite place to eat","a famous person they like","the things they read","how they learn English","their home","their journey to the shops","their favourite food"];
// Phase 2b themes with prompt questions.
window.TALK_THEMES = [
 {t:"Places you like to go at the weekend", qs:["Who do you go out with at the weekend?","Do you like going to new places? Why?","Which places are good for children?","What do people in your country like to do in their free time?"]},
 {t:"Parties and festivals", qs:["Do you like parties? Why / why not?","What do you do on your birthday?","Is there an important festival in your country?","What food do you eat at a festival?"]},
 {t:"Food that is good and bad for you", qs:["What healthy food do you like?","Do you like sweet food?","Who cooks in your home?","Do you eat out?"]},
 {t:"A shopping centre you visit", qs:["What is good about it?","What is not good about it?","What do you buy there?","Who do you go with?"]},
 {t:"Things you enjoy learning", qs:["What do you like to learn?","Who teaches you?","Is English easy or difficult for you?","How can you learn faster?"]},
 {t:"Places in your town", qs:["Where do you go in town?","What do you do there?","Is your town big or small?","What is your favourite place?"]}
];
// Phase 2a listening items: two recordings, then gist (3 options) and two detail questions. Original scripts.
window.LISTEN_SETS = [
 {r1:{say:"Hello everyone. The English class is on Tuesday at nine o'clock in room six. Please bring a pen and a notebook.",gist:"What is the information about?",opts:["An English class","A shopping trip","A doctor's visit"],a:0,
      d:[{q:"What time is the class?",o:["Seven o'clock","Nine o'clock","Eleven o'clock"],a:1},{q:"Which room?",o:["Room four","Room six","Room nine"],a:1}]},
  r2:{say:"I want to go to the market on Saturday. There are lots of fresh vegetables and fruit. The bus costs two pounds.",gist:"Where does she want to go?",opts:["To the market","To the park","To the hospital"],a:0,
      d:[{q:"What day does she go?",o:["Saturday","Sunday","Friday"],a:0},{q:"How much is the bus?",o:["£1","£2","£5"],a:1}]}},
 {r1:{say:"Good morning. This is the health centre. Dr Khan can see you on Thursday at half past ten. Please bring your card.",gist:"Where is the speaker?",opts:["At a school","At a health centre","At a shop"],a:1,
      d:[{q:"Which day?",o:["Tuesday","Thursday","Saturday"],a:1},{q:"What should you bring?",o:["Your card","Your book","Your bag"],a:0}]},
  r2:{say:"We are having a family party on Sunday. It starts at six o'clock. I am cooking rice and chicken and my sister is bringing a cake.",gist:"What is the speaker talking about?",opts:["A family party","A work meeting","A train journey"],a:0,
      d:[{q:"What time does it start?",o:["Four","Five","Six"],a:2},{q:"What is the sister bringing?",o:["A cake","Rice","Chicken"],a:0}]}},
 {r1:{say:"The weather today is cold and rainy. Tomorrow it will be sunny, but still cold. Please take a coat.",gist:"What is the information about?",opts:["The weather","A new job","A bus ticket"],a:0,
      d:[{q:"How is tomorrow?",o:["Rainy","Sunny","Windy"],a:1},{q:"What should you take?",o:["A coat","A hat","A bag"],a:0}]},
  r2:{say:"Hello, this is Anna. I work in a shop near the station. I start at eight in the morning and finish at four.",gist:"What does she do?",opts:["She works in a shop","She is a student","She is a driver"],a:0,
      d:[{q:"When does she start?",o:["Eight","Nine","Ten"],a:0},{q:"Where is the shop?",o:["Near the station","Near the park","Near the school"],a:0}]}}
];
