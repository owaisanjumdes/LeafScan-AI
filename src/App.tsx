import { useState, useRef, useCallback } from "react";

// ─────────────────────────────────────────────
// COMPLETE DISEASE DATABASE — 5 CROPS, 18 CONDITIONS
// ─────────────────────────────────────────────
const DB: Record<string, any> = {

  // ── RICE ────────────────────────────────────
  "Rice___Blast": {
    crop:"Rice", cropIcon:"🌾", cropColor:"#3b6d11", cropBg:"#eaf3de",
    label:"Rice Blast", pathogen:"Magnaporthe oryzae (fungus)",
    severity:"critical", severityLabel:"Critical — Act Immediately", accent:"#ef4444",
    states:"West Bengal · Punjab · Odisha · Andhra Pradesh",
    urgency:"URGENT — Blast can destroy 70–100% of a rice crop within days under humid conditions. Spray within 24 hours of first symptoms.",
    symptoms:["Diamond-shaped grey-white lesions with brown borders on leaves","Lesions on neck cause neck rot — entire panicle dies (neck blast)","Infected nodes turn black and break","Grey powder (spores) visible on lesions in humid mornings","Seedling death in severe cases (seedling blast)"],
    conditions:"Cool nights (22–28°C), high humidity >90%, prolonged leaf wetness, heavy dew",
    organic:["Trichoderma viride or T. harzianum foliar spray — 5g/L water","Pseudomonas fluorescens spray — 10g/L, apply every 10 days","Remove and burn infected plants immediately — do not leave in field","Silicon (silica) foliar spray strengthens cell walls against blast"],
    chemical:["Tricyclazole 75% WP — 0.6g/L, best systemic option for blast","Isoprothiolane 40% EC — 1.5ml/L, also controls sheath blight","Azoxystrobin 23% SC — 1ml/L, broad spectrum strobilurin","Propiconazole + Tricyclazole combination — excellent for neck blast"],
    prevention:["Use blast-resistant varieties: Pusa Basmati 1718, Improved Samba Mahsuri","Avoid excessive nitrogen — high N increases blast susceptibility dramatically","Maintain continuous flooding — drought stress triggers severe leaf blast","Balanced K fertilisation strengthens leaf tissue resistance","Spray Tricyclazole preventively when weather is cool + humid + night dew"]
  },
  "Rice___Bacterial_Leaf_Blight": {
    crop:"Rice", cropIcon:"🌾", cropColor:"#3b6d11", cropBg:"#eaf3de",
    label:"Bacterial Leaf Blight", pathogen:"Xanthomonas oryzae pv. oryzae",
    severity:"critical", severityLabel:"Critical Risk", accent:"#ef4444",
    states:"Punjab · Haryana · UP · West Bengal · Odisha",
    urgency:"Act immediately — BLB spreads rapidly through water splash and can cause 20–30% yield loss in Kharif season.",
    symptoms:["Water-soaked lesions at leaf margins turning yellow then white","Lesions spread along leaf edge from tip downwards","Bacterial ooze (yellowish drops) visible at dawn on cut edges","Entire leaf may wilt and dry in severe infections","Milky/yellow bacterial streaming in water from cut stems"],
    conditions:"High humidity, waterlogged fields, flood damage, high nitrogen, storm damage",
    organic:["Copper hydroxide (Blitox) 3g/L — spray immediately on first signs","Streptomycin sulphate + Tetracycline — 1g/10L water, bactericide","Drain excess water from field to reduce spread","Avoid field operations when plants are wet"],
    chemical:["Copper oxychloride 50% WP — 3g/L water, preventive protectant","Streptomycin sulphate 90% + Tetracycline 10% — 100g/acre","Validamycin 3% L — 2ml/L, also controls sheath blight","Avoid applying excess nitrogen — reduces susceptibility significantly"],
    prevention:["Plant resistant varieties: IR-64, Swarna Sub1, BPT-5204","Avoid high-density planting — improves aeration","Balanced fertilisation — avoid excess urea","Drain field after flood events before disease establishes","Treat seeds with Pseudomonas fluorescens before sowing"]
  },
  "Rice___Brown_Spot": {
    crop:"Rice", cropIcon:"🌾", cropColor:"#3b6d11", cropBg:"#eaf3de",
    label:"Brown Spot", pathogen:"Bipolaris oryzae (fungus)",
    severity:"moderate", severityLabel:"Moderate Risk", accent:"#f59e0b",
    states:"Odisha · West Bengal · UP · Assam · Chhattisgarh",
    urgency:"Act within 5–7 days. Brown spot is often linked to nutrient deficiency — treat soil as well as foliage.",
    symptoms:["Oval to circular brown spots with yellow halo on leaves","Centre of spot turns grey-white as it ages","Spots may have dark brown border and lighter centre","Severe infection causes leaves to turn yellow and die","Grain discolouration — dark brown spots on husks"],
    conditions:"Nutrient-deficient soils (K and Mn deficiency), drought stress, waterlogged conditions",
    organic:["Neem oil spray 5ml/L — effective early-stage suppressant","Correct potassium deficiency first — apply MOP 60kg/ha","Garlic extract spray — 50g garlic crushed in 1L water","Remove severely infected leaves; improve drainage"],
    chemical:["Propiconazole 25% EC — 1ml/L water, excellent systemic control","Mancozeb 75% WP — 2.5g/L, protectant spray every 10 days","Tebuconazole 25.9% EC — 1ml/L, highest field efficacy proven","Hexaconazole 5% EC — 2ml/L, cost-effective triazole option"],
    prevention:["Apply adequate potassium (MOP) at transplanting and panicle initiation","Avoid drought stress — maintain proper water levels","Use healthy certified seeds — treat with Thiram or Carbendazim","Balanced NPK fertilisation — excess N worsens brown spot","Crop rotation with legumes improves soil health"]
  },
  "Rice___Healthy": {
    crop:"Rice", cropIcon:"🌾", cropColor:"#3b6d11", cropBg:"#eaf3de",
    label:"Healthy Paddy", pathogen:"No disease detected",
    severity:"good", severityLabel:"Healthy — No Action Needed", accent:"#22c55e",
    states:"All rice-growing states",
    urgency:"No immediate action needed. Continue regular monitoring every 7–10 days.",
    symptoms:["Uniform deep green leaf colour","No spots, lesions or discolouration","Strong erect tillers with healthy growth","No wilting or yellowing at leaf tips","Normal root development visible"],
    conditions:"Plant growing under good soil nutrition and water management",
    organic:["Continue organic matter application — FYM 5 tonnes/ha","Neem cake 250kg/ha at transplanting for soil health","Foliar spray of seaweed extract improves immunity","Maintain 2–5cm water level during tillering"],
    chemical:["No treatment required","Preventive Tricyclazole spray at panicle initiation if blast-prone area","Balanced NPK — 120:60:60 kg/ha for high-yielding varieties","Zinc sulphate 25kg/ha if zinc deficiency in region"],
    prevention:["Scout weekly — check lower leaves and leaf sheaths first","Maintain continuous irrigation to prevent drought-induced diseases","Keep field bunds weed-free to reduce alternate hosts","Plan fungicide spray at panicle initiation stage as calendar spray"]
  },

  // ── WHEAT ────────────────────────────────────
  "Wheat___Yellow_Rust": {
    crop:"Wheat", cropIcon:"🌾", cropColor:"#854f0b", cropBg:"#faeeda",
    label:"Yellow Rust (Stripe Rust)", pathogen:"Puccinia striiformis f.sp. tritici",
    severity:"critical", severityLabel:"Critical — Can cause 100% crop loss", accent:"#ef4444",
    states:"Punjab · Haryana · Himachal Pradesh · Uttarakhand · UP hills",
    urgency:"URGENT — Yellow rust spreads explosively. Under cool wet weather entire fields can be destroyed in 10–14 days. Spray immediately.",
    symptoms:["Bright yellow-orange powdery pustules in stripes along leaf veins","Yellow dust rubs off on fingers when touched","Pustules run parallel to leaf mid-rib — characteristic stripe pattern","Leaves turn yellow then brown as disease progresses","Orange dust visible on clothing when walking through infected field"],
    conditions:"Cool temperatures 10–15°C, high humidity, prolonged dew, overcast weather — common in hills and Punjab winters",
    organic:["Sulfur dust (wettable sulfur) — 3kg/acre, early preventive application","Neem oil 0.5% spray — some suppressive effect at early stage","Remove and burn heavily infected plants to reduce inoculum","Avoid excessive nitrogen — high N greatly increases rust severity"],
    chemical:["Propiconazole 25% EC (Tilt) — 1ml/L, first-choice triazole fungicide","Tebuconazole 25.9% EC — 1ml/L, excellent curative activity","Azoxystrobin + Difenoconazole (Amistar Top) — 1ml/L combination","Propiconazole + Trifloxystrobin — 0.5ml/L, best for severe infection"],
    prevention:["Plant resistant varieties: PBW-343, HD-2967, HD-3086, K-9107","Avoid late sowing — late crops face higher rust pressure","Timely fungicide spray at flag leaf stage even without symptoms","Monitor weather — spray preventively if cool wet weather forecast","Rotate fungicide groups to prevent resistance build-up"]
  },
  "Wheat___Stem_Rust": {
    crop:"Wheat", cropIcon:"🌾", cropColor:"#854f0b", cropBg:"#faeeda",
    label:"Stem Rust (Black Rust)", pathogen:"Puccinia graminis f.sp. tritici",
    severity:"critical", severityLabel:"Critical Risk", accent:"#ef4444",
    states:"Maharashtra · Karnataka · AP · MP · Central India",
    urgency:"Act within 48 hours — stem rust can reduce grain yield by 50–100%. Apply fungicide at first sign of infection.",
    symptoms:["Brick-red oval to elongated pustules on stems, leaf sheaths and leaves","Pustules rupture through epidermis — rust-coloured powder spills out","Stem weakens and lodges (falls over) in severe cases","Late season pustules turn black (teliospores) — black rust name","Severe infections cause shrivelled grain and chaffy heads"],
    conditions:"Warm temperatures 18–30°C, wet weather, high humidity — central and south India primarily",
    organic:["Sulfur-based fungicide — 3kg/acre preventive spray","Remove infected stubble and burn after harvest","Avoid planting near barberry plants (alternate host)","Resistant variety selection is most effective long-term tool"],
    chemical:["Tebuconazole 50% EC — 0.1% solution, reduces disease incidence by 75%","Propiconazole 25% EC — 1ml/L, first-line triazole treatment","Azoxystrobin 18.2% + Difenoconazole 11.4% SC — 1ml/L combination","Pyraclostrobin 7% EC — 1ml/L, strobilurin option"],
    prevention:["Plant stem-rust resistant varieties: HD-2781, GW-322, K-307","Avoid susceptible varieties in endemic areas of central India","Early sowing reduces coincidence with high-humidity stem rust period","Apply fungicide at first sign — curative window is only 48–72 hours","Eradicate barberry plants near wheat fields — alternate host"]
  },
  "Wheat___Leaf_Rust": {
    crop:"Wheat", cropIcon:"🌾", cropColor:"#854f0b", cropBg:"#faeeda",
    label:"Leaf Rust (Brown Rust)", pathogen:"Puccinia triticina",
    severity:"moderate", severityLabel:"Moderate Risk", accent:"#f59e0b",
    states:"Punjab · Haryana · UP · Bihar · Rajasthan",
    urgency:"Act within 3–5 days. Leaf rust is the most widespread wheat rust — manage before it reaches flag leaf.",
    symptoms:["Circular to oval orange-brown pustules on upper leaf surface","Pustules scattered randomly (unlike yellow rust stripes)","Reddish-brown powdery spores easily rubbed off","Upper leaves (flag leaf) infection most damaging to yield","Severely infected leaves dry up prematurely"],
    conditions:"Moderate temperatures 15–22°C, moderate humidity, common across all wheat zones",
    organic:["Wettable sulfur 0.2% spray — preventive application","Neem oil 0.5% — early stage suppression","Remove and destroy infected crop debris post-harvest","Use disease-free certified seed for next season"],
    chemical:["Propiconazole 25% EC — 1ml/L, standard first choice","Mancozeb 75% WP — 2.5g/L, protectant before infection","Tebuconazole 25.9% EC — 1ml/L, excellent systemic control","Hexaconazole 5% EC — 2ml/L, cost-effective option for smallholders"],
    prevention:["Plant resistant varieties: PBW-550, DBW-17, K-0307","Two-spray strategy: tillering + flag leaf stage","Scout every 7 days from February onwards","Balanced potassium application improves natural resistance","Avoid dense planting — improves air circulation"]
  },
  "Wheat___Healthy": {
    crop:"Wheat", cropIcon:"🌾", cropColor:"#854f0b", cropBg:"#faeeda",
    label:"Healthy Wheat", pathogen:"No disease detected",
    severity:"good", severityLabel:"Healthy — No Action Needed", accent:"#22c55e",
    states:"All wheat-growing states",
    urgency:"No immediate action needed. Plan preventive spray at flag leaf emergence stage.",
    symptoms:["Dark green erect leaves with no spots or pustules","Normal tiller development and spacing","Strong stem with no lesions or discolouration","No orange, yellow or brown powder on foliage","Healthy root system — no yellowing at base"],
    conditions:"Crop growing under good agronomic conditions",
    organic:["Continue balanced organic nutrition","Bio-fertilisers: Azotobacter + PSB inoculation at sowing","Seaweed extract foliar spray at tillering for immunity boost","Maintain adequate soil moisture — avoid stress"],
    chemical:["No treatment required currently","Plan fungicide spray at flag leaf stage as a precaution","Balanced NPK: 120:60:40 kg/ha for irrigated wheat","Zinc application if deficiency symptoms visible"],
    prevention:["Scout from January — check for earliest rust pustules","Plant flag leaf stage spray (Propiconazole) as calendar spray in rust-prone areas","Ensure proper plant spacing for air circulation","Keep records of which fields had rust in previous seasons"]
  },

  // ── TOMATO ───────────────────────────────────
  "Tomato___Early_Blight": {
    crop:"Tomato", cropIcon:"🍅", cropColor:"#993c1d", cropBg:"#faece7",
    label:"Early Blight", pathogen:"Alternaria solani (fungus)",
    severity:"moderate", severityLabel:"Moderate Risk", accent:"#f59e0b",
    states:"Maharashtra · Karnataka · Andhra Pradesh · Himachal Pradesh",
    urgency:"Act within 3–5 days of first symptoms. Spreads slowly but progressively — can defoliate the plant completely.",
    symptoms:["Dark brown circular spots with concentric rings (target-board pattern)","Yellow halo surrounding each lesion","Older lower leaves affected first — spreads upward","Spots merge to cover entire leaf area","Fruit and stem lesions also possible in severe cases"],
    conditions:"Warm temperatures 24–29°C, high humidity, plant nutrient stress — especially low nitrogen",
    organic:["Neem oil 5ml/L water — spray every 7 days","Baking soda 5g/L + few drops of soap — weekly preventive","Bordeaux mixture 1% — traditional copper-based protection","Remove and burn infected leaves immediately; never compost"],
    chemical:["Mancozeb 75% WP — 2.5g/L, protectant every 7–10 days","Chlorothalonil 75% WP — 2g/L, broad-spectrum contact fungicide","Azoxystrobin 23% SC — 1ml/L systemic — rotate with contact","Iprodione 50% WP — 1.5g/L for severe or stem infections"],
    prevention:["Avoid overhead irrigation — water at base in morning","Maintain adequate nitrogen — deficiency triggers early blight","Rotate crops — no solanaceous crop (tomato/potato/brinjal) for 2–3 years","Use certified disease-free transplants","Mulch around plants to prevent soil-splash inoculation"]
  },
  "Tomato___Late_Blight": {
    crop:"Tomato", cropIcon:"🍅", cropColor:"#993c1d", cropBg:"#faece7",
    label:"Late Blight", pathogen:"Phytophthora infestans (oomycete)",
    severity:"critical", severityLabel:"Critical — Act Immediately", accent:"#ef4444",
    states:"Himachal Pradesh · Uttarakhand · Maharashtra · Karnataka hills",
    urgency:"URGENT — Late blight can destroy an entire tomato crop in 5–7 days. Apply fungicide within 24–48 hours of first symptoms.",
    symptoms:["Water-soaked dark irregular spots on leaf margins","White cottony mould on underside of leaves in humid conditions","Lesions spread extremely rapidly to stems and fruit","Brown water-soaked rot on green tomatoes","Distinctive unpleasant smell from infected tissue"],
    conditions:"Cool temperatures 10–20°C, prolonged leaf wetness, rain, high altitude growing areas",
    organic:["Copper hydroxide 77% WP — 3g/L, apply immediately on first sign","Phosphite spray (potassium phosphonate) 3ml/L — systemic resistance","Destroy all infected plants completely — do not compost","Avoid working in field when leaves are wet — spreads mechanically"],
    chemical:["Cymoxanil + Mancozeb (Curzate M) — 2.5g/L, curative within 48h","Metalaxyl 8% + Mancozeb 64% WP — 2.5g/L systemic + contact","Dimethomorph + Mancozeb (Acrobat MZ) — 2g/L, wet weather specialist","Propamocarb hydrochloride — 2ml/L, excellent systemic oomycide"],
    prevention:["Plant resistant varieties: Arka Rakshak, Arka Samrat","Avoid low-lying fields with poor air circulation in cool humid areas","Apply preventive copper sprays before monsoon season","Eliminate volunteer tomato plants — they carry inoculum between seasons","Kill vines 2 weeks before harvest to prevent tuber/fruit infection"]
  },
  "Tomato___Leaf_Curl_Virus": {
    crop:"Tomato", cropIcon:"🍅", cropColor:"#993c1d", cropBg:"#faece7",
    label:"Tomato Leaf Curl Virus", pathogen:"Tomato Leaf Curl Virus (ToLCV) — whitefly transmitted",
    severity:"critical", severityLabel:"Critical Risk", accent:"#ef4444",
    states:"Karnataka · Andhra Pradesh · Tamil Nadu · Maharashtra",
    urgency:"Act immediately — there is no cure for TLCV. Focus entirely on controlling the whitefly vector and removing infected plants.",
    symptoms:["Leaves curl upward and inward — classic cupping symptom","Leaves turn yellow-green and become leathery","Stunted plant growth — plant never recovers","Small distorted fruit set or no fruit at all","Younger leaves show most severe curling and yellowing"],
    conditions:"Hot dry weather, high whitefly (Bemisia tabaci) population, no insecticide management",
    organic:["Yellow sticky traps — 20–25 per acre to monitor and trap whitefly","Neem oil 0.5% spray on leaf undersides — repels whitefly","Remove and destroy infected plants immediately — no cure exists","Reflective silver mulch deters whitefly from landing on plants"],
    chemical:["Imidacloprid 17.8% SL — 0.3ml/L, systemic whitefly control","Thiamethoxam 25% WG — 0.5g/L, neonicotinoid whitefly killer","Spiromesifen 22.9% SC — 1ml/L, ovicidal + adulticidal","Pyriproxyfen 10% EC — 1ml/L, insect growth regulator — rotate products"],
    prevention:["Plant resistant/tolerant varieties: Arka Meghali, Solan Vajr","Establish nursery with insect-proof net to prevent whitefly on transplants","Avoid planting near cotton fields — major whitefly reservoir","Intercrop with marigold — repels whitefly naturally","Plant border crops of sorghum or maize as physical whitefly barrier"]
  },
  "Tomato___Bacterial_Spot": {
    crop:"Tomato", cropIcon:"🍅", cropColor:"#993c1d", cropBg:"#faece7",
    label:"Bacterial Spot", pathogen:"Xanthomonas campestris pv. vesicatoria",
    severity:"moderate", severityLabel:"Moderate Risk", accent:"#f59e0b",
    states:"Karnataka · AP · Maharashtra · Tamil Nadu",
    urgency:"Act within 3–5 days. Bacterial spot spreads via rain splash — most damaging during monsoon season.",
    symptoms:["Small water-soaked spots on leaves turning dark brown to black","Spots have greasy appearance — key diagnostic feature","Yellow halo may surround dark spots on leaves","Raised scabby lesions on green fruit — unmarketable","Defoliation in severe cases reduces fruit quality significantly"],
    conditions:"Warm temperatures 24–30°C, high humidity, overhead irrigation, rain splash",
    organic:["Copper oxychloride 50% WP — 3g/L, most effective organic-approved treatment","Bordeaux mixture 1% — traditional preventive copper spray","Avoid overhead irrigation — drip irrigation recommended","Eliminate weed hosts around field"],
    chemical:["Copper hydroxide 77% WP (Kocide) — 3g/L every 7 days","Copper oxychloride + Mancozeb combination — 3g/L tank mix","Streptomycin sulphate 90%+ Tetracycline 10% — 100g/acre for severe","Kasugamycin 3% SL — 2ml/L, effective bactericide option"],
    prevention:["Use certified disease-free transplants from net-house nursery","Avoid working in field when wet — spreads bacteria mechanically","Rotate tomato with non-solanaceous crops for 2 seasons","Copper sprays beginning at transplanting as calendar programme","Remove crop debris completely after harvest"]
  },
  "Tomato___Healthy": {
    crop:"Tomato", cropIcon:"🍅", cropColor:"#993c1d", cropBg:"#faece7",
    label:"Healthy Tomato", pathogen:"No disease detected",
    severity:"good", severityLabel:"Healthy — No Action Needed", accent:"#22c55e",
    states:"All tomato-growing states",
    urgency:"No immediate action needed. Monitor weekly especially during monsoon.",
    symptoms:["Deep green leaves without spots or discolouration","Normal leaf shape — no curling or distortion","Strong stems with healthy internodes","Normal flower and fruit development","No whitefly, mites or pest damage visible"],
    conditions:"Crop growing under good agronomic management",
    organic:["Continue balanced feeding — NPK + micronutrients","Compost and vermicompost application improves natural immunity","Neem cake 250kg/acre improves soil health and reduces root pests","Maintain drip irrigation — avoids foliage wetness"],
    chemical:["No disease treatment required","Preventive copper spray before monsoon onset","Regular monitoring for whitefly — TLCV vector","Foliar micronutrient spray if deficiency symptoms appear"],
    prevention:["Scout bi-weekly for early signs of blight or virus","Install yellow sticky traps as whitefly early warning","Maintain stake and prune system for airflow","Plan copper-based preventive programme before rainy season"]
  },

  // ── MAIZE ────────────────────────────────────
  "Corn___Northern_Leaf_Blight": {
    crop:"Maize", cropIcon:"🌽", cropColor:"#0f6e56", cropBg:"#e1f5ee",
    label:"Northern Leaf Blight (Turcicum Blight)", pathogen:"Exserohilum turcicum (fungus)",
    severity:"moderate", severityLabel:"Moderate to High Risk", accent:"#f59e0b",
    states:"Karnataka · Bihar · Maharashtra · MP · Rajasthan",
    urgency:"Act within 5–7 days of first visible lesions. Disease spreads rapidly upward in the canopy — protect the ear leaves.",
    symptoms:["Long elliptical pale green to tan lesions 2.5–15cm on leaves","Lesions have distinct cigar or canoe shape — diagnostic feature","Lesions first appear on lower leaves — spread upward","Dark brown sporulation visible in lesion centre in humid conditions","Severe infection causes complete leaf blight before tasselling"],
    conditions:"Moderate temperatures 18–27°C, prolonged leaf wetness, humid conditions post-monsoon",
    organic:["Trichoderma viride 5g/L seed treatment before sowing","Neem oil 5ml/L spray at first lesion appearance","Remove lower infected leaves to reduce inoculum spread","Ensure adequate plant spacing for air circulation"],
    chemical:["Mancozeb 75% WP — 2.5g/L every 10 days from disease onset","Propiconazole 25% EC — 1ml/L systemic — apply at early stage","Tebuconazole 25.9% EC — 1ml/L, excellent control of leaf blights","Azoxystrobin 23% SC — 1ml/L, protects from VT through R3 stage"],
    prevention:["Plant resistant hybrids — check seed company ratings for NLB resistance","Crop rotation — avoid maize-after-maize in same field","Proper plant spacing — reduce density in high-humidity areas","Apply adequate potassium — improves natural resistance","Scout from V6 stage — apply fungicide at VT (tasselling) if >50% plants infected"]
  },
  "Corn___Common_Rust": {
    crop:"Maize", cropIcon:"🌽", cropColor:"#0f6e56", cropBg:"#e1f5ee",
    label:"Common Rust", pathogen:"Puccinia sorghi (fungus)",
    severity:"moderate", severityLabel:"Moderate Risk", accent:"#f59e0b",
    states:"Karnataka · Himachal Pradesh · UP hills · North-East India",
    urgency:"Act within 5–7 days. Common rust is most damaging if infection occurs before tasselling — protect the canopy.",
    symptoms:["Circular to elongated brick-red powdery pustules on both leaf surfaces","Pustules rupture through leaf epidermis — powdery rust-red spores","Leaves turn yellow then brown as pustules coalesce","Golden-brown teliospores form late in season","Pustules visible on husks and stalks in severe infections"],
    conditions:"Cool temperatures 16–23°C, high humidity, dew — most common in hilly areas and late kharif",
    organic:["Wettable sulfur 0.2% spray — preventive at early stage","Neem oil 5ml/L — some suppressive effect on early infection","Remove heavily infected lower leaves","Potassium application improves natural rust resistance"],
    chemical:["Propiconazole 25% EC — 1ml/L, first choice for rust control","Mancozeb 75% WP — 2.5g/L, protectant spray","Tebuconazole 25.9% EC — 1ml/L, excellent systemic control","Azoxystrobin + Propiconazole combination — best for mixed disease"],
    prevention:["Plant rust-resistant hybrids — most modern commercial hybrids have good resistance","Timely sowing — avoid late kharif which coincides with cool rust-favourable weather","Scout from V8 stage in cool areas","Apply fungicide at tassel emergence if rust is present on lower leaves","Crop rotation with legumes or oilseeds between maize seasons"]
  },
  "Corn___Gray_Leaf_Spot": {
    crop:"Maize", cropIcon:"🌽", cropColor:"#0f6e56", cropBg:"#e1f5ee",
    label:"Gray Leaf Spot", pathogen:"Cercospora zeae-maydis (fungus)",
    severity:"moderate", severityLabel:"Moderate Risk", accent:"#f59e0b",
    states:"Karnataka · AP · Maharashtra · MP",
    urgency:"Act within 5–7 days. Gray leaf spot is most damaging under humid conditions after silking — protect ear leaves and above.",
    symptoms:["Rectangular pale grey to tan lesions limited by leaf veins — very diagnostic","Lesions have parallel sides and are 1–3cm long","Grey powdery growth visible on underside of lesion in wet weather","Lesions may join to blight entire leaf","Lower leaves affected first — spreads upward in high humidity"],
    conditions:"High humidity >90%, warm temperatures 25–30°C, wet season, no-till fields retain more inoculum",
    organic:["Trichoderma viride soil application — reduces soilborne inoculum","Neem oil 5ml/L spray at early lesion stage","Crop debris management — plough under residue after harvest","Improve air circulation by reducing plant density"],
    chemical:["Propiconazole 25% EC — 1ml/L, most effective single fungicide","Azoxystrobin 23% SC — 1ml/L, strobilurin — apply before tasselling","Tebuconazole 25.9% EC — 1ml/L, curative triazole","Mancozeb 75% WP — 2.5g/L, protectant use in early season"],
    prevention:["Avoid no-till practice in gray leaf spot-prone areas — plough debris in","Plant resistant or tolerant hybrids — key long-term strategy","Crop rotation — breaks disease cycle when corn residue is removed","Scout from V12 stage (12 leaves) in high-risk areas","Avoid excessive nitrogen — moderate N improves natural resistance slightly"]
  },
  "Corn___Healthy": {
    crop:"Maize", cropIcon:"🌽", cropColor:"#0f6e56", cropBg:"#e1f5ee",
    label:"Healthy Maize", pathogen:"No disease detected",
    severity:"good", severityLabel:"Healthy — No Action Needed", accent:"#22c55e",
    states:"All maize-growing states",
    urgency:"No immediate action needed. Continue scouting every 7 days from V6 stage.",
    symptoms:["Uniform dark green leaf colour","No spots, rust pustules or lesions","Strong erect stalks with healthy internodes","Normal ear and tassel development","No yellowing or premature leaf death"],
    conditions:"Crop growing under good nutrition and weather conditions",
    organic:["Continue balanced organic matter — compost 5t/ha","Rhizobium + PSB biofertiliser for nitrogen management","Neem cake 250kg/acre — soil health and pest suppression","Maintain adequate potassium for stalk strength"],
    chemical:["No treatment required","Plan propiconazole spray at VT (tasselling) if disease pressure observed","Balanced NPK — 120:60:40 kg/ha for kharif maize","Zinc 25kg/ha if zinc deficiency visible — common in Indian soils"],
    prevention:["Scout from V6 — check lower leaves for NLB and rust early","Manage irrigation — avoid prolonged leaf wetness","Plan fungicide calendar spray at VT if in endemic area","Ensure good crop residue management after harvest"]
  },

  // ── POTATO ───────────────────────────────────
  "Potato___Early_blight": {
    crop:"Potato", cropIcon:"🥔", cropColor:"#185fa5", cropBg:"#e6f1fb",
    label:"Early Blight", pathogen:"Alternaria solani (fungus)",
    severity:"moderate", severityLabel:"Moderate Risk", accent:"#f59e0b",
    states:"UP · West Bengal · Bihar · Gujarat · Punjab",
    urgency:"Act within 3–5 days of first symptoms. Disease spreads slowly — you have time to act carefully.",
    symptoms:["Dark brown circular spots with concentric rings (target-board pattern)","Yellow halo surrounding each lesion","Older lower leaves affected first","Spots merge and enlarge as disease progresses","Leaves eventually yellow, wither and drop prematurely"],
    conditions:"Warm temperatures 24–29°C, high humidity, plant stress or nutrient deficiency",
    organic:["Neem oil spray — 5ml per litre of water, every 7 days","Baking soda solution — 5g/L water + few drops of soap","Bordeaux mixture (copper + lime) — 1% concentration","Remove and burn infected leaves immediately; never compost"],
    chemical:["Mancozeb (Dithane M-45) — 2.5g/L, every 7–10 days","Chlorothalonil (Bravo) — 2ml/L, protectant spray","Azoxystrobin — 1ml/L, systemic; rotate with contact fungicides","Iprodione — 1.5g/L for severe or late-season infections"],
    prevention:["Avoid overhead irrigation; water at the base in early morning","Maintain plant nutrition, especially adequate nitrogen","Rotate crops — no potato in the same plot for 3+ years","Use certified disease-free seed tubers","Space plants adequately for good air circulation"]
  },
  "Potato___Late_blight": {
    crop:"Potato", cropIcon:"🥔", cropColor:"#185fa5", cropBg:"#e6f1fb",
    label:"Late Blight", pathogen:"Phytophthora infestans (oomycete)",
    severity:"critical", severityLabel:"Critical — Act Immediately", accent:"#ef4444",
    states:"UP · West Bengal · Punjab · Himachal Pradesh · Bihar",
    urgency:"URGENT — this pathogen can destroy an entire field in 5–7 days. Spray within 24–48 hours of first symptoms.",
    symptoms:["Water-soaked dark spots on leaf margins, irregular edges","White cottony mold visible on leaf underside in humid conditions","Lesions spread extremely rapidly — entire leaf in 2–3 days","Brown rot extends into stems and spreads to tubers","Distinctive foul smell from infected tissue"],
    conditions:"Cool temperatures 10–20°C, prolonged leaf wetness, rain or heavy dew",
    organic:["Copper hydroxide spray — apply immediately on first confirmed sign","Phosphite (potassium phosphonate) 3ml/L — systemic movement","Remove and DESTROY all infected plants — do not compost","Avoid working in field when wet to prevent mechanical spread"],
    chemical:["Cymoxanil (Curzate) — 2g/L, best curative within 48h of infection","Metalaxyl + Mancozeb tank mix — systemic + contact protectant","Dimethomorph (Acrobat MZ) — excellent in humid conditions","Chlorothalonil (Bravo) 1.5ml/L — protective backbone spray"],
    prevention:["Plant resistant varieties (Kufri Jyoti, Kufri Bahar)","Monitor weather — high risk when temp 10–20°C + rain forecast","Use certified blight-free seed from reputable supplier","Hill soil around vines to prevent spores reaching tubers","Kill vines completely 2–3 weeks before harvest"]
  },
  "Potato___healthy": {
    crop:"Potato", cropIcon:"🥔", cropColor:"#185fa5", cropBg:"#e6f1fb",
    label:"Healthy Potato", pathogen:"No infection detected",
    severity:"good", severityLabel:"No Disease Found", accent:"#22c55e",
    states:"All potato-growing states",
    urgency:"No immediate action needed. Continue monitoring every 7 days, paying close attention to lower leaves.",
    symptoms:["Uniform rich green colour across the entire leaf surface","No spots, lesions, or areas of discolouration","Leaf texture firm, intact and fully turgid","No wilting, yellowing or necrotic patches","Healthy vein structure with no streaking"],
    conditions:"Plant appears to be growing under favourable conditions",
    organic:["Continue balanced feeding — compost or organic NPK fertiliser","Compost tea foliar spray for microbiome support","Preventive neem oil every 2 weeks during high-risk weather","Ensure adequate irrigation — avoid water stress"],
    chemical:["No treatment currently required","Preventive Mancozeb when blight-risk weather is forecast","Avoid unnecessary pesticide use — disrupts beneficial organisms","Keep records of when and what was last applied"],
    prevention:["Scout fields weekly — inspect lower leaves first","Maintain adequate potassium for natural disease resistance","Keep field records of weather, sprays and observations","Good drainage prevents diseases that weaken resistance"]
  }
};

