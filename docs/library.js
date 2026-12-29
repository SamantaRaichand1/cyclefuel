"use strict";
/* CycleFuel regional dish library explorer: every dish with its authentic
   regional name (native script + transliteration), ingredients, how it is
   made, and what it gives women. Search across all 15 regions. */
(function(){
if(typeof document==="undefined" || typeof CF_DISHES==="undefined") return;
const esc=s=>String(s).replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const host=document.getElementById("regions"); if(!host) return;
const total=Object.values(CF_DISHES).reduce((n,r)=>n+Object.values(r).reduce((m,s)=>m+s.length,0),0);
const bar=document.createElement("div");
bar.innerHTML=`<p class="muted"><b>${total} authentic regional dishes</b> — real names in their own script, ingredients, how each is made, and the nutrients women get from it. Your 7-day chart rotates through these, so no dish repeats in a week.</p>
<input id="dish-search" type="search" placeholder="Search a dish, ingredient or nutrient… e.g. litti, ragi, iron, omega-3, gongura" style="margin:6px 0 12px">
<div id="dish-results"></div>`;
host.parentNode.insertBefore(bar, host);
const SLOT={breakfast:"🌅 Breakfast",lunch:"🍛 Lunch",snack:"🍎 Snack",dinner:"🌙 Dinner"};
const TAG=d=>d.tags.includes("n")?"non-veg":d.tags.includes("e")?"egg":d.tags.includes("D")?"vegetarian (dairy)":d.tags.includes("d")?"vegetarian · vegan swap":"vegan-friendly";
const dishHTML=(d,slot)=>{const q=(typeof cfPortion!=="undefined")?cfPortion(d.name,"maintain",slot||"lunch"):null;
return `<div class="meal" style="padding:8px 0"><b>${esc(d.name)} · ${esc(d.native)}</b> <span class="chip">${TAG(d)}</span>
<br><span class="muted">🧺 ${esc(d.ingredients)}</span><br><span class="muted">👩‍🍳 ${esc(d.how)}</span>
${q?`<br><b>⚖️ Quantity (maintain):</b> ${esc(q.quantity)}`:""}${q&&q.label?`<br><span class="muted">${esc(q.label)} ${esc(q.swap)}</span>`:""}
<br><span class="muted">🌸 Gives women: ${esc(d.nutrients)}</span></div>`;};
/* Append a collapsible full menu to each region card rendered by app.js. */
const cards=host.querySelectorAll(":scope > .meal");
DATA.regions.forEach((r,i)=>{
  const lib=CF_DISHES[r.id]; if(!lib||!cards[i]) return;
  const n=Object.values(lib).reduce((m,s)=>m+s.length,0);
  const det=document.createElement("details");
  det.innerHTML=`<summary><b>🍽️ All ${n} dishes from this region</b> — names, ingredients, how made</summary>`+
    Object.keys(SLOT).map(slot=>`<h4 style="margin:14px 0 4px">${SLOT[slot]}</h4>`+lib[slot].map(d=>dishHTML(d,slot)).join("")).join("");
  cards[i].appendChild(det);
});
document.getElementById("dish-search").addEventListener("input",e=>{
  const q=e.target.value.trim().toLowerCase(), box=document.getElementById("dish-results");
  if(q.length<2){ box.innerHTML=""; return; }
  const hits=[];
  for(const r of DATA.regions){ const lib=CF_DISHES[r.id]; if(!lib) continue;
    for(const slot of Object.keys(SLOT)) for(const d of lib[slot])
      if((d.name+" "+d.native+" "+d.ingredients+" "+d.how+" "+d.nutrients+" "+r.name).toLowerCase().includes(q))
        hits.push({r,slot,d});
  }
  box.innerHTML=`<p class="muted">${hits.length} dish(es) match “${esc(q)}”${hits.length>40?" — showing first 40":""}:</p>`+
    hits.slice(0,40).map(h=>`<p class="muted" style="margin:10px 0 0">${esc(h.r.name)} · ${SLOT[h.slot]}</p>`+dishHTML(h.d,h.slot)).join("");
});
})();
