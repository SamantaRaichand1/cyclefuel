"use strict";
/* CycleFuel plate-photo calorie estimator.
   Default: 100% on-device. You add a photo of your plate, then tap the foods
   you can see and adjust portions — totals are approximate ranges, never exact.
   Optional: bring your own OpenAI-compatible API key and the (resized) photo
   is sent to YOUR chosen endpoint to pre-fill the food list. No key is stored
   unless you tick "remember"; CycleFuel itself has no server and no key.
   Portion values: home-style servings estimated from IFCT 2017 (ICMR-NIN)
   raw-ingredient values + NIN standard-serving tables; oil/ghee is the
   biggest variable, hence the ±25% range. See docs/regional-food-sources.md. */
/* [name, native name, standard portion, kcal, protein g, carbs g] */
const CF_PLATE = [
["Roti / phulka","रोटी","1 medium, no ghee",95,3,19],["Roti with ghee","घी रोटी","1 medium + ½ tsp ghee",120,3,19],
["Paratha (plain)","पराठा","1 medium",175,4,26],["Aloo paratha","आलू पराठा","1 medium + curd extra",240,5,36],
["Naan (butter)","बटर नान","1",280,7,45],["Puri","पूरी","1",115,2,13],["Bhatura","भटूरा","1 large",290,5,38],
["Jowar bhakri","ज्वारीची भाकरी","1",120,3,24],["Bajra roti","बाजरा रोटी","1",130,3,24],["Ragi mudde / sangati","ರಾಗಿ ಮುದ್ದೆ","1 ball (~120g)",150,3,33],
["Cooked rice","चावल","1 katori cooked 150g = 50g raw rice (raw 365 vs cooked 130 kcal/100g)",195,4,44],["Brown / millet rice","मिलेट चावल","1 katori cooked",170,4,35],
["Khichdi","खिचड़ी","1 bowl",300,10,48],["Veg biryani","वेज बिरयानी","1 plate (~300g)",450,10,70],
["Chicken biryani","चिकन बिरयानी","1 plate (~300g)",550,28,65],["Egg biryani","अंडा बिरयानी","1 plate",480,16,68],
["Dal tadka","दाल तड़का","1 katori cooked ~150g = ~30g dry dal + tadka",140,7,18],["Dal makhani","दाल मखनी","1 katori",260,10,24],
["Rajma / chole","राजमा / छोले","1 katori",210,9,30],["Sambar","सांबार","1 katori",110,5,15],
["Rasam","रसम","1 katori",60,2,9],["Kadhi","कढ़ी","1 katori",130,5,12],
["Mixed veg sabzi","मिक्स सब्ज़ी","1 katori, home oil",150,4,16],["Aloo sabzi","आलू सब्ज़ी","1 katori",190,3,26],
["Bhindi / beans sabzi","भिंडी सब्ज़ी","1 katori",130,3,13],["Saag (sarson/palak)","साग","1 katori",140,6,10],
["Paneer curry","पनीर करी","1 katori (~80g paneer)",290,14,12],["Paneer bhurji","पनीर भुर्जी","1 katori",260,15,8],
["Soya chunk curry","सोया करी","1 katori",190,18,12],["Chicken curry (home)","चिकन करी","1 katori, 120g chicken",280,30,8],
["Fish curry","मछली करी","1 katori, 120g fish",240,26,6],["Egg curry","अंडा करी","2 eggs + gravy",260,14,8],
["Boiled egg","उबला अंडा","1",70,6,0],["Omelette","ऑमलेट","2 eggs, little oil",190,13,2],
["Curd / dahi","दही","1 katori (150g)",95,5,7],["Raita","रायता","1 small katori",80,4,7],
["Milk","दूध","1 glass (200ml toned)",120,6,10],["Buttermilk / chaas","छाछ","1 glass",45,2,5],
["Idli","इडली","2 medium",140,5,28],["Plain dosa","दोसा","1 medium",170,5,28],
["Masala dosa","मसाला दोसा","1 + sambar/chutney",330,8,52],["Uttapam","उत्तपम","1 medium",220,6,36],
["Poha","पोहा","1 bowl",270,6,45],["Upma","उपमा","1 bowl",260,7,42],
["Pongal","பொங்கல்","1 bowl",320,9,50],["Puttu + kadala","പുട്ട് + കടല","1 cup + curry",380,13,58],
["Appam + stew","അപ്പം","2 + veg stew",340,7,55],["Thepla","થેપલા","2, less oil",240,7,34],
["Dhokla","ઢોકળા","4 pieces",180,7,30],["Handvo","હાંડવો","2 slices",260,9,38],
["Litti chokha","लिट्टी चोखा","2 litti + chokha",420,12,62],["Dal baati","दाल बाटी","1 baati + dal",480,15,68],
["Misal pav","मिसळ पाव","1 plate",450,16,58],["Vada pav","वडा पाव","1",290,7,42],
["Pav bhaji","पाव भाजी","1 plate, 2 pav",480,10,66],["Samosa","समोसा","1 medium",260,5,32],
["Pakora","पकौड़ा","6 pieces",280,7,30],["Chaat (aloo/papdi)","चाट","1 plate",350,8,52],
["Momos (steamed veg)","मोमो","8 pieces",280,9,48],["Momos (chicken)","चिकन मोमो","8 pieces",340,18,46],
["Sprout chaat","अंकुरित चाट","1 bowl",180,11,28],["Roasted chana","भुना चना","small handful (30g)",110,6,18],
["Makhana roasted","मखाना","1 bowl (25g)",90,3,17],["Peanuts","मूंगफली","small handful (30g)",170,8,5],
["Banana","केला","1 medium",105,1,27],["Apple / guava / orange","सेब / अमरूद","1 medium",80,1,20],
["Mango","आम","1 medium",150,1,38],["Papaya","पपीता","1 bowl",70,1,17],
["Chai with milk+sugar","चाय","1 cup",90,2,14],["Filter coffee","फ़िल्टर कॉफ़ी","1 cup with sugar",110,3,16],
["Sweet lassi","मीठी लस्सी","1 glass",210,7,32],["Coconut water","नारियल पानी","1 glass",45,0,11],
["Gulab jamun","गुलाब जामुन","2 pieces",300,4,48],["Jalebi","जलेबी","2 small",160,1,32],
["Ice cream","आइसक्रीम","1 scoop",210,3,26],["Chocolate","चॉकलेट","small bar (40g)",220,3,24],
["Biscuits","बिस्कुट","4 pieces",190,2,28],["Namkeen / mixture","नमकीन","small handful (30g)",160,4,14],
["Salad (no dressing)","सलाद","1 bowl",50,2,9],["Coconut chutney","नारियल चटनी","2 tbsp",90,1,4],
["Ghee / oil (added)","घी / तेल","1 tsp",45,0,0],["Sugar","चीनी","1 tsp",20,0,5]
];
/* Raw vs cooked: NEVER same per-100g. [food, raw kcal/100g, cooked kcal/100g, cooked g per 100g raw] */
const CF_RAW_COOKED=[["White rice",365,130,285],["Brown rice",367,123,300],["Toor dal",343,105,320],["Moong dal",348,105,330],["Masoor dal",352,113,305],["Rajma",333,127,260],["Chana",378,164,230],["Poha",346,170,200],["Chicken breast",120,165,73]];
function cfRawCooked(food,grams,state){const f=CF_RAW_COOKED.find(x=>x[0]===food);if(!f)return null;
 const kcal100=state==="raw"?f[1]:f[2];const other=state==="raw"?grams*f[3]/100:grams*100/f[3];
 return {kcal:Math.round(grams*kcal100/100),otherGrams:Math.round(other),rawKcal100:f[1],cookedKcal100:f[2]};}