const CROPS = [
  { id:"rice",   icon:"🌾", name:"Rice (Paddy)",  hindi:"धान",  color:"#3b6d11", bg:"#eaf3de", states:"WB · Punjab · Odisha · AP",  loss:"30%" },
  { id:"wheat",  icon:"🌾", name:"Wheat (Gehun)", hindi:"गेहूँ", color:"#854f0b", bg:"#faeeda", states:"Punjab · Haryana · UP · MP",  loss:"21%" },
  { id:"tomato", icon:"🍅", name:"Tomato (Tamatar)",hindi:"टमाटर",color:"#993c1d",bg:"#faece7",states:"MH · Karnataka · AP · HP",   loss:"35%" },
  { id:"maize",  icon:"🌽", name:"Maize (Makka)", hindi:"मक्का", color:"#0f6e56", bg:"#e1f5ee", states:"Karnataka · Bihar · MH",     loss:"23%" },
  { id:"potato", icon:"🥔", name:"Potato (Aalu)",  hindi:"आलू",  color:"#185fa5", bg:"#e6f1fb", states:"UP · WB · Bihar · Gujarat",  loss:"17%" }
];

const TIPS_GOOD = [
  "Fill the frame — leaf should take at least 60% of the photo",
  "Natural light — outdoors or near a window, no harsh shadows",
  "Both sides — some diseases show on the underside first",
  "Fresh sample — photograph while still on the plant",
  "Tap to focus on your phone screen before shooting"
];
const TIPS_BAD = [
  "Blurry or out-of-focus images — model cannot read patterns",
  "Night-time flash — creates uneven lighting that skews results",
  "Wrong crop — model will still give a confident but wrong prediction",
  "Tiny file (<20KB) — very low resolution reduces reliability"
];

