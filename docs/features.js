"use strict";
/* CycleFuel v0.4 features: Hindi toggle, reminders, grocery list,
   water/sleep/mood tracker, share/print, budget meals. All on-device. */
(function(){
const $=id=>document.getElementById(id), esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let lang=localStorage.getItem("cf-lang")||"en";
const HI={"Your details":"आपकी जानकारी","Age":"उम्र","Height (cm)":"ऊँचाई (सेमी)","Current weight (kg)":"वर्तमान वजन (किग्रा)","Goal weight (kg)":"लक्ष्य वजन (किग्रा)","Activity":"गतिविधि","Cycle day (1 = period starts)":"चक्र दिन (1 = पीरियड शुरू)","Cycle length (days)":"चक्र अवधि (दिन)","Diet":"आहार","Your state (meals from your area)":"आपका राज्य (आपके क्षेत्र का खाना)","Waist (cm, optional)":"कमर (सेमी, वैकल्पिक)","Cravings (comma separated, optional)":"क्रेविंग (वैकल्पिक)","Build my plan":"मेरा प्लान बनाएं","Food regions of India":"भारत के भोजन क्षेत्र","Daily tracker":"रोज़ का ट्रैकर","Water (glasses)":"पानी (गिलास)","Sleep (hours)":"नींद (घंटे)","Mood":"मूड","Save today":"आज सेव करें","Reminders":"रिमाइंडर","Last period start date":"पिछले पीरियड की शुरुआत","Budget per day (₹, optional)":"रोज़ का बजट (₹, वैकल्पिक)","Enable reminders":"रिमाइंडर चालू करें","Add to calendar (.ics)":"कैलेंडर में जोड़ें (.ics)","Share plan":"प्लान शेयर करें","WhatsApp":"WhatsApp","Print / PDF":"प्रिंट / PDF","Grocery list (7 days)":"किराना सूची (7 दिन)","Budget meals":"बजट भोजन"};
function applyLang(){
  document.documentElement.lang=lang==="hi"?"hi":"en";
  document.querySelectorAll("[data-en]").forEach(el=>{el.textContent=lang==="hi"?(HI[el.dataset.en]||el.dataset.en):el.dataset.en;});
  const b=$("lang-btn"); if(b)b.textContent=lang==="hi"?"English":"हिंदी";
  localStorage.setItem("cf-lang",lang);
}
/* ---- tracker ---- */
const today=()=>new Date().toISOString().slice(0,10);
function loadTrack(){try{return JSON.parse(localStorage.getItem("cf-track")||"{}")}catch(e){return{}}}
function renderTrack(){
  const t=loadTrack(), d=t[today()]||{};
  if($("trk-water")){$("trk-water").value=d.water||0;$("trk-sleep").value=d.sleep||"";$("trk-mood").value=d.mood||"";}
  const days=Object.keys(t).sort().slice(-7);
  $("trk-history").innerHTML=days.length?days.map(k=>`<div class="treat"><span>${k}</span><span>💧${t[k].water||0} · 😴${t[k].sleep||"-"}h · ${esc(t[k].mood||"-")}</span></div>`).join(""):'<p class="muted">No entries yet — save today above. Stored only on this device.</p>';
}
/* ---- reminders ---- */
function nextPeriod(){
  const v=$("last-period").value, len=+(document.querySelector('[name=cycle_length]')||{}).value||28;
  if(!v)return null; const start=new Date(v+"T09:00:00"); let next=new Date(start);
  while(next<=new Date())next.setDate(next.getDate()+len);
  return next;
}
function remindMsg(){
  const n=nextPeriod(); if(!n)return "Pick your last period start date first.";
  const days=Math.ceil((n-new Date())/864e5);
  return `Next period expected ~${n.toDateString()} (in ${days} day${days===1?"":"s"}). Estimate only — cycles vary; not contraception.`;
}
async function enableReminders(){
  const n=nextPeriod(); $("remind-out").textContent=remindMsg();
  localStorage.setItem("cf-last-period",$("last-period").value||"");
  if(!("Notification" in window)){$("remind-out").textContent+=" Notifications not supported here — use the calendar file.";return;}
  const perm=await Notification.requestPermission();
  if(perm!=="granted"){$("remind-out").textContent+=" Notification permission not granted — use the calendar file.";return;}
  const fire=async(title,body)=>{try{const reg=await navigator.serviceWorker.ready;reg.showNotification(title,{body,icon:"icons/icon-192.png"});}catch(e){new Notification(title,{body});}};
  fire("CycleFuel 🌸","Reminders on. "+remindMsg());
  // While app/PWA is open: check hourly for period in 2 days / today.
  const check=()=>{const nx=nextPeriod();if(!nx)return;const d=Math.ceil((nx-new Date())/864e5);
    const key="cf-notified-"+nx.toISOString().slice(0,10)+"-"+d;
    if((d===2||d===0)&&!localStorage.getItem(key)){localStorage.setItem(key,"1");
      fire("CycleFuel 🌸",d===0?"Period expected today — iron + vitamin C, warm meals, planned treats.":"Period expected in 2 days — stock iron foods, dates, pads.");}};
  check(); setInterval(check,3600e3);
  $("remind-out").textContent+=" Daily water/meal nudges fire while the app is open; calendar file covers when it's closed.";
}
function downloadICS(){
  const n=nextPeriod(); if(!n){$("remind-out").textContent=remindMsg();return;}
  const fmt=d=>d.toISOString().replace(/[-:]/g,"").split(".")[0]+"Z";
  const ev=(dt,title)=>["BEGIN:VEVENT","UID:"+title.replace(/\W/g,"")+dt.getTime()+"@cyclefuel","DTSTAMP:"+fmt(new Date()),"DTSTART:"+fmt(dt),"SUMMARY:"+title,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY","DESCRIPTION:"+title,"END:VALARM","END:VEVENT"].join("\r\n");
  const two=new Date(n); two.setDate(two.getDate()-2);
  const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//CycleFuel//EN",ev(two,"🌸 Period expected in 2 days — CycleFuel"),ev(n,"🌸 Period expected today — CycleFuel"),"END:VCALENDAR"].join("\r\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));a.download="cyclefuel-period-reminder.ics";a.click();
}
/* ---- grocery + budget + share from plan ---- */
const ING=[["dal / pulses (arhar, moong, masoor, rajma, chana)","dal|rajma|chole|chana|sambar|pappu|kadala|usal|sundal|pesarattu|chilla|cheela|handvo|sprout",90],["rice / millets / roti flour (local grain)","rice|roti|millet|ragi|jowar|bajra|khichdi|poha|idli|dosa|dose|appam|puttu|dalia|tehri|pongal|bhakri|thepla|paratha|bread",70],["seasonal vegetables + salad (onion, tomato, cucumber, lemon)","sabzi|vegetable|salad|saag|greens|palya|poriyal|thoran|shaak|bhaji|stew|curry",120],["milk / curd / paneer or soya chunks/tofu","paneer|curd|milk|soya|tofu|chaas|lassi",110],["eggs / fish / chicken (if eaten)","egg|fish|chicken",130],["fruit (seasonal, local)","fruit|banana|guava|papaya|mango|orange|apple",70],["peanuts / roasted chana / makhana / seeds (flax, til)","peanut|chana|makhana|seed|til|sesame|nuts",50],["oil/ghee (measured), spices, ginger, green chilli","oil|ghee|spice",40],["treat of your choice (planned)","treat|chocolate|samosa|jalebi|ice cream",50]];
function planText(p){
  return `🌸 CycleFuel plan (${p.phase} phase, ${p.region})\n${p.targetCalories} kcal = ${p.nourishingCalories} nourishing + ${p.treatCalories} guilt-free treats\nProtein ${p.macros.proteinG}g · Carbs ${p.macros.carbsG}g · Fibre ${p.macros.fibreG}g\n`+
   p.meals.map(m=>`${m.name}: ${m.items[0]} (${m.calories} kcal)`).join("\n")+
   `\nTreat ideas: ${p.treatOptions.map(t=>t.name).join(", ")}\nFree app: https://samantaraichand1.github.io/cyclefuel/`;
}
function onPlan(p){
  const week=p.weekPlan.flatMap(d=>d.meals.map(m=>m.items.join(" "))).join(" ").toLowerCase();
  const items=ING.filter(([,re])=>new RegExp(re).test(week));
  const fruit=p.weekPlan.map(d=>d.fruit).filter(Boolean);
  $("grocery").innerHTML="<ul>"+items.map(([n])=>`<li>${esc(n)}</li>`).join("")+
    (fruit.length?`<li>Fruit of the week: ${esc([...new Set(fruit)].join(", "))}</li>`:"")+
    `<li>My Plate raw/day: cereals ${p.india.myPlate.cereals}g, pulses ${p.india.myPlate.pulses}g, vegetables ${p.india.myPlate.vegetables}g, fruit ${p.india.myPlate.fruits}g, milk/curd ${p.india.myPlate.milkMl}ml, nuts/seeds ${p.india.myPlate.nutsSeeds}g (×7 for the week)</li></ul>`+
    `<button class="secondary" id="grocery-copy">Copy grocery list</button>`;
  $("grocery-copy").onclick=()=>navigator.clipboard&&navigator.clipboard.writeText($("grocery").innerText);
  const budget=+($("budget")||{}).value||0;
  const estDay=items.reduce((s,[,,c])=>s+c,0)/2; // rough home-cooking estimate, shared staples
  const cheap="Cheapest protein: soya chunks, sattu, roasted chana, eggs, seasonal dal. Cheapest iron: ragi/bajra, til-jaggery, saag, dates. Buy seasonal local fruit/veg, loose pulses/grains, skip packaged 'diet' foods.";
  $("budget-out").innerHTML=`<p>Estimated home-cooked cost ≈ <b>₹${Math.round(estDay)}/day</b> (rough, varies by city/season)${budget?` vs your budget <b>₹${budget}/day</b> — ${estDay<=budget?"✅ within budget":"⚠️ over budget: use the swaps below"}`:" — set a budget in the form to compare"}.</p><p class="muted">${cheap}</p><p class="muted">Budget day example: sattu/poha breakfast · dal+rice/millet+seasonal sabzi lunch · roasted chana+fruit snack · khichdi/dal-roti dinner · planned small treat.</p>`;
  $("share-wa").href="https://wa.me/?text="+encodeURIComponent(planText(p));
  $("share-card").style.display="block";
}
document.addEventListener("DOMContentLoaded",()=>{
  // language toggle
  document.querySelectorAll("h2,label,button").forEach(el=>{if(!el.dataset.en&&el.children.length===0)el.dataset.en=el.textContent.trim();});
  const lb=$("lang-btn"); if(lb)lb.onclick=()=>{lang=lang==="hi"?"en":"hi";applyLang();};
  applyLang(); renderTrack();
  const lp=localStorage.getItem("cf-last-period"); if(lp&&$("last-period")){$("last-period").value=lp;$("remind-out").textContent=remindMsg();}
  $("remind-btn").onclick=enableReminders; $("ics-btn").onclick=downloadICS;
  $("trk-save").onclick=()=>{const t=loadTrack();t[today()]={water:+$("trk-water").value||0,sleep:+$("trk-sleep").value||0,mood:$("trk-mood").value};localStorage.setItem("cf-track",JSON.stringify(t));renderTrack();};
  $("trk-plus").onclick=()=>{$("trk-water").value=(+$("trk-water").value||0)+1;};
  $("print-btn").onclick=()=>window.print();
  document.addEventListener("cf-plan",e=>onPlan(e.detail));
});
if(typeof module!=="undefined"&&module.exports)module.exports={HI};
})();