function cfEstimate(items){
  let kcal=0, protein=0, carbs=0;
  for(const it of items){ const f=CF_PLATE[it.i]; if(!f) continue; const q=(it.qty||1)*(it.portion||1);
    kcal+=f[3]*q; protein+=f[4]*q; carbs+=f[5]*q; }
  return {kcal:Math.round(kcal), protein:Math.round(protein), carbs:Math.round(carbs),
          low:Math.round(kcal*0.75/10)*10, high:Math.round(kcal*1.25/10)*10};
}
if (typeof module!=="undefined" && module.exports) module.exports={CF_PLATE, cfEstimate, CF_RAW_COOKED, cfRawCooked};

if (typeof document!=="undefined"){
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
if(!$("plate-photo")) return;
let items=[], photoDataUrl=null, plan=null;
document.addEventListener("cf-plan",e=>{plan=e.detail; render();});
const dl=$("plate-foods");
dl.innerHTML=CF_PLATE.map((f,i)=>`<option value="${esc(f[0])}">${esc(f[1])} · ${esc(f[2])} · ~${f[3]} kcal</option>`).join("");
$("plate-photo").addEventListener("change",e=>{
  const file=e.target.files[0]; if(!file) return;
  const img=new Image();
  img.onload=()=>{
    const max=1024, sc=Math.min(1,max/Math.max(img.width,img.height));
    const c=document.createElement("canvas"); c.width=Math.round(img.width*sc); c.height=Math.round(img.height*sc);
    c.getContext("2d").drawImage(img,0,0,c.width,c.height);
    photoDataUrl=c.toDataURL("image/jpeg",0.8);
    const prev=$("plate-preview"); prev.src=photoDataUrl; prev.style.display="block";
    $("plate-status").textContent="Photo added (stays on this device unless you use your own AI key below). Now add the foods you can see — or let your AI key pre-fill them.";
    URL.revokeObjectURL(img.src);
  };
  img.src=URL.createObjectURL(file);
});
function addByName(name, portion){
  let idx=CF_PLATE.findIndex(f=>f[0].toLowerCase()===String(name).trim().toLowerCase());
  if(idx<0) idx=CF_PLATE.findIndex(f=>f[0].toLowerCase().includes(String(name).trim().toLowerCase()));
  if(idx<0) return false;
  items.push({i:idx, qty:1, portion:portion||1}); render(); return true;
}
$("plate-add").onclick=()=>{
  const v=$("plate-search").value;
  if(addByName(v,1)) $("plate-search").value="";
  else $("plate-status").textContent="Pick a food from the list (start typing, e.g. roti, dal, dosa).";
};
$("plate-presets").innerHTML=[["Home thali",["Roti / phulka","Roti / phulka","Dal tadka","Mixed veg sabzi","Curd / dahi","Salad (no dressing)"]],
["Rice plate",["Cooked rice","Dal tadka","Mixed veg sabzi","Curd / dahi"]],
["South breakfast",["Idli","Sambar","Coconut chutney"]],
["Chai + snack",["Chai with milk+sugar","Samosa"]]].map((p,i)=>`<button type="button" class="secondary" data-preset="${i}" style="margin:4px 6px 4px 0">${p[0]}</button>`).join("");
$("plate-presets").addEventListener("click",e=>{
  const b=e.target.closest("[data-preset]"); if(!b) return;
  const presets=[["Roti / phulka","Roti / phulka","Dal tadka","Mixed veg sabzi","Curd / dahi","Salad (no dressing)"],
   ["Cooked rice","Dal tadka","Mixed veg sabzi","Curd / dahi"],["Idli","Sambar","Coconut chutney"],["Chai with milk+sugar","Samosa"]];
  presets[+b.dataset.preset].forEach(n=>addByName(n,1));
});
function render(){
  const box=$("plate-items");
  box.innerHTML=items.length?items.map((it,k)=>{const f=CF_PLATE[it.i];return `<div class="treat" style="align-items:center;gap:8px;flex-wrap:wrap">
    <span style="flex:1;min-width:160px"><b>${esc(f[0])}</b> ${esc(f[1])}<br><span class="muted">${esc(f[2])} · ~${f[3]} kcal</span></span>
    <label style="margin:0">portion <input type="range" min="0.25" max="3" step="0.25" value="${it.portion}" data-k="${k}" style="width:110px"> <b>${it.portion}×</b></label>
    <button type="button" class="secondary" data-del="${k}" aria-label="Remove">✕</button></div>`;}).join("")
   :'<p class="muted">No foods added yet. Add each thing on the plate — roti/rice, dal, sabzi, curd, sweet, chai — then slide portions to match your photo.</p>';
  box.querySelectorAll("input[type=range]").forEach(r=>r.oninput=()=>{items[+r.dataset.k].portion=+r.value; render();});
  box.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{items.splice(+b.dataset.del,1); render();});
  const t=cfEstimate(items);
  let cmp="";
  if(plan&&t.kcal) cmp=`<p class="muted">Your plan today: ${plan.targetCalories} kcal (${plan.nourishingCalories} nourishing + ${plan.treatCalories} treats). This plate ≈ ${Math.round(t.kcal/plan.targetCalories*100)}% of the day. One plate never ruins a week — adjust the next meal, not your mood. 🌸</p>`;
  $("plate-total").innerHTML=items.length?`<div class="big" style="font-size:32px">≈ ${t.kcal} kcal <span style="font-size:15px;color:var(--muted)">likely ${t.low}–${t.high} kcal · ~${t.protein}g protein · ~${t.carbs}g carbs</span></div>${cmp}`:"";
}
render();
/* Optional bring-your-own-key AI pre-fill (OpenAI-compatible vision). */
const keyEl=$("plate-ai-key");
if(localStorage.getItem("cf-ai-key")){ keyEl.value=localStorage.getItem("cf-ai-key"); $("plate-ai-remember").checked=true; }
$("plate-ai").onclick=async()=>{
  const key=keyEl.value.trim(), endpoint=($("plate-ai-endpoint").value.trim()||"https://api.openai.com/v1/chat/completions"),
        model=($("plate-ai-model").value.trim()||"gpt-4o-mini");
  if(!photoDataUrl){ $("plate-status").textContent="Add a plate photo first."; return; }
  if(!key){ $("plate-status").textContent="Paste your own AI API key, or just add foods manually above — that works without any key."; return; }
  if($("plate-ai-remember").checked) localStorage.setItem("cf-ai-key",key); else localStorage.removeItem("cf-ai-key");
  $("plate-status").textContent="Sending the resized photo to your chosen AI endpoint…";
  try{
    const names=CF_PLATE.map(f=>f[0]).join("; ");
    const res=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+key},
      body:JSON.stringify({model,temperature:0,messages:[{role:"user",content:[
        {type:"text",text:"Identify Indian foods on this plate. Reply ONLY with a JSON array like [{\"food\":\"Dal tadka\",\"portion\":1}]. Use ONLY these exact food names: "+names+". Portion = multiple of the standard serving (0.5 small, 1 standard, 1.5 large, 2 double). If unsure, include your best guess; the user will adjust."},
        {type:"image_url",image_url:{url:photoDataUrl}}]}]})});
    if(!res.ok) throw new Error("AI endpoint returned "+res.status);
    const data=await res.json();
    const text=data.choices?.[0]?.message?.content||"[]";
    const arr=JSON.parse(text.slice(text.indexOf("["),text.lastIndexOf("]")+1));
    let added=0; for(const a of arr){ if(addByName(a.food, Math.min(3,Math.max(0.25,+a.portion||1)))) added++; }
    $("plate-status").textContent=added?`AI spotted ${added} food(s) — please check portions against your photo and adjust the sliders. AI guesses can be wrong.`:"AI could not match foods from the list — add them manually above.";
  }catch(err){ $("plate-status").textContent="AI pre-fill failed ("+err.message+"). Manual adding above still works; your photo was not stored by CycleFuel."; }
};
})();
}