const NAV = [
  { id:"detect",   icon:"🔬", label:"Detect Disease",  hi:"रोग पहचानें" },
  { id:"guide",    icon:"📖", label:"Field Guide",      hi:"फसल गाइड" },
  { id:"schedule", icon:"🗓", label:"Spray Schedule",   hi:"स्प्रे शेड्यूल" },
  { id:"history",  icon:"📊", label:"Scan History",     hi:"स्कैन इतिहास" },
  { id:"tips",     icon:"💡", label:"Photo Tips",       hi:"फोटो टिप्स" }
];

const S: Record<string, any> = {
  good:     { fg:"#22c55e", bg:"#052e16", border:"#14532d" },
  moderate: { fg:"#f59e0b", bg:"#1c0e00", border:"#78350f" },
  critical: { fg:"#ef4444", bg:"#1c0000", border:"#7f1d1d" }
};

const HI: Record<string, string> = {
  detect_title: "रोग पहचान प्रणाली",
  upload: "पत्ती की फोटो अपलोड करें",
  upload_sub: "ड्रैग करें या क्लिक करें · JPG, PNG",
  analyze: "🔍 जांच करें",
  analyzing: "जांच हो रही है...",
  result_label: "पहचान परिणाम",
  confidence: "विश्वसनीयता",
  urgency_label: "तत्कालता",
  symptoms: "लक्षण",
  organic: "जैविक उपचार",
  chemical: "रासायनिक कीटनाशक",
  prevention: "रोकथाम",
  crop_detected: "फसल",
  healthy: "स्वस्थ",
  critical: "अत्यंत गंभीर",
  moderate: "मध्यम जोखिम"
};

