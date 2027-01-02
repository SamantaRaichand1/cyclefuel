
"use strict";
/* CycleFuel static engine: faithful client-side port of the Go
   internal/nutrition package (same formulas, floors and data).
   Everything runs in your browser; nothing is sent or stored. */
const DATA = {"regions": [{"id": "north-plains", "name": "Punjab, Haryana, Delhi & Himachal", "states": ["Punjab", "Haryana", "Delhi", "Himachal Pradesh", "Chandigarh"], "staples": ["wheat roti", "bajra/makki roti", "rajma", "chole", "sarson/methi saag", "curd & lassi", "seasonal sabzi"], "ironFoods": ["sarson/methi/bathua saag", "rajma & kala chana", "sesame (til) & jaggery", "dates & raisins"], "breakfast": ["moong-dal chilla with mint chutney + seasonal fruit", "vegetable dalia with peas and peanuts"], "lunch": ["sarson or methi saag + makki/bajra roti + onion-tomato salad", "rajma or chole + jeera rice (measured) + big salad"], "snack": ["roasted chana + guava or an orange", "sprouted moong chaat with lemon and cucumber"], "dinner": ["dal tadka (1 tsp ghee) + seasonal sabzi + roti", "mixed dal + bhindi/gajar-matar sabzi + roti"], "protein": {"vegetarian": "paneer or hung curd (100g)", "vegan": "soya chunks or tofu (80-100g) + peanuts", "eggetarian": "2-3 eggs", "non_vegetarian": "grilled chicken or fish (120g)"}, "treats": [{"name": "Jalebi", "portion": "2 small pieces", "calories": 160}, {"name": "Sweet lassi", "portion": "1 small glass (200ml)", "calories": 180}]}, {"id": "up-uttarakhand", "name": "Uttar Pradesh & Uttarakhand", "states": ["Uttar Pradesh", "Uttarakhand"], "staples": ["arhar/urad dal", "tehri", "mandua (ragi) & jhangora (barnyard millet)", "bhatt & gahat dal", "mustard greens", "amla & citrus"], "ironFoods": ["bhatt/gahat dal", "mandua", "methi & chaulai greens", "til-jaggery ladoo (small)"], "breakfast": ["vegetable tehri or poha with peanuts + fruit", "mandua cheela with mint chutney"], "lunch": ["arhar dal + seasonal sabzi + roti/rice + salad with lemon", "bhatt ki churkani or gahat dal + mandua roti + greens"], "snack": ["roasted makhana or chana + amla/guava", "sprout chaat with lemon"], "dinner": ["urad/masoor dal + aloo-methi or lauki sabzi + roti", "jhangora khichdi with vegetables and dal"], "protein": {"vegetarian": "paneer or curd (100g)", "vegan": "soya chunks (80g dry) or tofu", "eggetarian": "2-3 eggs", "non_vegetarian": "chicken curry (120g, home-style)"}, "treats": [{"name": "Imarti / jalebi", "portion": "2 small pieces", "calories": 160}, {"name": "Bal mithai", "portion": "1 small piece", "calories": 140}]}, {"id": "bihar-jharkhand", "name": "Bihar & Jharkhand", "states": ["Bihar", "Jharkhand"], "staples": ["sattu", "litti (baked, less ghee)", "arhar/masoor dal", "rice", "mustard oil (measured)", "saag & seasonal vegetables", "makhana"], "ironFoods": ["sattu & chana", "saag (sarson, bathua, chaulai)", "sesame & jaggery", "dates"], "breakfast": ["sattu drink (savoury, lemon & roasted jeera) + fruit", "chura (poha) with peas, peanuts and vegetables"], "lunch": ["arhar dal + rice (measured) + seasonal sabzi + salad with lemon", "litti (2, baked) + chokha (brinjal-tomato) + dal"], "snack": ["roasted makhana + guava", "sattu laddoo (1 small) or roasted chana"], "dinner": ["masoor dal + saag sabzi + roti", "vegetable khichdi + salad + papad (roasted)"], "protein": {"vegetarian": "paneer or curd (100g)", "vegan": "soya chunks (80g dry)", "eggetarian": "2-3 eggs", "non_vegetarian": "fish or chicken curry (120g)"}, "treats": [{"name": "Thekua", "portion": "1 piece", "calories": 150}, {"name": "Khaja", "portion": "1 small piece", "calories": 170}]}, {"id": "rajasthan", "name": "Rajasthan", "states": ["Rajasthan"], "staples": ["bajra roti", "ker sangri", "gatte", "moong/moth dal", "chaas", "til & groundnut", "amla & ber"], "ironFoods": ["bajra", "moth & moong dal", "til & jaggery", "ker sangri & greens when available"], "breakfast": ["moong dal cheela + mint chutney + fruit", "bajra khichdi with vegetables"], "lunch": ["dal + bajra roti + ker sangri or seasonal sabzi + chaas/salad", "gatte ki sabzi (steamed gatte) + roti + salad"], "snack": ["roasted chana/peanuts (small handful) + ber or guava", "chaas with roasted jeera + makhana"], "dinner": ["moong dal + lauki/tori sabzi + bajra roti", "dal baati, lighter: 1 baati + extra dal + salad (skip extra ghee)"], "protein": {"vegetarian": "paneer or curd/chaas (100g/1 glass)", "vegan": "soya chunks (80g dry) + peanuts", "eggetarian": "2-3 eggs", "non_vegetarian": "chicken curry (120g)"}, "treats": [{"name": "Ghevar", "portion": "1 small slice", "calories": 200}, {"name": "Mawa kachori", "portion": "half", "calories": 210}]}, {"id": "gujarat", "name": "Gujarat, Daman & Diu", "states": ["Gujarat", "Dadra and Nagar Haveli and Daman and Diu"], "staples": ["thepla", "handvo", "dhokla", "undhiyu vegetables", "tuvar dal", "khichdi", "groundnut & sesame", "chaas"], "ironFoods": ["tuvar & moong dal", "methi thepla", "sesame & groundnut", "dates & figs"], "breakfast": ["methi thepla (2, less oil) + curd or soya curd + fruit", "vegetable handvo (2 slices) + mint chutney"], "lunch": ["tuvar dal + seasonal shaak + roti/rice + salad", "undhiyu-style mixed vegetables + roti + dal"], "snack": ["steamed dhokla (3-4 pieces) + mint chutney", "roasted chana + fruit"], "dinner": ["khichdi + kadhi-style curd/soya soup + papad (roasted)", "moong dal + bhindi shaak + roti"], "protein": {"vegetarian": "paneer or curd (100g)", "vegan": "soya chunks/tofu (80-100g)", "eggetarian": "2-3 eggs", "non_vegetarian": "fish or chicken (120g)"}, "treats": [{"name": "Fafda-jalebi", "portion": "small portion", "calories": 220}, {"name": "Shrikhand", "portion": "half katori", "calories": 180}]}, {"id": "central", "name": "Madhya Pradesh & Chhattisgarh", "states": ["Madhya Pradesh", "Chhattisgarh"], "staples": ["poha", "dal bafla (lighter)", "bhutte ka kees", "arhar/moong dal", "jowar roti", "seasonal greens", "mahua-season fruits & ber"], "ironFoods": ["arhar & masoor dal", "jowar", "greens (chaulai, methi)", "til & jaggery"], "breakfast": ["Indori poha with peas, peanuts and lemon + fruit", "moong cheela + chutney"], "lunch": ["dal + jowar/wheat roti + seasonal sabzi + salad", "dal bafla, lighter: 1 bafla + extra dal + salad, ghee measured"], "snack": ["bhutte ka kees (small katori, less oil)", "roasted chana + guava/ber"], "dinner": ["masoor dal + lauki/beans sabzi + roti", "vegetable khichdi + salad"], "protein": {"vegetarian": "paneer or curd (100g)", "vegan": "soya chunks (80g dry)", "eggetarian": "2-3 eggs", "non_vegetarian": "chicken/fish curry (120g)"}, "treats": [{"name": "Jalebi with poha", "portion": "2 small pieces", "calories": 160}, {"name": "Malpua", "portion": "1 small", "calories": 190}]}, {"id": "maharashtra-goa", "name": "Maharashtra & Goa", "states": ["Maharashtra", "Goa"], "staples": ["jowar/bajra bhakri", "pithla", "misal (sprouts)", "usal", "kokum & solkadhi", "coconut (measured)", "seasonal vegetables", "fish on the coast"], "ironFoods": ["matki & moong usal", "jowar/bajra bhakri", "drumstick & greens", "sesame & groundnut"], "breakfast": ["kanda poha with peanuts and lemon + fruit", "thalipeeth (multigrain, 1-2, less oil) + curd/soya curd"], "lunch": ["pithla + jowar bhakri + thecha (small) + salad", "usal or misal (sprouts, less oil/farsan) + pav/roti (measured)"], "snack": ["roasted chana or makhana + fruit", "solkadhi (small glass) + roasted peanuts (small handful)"], "dinner": ["dal + seasonal bhaji + bhakri/roti", "vegetable khichdi + salad + roasted papad"], "protein": {"vegetarian": "paneer or curd (100g)", "vegan": "soya chunks/tofu (80-100g)", "eggetarian": "2-3 eggs", "non_vegetarian": "fish curry or chicken (120g)"}, "treats": [{"name": "Vada pav", "portion": "half", "calories": 180}, {"name": "Modak", "portion": "1 piece", "calories": 150}]}, {"id": "karnataka", "name": "Karnataka", "states": ["Karnataka"], "staples": ["ragi", "akki rotti", "bisi bele bath", "idli/dose", "avarekai & sprouts", "sambar vegetables", "curd rice (measured)", "banana & seasonal fruit"], "ironFoods": ["ragi", "avarekai & horse gram", "drumstick & greens", "sesame & jaggery"], "breakfast": ["idli (3) + sambar + coconut chutney (2 tbsp)", "ragi dose or akki rotti + vegetable sagu"], "lunch": ["bisi bele bath (measured) + raita/salad + papad (roasted)", "rice or ragi mudde + sambar + palya (vegetables) + salad"], "snack": ["sprouted horse gram/avarekai chaat with lemon", "roasted chana + banana or guava"], "dinner": ["ragi mudde or dosa + dal/sambar + vegetables", "vegetable khichdi (millet) + salad"], "protein": {"vegetarian": "paneer or curd (100g)", "vegan": "soya chunks/tofu (80-100g)", "eggetarian": "2-3 eggs", "non_vegetarian": "chicken or fish curry (120g)"}, "treats": [{"name": "Mysore pak", "portion": "1 small piece", "calories": 170}, {"name": "Filter coffee with sugar", "portion": "1 cup", "calories": 110}]}, {"id": "kerala", "name": "Kerala & Lakshadweep", "states": ["Kerala", "Lakshadweep"], "staples": ["puttu & kadala", "appam & stew", "avial/thoran", "kappa (tapioca)", "banana & jackfruit", "coconut (measured)", "fish on the coast"], "ironFoods": ["kadala (black chana)", "moringa & greens", "sesame & jaggery", "dates"], "breakfast": ["puttu (1 cup) + kadala curry", "appam (2) + vegetable stew"], "lunch": ["rice (measured) + sambar + thoran/avial + salad", "kappa (small portion) + dal or fish-curry-style gravy + vegetables"], "snack": ["roasted chana + banana", "sprout chaat with lemon"], "dinner": ["chapati or appam + vegetable stew/dal + thoran", "millet khichdi + vegetables"], "protein": {"vegetarian": "paneer or curd (100g)", "vegan": "soya chunks/tofu (80-100g)", "eggetarian": "2-3 eggs", "non_vegetarian": "fish curry, sardines/mackerel (120g)"}, "treats": [{"name": "Unniyappam", "portion": "2 pieces", "calories": 160}, {"name": "Palada payasam", "portion": "half katori", "calories": 180}]}, {"id": "tamil-nadu", "name": "Tamil Nadu & Puducherry", "states": ["Tamil Nadu", "Puducherry"], "staples": ["idli/dosai", "pongal", "sambar & rasam", "kootu & poriyal", "millets (thinai, varagu, samai)", "curd", "banana & seasonal fruit"], "ironFoods": ["horse gram & black chana sundal", "moringa & greens", "ragi & millets", "sesame & jaggery"], "breakfast": ["idli (3) + sambar + chutney (2 tbsp)", "ven pongal (measured, less ghee) + sambar"], "lunch": ["rice or millet (measured) + sambar + poriyal + rasam + salad", "millet rice + kootu + vegetables + curd/soya curd"], "snack": ["sundal (chana/horse gram) with lemon", "roasted makhana + fruit"], "dinner": ["dosai (2) + sambar + vegetables", "millet khichdi + rasam + poriyal"], "protein": {"vegetarian": "paneer or curd (100g)", "vegan": "soya chunks/tofu (80-100g)", "eggetarian": "2-3 eggs", "non_vegetarian": "fish or chicken curry (120g)"}, "treats": [{"name": "Filter coffee with sugar", "portion": "1 cup", "calories": 110}, {"name": "Mysore pak / adhirasam", "portion": "1 small piece", "calories": 170}]}, {"id": "deccan", "name": "Andhra Pradesh & Telangana", "states": ["Andhra Pradesh", "Telangana"], "staples": ["rice & millets", "pappu (dal)", "gongura & greens", "pesarattu", "sambar/rasam", "groundnut & sesame", "tamarind & lemon"], "ironFoods": ["gongura & greens", "pesarattu/moong", "horse gram", "sesame & jaggery"], "breakfast": ["pesarattu (2) + ginger chutney + fruit", "idli (3) + sambar + chutney (2 tbsp)"], "lunch": ["rice or millet (measured) + pappu + vegetable curry + salad", "jowar roti + dal + gongura/greens curry"], "snack": ["roasted chana/peanuts (small handful) + guava", "sprout chaat with lemon"], "dinner": ["millet khichdi + rasam + vegetables", "roti + dal + seasonal curry"], "protein": {"vegetarian": "paneer or curd (100g)", "vegan": "soya chunks/tofu (80-100g)", "eggetarian": "2-3 eggs", "non_vegetarian": "chicken or fish curry (120g)"}, "treats": [{"name": "Double ka meetha", "portion": "half katori", "calories": 200}, {"name": "Pootharekulu", "portion": "1 piece", "calories": 150}]}, {"id": "bengal-odisha", "name": "West Bengal & Odisha", "states": ["West Bengal", "Odisha"], "staples": ["rice", "dalma & dal", "posto (poppy seed, measured)", "shukto & seasonal vegetables", "mustard oil (measured)", "fish", "pakhala (fermented rice, measured)"], "ironFoods": ["masoor & arhar dal", "greens (palong, lal shaak)", "sesame & jaggery", "dates"], "breakfast": ["vegetable poha/chirer pulao with peanuts + fruit", "idli or upma + sambar/chutney"], "lunch": ["rice (measured) + dal/dalma + seasonal sabzi + salad with lemon", "pakhala (measured rice) + dalma + vegetables"], "snack": ["roasted chana/makhana + fruit", "sprout chaat with lemon"], "dinner": ["roti + dal + shukto/mixed vegetables", "vegetable khichdi + salad"], "protein": {"vegetarian": "paneer/chhena or curd (100g)", "vegan": "soya chunks/tofu (80-100g)", "eggetarian": "2-3 eggs", "non_vegetarian": "fish curry, rohu/ilish-seasonal (120g)"}, "treats": [{"name": "Mishti doi", "portion": "half katori", "calories": 150}, {"name": "Rosogolla", "portion": "1 piece", "calories": 140}]}, {"id": "northeast", "name": "Assam & the North-East", "states": ["Assam", "Arunachal Pradesh", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Tripura", "Sikkim"], "staples": ["rice (measured)", "dal & black gram", "fermented soybean (axone, small amounts)", "bamboo shoot & seasonal greens", "sesame", "citrus & pineapple", "fish"], "ironFoods": ["black gram & dal", "greens & moringa", "sesame", "dates & raisins"], "breakfast": ["rice flakes/poha with vegetables and peanuts + fruit", "millet or rice porridge + sprouts"], "lunch": ["rice (measured) + dal + seasonal greens/vegetables + salad with lemon", "rice + vegetable stew with bamboo shoot + dal"], "snack": ["roasted chana + pineapple/citrus", "sprout chaat with lemon"], "dinner": ["roti or rice (measured) + dal + vegetables", "vegetable soup + dal + small rice portion"], "protein": {"vegetarian": "paneer or curd (100g)", "vegan": "soya chunks/tofu or fermented soybean (small portion)", "eggetarian": "2-3 eggs", "non_vegetarian": "fish curry (120g)"}, "treats": [{"name": "Pitha", "portion": "1 piece", "calories": 150}, {"name": "Sweet rice pudding", "portion": "half katori", "calories": 180}]}, {"id": "himalayan", "name": "Jammu & Kashmir and Ladakh", "states": ["Jammu and Kashmir", "Ladakh"], "staples": ["rajma", "haak & greens", "rice/roti", "barley & buckwheat", "apricot & walnut", "kahwa", "seasonal vegetables"], "ironFoods": ["rajma & black gram", "haak/greens", "dried apricot & dates", "sesame"], "breakfast": ["vegetable dalia or barley porridge + walnuts (small handful) + fruit", "moong cheela + chutney"], "lunch": ["rajma + rice (measured) + haak/greens + salad with lemon", "dal + roti + seasonal vegetables"], "snack": ["roasted chana + dried apricots (4-5)", "kahwa (unsweetened) + roasted makhana"], "dinner": ["dal + greens sabzi + roti", "thukpa-style vegetable soup with noodles (measured) + dal"], "protein": {"vegetarian": "paneer or curd (100g)", "vegan": "soya chunks/tofu (80-100g)", "eggetarian": "2-3 eggs", "non_vegetarian": "chicken or fish (120g)"}, "treats": [{"name": "Sweet kahwa", "portion": "1 cup", "calories": 90}, {"name": "Shufta", "portion": "small portion", "calories": 200}]}, {"id": "islands", "name": "Andaman & Nicobar Islands", "states": ["Andaman and Nicobar Islands"], "staples": ["rice (measured)", "coconut (measured)", "banana & papaya", "tapioca/yam", "dal", "fish & seafood"], "ironFoods": ["dal & chana", "greens & moringa", "sesame & jaggery", "dates"], "breakfast": ["idli/upma + sambar + fruit", "banana + sprouts + coconut chutney (2 tbsp)"], "lunch": ["rice (measured) + dal + vegetable curry + salad with lemon", "tapioca/yam (small portion) + dal + greens"], "snack": ["roasted chana + papaya/banana", "sprout chaat with lemon"], "dinner": ["roti/rice (measured) + dal + vegetables", "vegetable soup + dal + small rice portion"], "protein": {"vegetarian": "paneer or curd (100g)", "vegan": "soya chunks/tofu (80-100g)", "eggetarian": "2-3 eggs", "non_vegetarian": "fish curry (120g)"}, "treats": [{"name": "Coconut sweet", "portion": "1 small piece", "calories": 150}, {"name": "Banana fritter", "portion": "half", "calories": 170}]}], "states": ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"]};

// v0.3 exhaustive regional library (docs/extra.js, mirror of Go)
if (typeof CF_EXTRA !== "undefined") for (const r of DATA.regions) { const e = CF_EXTRA[r.id]; if (e) { Object.assign(r, {fruits:e.fruits,vegetables:e.vegetables,greens:e.greens,pulses:e.pulses,grains:e.grains,nutsSeeds:e.nutsSeeds,fermented:e.fermented}); r.breakfast.push(...e.breakfast); r.lunch.push(...e.lunch); r.snack.push(...e.snack); r.dinner.push(...e.dinner); } }
const NUTRIENTS = [
 ["Protein","0.83 g/kg (plans ~1.6)","Muscle, satiety, steady glucose","dal, soya, paneer/curd, eggs, fish/chicken, sattu, peanuts"],
 ["Carbs (complex)","remaining energy","Energy, cycle health, mood","millets, whole-wheat roti, rice+dal, oats, sweet potato, banana"],
 ["Fibre","30-40g","Gut, fullness, PCOS-friendly glucose","pulses, sprouts, vegetables, whole fruit, millets, flaxseed"],
 ["Iron","29mg","57% Indian women anaemic (NFHS-5)","rajma/chole, ragi/bajra, saag, til, dates; +lemon/amla, tea/coffee 1-2h away"],
 ["Calcium","1000mg","Bones; luteal cravings","milk/curd/paneer, ragi, til, moringa, small fish, fortified soya"],
 ["Vitamin A retinol/beta-carotene","840 mcg RAE","Vision, immunity, skin turnover. Retinol=animal foods; beta-carotene plants convert to retinol","retinol: egg yolk, milk, curd, fish · beta-carotene: carrot, pumpkin, sweet potato, mango, papaya, greens (+a little fat). No high-dose retinol supplements, esp. pregnancy"],
 ["Vitamin B3 niacin/niacinamide","11mg","Energy, skin, nerves. Niacinamide is food vitamin B3, not skincare treatment","groundnuts, whole grains/millets, pulses, mushrooms, egg/fish/chicken, milk/curd"],
 ["B1 thiamine","1.4mg","Energy, nerves","whole grains, millets, pulses, groundnuts"],
 ["B2 riboflavin","1.9mg","Energy, skin, eyes","milk/curd/paneer, eggs, greens, almonds"],
 ["B6","1.9mg","Mood/PMS, protein metabolism","banana, chickpeas, potato, whole grains, egg/fish"],
 ["B9 folate","220 mcg (570 pregnancy)","Blood; early pregnancy critical","greens, dal, groundnuts, banana, papaya, eggs. Planning pregnancy: ask doctor re folic acid"],
 ["B12","2.2 mcg","Nerves, blood; no reliable plant source","milk/curd/paneer, eggs, fish/meat, fortified foods. Vegans: discuss testing"],
 ["Vitamin C","65mg","Iron absorption, immunity, collagen","amla, guava, citrus/lemon, capsicum, tomato"],
 ["Vitamin D","600 IU","Bones, immunity, mood","sunlight, sardine/mackerel, egg yolk, fortified milk. Test if symptoms"],
 ["Vitamin E","varied diet","Antioxidant, skin","oils (measured), almonds, peanuts, seeds, greens"],
 ["Vitamin K","greens cover it","Clotting, bones","sarson/methi/palak, cabbage"],
 ["Omega-3","no single RDA","Heart, brain, inflammation","ALA: flaxseed, walnuts, mustard oil · EPA/DHA: sardines, mackerel"],
 ["Magnesium","~325mg","Sleep, cramps, PMS, glucose","nuts/seeds, millets, dal, banana, dark chocolate (small)"],
 ["Zinc","~13mg","Immunity, skin","pulses, whole grains, nuts/seeds, curd, egg/meat"],
 ["Potassium","varied diet","BP, fluids, cramps","banana, coconut water, dal, potato, curd"]
];
const PCOS = {headline:"PCOD/PCOS-friendly eating — no special diet, no bans",
 plate:["Half plate vegetables/salad","Quarter plate protein (dal/soya/paneer/curd/eggs/fish)","Quarter plate high-fibre carbs (millets/whole grains + pulses)","Measured healthy fats: nuts/seeds, flaxseed, mustard/groundnut oil"],
 favour:["Pulses/sprouts daily","Millets & whole grains","Whole fruit not juice","Omega-3 flaxseed/walnuts, oily fish if eaten","Fermented curd/chaas/idli/kanji","Protein+fibre breakfast"],
 limit:["Sugary drinks & large juices","Daily refined/bakery snacks (treats planned, not banned)","Deep-fried & processed meat — less often","Crash/very-low-calorie diets"],
 swaps:["Rice alone → millet/rice + dal + double veg","Sweet chai → unsweetened + planned treat","Maida snacks → roasted chana/makhana/sprouts","Juice → whole fruit + chaas/water"],
 movement:"150-300 min/week moderate activity + strength 2 days/week; post-meal walks help glucose.",
 myths:["No need to cut dairy/gluten/soya unless allergy/intolerance","No single PCOS diet is proven best — sustainable healthy eating wins","Health matters at every weight; no stigma"],
 note:"Education only, not treatment. PCOS diagnosis, fertility, diabetes screening and medicines belong to your doctor."};
const ACTIVITY = {sedentary:1.2, light:1.375, moderate:1.55, active:1.725, athlete:1.9};
const DISCLAIMER = "General nutrition education only — not medical advice. Cycle tracking here is an estimate and is not contraception or a diagnosis. If you are pregnant, breastfeeding, under 18, have PCOS/endometriosis, diabetes, an eating disorder history, or take medication affected by diet, talk to a doctor or registered dietitian before changing how you eat.";

const GUIDES = {
  menstrual:{headline:"Rest, iron and warmth",
    what:"Oestrogen and progesterone are low; you are losing iron and may feel tired or crampy.",
    focus:["iron","vitamin C (helps iron absorption)","magnesium","omega-3"],
    eatMore:["lentils / rajma / chole with lemon","spinach + paneer or tofu","dates, raisins, sesame","warm soups and khichdi"],
    hungerTip:"Warm, voluminous meals (soups, dal, khichdi) fill the stomach for fewer calories and ease cramps.",
    extraKcal:0, treatShare:0.12},
  follicular:{headline:"Energy rising — build the habit",
    what:"Oestrogen rises, energy and insulin sensitivity usually improve; this is often the easiest phase to stick to a plan.",
    focus:["protein","fibre","fermented foods"],
    eatMore:["eggs / Greek yoghurt / soya","oats and millets","colourful salads","sprouts and curd / kefir"],
    hungerTip:"Front-load protein at breakfast (30g+) — it measurably reduces evening snacking.",
    extraKcal:0, treatShare:0.10},
  ovulation:{headline:"Peak energy — keep it light and fresh",
    what:"Oestrogen peaks around ovulation; appetite is often naturally lower and workouts feel easier.",
    focus:["antioxidants","fibre","hydration"],
    eatMore:["berries and citrus","leafy greens","quinoa / brown rice bowls","nuts and seeds in small portions"],
    hungerTip:"Use the natural appetite dip — do not force extra food, but hit your protein target.",
    extraKcal:0, treatShare:0.10},
  luteal:{headline:"Cravings are biology, not failure",
    what:"Progesterone rises, body temperature and resting energy use increase (~100-300 kcal/day in studies), and serotonin dips drive carb and sweet cravings, especially in the last week.",
    focus:["complex carbs","magnesium","calcium","vitamin B6","protein"],
    eatMore:["sweet potato, oats, whole-grain roti/rice","banana, dark chocolate (small)","curd / milk / fortified soya","chickpeas, nuts, seeds"],
    hungerTip:"Plan a satisfying carb + protein snack at 4-5pm instead of fighting cravings until dinner — planned beats willpower.",
    extraKcal:150, treatShare:0.15}
};

const TREATS = [
  {name:"Dark chocolate",portion:"4 squares (20g)",calories:110},
  {name:"Ice cream",portion:"1 small scoop (80ml)",calories:150},
  {name:"Masala chips",portion:"small pack (30g)",calories:160},
  {name:"Samosa",portion:"1 medium",calories:180},
  {name:"Gulab jamun",portion:"1 piece",calories:150},
  {name:"Cookies",portion:"2 pieces",calories:160},
  {name:"Brownie",portion:"half a café brownie",calories:200},
  {name:"Sweet chai / cold coffee",portion:"1 cup with sugar",calories:120},
  {name:"Pizza",portion:"1 slice",calories:280},
  {name:"Burger",portion:"half a regular burger",calories:300},
  {name:"French fries",portion:"small portion (70g)",calories:210},
  {name:"Cake / pastry",portion:"1 small slice",calories:250}
];

function phaseFor(day, length){
  const ov = length - 14;
  if (day <= 5) return "menstrual";
  if (day >= ov - 1 && day <= ov + 1) return "ovulation";
  if (day > ov + 1) return "luteal";
  return "follicular";
}
function regionForState(state){
  if (!state) return {region: DATA.regions[0], stateName: ""};
  for (const r of DATA.regions) if (r.states.includes(state)) return {region: r, stateName: state};
  throw new Error("State not recognised: " + state);
}
/* Exact quantities for every dish, scaled by goal. Paratha and other
   oil-fried breads/snacks are labelled occasional / treat-leaning — they
   are NOT presented as healthy staples — with a healthier swap and a
   frequency limit. Quantities are home measures: pieces, grams (raw
   flour/rice where stated), cups/katori cooked, tsp oil/ghee total. */
function cfPortion(dishName, goal, slot){
  const n = (" " + String(dishName||"").toLowerCase() + " ");
  const g = goal === "lose" ? 0 : goal === "gain" ? 2 : 1; // index lose/maintain/gain
  const pick = a => a[g];
  const veg = pick(["vegetables/salad 200g (half plate)","vegetables/salad 150-200g","vegetables/salad 150g"]);
  const dal = pick(["dal/protein 1.5 katori (300ml cooked)","dal/protein 1.5 katori (300ml cooked)","dal/protein 2 katori (400ml cooked)"]);
  let quantity, label = "", swap = "";
  const has = re => re.test(n);
  if (has(/paratha|parantha|thepla|thalipeeth/)){
    label = "⚠️ Occasional, treat-leaning — paratha is fried in oil/ghee, so it is not a healthy daily staple. Keep to max 1-2 times/week and count it against your treat budget, not as a health food.";
    swap = "Healthier swap most days: dry-roti (no oil) with the same filling, moong-dal chilla (1 tsp oil), or sattu/methi roti roasted dry.";
    quantity = pick([
      "1 small paratha only (60g flour dough, max 1 tsp oil/ghee total for cooking) + curd/soya curd 100g + " + veg,
      "1 medium paratha (80g flour dough, max 1.5 tsp oil/ghee total) + curd/soya curd 100g + " + veg,
      "2 small parathas (60g flour dough each, max 2 tsp oil/ghee total) + curd/soya curd 150g + " + veg]);
  } else if (has(/puri|poori|bhatura|kachori|samosa|pakora|pakoda|vada|bonda|fritter|luchi|kachuri|nimki|mathri|chakli|murukku|farsan|namkeen|bhujia|sev\b|chivda|mixture/)){
    label = "⚠️ Occasional, treat-leaning — deep-fried. Max 1-2 times/week, inside your treat budget, not a daily staple.";
    swap = "Healthier swap most days: roasted chana/makhana 30g, sprout chaat 1 katori (150g), or air-fried/baked version with 1 tsp oil.";
    quantity = pick([
      "2 small pieces (about 60g total) + " + dal + " + " + veg,
      "3 small pieces (about 90g total) + " + dal + " + " + veg,
      "4 small pieces (about 120g total) + " + dal + " + " + veg]);
  } else if (has(/biryani|pulao|pulav|tehri|fried rice|hakka|noodles|chowmein|thukpa|maggi/)){
    label = "🍚 Rice/noodle dish — tasty and filling, but easy to overeat; the measured portion below is the point. Oil in cooking: max 1 tsp per person.";
    swap = "Lighter swap: half rice + half millets/cauliflower rice, double vegetables, raita instead of extra oil/ghee.";
    quantity = pick([
      "1 cup cooked (150g; 50g raw rice) + raita/curd 100g + " + veg,
      "1.5 cups cooked (225g; 75g raw rice) + raita/curd 100g + " + veg,
      "2 cups cooked (300g; 100g raw rice) + raita/curd 150g + " + veg]);
  } else if (has(/khichdi|khichuri|pongal|bisi bele|dalia|daliya|upma|poha|chura|aval|beaten rice|porridge|kanji|gruel|lapsi|dal bati|baati|bafla|litti|chokha/)){
    quantity = pick([
      "1 katori cooked (200g; about 50g raw grain+dal) + 1 tsp ghee/oil max + " + veg + " + curd/soya curd 100g",
      "1.5 katori cooked (300g; about 75g raw grain+dal) + 1 tsp ghee/oil max + " + veg + " + curd/soya curd 100g",
      "2 katori cooked (400g; about 100g raw grain+dal) + 2 tsp ghee/oil + " + veg + " + curd/soya curd 150g"]);
    if (has(/litti|baati|bafla/)) quantity = pick([
      "2 small pieces (50g flour dough each, baked, max 1 tsp ghee total — do not dip in ghee) + " + dal + " + chokha/sabzi 150g",
      "2 medium pieces (60g flour dough each, baked, max 1.5 tsp ghee total) + " + dal + " + chokha/sabzi 150g",
      "3 medium pieces (60g flour dough each, baked, max 2 tsp ghee total) + " + dal + " + chokha/sabzi 150g"]);
  } else if (has(/idli|idly/)){
    quantity = pick(["2 idli (about 80g) + sambar 1.5 katori (300ml) + chutney 2 tbsp (30g)",
      "3 idli (about 120g) + sambar 1.5 katori (300ml) + chutney 2 tbsp (30g)",
      "4 idli (about 160g) + sambar 2 katori (400ml) + chutney 3 tbsp (45g)"]);
  } else if (has(/dosa|dosai|dose|pesarattu|chilla|cheela|uttapam|appam|puttu|paniyaram|paddu|akki rotti|rotti\b/)){
    quantity = pick(["1 large or 2 small (about 80g batter; max 1 tsp oil total) + sambar/dal 1.5 katori (300ml) + chutney 2 tbsp (30g) + " + veg,
      "2 medium (about 120g batter; max 1.5 tsp oil total) + sambar/dal 1.5 katori (300ml) + chutney 2 tbsp (30g) + " + veg,
      "2 large or 3 medium (about 160g batter; max 2 tsp oil total) + sambar/dal 2 katori (400ml) + chutney 3 tbsp (45g) + " + veg]);
    if (has(/puttu/)) quantity = pick(["1 cup puttu (150g cooked; 60g raw rice flour) + kadala/dal 1.5 katori (300ml) + banana 1 small",
      "1.5 cups puttu (225g cooked; 90g raw rice flour) + kadala/dal 1.5 katori (300ml) + banana 1 medium",
      "2 cups puttu (300g cooked; 120g raw rice flour) + kadala/dal 2 katori (400ml) + banana 1 medium"]);
  } else if (has(/roti|chapati|phulka|bhakri|mudde|pav\b|bread|naan|kulcha|missi|makki|bajra roti|jowar/)){
    const main = slot === "lunch" || slot === "dinner";
    quantity = main ? pick([
      "2 small roti/bhakri (30g flour each, 60g total, dry-roasted, no ghee/oil on top) + " + dal + " + sabzi 200g + salad 100g",
      "2-3 roti/bhakri (30g flour each, 60-90g total, max 1 tsp ghee/oil total if used) + " + dal + " + sabzi 200g + salad 100g",
      "3-4 roti/bhakri (30g flour each, 90-120g total, 1-2 tsp ghee/oil) + " + dal + " + sabzi 200g + salad 100g"])
    : pick([
      "1-2 small roti (30g flour each, dry-roasted, no ghee) + sabzi/dal 1 katori (200g) + " + veg,
      "2 roti (30g flour each, max 1 tsp ghee/oil total) + sabzi/dal 1 katori (200g) + " + veg,
      "3 roti (30g flour each, 1-2 tsp ghee/oil) + sabzi/dal 1.5 katori (300g) + " + veg]);
    if (has(/mudde/)) quantity = pick(["1 ragi mudde (about 150g cooked; 50g ragi flour) + sambar/dal 1.5 katori (300ml) + palya/sabzi 200g",
      "1 large ragi mudde (about 200g cooked; 70g ragi flour) + sambar/dal 1.5 katori (300ml) + palya/sabzi 200g",
      "2 small ragi mudde (about 300g cooked; 100g ragi flour) + sambar/dal 2 katori (400ml) + palya/sabzi 200g"]);
  } else if (has(/rice|bhaat|chawal|annam|sadam|pakhala|curd rice|lemon rice|tamarind rice|jeera rice/)){
    quantity = pick([
      "1 cup cooked rice (150g; 50g raw) + " + dal + " + sabzi 200g + salad 100g, oil in cooking max 1 tsp",
      "1.5 cups cooked rice (225g; 75g raw) + " + dal + " + sabzi 200g + salad 100g, oil in cooking max 1 tsp",
      "2 cups cooked rice (300g; 100g raw) + " + dal + " + sabzi 200g + salad 100g, oil in cooking 1-2 tsp"]);
  } else if (slot === "snack" || has(/chaat|sundal|usal|makhana|chana|peanut|sprout|fruit|banana|guava|papaya|ladoo|laddu|barfi|halwa|payasam|kheer|doi|sweet|jalebi|mithai/)){
    quantity = pick([
      "1 small katori (100-120g) or roasted chana/makhana/peanuts 30g (small handful) + fruit 1 medium (150g); no extra oil/sugar",
      "1 katori (150g) or roasted chana/makhana/peanuts 30-40g + fruit 1 medium (150g)",
      "1.5 katori (200g) or nuts/peanuts 40g + fruit 1 medium (150g) + milk/soya milk 200ml"]);
    if (has(/ladoo|laddu|barfi|halwa|payasam|kheer|jalebi|mithai|sweet/)){
      label = "🍬 Sweet/treat — planned inside your treat budget, not a health snack. Max 1 small piece on treat days.";
      quantity = pick(["1 small piece (30g) or half katori (100ml), inside today's treat budget",
        "1 piece (40g) or half katori (100ml), inside today's treat budget",
        "1-2 small pieces (40-60g) or 1 small katori (150ml), inside today's treat budget"]);
    }
  } else {
    // Dal / curry / sabzi / stew / soup-led dish.
    quantity = pick([
      "1.5 katori (300g cooked; max 1 tsp oil/ghee in cooking) + cereal: 2 small roti (60g flour) OR 1 cup cooked rice (150g) + " + veg,
      "1.5-2 katori (300-400g cooked; max 1 tsp oil/ghee) + cereal: 2-3 roti (60-90g flour) OR 1.5 cups cooked rice (225g) + " + veg,
      "2 katori (400g cooked; 1-2 tsp oil/ghee) + cereal: 3-4 roti (90-120g flour) OR 2 cups cooked rice (300g) + " + veg]);
  }
  return {quantity, label, swap};
}
if (typeof window !== "undefined") window.cfPortion = cfPortion;

function portionGuide(goal){
  if (goal === "lose") return "Lose: keep the dish, shrink the cereal (rice/roti/bread) by about one-third, double the vegetables/salad, keep dal/protein full, oil/ghee measured (1 tsp per dish). You should still leave the table full.";
  if (goal === "gain") return "Gain: keep the dish, add one extra cereal portion plus 1 tsp ghee/oil or a handful of peanuts/coconut, and finish the protein. Add a milk/soya-milk or peanut-butter snack if appetite is low — gain slowly, mostly muscle with strength training.";
  return "Maintain: standard home portions — cereal about 1/4 of the plate, protein/dal 1/4, vegetables/salad 1/2 (ICMR-NIN My Plate proportions), oil measured.";
}
function cycleNote(phase, r){
  if (phase === "menstrual") return "Period days: add a local iron food (" + r.ironFoods.join(", ") + ") with lemon/amla/citrus for absorption; keep tea/coffee 1-2 hours away from iron-rich meals.";
  if (phase === "luteal") return "Luteal: complex carbs + calcium/magnesium (curd/milk or fortified soya, banana, nuts/seeds, whole grains) steady cravings; your planned treat is already in today's budget.";
  if (phase === "follicular") return "Follicular: energy is rising — fermented foods (curd, idli/dosa batter, pakhala, kanji) and protein-first breakfasts build the habit now.";
  return "Ovulation: appetite often dips — keep meals fresh and protein-anchored, hydrate well, do not force extra food.";
}
function validate(inp){
  const bad = (cond, msg) => { if (cond) throw new Error(msg); };
  bad(inp.age < 18 || inp.age > 80, "Age must be between 18 and 80 (this tool is for adults).");
  bad(inp.heightCm < 120 || inp.heightCm > 220, "Height must be between 120 and 220 cm.");
  bad(inp.currentKg < 35 || inp.currentKg > 300, "Current weight must be between 35 and 300 kg.");
  bad(inp.goalKg < 35 || inp.goalKg > 300, "Goal weight must be between 35 and 300 kg.");
  bad(inp.cycleLength < 21 || inp.cycleLength > 40, "Cycle length must be between 21 and 40 days.");
  bad(inp.cycleDay < 1 || inp.cycleDay > inp.cycleLength, "Cycle day must be between 1 and your cycle length.");
  bad(!(inp.activity in ACTIVITY), "Pick an activity level.");
  const bmi = inp.goalKg / Math.pow(inp.heightCm / 100, 2);
  bad(bmi < 18.5, "Goal weight implies a BMI of " + bmi.toFixed(1) + ", below the healthy range (18.5+); please choose a higher goal or talk to a clinician.");
}
const MEAL_NUTRIENTS = {Breakfast:["protein","complex carbs","fibre","B1/B3 niacin","vitamin C fruit"],Lunch:["protein","carbs","iron+folate","vitamin A beta-carotene","vitamin C lemon/salad","potassium"],"Planned snack":["protein/fibre","magnesium","vitamin C fruit","healthy fats"],Dinner:["protein","complex carbs","calcium","omega-3 if flaxseed/fish","vitamin K greens"]};
function dishPool(region, slot, diet, dislikedDishes){
  const lib = (typeof CF_DISHES!=="undefined" && CF_DISHES[region.id]) ? CF_DISHES[region.id][slot] : null;
  if(!lib) return null;
  const disliked = new Set((dislikedDishes || []).map(x => String(x).trim().toLowerCase()).filter(Boolean));
  const ok = d => diet==="non_vegetarian" ? true
    : diet==="eggetarian" ? !d.tags.includes("n")
    : diet==="vegan" ? (d.tags.includes("v") && !/[Den]/.test(d.tags))
    : !/[en]/.test(d.tags); // vegetarian
  const dietPool = lib.filter(ok);
  const pool = dietPool.filter(d => !disliked.has(d.name.toLowerCase()));
  // Never silently re-serve a remembered dislike. Only if the user has
  // disliked every diet-appropriate dish do we fall back to the diet pool,
  // because a plan still has to contain a meal.
  return pool.length ? pool : (dietPool.length ? dietPool : lib);
}
const MEAL_SLOTS = ["breakfast", "lunch", "snack", "dinner"];
/* Dish assignments for the whole week.
 *
 * Why clicking Build used to give the same result: selection was purely
 * deterministic — pool[(cycleDay - 1 + dayOffset) % pool.length] — so the
 * same inputs always landed on the same dishes. `variant` is the explicit
 * rebuild/shuffle counter: each rebuild rotates every slot by a different
 * step, so every meal changes while calories/protein (computed before dish
 * selection) stay identical. `mealSwaps` ("dayIndex:slot" -> count) swaps
 * one meal: it prefers a dish not already used that week; when the pool is
 * exactly the 7 dishes in the chart it exchanges with another day instead,
 * preserving the no-repeat week. Disliked dishes are removed from pools. */
function dishAssignments(inp, region){
  const variant = Math.max(0, Math.floor(+inp.variant || 0));
  const swaps = inp.mealSwaps || {};
  const byDay = Array.from({length:7}, () => ({}));
  for (const slot of MEAL_SLOTS){
    const pool = dishPool(region, slot, inp.diet, inp.dislikedDishes);
    if (!pool || !pool.length) continue;
    // Combinatorial mixing: seeded Fisher-Yates permutation per slot+variant.
    // Pool>=7 => P(n,7) ordered weeks per slot; 4 slots x fruit/veg/treat
    // rotations => effectively no repeat cycle in normal use.
    let seed = (variant * 2654435761 + MEAL_SLOTS.indexOf(slot) * 40503 + inp.cycleDay * 97) >>> 0;
    const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const perm = pool.map((_, i) => i);
    for (let i = perm.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    const idx = Array.from({length:7}, (_, day) => perm[day % perm.length]);
    for (let day = 0; day < 7; day++){
      const count = Math.max(0, Math.floor(+swaps[day + ":" + slot] || 0));
      if (!count || pool.length < 2) continue;
      const used = new Set(idx);
      const unused = [];
      for (let k = 1; k < pool.length; k++){
        const cand = (idx[day] + k) % pool.length;
        if (!used.has(cand)) unused.push(cand);
      }
      if (count <= unused.length){
        idx[day] = unused[count - 1];
      } else {
        // Ran out of unused dishes (or pool is exactly the week's 7):
        // exchange with another day so the week stays repeat-free and
        // every extra swap still changes this meal.
        const other = (day + count - unused.length) % 7;
        if (other !== day) [idx[day], idx[other]] = [idx[other], idx[day]];
      }
    }
    idx.forEach((poolIdx, day) => { byDay[day][slot] = pool[poolIdx]; });
  }
  return byDay;
}
function mealsFor(inp, region, goal, nourishing, protein, carbs, cycleDay, offset, phaseOverride, assigned){
  // Rotate through >=7 authentic regional dishes per slot: a 7-day chart
  // never repeats a dish within a slot (offset = day index). `assigned`
  // carries rebuild/swap/dislike-aware picks from dishAssignments().
  const pickDish = slot => {
    if (assigned && assigned[slot]) return assigned[slot];
    const pool=dishPool(region,slot,inp.diet,inp.dislikedDishes);
    return pool ? pool[(cycleDay - 1 + offset) % pool.length] : null; };
  const pickOld = opts => opts[(cycleDay - 1 + offset) % opts.length];
  const prot = region.protein[inp.diet];
  const phase = phaseOverride || phaseFor(cycleDay, inp.cycleLength);
  const note = cycleNote(phase, region);
  const mk = (name, share, protShare, slot, extra, why) => {
    const dish = pickDish(slot);
    const swap = (dish && inp.diet==="vegan" && dish.tags.includes("d")) ? "Vegan swap: curd/milk/ghee -> soya curd / oil" : "";
    const dishName = dish ? dish.name : pickOld(region[slot]);
    const portion = cfPortion(dishName, goal, slot);
    const items = dish
      ? [dish.name+" ("+dish.native+") — "+dish.ingredients, "⚖️ Quantity ("+goal+"): "+portion.quantity, "Protein: "+prot, "🥦 Veg/fruit combo: "+(((region.vegetables||[])[(offset+(inp.variant||0)*3+MEAL_SLOTS.indexOf(slot))%(region.vegetables||[1]).length]||"seasonal sabzi")+" + "+((region.fruits||[])[(offset+(inp.variant||0))%(region.fruits||[1]).length]||"fruit"))].concat(portion.label?[portion.label]:[]).concat(portion.swap?[portion.swap]:[]).concat(extra?[extra]:[]).concat(swap?[swap]:[])
      : [dishName, "⚖️ Quantity ("+goal+"): "+portion.quantity, "Protein: "+prot, "🥦 Veg/fruit combo: "+(((region.vegetables||[])[(offset+(inp.variant||0)*3+MEAL_SLOTS.indexOf(slot))%(region.vegetables||[1]).length]||"seasonal sabzi")+" + "+((region.fruits||[])[(offset+(inp.variant||0))%(region.fruits||[1]).length]||"fruit"))].concat(portion.label?[portion.label]:[]).concat(portion.swap?[portion.swap]:[]).concat(extra?[extra]:[]);
    return {name, slot, calories: Math.round(nourishing*share/10)*10, proteinG: Math.floor(protein*protShare/100),
      carbsG: Math.floor(carbs*protShare/100),
      nutrients: dish ? dish.nutrients.split(", ").concat(MEAL_NUTRIENTS[name]||[]) : (MEAL_NUTRIENTS[name]||[]),
      dish, items, why, quantity: portion.quantity, healthLabel: portion.label, healthierSwap: portion.swap, portionGuide: portionGuide(goal), cycleNote: note};
  };
  return [mk("Breakfast",.27,30,"breakfast","Tea/coffee with little or no sugar","Local breakfast + protein first."),
   mk("Lunch",.35,35,"lunch","Salad/vegetables half the plate","Biggest meal, your region's kitchen."),
   mk("Planned snack",.13,10,"snack","","Planned snack prevents evening binge."),
   mk("Dinner",.25,25,"dinner","","Lighter, protein-anchored.")];
}
function buildPlan(inp){
  validate(inp);
  const bmr = 10 * inp.currentKg + 6.25 * inp.heightCm - 5 * inp.age - 161; // Mifflin–St Jeor, women
  const tdee = bmr * ACTIVITY[inp.activity];
  const phase = phaseFor(inp.cycleDay, inp.cycleLength);
  const guide = GUIDES[phase];
  const delta = inp.goalKg - inp.currentKg;
  const warnings = [];
  let weekly = 0;
  if (delta < -0.5){
    weekly = -0.5;
    if (inp.weeksToGoal > 0){
      weekly = Math.max(delta / inp.weeksToGoal, -0.5);
      if (delta / inp.weeksToGoal < -0.5) warnings.push("Your timeline implied faster loss than 0.5 kg/week, so the pace was capped for safety and sustainability.");
    }
  } else if (delta > 0.5){
    weekly = 0.25;
    if (inp.weeksToGoal > 0) weekly = Math.min(delta / inp.weeksToGoal, 0.25);
  }
  let target = tdee + weekly * 7700 / 7 + guide.extraKcal;
  if (target < 1400){
    target = 1400;
    warnings.push("Calories were raised to the 1400 kcal safety floor; weight change will be slower than the headline pace. Do not eat below this without clinical supervision.");
    weekly = (target - guide.extraKcal - tdee) * 7 / 7700;
  }
  const targetInt = Math.round(target / 10) * 10;
  const treat = Math.round(targetInt * guide.treatShare / 10) * 10;
  let protein = Math.round(1.6 * Math.min(inp.currentKg, inp.goalKg + 10));
  if (protein < 75) protein = 75;
  const fat = Math.round(targetInt * 0.28 / 9);
  let carbs = Math.floor((targetInt - protein * 4 - fat * 9) / 4);
  if (carbs < 100) carbs = 100;
  let fibre = Math.floor(targetInt / 1000) * 14;
  if (fibre < 30) fibre = 30;
  const weeks = weekly !== 0 ? Math.ceil(Math.abs(delta / weekly)) : 0;
  const {region, stateName} = regionForState(inp.state);
  const goal = delta < -0.5 ? "lose" : (delta > 0.5 ? "gain" : "maintain");
  const bmi = inp.currentKg / Math.pow(inp.heightCm / 100, 2);
  let bmiCat = "healthy (Indian/Asian range 18.5-22.9)";
  if (bmi < 18.5){ bmiCat = "underweight (<18.5)"; warnings.push("Your current BMI is below 18.5. Please talk to a doctor or dietitian about healthy weight gain and rule out medical causes before following a calorie plan."); }
  else if (bmi >= 27.5) bmiCat = "obese by Indian/Asian cut-off (27.5+)";
  else if (bmi >= 23) bmiCat = "overweight by Indian/Asian cut-off (23-27.4)";
  if (inp.waistCm > 80) warnings.push("Waist above 80 cm in women is linked to higher metabolic risk in ICMR-NIN guidance — worth discussing at your next health check, whatever the scale says.");
  if (goal === "gain" && bmi >= 23) warnings.push("You chose a higher goal weight while already above the Indian healthy BMI range. This plan follows your goal, but consider discussing muscle-focused gain with a clinician or dietitian.");

  const nourishing = targetInt - treat;
  const variant = Math.max(0, Math.floor(+inp.variant || 0));
  const dislikedDishes = [...new Set((inp.dislikedDishes || []).map(x => String(x).trim()).filter(Boolean))];
  const mealSwaps = inp.mealSwaps || {};
  const assignments = dishAssignments({...inp, variant, dislikedDishes, mealSwaps}, region);
  const FOCUS = {menstrual:["Iron+vitamin C dal/saag+lemon","Omega-3+magnesium flaxseed/banana","Vitamin A carrot/pumpkin/greens","B12+protein curd/egg/soya","Folate greens+pulses","Calcium ragi/curd/til","Vitamin C guava/citrus+iron"],follicular:["Protein+fermented curd/idli","Fibre sprouts+fruit","Vitamin A greens+carrot","Omega-3 flaxseed","Niacin B3 peanuts+grains","Iron+lemon dal","Calcium curd/ragi"],ovulation:["Antioxidant fruit","Greens+vitamin C","Omega-3 fish/flaxseed","Folate pulses+greens","Vitamin E nuts/seeds","Potassium banana/coconut water","Protein every meal"],luteal:["Magnesium banana+nuts","Calcium curd/soya","Complex carbs millets","B6 chickpeas+banana","Omega-3 flaxseed/walnuts","Iron+vitamin C","Planned treat+protein dinner"]};
  const weekPlan = Array.from({length:7},(_,i)=>{ const cd=(inp.cycleDay-1+i)%inp.cycleLength+1; const ph=phaseFor(cd,inp.cycleLength);
    return {day:i+1,cycleDay:cd,phase:ph,meals:mealsFor(inp,region,goal,nourishing,protein,carbs,inp.cycleDay,i,ph,assignments[i]),fruit:(region.fruits||[])[(i+variant*2)%(region.fruits||[1]).length]||"",nutrientFocus:FOCUS[ph][(i+variant)%7]}; });
  const meals = weekPlan[0].meals; // today == day 1 of the chart, swaps included
  const catalogue = region.treats.concat(TREATS);
  const matched = [], rest = [];
  for (const t of catalogue){
    if (t.calories > treat) continue;
    const hit = (inp.cravings || []).some(c => c.trim() && t.name.toLowerCase().includes(c.trim().toLowerCase()));
    (hit ? matched : rest).push(t);
  }
  const scale = targetInt / 2000, round5 = v => Math.round(v * scale / 5) * 5;
  return {
    phase, guide, cycleDay: inp.cycleDay, cycleLength: inp.cycleLength, bmr: Math.round(bmr), tdee: Math.round(tdee),
    targetCalories: targetInt, nourishingCalories: nourishing,
    treatCalories: treat, treatSharePct: Math.round(guide.treatShare * 100),
    macros: {proteinG: protein, carbsG: carbs, fatG: fat, fibreG: fibre},
    weeklyChangeKg: Math.round(weekly * 100) / 100, weeksToGoal: weeks,
    meals, variant, dislikedDishes, mealSwaps,
    treatOptions: matched.concat(rest.slice(variant % Math.max(1,rest.length)).concat(rest.slice(0, variant % Math.max(1,rest.length)))).slice(0, 6),
    goal, state: stateName, region: region.name, staples: region.staples, ironFoods: region.ironFoods, regionFoods: region, weekPlan, nutrients: NUTRIENTS, pcosGuide: inp.pcos ? PCOS : null,
    currentBmi: Math.round(bmi * 10) / 10, bmiCategory: bmiCat,
    india: {
      ironMg: 29, calciumMg: 1000, saltMaxG: 5,
      sugarMaxG: Math.floor(targetInt * 5 / 100 / 4), oilG: Math.round(27 * scale),
      myPlate: {cereals: round5(250), pulses: round5(85), milkMl: round5(300), vegetables: round5(400), fruits: round5(100), nutsSeeds: round5(35)},
      populationNote: "NFHS-5 (2019-21): 57% of Indian women aged 15-49 were anaemic and 24% were overweight or obese, while underweight persists — India carries under- and over-nutrition together. That is why every plan here protects iron, protein and calcium at any calorie level.",
      cerealPulse: "ICMR-NIN: combine cereals and pulses about 3:1 (raw weight) for complete protein; milk/curd or soya improves it further. Vegetarian plans here follow that pattern with local dals."
    },
    hungerGuards: [guide.hungerTip,
      "Protein at every meal + fibre 30g+/day (ICMR-NIN range for Indians): the two strongest levers against hunger.",
      "Fill half the plate with vegetables/salad — volume stretches the stomach with few calories.",
      "Sleep 7-9h: one short night raises ghrelin (hunger hormone) and next-day cravings.",
      "Eat the treat sitting down, slowly, after a protein-rich meal — planned, not snatched.",
      "If you are genuinely hungry, eat 150-200 kcal of protein/fibre food. One snack never ruins a week; quitting does."],
    warnings, disclaimer: DISCLAIMER,
    coachNote: guide.headline + ". " + guide.what + " Today: " + nourishing +
      " kcal of nourishing food plus " + treat + " kcal of guilt-free treats you actually enjoy — planned, not earned, not punished. " + guide.hungerTip
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = {buildPlan, phaseFor, DATA, dishPool, dishAssignments, cfPortion};

if (typeof document !== "undefined"){
  const f = document.getElementById("f"), out = document.getElementById("out"),
        err = document.getElementById("err"), btn = document.getElementById("btn");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const sel = document.getElementById("state");
  DATA.states.forEach(st => { const o = document.createElement("option"); o.value = st; o.textContent = st; sel.appendChild(o); });
  const regionsEl = document.getElementById("regions");
  regionsEl.innerHTML = DATA.regions.map(r =>
    `<div class="meal"><h3>${esc(r.name)}</h3><p class="muted">${esc(r.states.join(", "))}</p>
     <p>${r.staples.map(s => '<span class="chip">' + esc(s) + "</span>").join("")}</p>
     <p class="muted">Local iron foods: ${esc(r.ironFoods.join(", "))}</p></div>`).join("");
  /* Rebuild / swap / dislike state. Dislikes are remembered on this device
     only (localStorage) and removed from every future plan's dish pools. */
  const loadDislikes = () => { try { const v = JSON.parse(localStorage.getItem("cf-disliked-dishes") || "[]");
    return Array.isArray(v) ? v.filter(x => typeof x === "string") : []; } catch (e) { return []; } };
  let dislikedDishes = loadDislikes();
  let lastInput = null, lastSignature = "", planVariant = 0, mealSwaps = {};
  const saveDislikes = () => { try { localStorage.setItem("cf-disliked-dishes", JSON.stringify(dislikedDishes)); } catch (e) {} };
  function rebuildPlan(scroll){
    if (!lastInput) return;
    try { render(buildPlan({...lastInput, variant: planVariant, mealSwaps, dislikedDishes}), scroll); }
    catch (ex) { err.textContent = ex.message; err.style.display = "block"; }
  }
  document.addEventListener("click", e => {
    const el = e.target.closest && e.target.closest("[data-plan-action]");
    if (!el || !lastInput) return;
    const action = el.dataset.planAction, day = +el.dataset.day || 0, slot = el.dataset.slot || "";
    if (action === "rebuild"){ planVariant++; mealSwaps = {}; }
    else if (action === "swap"){ const k = day + ":" + slot; mealSwaps[k] = (mealSwaps[k] || 0) + 1; }
    else if (action === "dislike"){
      const dish = el.dataset.dish || "";
      if (dish && !dislikedDishes.some(x => x.toLowerCase() === dish.toLowerCase())){
        dislikedDishes.push(dish); saveDislikes();
      }
      mealSwaps = {};
    } else if (action === "undislike"){
      const dish = (el.dataset.dish || "").toLowerCase();
      dislikedDishes = dislikedDishes.filter(x => x.toLowerCase() !== dish); saveDislikes(); mealSwaps = {};
    } else if (action === "clear-dislikes"){ dislikedDishes = []; saveDislikes(); mealSwaps = {}; }
    else return;
    rebuildPlan(false);
  });
  f.addEventListener("submit", e => {
    e.preventDefault(); err.style.display = "none"; btn.disabled = true; btn.textContent = "Planning…";
    const d = new FormData(f);
    try {
      const input = {
        age: +d.get("age"), heightCm: +d.get("height_cm"),
        currentKg: +d.get("current_weight_kg"), goalKg: +d.get("goal_weight_kg"),
        activity: d.get("activity"), cycleDay: +d.get("cycle_day"),
        cycleLength: +d.get("cycle_length"), diet: d.get("diet"), state: d.get("state"),
        waistCm: +d.get("waist_cm") || 0,
        pcos: !!d.get("pcos"), cravings: d.get("cravings").split(",").map(s => s.trim()).filter(Boolean)
      };
      const signature = JSON.stringify(input);
      if (signature === lastSignature){
        // Same details again = "I don't like these meals": shuffle instead of
        // deterministically serving the identical plan (the old behaviour).
        planVariant++; mealSwaps = {};
      } else { planVariant = 0; mealSwaps = {}; }
      lastInput = input; lastSignature = signature;
      rebuildPlan(true);
    } catch (ex) { err.textContent = ex.message; err.style.display = "block"; }
    btn.disabled = false; btn.textContent = "Build my plan ✨";
  });
  const MEAL_ICON = {Breakfast:"🌅", Lunch:"🍛", Snack:"🍎", "Planned snack":"🍎", Dinner:"🌙"};
  const mealActions = (m, day) => m.dish ? `<div class="meal-actions">
      <button type="button" class="mini" data-plan-action="swap" data-day="${day}" data-slot="${esc(m.slot||"")}">🔀 Swap this meal</button>
      <button type="button" class="mini dislike" data-plan-action="dislike" data-day="${day}" data-slot="${esc(m.slot||"")}" data-dish="${esc(m.dish.name)}">👎 Don't like — never show</button></div>` : "";
  const rebuildRow = p => `<div class="rebuild-row">
      <button type="button" class="secondary" data-plan-action="rebuild" style="margin:0">🔀 Rebuild / shuffle plan</button>
      <span class="muted">Different meals, same ${p.targetCalories} kcal &amp; ${p.macros.proteinG}g protein${p.variant ? " · shuffle #" + p.variant : ""}. Don't like a dish? Tap 👎 on it — remembered on this device.</span></div>
    ${p.dislikedDishes && p.dislikedDishes.length ? `<p class="muted">🚫 Never showing: ${p.dislikedDishes.map(dish =>
      `<span class="chip">${esc(dish)} <button type="button" class="chip-x" data-plan-action="undislike" data-dish="${esc(dish)}" aria-label="Show ${esc(dish)} again">✕</button></span>`).join("")}
      <button type="button" class="mini" data-plan-action="clear-dislikes">Clear all</button></p>` : ""}`;
  const mealCard = (m, goal, day) => `<div class="meal"><h3><span>${MEAL_ICON[m.name]||"🍽️"} ${esc(m.name)}</span><span class="kcal">${m.calories} kcal · ${m.proteinG}g protein</span></h3>
      <ul>${m.items.map(i => "<li>" + esc(i) + "</li>").join("")}</ul>
      ${m.dish?`<p class="muted">👩‍🍳 <b>${esc(m.dish.name)} · ${esc(m.dish.native)}</b> — ${esc(m.dish.how)}. Gives you: ${esc(m.dish.nutrients)}.</p>`:""}
      <div class="qty"><b>⚖️ Quantity (${esc(goal)}):</b> ${esc(m.quantity||"")}</div>
      ${typeof cfVitCNudge === "function" ? cfVitCNudge(m) : ""}
      ${m.healthLabel?`<div class="warn">${esc(m.healthLabel)}${m.healthierSwap?"<br>"+esc(m.healthierSwap):""}</div>`:""}
      <details class="more"><summary>Why this meal? nutrients · portions · cycle</summary>
      <p class="muted">${esc(m.why)}</p>
      <p class="muted">🧬 ${esc((m.nutrients||[]).join(" · "))} · ${m.carbsG}g carbs</p>
      <p class="muted">🍽️ ${esc(m.portionGuide)}</p><p class="muted">🌸 ${esc(m.cycleNote)}</p></details>${mealActions(m, day || 0)}</div>`;
  function render(p, scroll){
    const g = p.guide;
    const pace = p.weeklyChangeKg === 0 ? "maintenance" :
      (p.weeklyChangeKg < 0 ? "losing ~" + Math.abs(p.weeklyChangeKg) + " kg/week" : "gaining ~" + p.weeklyChangeKg + " kg/week");
    const cyclePct = Math.min(100, Math.round(p.cycleDay / p.cycleLength * 100));
    const phases = ["menstrual","follicular","ovulation","luteal"];
    /* ---- TODAY: headline numbers, progress, today's meals, treats ---- */
    out.innerHTML = `
    <p class="muted" style="text-transform:capitalize;margin:0">🌸 ${esc(p.phase)} phase · ${esc(g.headline)} · goal: ${esc(p.goal)} · ${esc(p.region)} food</p>
    <div class="cycle-progress" role="img" aria-label="Cycle day ${p.cycleDay} of ${p.cycleLength}, ${esc(p.phase)} phase">
      <div class="track"><div class="fill" style="width:${cyclePct}%"></div></div>
      <div class="phase-row"><span>Day <b>${p.cycleDay}</b> of ${p.cycleLength}</span>${phases.map(ph=>ph===p.phase?`<b>${ph}</b>`:`<span>${ph}</span>`).join("")}</div></div>
    <div class="big">${p.targetCalories} kcal <span style="font-size:16px;color:var(--muted)">today · ${pace}${p.weeksToGoal ? " · ~" + p.weeksToGoal + " weeks to goal" : ""}</span></div>
    <div class="bar"><div class="n" style="width:${100 - p.treatSharePct}%"></div><div class="t" style="width:${p.treatSharePct}%"></div></div>
    <div class="legend"><span>🥗 <b>${p.nourishingCalories} kcal</b> nourishing</span><span>🍫 <b>${p.treatCalories} kcal</b> guilt-free treats (${p.treatSharePct}%) — planned in, not cheating</span></div>
    <div class="grid">
      <div class="stat"><b>${p.macros.proteinG}g</b>protein</div><div class="stat"><b>${p.macros.carbsG}g</b>carbs</div>
      <div class="stat"><b>${p.macros.fatG}g</b>fat</div><div class="stat"><b>${p.macros.fibreG}g</b>fibre</div>
      <div class="stat"><b>${p.tdee}</b>TDEE kcal</div><div class="stat"><b>${p.bmr}</b>BMR kcal</div></div>
    <div class="note">💬 ${esc(p.coachNote)}</div>
    ${p.warnings.map(w => '<div class="warn">⚠️ ' + esc(w) + "</div>").join("")}
    <h2 style="margin-top:22px">Today's meals 🍽️</h2>
    ${rebuildRow(p)}
    ${p.meals.map(m => mealCard(m, p.goal, 0)).join("")}
    <h2 style="margin-top:22px">Pick your treat 🍫 <span class="muted" style="font-size:15px">fits ${p.treatCalories} kcal</span></h2>
    ${p.treatOptions.length ? p.treatOptions.map(t => `<div class="treat"><span>${esc(t.name)} — ${esc(t.portion)}</span><b>${t.calories} kcal</b></div>`).join("") : '<p class="muted">Any small treat you love, within the allowance above.</p>'}
    <div class="goto-row"><button class="secondary" data-goto="week">See my 7-day chart 📅</button>
    <button class="secondary" data-goto="explore">Explore foods &amp; nutrients 🍛</button></div>`;
    /* ---- 7-DAY: day cards, compact, details on tap ---- */
    const weekEl = document.getElementById("week-out");
    if (weekEl) weekEl.innerHTML = `
    <h2>Your 7-day chart 📅 <span class="muted" style="font-size:15px">${esc(p.region)} · no dish repeats</span></h2>
    <p class="muted">Same calories every day (${p.targetCalories} kcal = ${p.nourishingCalories} nourishing + ${p.treatCalories} treats). Tap a meal for exact quantity &amp; nutrients — swap or 👎 any meal you don't like.</p>
    ${rebuildRow(p)}
    <div class="week-grid">
    ${p.weekPlan.map(d=>`<div class="day${d.day===1?" today-day":""}"><h3>${d.day===1?"🌸 Today":"Day "+d.day} <span class="muted" style="font-size:14px">· cycle day ${d.cycleDay} · ${esc(d.phase)}</span></h3>
      <p class="muted" style="margin:4px 0">🍎 Fruit: ${esc(d.fruit)} · 🎯 ${esc(d.nutrientFocus)}</p>
      ${d.meals.map(m=>`<details class="more"><summary>${MEAL_ICON[m.name]||"🍽️"} ${esc(m.name)} — ${esc(m.items[0])} <span class="muted">(${m.calories} kcal)</span></summary>
        ${m.dish?`<p class="muted">👩‍🍳 <b>${esc(m.dish.name)} · ${esc(m.dish.native)}</b> — ${esc(m.dish.how)} · gives: ${esc(m.dish.nutrients)}</p>`:""}
        <div class="qty"><b>⚖️ Quantity:</b> ${esc(m.quantity||"")}</div>
        ${typeof cfVitCNudge === "function" ? cfVitCNudge(m) : ""}
        ${m.healthLabel?`<p class="muted">${esc(m.healthLabel)} ${esc(m.healthierSwap||"")}</p>`:""}
        <p class="muted">${m.proteinG}g protein · ${m.carbsG}g carbs · ${esc(m.nutrients.join(" · "))}</p>${mealActions(m, d.day - 1)}</details>`).join("")}
      </div>`).join("")}
    </div>`;
    /* ---- EXPLORE: phase focus, region, nutrients, reference, PCOD ---- */
    const exploreEl = document.getElementById("explore-out");
    if (exploreEl) exploreEl.innerHTML = `
    <h2>Focus this phase 🌸 <span class="muted" style="font-size:15px;text-transform:capitalize">${esc(p.phase)}</span></h2>
    <p>${g.focus.map(n => '<span class="chip">' + esc(n) + "</span>").join("")}</p>
    <p class="muted">Eat more: ${g.eatMore.map(esc).join(" · ")}</p>
    <p class="muted">Local staples: ${esc(p.staples.join(", "))}. Local iron foods: ${esc(p.ironFoods.join(", "))}.</p>
    <details class="more"><summary>🥬 Everything from your region (${esc(p.region)})</summary>
    ${["fruits","vegetables","greens","pulses","grains","nutsSeeds","fermented"].map(k=>p.regionFoods[k]?`<p><b style="text-transform:capitalize">${k.replace("nutsSeeds","nuts & seeds")}:</b> ${p.regionFoods[k].map(x=>'<span class="chip">'+esc(x)+"</span>").join("")}</p>`:"").join("")}</details>
    <details class="more"><summary>🧬 Nutrients from food (women) — vitamins, omega-3, retinol, niacin…</summary>
    ${p.nutrients.map(n=>`<div class="treat"><span><b>${esc(n[0])}</b> · RDA ${esc(n[1])}<br><span class="muted">${esc(n[2])} — ${esc(n[3])}</span></span></div>`).join("")}</details>
    <details class="more"><summary>🇮🇳 Indian reference values (ICMR-NIN)</summary>
    <p class="muted">BMI ${p.currentBmi} — ${esc(p.bmiCategory)}. Iron RDA ${p.india.ironMg}mg · calcium ${p.india.calciumMg}mg · salt ≤${p.india.saltMaxG}g · added sugar ≤${p.india.sugarMaxG}g · cooking oil ~${p.india.oilG}g today.</p>
    <p class="muted">My Plate for your day (raw weights): cereals/millets ${p.india.myPlate.cereals}g · pulses ${p.india.myPlate.pulses}g · milk/curd ${p.india.myPlate.milkMl}ml · vegetables/greens ${p.india.myPlate.vegetables}g · fruit ${p.india.myPlate.fruits}g · nuts/seeds ${p.india.myPlate.nutsSeeds}g.</p>
    <p class="muted">${esc(p.india.populationNote)}</p><p class="muted">${esc(p.india.cerealPulse)}</p></details>
    ${p.pcosGuide?`<details class="more" open><summary>🌸 ${esc(p.pcosGuide.headline)}</summary><p><b>Plate:</b> ${p.pcosGuide.plate.map(esc).join(" · ")}</p><p><b>Favour:</b> ${p.pcosGuide.favour.map(esc).join(" · ")}</p><p><b>Limit, not ban:</b> ${p.pcosGuide.limit.map(esc).join(" · ")}</p><p><b>Swaps:</b> ${p.pcosGuide.swaps.map(esc).join(" · ")}</p><p class="muted">🏃 ${esc(p.pcosGuide.movement)}</p><p class="muted">${p.pcosGuide.myths.map(esc).join(" ")}</p><div class="warn">${esc(p.pcosGuide.note)}</div></details>`:""}
    <details class="more"><summary>😋 Stay full, not hungry</summary><ul>${p.hungerGuards.map(h => "<li>" + esc(h) + "</li>").join("")}</ul></details>`;
    document.getElementById("disc").textContent = p.disclaimer;
    p.keepTab = scroll === false; // rebuild/swap/dislike must not yank user off 7-day tab
    document.dispatchEvent(new CustomEvent("cf-plan",{detail:p}));
    if (scroll !== false) out.scrollIntoView({behavior: "smooth", block: "start"});
  }

}