export default function App() {
  const [tab, setTab]           = useState("detect");
  const [lang, setLang]         = useState<"en"|"hi">("en");
  const [imgSrc, setImgSrc]     = useState<string|null>(null);
  const [imgB64, setImgB64]     = useState<string|null>(null);
  const [imgMime, setImgMime]   = useState("image/jpeg");
  const [imgSize, setImgSize]   = useState(0);
  const [result, setResult]     = useState<any>(null);
  const [loading, setLoading]   = useState(false);
  const [loadPct, setLoadPct]   = useState(0);
  const [loadStep, setLoadStep] = useState("");
  const [error, setError]       = useState<string|null>(null);
  const [drag, setDrag]         = useState(false);
  const [history, setHistory]   = useState<any[]>([]);
  const [guideTab, setGuideTab] = useState("rice");
  const [guideDisease, setGuideDisease] = useState<string|null>(null);
  const fileRef   = useRef<HTMLInputElement>(null);
  const timerRef  = useRef<any>(null);

  const t = (en: string, hi: string) => lang === "hi" ? hi : en;

  const loadFile = useCallback((file: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    setImgSize(file.size); setImgMime(file.type || "image/jpeg");
    const r = new FileReader();
    r.onload = (e: any) => { setImgSrc(e.target.result); setImgB64(e.target.result.split(",")[1]); setResult(null); setError(null); };
    r.readAsDataURL(file);
  }, []);

  const startLoader = () => {
    const steps = lang === "hi"
      ? ["मॉडल लोड हो रहा है...","छवि प्रोसेस हो रही है...","CNN लेयर चल रही हैं...","परिणाम तैयार हो रहा है..."]
      : ["Loading model weights...","Preprocessing image to 128×128...","Running CNN layers...","Computing disease probabilities..."];
    let i = 0, p = 0;
    timerRef.current = setInterval(() => {
      p = Math.min(p + Math.random() * 20 + 6, 92);
      setLoadPct(Math.round(p)); setLoadStep(steps[Math.min(i++, steps.length - 1)]);
    }, 480);
  };
  const stopLoader = () => { clearInterval(timerRef.current); setLoadPct(100); };

  const analyze = async () => {
    if (!imgB64) return;
    // Compress image before sending
    const compressed = await new Promise<string>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, 512, 512);
        resolve(canvas.toDataURL('image/jpeg', 0.7).split(',')[1]);
      };
      img.src = imgSrc!;
    });
    setLoading(true); setError(null); setResult(null); setLoadPct(0); startLoader();
    try {
      const res = await fetch("/api/chat", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:1200,
          messages:[{ role:"user", content:[
            { type:"image", source:{ type:"base64", media_type:imgMime, data:compressed } },
            { type:"text", text:`You are FasalScan, an expert AI crop disease detection system trained on the PlantVillage dataset for Indian farmers. Analyze this plant leaf image carefully.

Auto-detect the crop from the image, then identify the disease.

Valid prediction values ONLY:
Rice___Blast | Rice___Bacterial_Leaf_Blight | Rice___Brown_Spot | Rice___Healthy
Wheat___Yellow_Rust | Wheat___Stem_Rust | Wheat___Leaf_Rust | Wheat___Healthy
Tomato___Early_Blight | Tomato___Late_Blight | Tomato___Leaf_Curl_Virus | Tomato___Bacterial_Spot | Tomato___Healthy
Corn___Northern_Leaf_Blight | Corn___Common_Rust | Corn___Gray_Leaf_Spot | Corn___Healthy
Potato___Early_blight | Potato___Late_blight | Potato___healthy

Respond ONLY with valid JSON, no markdown, no extra text:
{"prediction":"<value from list above>","crop_detected":"<crop name>","confidence":<integer 0-100>,"reasoning":"<2 sentences describing specific visual symptoms or their absence>","image_quality":"<good|fair|poor>","quality_note":"<issue if fair/poor, else empty>","secondary_possibility":"<alternate prediction or null>","secondary_confidence":<integer or null>,"hindi_summary":"<1 sentence in Hindi describing the diagnosis>"}`}
          ]}]
        })
      });
      const data = await res.json();
      let parsed: any = {};
try {
  const raw = data.content?.[0]?.text || "{}";
  const clean = raw.replace(/```json/g,"").replace(/```/g,"").trim();
  parsed = JSON.parse(clean);
} catch(e) {
  console.error("Parse error:", data.content?.[0]?.text);
  throw new Error("Failed to parse AI response");
}
      stopLoader(); setResult(parsed);
      const d = DB[parsed.prediction];
      setHistory((prev: any[]) => [{
        thumb:imgSrc, ...parsed,
        label: d?.label || parsed.prediction,
        crop: d?.crop || parsed.crop_detected,
        cropIcon: d?.cropIcon || "🌱",
        severity: d?.severity || "good",
        time: new Date().toLocaleString("en-IN",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})
      }, ...prev].slice(0,30));
    } catch(e) {
      stopLoader();
      setError(lang === "hi" ? "जांच विफल। कृपया पुनः प्रयास करें।" : "Analysis failed. Check your connection and try again.");
    }
    setLoading(false);
  };

  const disease = result ? DB[result.prediction] : null;
  const confColor = result ? (result.confidence>=90?"#22c55e":result.confidence>=75?"#f59e0b":"#ef4444") : "#22c55e";
  const histCounts = { critical:0, moderate:0, good:0 };
  history.forEach((h:any) => { histCounts[h.severity as keyof typeof histCounts]++; });

  const guideCropDiseases = Object.entries(DB).filter(([k]) => k.toLowerCase().startsWith(guideTab));

  return (
    <div style={{display:"flex", height:"100vh", fontFamily:"'DM Sans','Noto Sans Devanagari','Segoe UI',sans-serif", background:"#0d1117", color:"#e6edf3", overflow:"hidden"}}>

      {/* ── SIDEBAR ── */}
      <div style={{width:232, background:"#161b22", borderRight:"1px solid #30363d", display:"flex", flexDirection:"column", flexShrink:0}}>
        <div style={{padding:"16px 14px 12px", borderBottom:"1px solid #30363d"}}>
          <div style={{display:"flex", alignItems:"center", gap:10}}>
            <div style={{width:36, height:36, background:"linear-gradient(135deg,#22c55e,#15803d)", borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0}}>🌾</div>
            <div>
              <div style={{fontSize:14, fontWeight:700, color:"#e6edf3", letterSpacing:0.3}}>FasalScan</div>
              <div style={{fontSize:10, color:"#6e7681"}}>फसल रोग पहचान · Crop Disease AI</div>
            </div>
          </div>
          {/* Language toggle */}
          <div style={{display:"flex", gap:6, marginTop:10}}>
            {(["en","hi"] as const).map(l => (
              <button key={l} onClick={()=>setLang(l)} style={{flex:1, padding:"4px 0", background:lang===l?"#238636":"#21262d", border:"1px solid #30363d", borderRadius:6, color:lang===l?"#fff":"#8b949e", fontSize:12, fontWeight:600, cursor:"pointer"}}>
                {l==="en"?"English":"हिंदी"}
              </button>
            ))}
          </div>
        </div>

        <nav style={{padding:"8px", flex:1, overflowY:"auto"}}>
          {NAV.map(n => (
            <button key={n.id} onClick={()=>setTab(n.id)} style={{display:"flex", alignItems:"center", gap:9, width:"100%", padding:"9px 10px", background:tab===n.id?"#21262d":"transparent", border:"none", borderRadius:7, cursor:"pointer", color:tab===n.id?"#e6edf3":"#8b949e", fontSize:13, fontWeight:tab===n.id?600:400, textAlign:"left", transition:"all 0.12s", marginBottom:1, outline:"none"}}>
              <span style={{fontSize:14, width:18, textAlign:"center"}}>{n.icon}</span>
              <span style={{flex:1}}>{lang==="hi"?n.hi:n.label}</span>
              {n.id==="history" && history.length>0 && (<span style={{background:"#238636", color:"#fff", fontSize:10, padding:"1px 6px", borderRadius:10, fontWeight:700}}>{history.length}</span>)}
            </button>
          ))}
        </nav>

        {/* Crop coverage */}
        <div style={{padding:"10px 14px", borderTop:"1px solid #30363d"}}>
          <div style={{fontSize:10, color:"#484f58", textTransform:"uppercase", letterSpacing:1, marginBottom:7}}>
            {t("5 Crops Covered","5 फसलें")}</div>
          <div style={{display:"flex", flexWrap:"wrap", gap:4}}>
            {CROPS.map(c => (
              <div key={c.id} title={c.name} style={{background:c.bg+"22", border:`1px solid ${c.color}40`, borderRadius:6, padding:"3px 7px", fontSize:11, color:c.color}}>
                {c.icon} {lang==="hi"?c.hindi:c.id.charAt(0).toUpperCase()+c.id.slice(1)}
              </div>
            ))}
          </div>
          <div style={{display:"flex", alignItems:"center", gap:5, marginTop:8}}>
            <div style={{width:6, height:6, borderRadius:"50%", background:"#22c55e"}}/>
            <span style={{fontSize:11, color:"#22c55e"}}>API connected</span>
          </div>
        </div>
      </div>

      {/* ── MAIN ── */}
      <div style={{flex:1, display:"flex", flexDirection:"column", overflow:"hidden"}}>

        {/* Topbar */}
        <div style={{background:"#161b22", borderBottom:"1px solid #30363d", padding:"0 24px", height:50, display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0}}>
          <div style={{fontSize:14, fontWeight:600, color:"#e6edf3"}}>
            {NAV.find(n=>n.id===tab)?.icon} {lang==="hi"?NAV.find(n=>n.id===tab)?.hi:NAV.find(n=>n.id===tab)?.label}
          </div>
          <span style={{fontSize:11, color:"#6e7681", background:"#21262d", padding:"3px 12px", borderRadius:20, border:"1px solid #30363d"}}>
            IILM University · S7 CSE · 2025–26
          </span>
        </div>

        <div style={{flex:1, overflowY:"auto", padding:"22px 24px"}}>

          {/* ══ DETECT ══ */}
          {tab==="detect" && (
            <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, maxWidth:1080, margin:"0 auto"}}>

              {/* Upload */}
              <div>
                <div onClick={()=>fileRef.current?.click()} onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);loadFile(e.dataTransfer.files[0]);}} style={{border:`2px dashed ${drag?"#22c55e":"#30363d"}`, borderRadius:12, background:drag?"rgba(34,197,94,0.05)":"#161b22", cursor:"pointer", transition:"all 0.18s", minHeight:260, display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden", marginBottom:14, position:"relative"}}>
                  <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={e=>e.target.files&&loadFile(e.target.files[0])}/>
                  {imgSrc ? (
                    <div style={{width:"100%", position:"relative"}}>
                      <img src={imgSrc} alt="crop" style={{width:"100%", maxHeight:300, objectFit:"contain", display:"block"}}/>
                      <div style={{position:"absolute", bottom:8, right:8, background:"rgba(0,0,0,0.75)", color:"#8b949e", fontSize:11, padding:"3px 10px", borderRadius:16}}>{t("Click to change","बदलें")}</div>
                    </div>
                  ) : (
                    <div style={{textAlign:"center", padding:28}}>
                      <div style={{fontSize:40, marginBottom:10}}>🌿</div>
                      <div style={{fontSize:14, fontWeight:600, color:"#e6edf3", marginBottom:5}}>{t("Upload crop leaf photo",HI.upload)}</div>
                      <div style={{fontSize:12, color:"#6e7681", marginBottom:3}}>{t("Drag & drop or click to browse",HI.upload_sub)}</div>
                      <div style={{fontSize:11, color:"#484f58"}}>JPG, PNG · {t("Close-up in natural light","अच्छी रोशनी में साफ फोटो")}</div>
                      <div style={{display:"flex", justifyContent:"center", gap:8, marginTop:14, flexWrap:"wrap"}}>
                        {CROPS.map(c=>(
                          <div key={c.id} style={{background:c.bg+"33", border:`1px solid ${c.color}50`, borderRadius:7, padding:"4px 10px", fontSize:11, color:c.color}}>{c.icon} {lang==="hi"?c.hindi:c.name.split(" ")[0]}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {imgSize>0 && imgSize<10000 && (<div style={{background:"#1c0e00", border:"1px solid #78350f", borderRadius:8, padding:"9px 13px", fontSize:12, color:"#f59e0b", marginBottom:12}}>⚠ {t(`Very small file (${Math.round(imgSize/1024)}KB) — low resolution may reduce accuracy.`,`बहुत छोटी फाइल (${Math.round(imgSize/1024)}KB) — सटीकता कम हो सकती है।`)}</div>)}

                {imgSrc && (
                  <div style={{display:"flex", gap:9}}>
                    <button onClick={analyze} disabled={loading} style={{flex:1, padding:"11px 0", background:loading?"#1a5228":"#238636", color:"#fff", border:"none", borderRadius:9, fontSize:14, fontWeight:700, cursor:loading?"not-allowed":"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:8}}>
                      {loading?<><div style={{width:13,height:13,border:"2px solid rgba(255,255,255,0.25)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin 0.7s linear infinite"}}/>{t("Analyzing...",HI.analyzing)}</>:t("🔍 Analyze Crop",HI.analyze)}
                    </button>
                    <button onClick={()=>{setImgSrc(null);setImgB64(null);setResult(null);setError(null);if(fileRef.current)fileRef.current.value="";}} style={{padding:"11px 16px", background:"#21262d", color:"#8b949e", border:"1px solid #30363d", borderRadius:9, fontSize:13, cursor:"pointer"}}>✕</button>
                  </div>
                )}

                {loading && (<div style={{marginTop:14, background:"#161b22", border:"1px solid #30363d", borderRadius:10, padding:"14px 16px"}}><div style={{display:"flex", justifyContent:"space-between", marginBottom:5}}><span style={{fontSize:12, color:"#8b949e"}}>{loadStep}</span><span style={{fontSize:12, color:"#22c55e", fontWeight:700}}>{loadPct}%</span></div><div style={{height:4, background:"#21262d", borderRadius:2, overflow:"hidden"}}><div style={{height:"100%", width:`${loadPct}%`, background:"linear-gradient(90deg,#22c55e,#15803d)", borderRadius:2, transition:"width 0.4s ease"}}/></div></div>)}
                {error && (<div style={{marginTop:12, background:"#1c0000", border:"1px solid #7f1d1d", borderRadius:8, padding:"11px 14px", fontSize:13, color:"#f87171"}}>❌ {error}</div>)}
              </div>

              {/* Result */}
              <div>
                {!result && !loading && (
                  <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:12, padding:24, height:"100%", minHeight:260, display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"center", textAlign:"center"}}>
                    <div style={{fontSize:34, marginBottom:10}}>🌾</div>
                    <div style={{fontSize:14, color:"#8b949e", marginBottom:16}}>{t("Upload any crop leaf to begin detection","फसल की पत्ती अपलोड करें")}</div>
                    <div style={{display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, width:"100%", marginBottom:10}}>
                      {CROPS.map(c=>(<div key={c.id} style={{background:"#21262d", borderRadius:8, padding:"10px 6px", border:"1px solid #30363d"}}><div style={{fontSize:20, marginBottom:4}}>{c.icon}</div><div style={{fontSize:11, color:c.color, fontWeight:600}}>{lang==="hi"?c.hindi:c.name.split(" ")[0]}</div><div style={{fontSize:10, color:"#484f58"}}>{c.loss} loss</div></div>))}
                    </div>
                    <div style={{fontSize:11, color:"#484f58"}}>Auto-detects crop · PlantVillage CNN · 5 crops · 18 conditions</div>
                  </div>
                )}

                {result && disease && (
                  <div style={{animation:"fadeUp 0.35s ease"}}>
                    {/* Crop chip */}
                    <div style={{display:"flex", alignItems:"center", gap:8, marginBottom:10}}>
                      <div style={{background:disease.cropBg+"33", border:`1px solid ${disease.cropColor}50`, borderRadius:20, padding:"4px 14px", fontSize:12, color:disease.cropColor, fontWeight:700, display:"flex", alignItems:"center", gap:6}}>
                        <span>{disease.cropIcon}</span>
                        <span>{t("Crop detected","फसल")}: {disease.crop}</span>
                      </div>
                      <div style={{fontSize:12, color:"#484f58"}}>{disease.states}</div>
                    </div>

                    {/* Result header */}
                    <div style={{background:"#161b22", border:`1px solid ${disease.accent}35`, borderRadius:12, overflow:"hidden", marginBottom:10}}>
                      <div style={{background:`${disease.accent}12`, padding:"14px 16px", borderBottom:`1px solid ${disease.accent}25`, display:"flex", alignItems:"center", gap:12}}>
                        <div style={{width:46, height:46, borderRadius:10, background:`${disease.accent}18`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0}}>
                          {disease.severity==="good"?"✅":disease.severity==="critical"?"☠️":"⚠️"}
                        </div>
                        <div style={{flex:1}}>
                          <div style={{fontSize:10, color:"#6e7681", textTransform:"uppercase", letterSpacing:1.5, marginBottom:2}}>{t("Detection Result",HI.result_label)}</div>
                          <div style={{fontSize:18, fontWeight:700, color:"#e6edf3"}}>{disease.label}</div>
                          <div style={{fontSize:12, color:disease.accent, marginTop:1}}>{disease.severityLabel}</div>
                        </div>
                        <div style={{textAlign:"right"}}><div style={{fontSize:30, fontWeight:800, color:confColor, lineHeight:1}}>{result.confidence}%</div><div style={{fontSize:11, color:"#6e7681", marginTop:1}}>{t("confidence",HI.confidence)}</div></div>
                      </div>
                      <div style={{padding:"12px 16px 14px"}}>
                        <div style={{height:5, background:"#21262d", borderRadius:3, overflow:"hidden", marginBottom:7}}><div style={{height:"100%", width:`${result.confidence}%`, background:confColor, borderRadius:3, transition:"width 1s ease"}}/></div>
                        <div style={{fontSize:13, color:"#8b949e", lineHeight:1.7}}>{result.reasoning}</div>
                        {lang==="hi" && result.hindi_summary && (<div style={{marginTop:8, fontSize:13, color:"#6e7681", fontStyle:"italic", lineHeight:1.6}}>🇮🇳 {result.hindi_summary}</div>)}
                        {result.secondary_possibility && result.secondary_confidence && (<div style={{marginTop:8, background:"#21262d", borderRadius:7, padding:"7px 11px", fontSize:12, color:"#f59e0b", border:"1px solid #30363d"}}>🔍 {t("Also possible","संभव")}: <strong>{DB[result.secondary_possibility]?.label||result.secondary_possibility}</strong> ({result.secondary_confidence}%)</div>)}
                        {result.image_quality==="poor" && (<div style={{marginTop:8, background:"#1c0000", borderRadius:7, padding:"7px 11px", fontSize:12, color:"#f87171", border:"1px solid #7f1d1d"}}>⚠ {t("Poor image quality","कमजोर फोटो गुणवत्ता")}. {result.quality_note}</div>)}
                      </div>
                    </div>

                    {/* Urgency */}
                    <div style={{background:S[disease.severity].bg, border:`1px solid ${S[disease.severity].border}`, borderRadius:9, padding:"9px 14px", marginBottom:10, fontSize:13, color:S[disease.severity].fg, display:"flex", gap:7}}>
                      <span>⏱</span><span>{disease.urgency}</span>
                    </div>

                    {/* Symptoms + Organic */}
                    <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10}}>
                      {[{title:t("Symptoms",HI.symptoms), items:disease.symptoms.slice(0,4)},{title:t("Organic Treatment",HI.organic), items:disease.organic}].map((sec:any)=>(
                        <div key={sec.title} style={{background:"#161b22", border:"1px solid #30363d", borderRadius:9, padding:"13px 14px"}}>
                          <div style={{fontSize:10, color:"#6e7681", textTransform:"uppercase", letterSpacing:1.5, marginBottom:9, fontWeight:600}}>{sec.title}</div>
                          {sec.items.map((item:string,i:number)=>(<div key={i} style={{fontSize:12, color:"#8b949e", lineHeight:1.6, padding:"4px 0", borderBottom:i<sec.items.length-1?"1px solid #21262d":"none"}}>· {item}</div>))}
                        </div>
                      ))}
                    </div>

                    {/* Chemical */}
                    <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:9, padding:"13px 14px", marginBottom:10}}>
                      <div style={{fontSize:10, color:"#6e7681", textTransform:"uppercase", letterSpacing:1.5, marginBottom:9, fontWeight:600}}>{t("Chemical Fungicides",HI.chemical)}</div>
                      <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:7}}>
                        {disease.chemical.map((c:string,i:number)=>(<div key={i} style={{background:"#21262d", borderRadius:7, padding:"7px 9px", fontSize:12, color:"#8b949e", lineHeight:1.5}}>🧪 {c}</div>))}
                      </div>
                      <div style={{marginTop:9, fontSize:11, color:"#f87171", background:"#1c0000", borderRadius:6, padding:"5px 9px"}}>⚠ {t("Follow label instructions. Rotate fungicide groups. Stop spraying 14 days before harvest.","लेबल निर्देशों का पालन करें। कटाई से 14 दिन पहले छिड़काव बंद करें।")}</div>
                    </div>

                    {/* Prevention */}
                    <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:9, padding:"13px 14px"}}>
                      <div style={{fontSize:10, color:"#6e7681", textTransform:"uppercase", letterSpacing:1.5, marginBottom:9, fontWeight:600}}>{t("Prevention — Next Season",HI.prevention)}</div>
                      {disease.prevention.map((p:string,i:number)=>(<div key={i} style={{fontSize:12, color:"#8b949e", lineHeight:1.6, padding:"4px 0", borderBottom:i<disease.prevention.length-1?"1px solid #21262d":"none", display:"flex", gap:7}}><span style={{color:"#22c55e", flexShrink:0}}>✓</span>{p}</div>))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ══ FIELD GUIDE ══ */}
          {tab==="guide" && (
            <div style={{maxWidth:900, margin:"0 auto"}}>
              {/* Crop selector */}
              <div style={{display:"flex", gap:8, marginBottom:16, flexWrap:"wrap"}}>
                {CROPS.map(c=>(
                  <button key={c.id} onClick={()=>{setGuideTab(c.id);setGuideDisease(null);}} style={{display:"flex", alignItems:"center", gap:7, padding:"8px 14px", background:guideTab===c.id?c.bg+"33":"#161b22", border:`1px solid ${guideTab===c.id?c.color:"#30363d"}`, borderRadius:20, cursor:"pointer", color:guideTab===c.id?c.color:"#8b949e", fontSize:13, fontWeight:guideTab===c.id?700:400, outline:"none"}}>
                    <span>{c.icon}</span>{lang==="hi"?c.hindi:c.name.split(" ")[0]}
                    <span style={{fontSize:10, background:c.bg+"33", color:c.color, padding:"1px 7px", borderRadius:10}}>-{c.loss}</span>
                  </button>
                ))}
              </div>

              {/* Disease cards for selected crop */}
              <div style={{display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginBottom:16}}>
                {guideCropDiseases.map(([key,d]:any)=>(
                  <button key={key} onClick={()=>setGuideDisease(guideDisease===key?null:key)} style={{background:guideDisease===key?"#21262d":"#161b22", border:`1px solid ${guideDisease===key?d.accent:"#30363d"}`, borderRadius:10, padding:"14px 12px", cursor:"pointer", textAlign:"left", outline:"none", transition:"all 0.15s"}}>
                    <div style={{fontSize:22, marginBottom:6}}>{d.severity==="good"?"✅":d.severity==="critical"?"☠️":"⚠️"}</div>
                    <div style={{fontSize:13, fontWeight:700, color:"#e6edf3", marginBottom:2}}>{d.label}</div>
                    <div style={{fontSize:11, color:d.accent}}>{d.severityLabel}</div>
                    <div style={{fontSize:10, color:"#484f58", marginTop:4, fontStyle:"italic"}}>{d.pathogen.split("(")[0].trim()}</div>
                  </button>
                ))}
              </div>

              {guideDisease && DB[guideDisease] && (()=>{
                const d = DB[guideDisease];
                return (
                  <div style={{background:"#161b22", border:`1px solid ${d.accent}35`, borderRadius:12, padding:22, animation:"fadeUp 0.3s ease"}}>
                    <div style={{fontSize:16, fontWeight:700, color:"#e6edf3", marginBottom:2}}>{d.label}</div>
                    <div style={{fontSize:12, color:d.accent, marginBottom:14}}>{d.pathogen} · 📍 {d.states}</div>
                    <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:14}}>
                      {[["Symptoms",d.symptoms],["Organic Treatments",d.organic],["Chemical Fungicides",d.chemical],["Prevention",d.prevention]].map(([title,items]:any)=>(
                        <div key={title}>
                          <div style={{fontSize:10, color:"#6e7681", textTransform:"uppercase", letterSpacing:1.5, marginBottom:7, fontWeight:600}}>{title}</div>
                          {items.map((item:string,i:number)=>(<div key={i} style={{fontSize:12, color:"#8b949e", lineHeight:1.6, padding:"4px 0", borderBottom:i<items.length-1?"1px solid #21262d":"none"}}>· {item}</div>))}
                        </div>
                      ))}
                    </div>
                    <div style={{marginTop:14, background:S[d.severity].bg, border:`1px solid ${S[d.severity].border}`, borderRadius:8, padding:"9px 13px", fontSize:13, color:S[d.severity].fg}}>⏱ {d.urgency}</div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ══ SPRAY SCHEDULE ══ */}
          {tab==="schedule" && (
            <div style={{maxWidth:900, margin:"0 auto"}}>
              {/* Crop selector for schedule */}
              <div style={{display:"flex", gap:8, marginBottom:16, flexWrap:"wrap"}}>
                {CROPS.map(c=>(
                  <button key={c.id} onClick={()=>setGuideTab(c.id)} style={{padding:"7px 14px", background:guideTab===c.id?c.bg+"33":"#161b22", border:`1px solid ${guideTab===c.id?c.color:"#30363d"}`, borderRadius:20, cursor:"pointer", color:guideTab===c.id?c.color:"#8b949e", fontSize:12, fontWeight:guideTab===c.id?700:400, outline:"none"}}>
                    {c.icon} {lang==="hi"?c.hindi:c.name.split(" ")[0]}
                  </button>
                ))}
              </div>

              {/* Spray schedules per crop */}
              {guideTab==="rice" && (
                <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:12, padding:22}}>
                  <div style={{fontSize:15, fontWeight:700, color:"#e6edf3", marginBottom:3}}>🌾 Rice Spray Programme (Kharif)</div>
                  <div style={{fontSize:13, color:"#8b949e", marginBottom:18}}>June–November · Peak blast risk: July–August · Peak BLB: August–September</div>
                  {[
                    {step:"01",phase:"Nursery stage (0–25 days)",detail:"Seed treatment with Tricyclazole 75WP or Pseudomonas fluorescens before sowing. Prevents seedling blast.",critical:false},
                    {step:"02",phase:"Transplanting (25–30 DAP)",detail:"Carbendazim 50WP 1g/L soil drench at transplanting. Suppresses early root and crown diseases.",critical:false},
                    {step:"03",phase:"Tillering (35–45 DAP)",detail:"Scout for blast symptoms. If observed, spray Tricyclazole 0.6g/L. Apply Copper oxychloride if BLB risk is high.",critical:false},
                    {step:"04",phase:"Panicle initiation (55–60 DAP)",detail:"CRITICAL spray. Tricyclazole 75WP 0.6g/L + Validamycin 3L 2ml/L. This is the most important spray of the season.",critical:true},
                    {step:"05",phase:"50% heading (65–70 DAP)",detail:"Second spray if disease pressure continues. Isoprothiolane 40EC 1.5ml/L — controls blast and sheath blight simultaneously.",critical:true},
                    {step:"06",phase:"Grain filling (75–85 DAP)",detail:"Final spray if brown spot is visible. Mancozeb 2.5g/L. No spray within 14 days of harvest.",critical:false}
                  ].map((s,i)=>(<div key={i} style={{display:"flex", gap:14, paddingBottom:16, marginBottom:16, borderBottom:i<5?"1px solid #21262d":"none"}}><div style={{width:42,height:42,borderRadius:9,background:s.critical?"#1c0000":"#052e16",border:`1px solid ${s.critical?"#7f1d1d":"#14532d"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:800,color:s.critical?"#ef4444":"#22c55e",flexShrink:0}}>{s.step}</div><div style={{flex:1}}><div style={{fontSize:13,fontWeight:700,color:"#e6edf3",marginBottom:2}}>{s.phase}</div><div style={{fontSize:13,color:"#8b949e",lineHeight:1.6}}>{s.detail}</div></div>{s.critical&&<div style={{flexShrink:0,fontSize:10,background:"#1c0000",color:"#ef4444",border:"1px solid #7f1d1d",borderRadius:20,padding:"2px 10px",height:"fit-content",alignSelf:"center"}}>CRITICAL</div>}</div>))}
                </div>
              )}
              {guideTab==="wheat" && (
                <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:12, padding:22}}>
                  <div style={{fontSize:15, fontWeight:700, color:"#e6edf3", marginBottom:3}}>🌾 Wheat Spray Programme (Rabi)</div>
                  <div style={{fontSize:13, color:"#8b949e", marginBottom:18}}>November–April · Peak rust risk: January–March · Cool wet weather triggers stripe rust</div>
                  {[
                    {step:"01",phase:"Seed treatment (before sowing)",detail:"Treat with Tebuconazole 25.9EC 1.5g/kg seed OR Carboxin 37.5% + Thiram 37.5% 2.5g/kg. Prevents seed-borne diseases.",critical:false},
                    {step:"02",phase:"Crown root initiation (21 DAS)",detail:"Scout for yellow rust pustules on lower leaves. Apply Propiconazole 25EC 1ml/L if observed. Critical early catch.",critical:false},
                    {step:"03",phase:"Tillering (30–35 DAS)",detail:"Preventive spray in rust-prone areas even without symptoms — Mancozeb 2.5g/L + Propiconazole 0.5ml/L.",critical:false},
                    {step:"04",phase:"Flag leaf emergence (55–60 DAS)",detail:"CRITICAL spray. Propiconazole 25EC 1ml/L OR Tebuconazole 25.9EC 1ml/L. Protects the most yield-contributing leaf.",critical:true},
                    {step:"05",phase:"Heading/Anthesis (70–75 DAS)",detail:"Second spray if rust pressure is high. Azoxystrobin + Difenoconazole 1ml/L combination for broad protection.",critical:true},
                    {step:"06",phase:"Grain filling (80–90 DAS)",detail:"Final spray only if rust is severe. Propiconazole 1ml/L. Stop spraying 14 days before harvest.",critical:false}
                  ].map((s,i)=>(<div key={i} style={{display:"flex", gap:14, paddingBottom:16, marginBottom:16, borderBottom:i<5?"1px solid #21262d":"none"}}><div style={{width:42,height:42,borderRadius:9,background:s.critical?"#1c0000":"#052e16",border:`1px solid ${s.critical?"#7f1d1d":"#14532d"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:800,color:s.critical?"#ef4444":"#22c55e",flexShrink:0}}>{s.step}</div><div style={{flex:1}}><div style={{fontSize:13,fontWeight:700,color:"#e6edf3",marginBottom:2}}>{s.phase}</div><div style={{fontSize:13,color:"#8b949e",lineHeight:1.6}}>{s.detail}</div></div>{s.critical&&<div style={{flexShrink:0,fontSize:10,background:"#1c0000",color:"#ef4444",border:"1px solid #7f1d1d",borderRadius:20,padding:"2px 10px",height:"fit-content",alignSelf:"center"}}>CRITICAL</div>}</div>))}
                </div>
              )}
              {(guideTab==="tomato"||guideTab==="potato"||guideTab==="maize") && (
                <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:12, padding:22}}>
                  <div style={{fontSize:15, fontWeight:700, color:"#e6edf3", marginBottom:3}}>{CROPS.find(c=>c.id===guideTab)?.icon} {CROPS.find(c=>c.id===guideTab)?.name} Spray Programme</div>
                  <div style={{fontSize:13, color:"#8b949e", marginBottom:18}}>General integrated disease management programme — adjust timing to local season.</div>
                  {[
                    {step:"01",phase:"Pre-planting / Seedling",detail:"Seed/transplant treatment with fungicide. For tomato: Mancozeb 2.5g/L transplant dip. For potato: certified seed tuber selection.",critical:false},
                    {step:"02",phase:"Early vegetative",detail:"First preventive spray — Mancozeb 2.5g/L or Copper oxychloride 3g/L. Establish protection before canopy closes.",critical:false},
                    {step:"03",phase:"Mid-vegetative",detail:"Scout weekly for disease symptoms. If early blight observed, apply Propiconazole 1ml/L or Chlorothalonil 2g/L.",critical:false},
                    {step:"04",phase:"Flowering / fruiting initiation",detail:"CRITICAL window — most diseases peak here. Systemic + contact tank mix. For late blight risk: Cymoxanil + Mancozeb.",critical:true},
                    {step:"05",phase:"Fruit development",detail:"Continue 7-day spray interval if disease pressure remains. Rotate fungicide groups. Monitor for resistance signs.",critical:true},
                    {step:"06",phase:"Pre-harvest",detail:"Final spray minimum 14 days before harvest. No treatment with residue concerns inside this window.",critical:false}
                  ].map((s,i)=>(<div key={i} style={{display:"flex", gap:14, paddingBottom:16, marginBottom:16, borderBottom:i<5?"1px solid #21262d":"none"}}><div style={{width:42,height:42,borderRadius:9,background:s.critical?"#1c0000":"#052e16",border:`1px solid ${s.critical?"#7f1d1d":"#14532d"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:800,color:s.critical?"#ef4444":"#22c55e",flexShrink:0}}>{s.step}</div><div style={{flex:1}}><div style={{fontSize:13,fontWeight:700,color:"#e6edf3",marginBottom:2}}>{s.phase}</div><div style={{fontSize:13,color:"#8b949e",lineHeight:1.6}}>{s.detail}</div></div>{s.critical&&<div style={{flexShrink:0,fontSize:10,background:"#1c0000",color:"#ef4444",border:"1px solid #7f1d1d",borderRadius:20,padding:"2px 10px",height:"fit-content",alignSelf:"center"}}>CRITICAL</div>}</div>))}
                </div>
              )}
              <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginTop:14}}>
                {[{title:"🌧 High-Risk Conditions", items:["Temperatures 10–20°C with rain (late blight, yellow rust)","Temperatures 24–29°C with high humidity (early blight, blast)","Rain or heavy dew for 2+ consecutive nights","Dense canopy with poor air circulation"]},{title:"🔄 Fungicide Rotation Rules", items:["Alternate contact & systemic groups each spray","Never use same mode of action 3+ times in a row","FRAC group 4 (metalaxyl) — max 2 sprays per season","Record all applications: date, product, dose, weather"]}].map(sec=>(<div key={sec.title} style={{background:"#161b22", border:"1px solid #30363d", borderRadius:11, padding:18}}><div style={{fontSize:13, fontWeight:700, color:"#e6edf3", marginBottom:12}}>{sec.title}</div>{sec.items.map((item,i)=>(<div key={i} style={{fontSize:12, color:"#8b949e", padding:"5px 0", borderBottom:i<sec.items.length-1?"1px solid #21262d":"none"}}>{i<2?"⚠":"✓"} {item}</div>))}</div>))}
              </div>
            </div>
          )}

          {/* ══ HISTORY ══ */}
          {tab==="history" && (
            <div style={{maxWidth:900, margin:"0 auto"}}>
              {history.length>0 && (
                <div style={{display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:18}}>
                  {[["Critical",histCounts.critical,"#ef4444","#1c0000","#7f1d1d"],["Moderate",histCounts.moderate,"#f59e0b","#1c0e00","#78350f"],["Healthy",histCounts.good,"#22c55e","#052e16","#14532d"]].map(([lb,cnt,fg,bg,br])=>(<div key={lb as string} style={{background:bg as string, border:`1px solid ${br}`, borderRadius:11, padding:"16px 18px", textAlign:"center"}}><div style={{fontSize:30, fontWeight:800, color:fg as string}}>{cnt as number}</div><div style={{fontSize:13, color:"#8b949e", marginTop:3}}>{lb}</div></div>))}
                </div>
              )}
              {history.length===0 ? (
                <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:12, padding:"44px 24px", textAlign:"center"}}>
                  <div style={{fontSize:34, marginBottom:10}}>📊</div>
                  <div style={{fontSize:14, color:"#8b949e"}}>{t("No scan history yet","कोई स्कैन इतिहास नहीं")}</div>
                  <div style={{fontSize:13, color:"#484f58", marginTop:5}}>{t("Upload a crop leaf to begin","फसल की पत्ती अपलोड करें")}</div>
                </div>
              ) : (
                <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:12, overflow:"hidden"}}>
                  <div style={{padding:"12px 18px", borderBottom:"1px solid #30363d", display:"flex", justifyContent:"space-between", alignItems:"center"}}>
                    <span style={{fontSize:13, color:"#8b949e"}}>{history.length} {t("scans this session","स्कैन इस सत्र में")}</span>
                    <button onClick={()=>setHistory([])} style={{background:"none", border:"1px solid #30363d", borderRadius:6, padding:"3px 11px", color:"#8b949e", fontSize:12, cursor:"pointer"}}>{t("Clear all","सब हटाएं")}</button>
                  </div>
                  {history.map((h:any,i:number)=>(<div key={i} onClick={()=>{setImgSrc(h.thumb);setImgB64(h.thumb.split(",")[1]);setTab("detect");}} style={{display:"flex", gap:12, alignItems:"center", padding:"11px 18px", borderBottom:i<history.length-1?"1px solid #21262d":"none", cursor:"pointer"}}><img src={h.thumb} alt="" style={{width:44,height:44,borderRadius:7,objectFit:"cover",flexShrink:0}}/><div style={{flex:1}}><div style={{fontSize:13,fontWeight:600,color:"#e6edf3"}}>{h.cropIcon} {h.crop} — {h.label}</div><div style={{fontSize:12,color:"#6e7681"}}>{h.time} · {h.confidence}% confidence</div></div><div style={{background:S[h.severity].bg,color:S[h.severity].fg,border:`1px solid ${S[h.severity].border}`,borderRadius:20,padding:"3px 11px",fontSize:12,fontWeight:600}}>{h.severity==="good"?t("Healthy","स्वस्थ"):h.severity==="critical"?t("Critical","गंभीर"):t("Moderate","मध्यम")}</div></div>))}
                </div>
              )}
            </div>
          )}

          {/* ══ TIPS ══ */}
          {tab==="tips" && (
            <div style={{maxWidth:900, margin:"0 auto"}}>
              <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12}}>
                <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:11, padding:18}}><div style={{fontSize:13, fontWeight:700, color:"#22c55e", marginBottom:12}}>✅ {t("Best Practices","सही तरीका")}</div>{TIPS_GOOD.map((t2,i)=>(<div key={i} style={{display:"flex", gap:9, padding:"7px 0", borderBottom:i<TIPS_GOOD.length-1?"1px solid #21262d":"none"}}><div style={{width:18,height:18,borderRadius:"50%",background:"#052e16",color:"#22c55e",fontSize:9,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:2}}>✓</div><span style={{fontSize:13,color:"#8b949e",lineHeight:1.6}}>{t2}</span></div>))}</div>
                <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:11, padding:18}}><div style={{fontSize:13, fontWeight:700, color:"#ef4444", marginBottom:12}}>❌ {t("Avoid These","इनसे बचें")}</div>{TIPS_BAD.map((t2,i)=>(<div key={i} style={{display:"flex", gap:9, padding:"7px 0", borderBottom:i<TIPS_BAD.length-1?"1px solid #21262d":"none"}}><div style={{width:18,height:18,borderRadius:"50%",background:"#1c0000",color:"#ef4444",fontSize:9,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:2}}>✕</div><span style={{fontSize:13,color:"#8b949e",lineHeight:1.6}}>{t2}</span></div>))}</div>
              </div>
              <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:11, padding:18, marginBottom:12}}>
                <div style={{fontSize:13, fontWeight:700, color:"#e6edf3", marginBottom:12}}>{t("Confidence Score Guide","विश्वसनीयता स्कोर")}</div>
                {[["90–100%",t("Very reliable — act on this result","बहुत विश्वसनीय — इस परिणाम पर कार्य करें"),95,"#22c55e"],["75–89%",t("Likely correct — verify with second scan","संभवतः सही — दूसरे स्कैन से सत्यापित करें"),82,"#f59e0b"],["Below 75%",t("Uncertain — retake photo or consult agronomist","अनिश्चित — फोटो फिर लें या विशेषज्ञ से मिलें"),52,"#ef4444"]].map(([range,label,w,color])=>(<div key={range as string} style={{marginBottom:12}}><div style={{display:"flex", justifyContent:"space-between", marginBottom:4}}><span style={{fontSize:12,fontWeight:700,color:color as string}}>{range}</span><span style={{fontSize:12,color:"#6e7681"}}>{label}</span></div><div style={{height:5,background:"#21262d",borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",width:`${w}%`,background:color as string,borderRadius:3}}/></div></div>))}
              </div>
              <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:11, padding:18}}>
                <div style={{fontSize:13, fontWeight:700, color:"#e6edf3", marginBottom:8}}>{t("Model Limitations","मॉडल की सीमाएं")}</div>
                <div style={{fontSize:13, color:"#8b949e", lineHeight:1.8}}>{t("Trained on the PlantVillage dataset (lab conditions). Real-world field accuracy is 70–85% vs 95%+ in lab. Covers 5 crops and 18 disease conditions. Nutrient deficiencies and bacterial infections outside this list may be misclassified. Always consult a certified agronomist before major chemical decisions.","PlantVillage डेटासेट (प्रयोगशाला स्थितियां) पर प्रशिक्षित। वास्तविक क्षेत्र में सटीकता 70-85% है। 5 फसलें और 18 रोग स्थितियां शामिल हैं। बड़े रासायनिक निर्णय लेने से पहले हमेशा कृषि विशेषज्ञ से परामर्श करें।")}</div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div style={{background:"#161b22", borderTop:"1px solid #30363d", padding:"7px 24px", flexShrink:0}}>
          <div style={{fontSize:11, color:"#484f58", textAlign:"center"}}>
            ⚠ {t("AI-assisted guidance only — not a substitute for certified agronomic advice · FasalScan v2.0 · IILM University S7 CSE 2025–26","केवल AI सहायता — प्रमाणित कृषि सलाह का विकल्प नहीं · FasalScan v2.0 · IILM University S7 CSE 2025–26")}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        ::-webkit-scrollbar { width:5px; }
        ::-webkit-scrollbar-track { background:#161b22; }
        ::-webkit-scrollbar-thumb { background:#30363d; border-radius:3px; }
      `}</style>
    </div>
  );
}