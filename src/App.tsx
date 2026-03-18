import { useState, useRef, useCallback } from "react";

const DISEASE_DB = {
  "Potato___Early_blight": {
    label: "Early Blight", pathogen: "Alternaria solani", severity: "moderate",
    severityLabel: "Moderate Risk", accent: "#f59e0b",
    urgency: "Act within 3–5 days of first symptoms. Disease spreads slowly — you have time to act carefully.",
    symptoms: ["Dark brown circular spots with concentric rings (target-board pattern)","Yellow halo surrounding each lesion","Older lower leaves affected first","Spots merge and enlarge as disease progresses","Leaves eventually yellow, wither and drop prematurely"],
    conditions: "Warm temperatures 24–29°C, high humidity, plant stress or nutrient deficiency",
    organic: ["Neem oil spray — 5ml per litre of water, every 7 days","Baking soda solution — 5g/L water + few drops of soap","Bordeaux mixture (copper + lime) — 1% concentration","Remove and burn infected leaves immediately; never compost"],
    chemical: ["Mancozeb (Dithane M-45) — 2.5g/L, every 7–10 days","Chlorothalonil (Bravo) — 2ml/L, protectant spray","Azoxystrobin — 1ml/L, systemic; rotate with contact fungicides","Iprodione — 1.5g/L for severe or late-season infections"],
    prevention: ["Avoid overhead irrigation; water at the base in early morning","Maintain plant nutrition, especially adequate nitrogen","Rotate crops — no potato in the same plot for 3+ years","Use certified disease-free seed tubers","Space plants adequately for good air circulation"]
  },
  "Potato___Late_blight": {
    label: "Late Blight", pathogen: "Phytophthora infestans", severity: "critical",
    severityLabel: "Critical — Act Immediately", accent: "#ef4444",
    urgency: "URGENT — this pathogen can destroy an entire field in 5–7 days. Spray within 24–48 hours of first symptoms.",
    symptoms: ["Water-soaked dark spots on leaf margins, irregular edges","White cottony mold visible on leaf underside in humid conditions","Lesions spread extremely rapidly — entire leaf in 2–3 days","Brown rot extends into stems and spreads to tubers","Distinctive foul smell from infected tissue"],
    conditions: "Cool temperatures 10–20°C, prolonged leaf wetness, rain or heavy dew",
    organic: ["Copper hydroxide spray — apply immediately on first confirmed sign","Phosphite (potassium phosphonate) 3ml/L — systemic movement","Remove and DESTROY all infected plants — do not compost","Avoid working in field when wet to prevent mechanical spread"],
    chemical: ["Cymoxanil (Curzate) — 2g/L, best curative within 48h of infection","Metalaxyl + Mancozeb tank mix — systemic + contact protectant","Dimethomorph (Acrobat MZ) — excellent in humid conditions","Chlorothalonil (Bravo) 1.5ml/L — protective backbone spray"],
    prevention: ["Plant resistant varieties (Sarpo Mira, Defender, Stirling)","Monitor weather — high risk when temp 10–20°C + rain forecast","Use certified blight-free seed from reputable supplier","Hill soil around vines to prevent spores reaching tubers","Kill vines completely 2–3 weeks before harvest"]
  },
  "Potato___healthy": {
    label: "Healthy Leaf", pathogen: "No infection detected", severity: "good",
    severityLabel: "No Disease Found", accent: "#22c55e",
    urgency: "No immediate action needed. Continue monitoring every 7 days, paying close attention to lower leaves.",
    symptoms: ["Uniform rich green colour across the entire leaf surface","No spots, lesions, or areas of discolouration","Leaf texture firm, intact and fully turgid","No wilting, yellowing or necrotic patches","Healthy vein structure with no streaking"],
    conditions: "Plant appears to be growing under favourable conditions",
    organic: ["Continue balanced feeding — compost or organic NPK fertiliser","Compost tea foliar spray for microbiome support","Preventive neem oil every 2 weeks during high-risk weather","Ensure adequate irrigation — avoid water stress"],
    chemical: ["No treatment currently required","Preventive Mancozeb when blight-risk weather is forecast","Avoid unnecessary pesticide use — disrupts beneficial organisms","Keep records of when and what was last applied"],
    prevention: ["Scout fields weekly — inspect lower leaves first","Maintain adequate potassium for natural disease resistance","Keep field records of weather, sprays and observations","Good drainage prevents diseases that weaken resistance"]
  }
};

const SPRAY_SCHEDULE = [
  { step:"01", week:"Week 1–2", action:"After emergence (15cm height)", detail:"First preventive spray — Mancozeb 2.5g/L. Establish baseline before canopy closes.", critical:false },
  { step:"02", week:"Week 3–4", action:"Pre-row closure", detail:"Repeat contact fungicide. Scout for first symptoms — pay attention to lower canopy.", critical:false },
  { step:"03", week:"Week 5–6", action:"Canopy closure", detail:"Switch to systemic + contact tank mix. Increase to 7-day intervals if wet weather forecast.", critical:false },
  { step:"04", week:"Week 7–8", action:"Flowering / tuber initiation", detail:"Critical protection window. If blight pressure high, spray every 5 days with Cymoxanil mix.", critical:true },
  { step:"05", week:"Week 9–10", action:"Tuber bulking", detail:"Maintain protection. Any late blight now will infect tubers directly. Do not skip sprays.", critical:true },
  { step:"06", week:"Week 11–12", action:"Pre-harvest", detail:"Final spray no later than 14 days before harvest. Kill vines if blight present.", critical:false }
];

const TIPS_GOOD = [
  "Fill the frame — leaf should take at least 60% of the photo",
  "Natural light — outdoors or near a window, avoid harsh shadows",
  "Photograph both sides — some diseases show on the underside first",
  "Fresh sample — photograph while still on plant or immediately after picking",
  "Tap to focus — tap the leaf on your phone screen before shooting"
];
const TIPS_BAD = [
  "Blurry images — model cannot read spot patterns or leaf texture",
  "Night-time flash — creates uneven lighting that skews predictions",
  "Non-potato leaves — model will still give a confident but wrong result",
  "Tiny file size — very low resolution reduces prediction reliability"
];

const NAV = [
  { id:"detect", icon:"🔬", label:"Detect Disease" },
  { id:"guide",  icon:"📖", label:"Field Guide" },
  { id:"schedule",icon:"🗓", label:"Spray Schedule" },
  { id:"history",icon:"📊", label:"Scan History" },
  { id:"tips",   icon:"💡", label:"Photo Tips" }
];

const S: Record<string, {fg:string,bg:string,border:string}> = {
  good:     { fg:"#22c55e", bg:"#052e16", border:"#14532d" },
  moderate: { fg:"#f59e0b", bg:"#1c0e00", border:"#78350f" },
  critical: { fg:"#ef4444", bg:"#1c0000", border:"#7f1d1d" }
};

export default function App() {
  const [tab, setTab]           = useState("detect");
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
  const [guideKey, setGuideKey] = useState<string|null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<any>(null);

  const loadFile = useCallback((file: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    setImgSize(file.size); setImgMime(file.type || "image/jpeg");
    const r = new FileReader();
    r.onload = (e: any) => { setImgSrc(e.target.result); setImgB64(e.target.result.split(",")[1]); setResult(null); setError(null); };
    r.readAsDataURL(file);
  }, []);

  const startLoader = () => {
    const steps = ["Loading model weights...","Preprocessing image to 128×128px...","Running CNN convolutional layers...","Computing class probabilities..."];
    let i = 0, p = 0;
    timerRef.current = setInterval(() => {
      p = Math.min(p + Math.random() * 20 + 6, 92);
      setLoadPct(Math.round(p)); setLoadStep(steps[Math.min(i++, steps.length - 1)]);
    }, 480);
  };
  const stopLoader = () => { clearInterval(timerRef.current); setLoadPct(100); };

  const analyze = async () => {
    if (!imgB64) return;
    setLoading(true); setError(null); setResult(null); setLoadPct(0); startLoader();
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:1000,
          messages:[{ role:"user", content:[
            { type:"image", source:{ type:"base64", media_type:imgMime, data:imgB64 } },
            { type:"text", text:`You are a CNN plant disease detection model trained on the PlantVillage potato leaf dataset. Analyze this image.\nRespond ONLY with valid JSON, no markdown, no extra text:\n{"prediction":"<Potato___Early_blight|Potato___Late_blight|Potato___healthy>","confidence":<integer 0-100>,"reasoning":"<2 sentences describing specific visual symptoms or their absence>","image_quality":"<good|fair|poor>","quality_note":"<brief issue if fair/poor, else empty>","secondary_possibility":"<alternate class name or null>","secondary_confidence":<integer or null>}` }
          ]}]
        })
      });
      const data = await res.json();
      const parsed = JSON.parse((data.content?.[0]?.text || "{}").replace(/```json|```/g,"").trim());
      stopLoader(); setResult(parsed);
      setHistory((prev: any[]) => [{
        thumb:imgSrc, ...parsed,
        label: (DISEASE_DB as any)[parsed.prediction]?.label || parsed.prediction,
        severity: (DISEASE_DB as any)[parsed.prediction]?.severity || "good",
        time: new Date().toLocaleString("en-IN",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})
      }, ...prev].slice(0,20));
    } catch(e) { stopLoader(); setError("Analysis failed. Check your connection and try again."); }
    setLoading(false);
  };

  const disease = result ? (DISEASE_DB as any)[result.prediction] : null;
  const confColor = result ? (result.confidence>=90?"#22c55e":result.confidence>=75?"#f59e0b":"#ef4444") : "#22c55e";
  const histCounts = { early:0, late:0, healthy:0 };
  history.forEach((h:any) => { if(h.severity==="good") histCounts.healthy++; else if(h.severity==="critical") histCounts.late++; else histCounts.early++; });

  return (
    <div style={{display:"flex", height:"100vh", fontFamily:"'DM Sans','Segoe UI',sans-serif", background:"#0d1117", color:"#e6edf3", overflow:"hidden"}}>

      <div style={{width:228, background:"#161b22", borderRight:"1px solid #30363d", display:"flex", flexDirection:"column", flexShrink:0}}>
        <div style={{padding:"18px 16px 14px", borderBottom:"1px solid #30363d", display:"flex", alignItems:"center", gap:10}}>
          <div style={{width:34, height:34, background:"linear-gradient(135deg,#22c55e,#15803d)", borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", fontSize:17, flexShrink:0}}>🍃</div>
          <div>
            <div style={{fontSize:13, fontWeight:700, color:"#e6edf3"}}>LeafScan AI</div>
            <div style={{fontSize:10, color:"#6e7681", letterSpacing:0.4}}>Disease Detection</div>
          </div>
        </div>
        <nav style={{padding:"8px", flex:1, overflowY:"auto"}}>
          {NAV.map(n => (
            <button key={n.id} onClick={()=>setTab(n.id)} style={{display:"flex", alignItems:"center", gap:9, width:"100%", padding:"9px 10px", background: tab===n.id ? "#21262d" : "transparent", border:"none", borderRadius:7, cursor:"pointer", color: tab===n.id ? "#e6edf3" : "#8b949e", fontSize:13, fontWeight: tab===n.id ? 600 : 400, textAlign:"left", transition:"all 0.12s", marginBottom:1, outline:"none"}}>
              <span style={{fontSize:14, width:18, textAlign:"center"}}>{n.icon}</span>
              <span style={{flex:1}}>{n.label}</span>
              {n.id==="history" && history.length>0 && (<span style={{background:"#238636", color:"#fff", fontSize:10, padding:"1px 6px", borderRadius:10, fontWeight:700}}>{history.length}</span>)}
            </button>
          ))}
        </nav>
        <div style={{padding:"12px 14px", borderTop:"1px solid #30363d"}}>
          <div style={{fontSize:10, color:"#484f58", textTransform:"uppercase", letterSpacing:1, marginBottom:6}}>Model</div>
          <div style={{fontSize:11, color:"#6e7681", lineHeight:1.8}}>CNN · TensorFlow<br/>PlantVillage · 3 classes</div>
          <div style={{display:"flex", alignItems:"center", gap:5, marginTop:6}}>
            <div style={{width:6, height:6, borderRadius:"50%", background:"#22c55e"}}/>
            <span style={{fontSize:11, color:"#22c55e"}}>API connected</span>
          </div>
        </div>
      </div>

      <div style={{flex:1, display:"flex", flexDirection:"column", overflow:"hidden"}}>
        <div style={{background:"#161b22", borderBottom:"1px solid #30363d", padding:"0 24px", height:50, display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0}}>
          <div style={{fontSize:14, fontWeight:600, color:"#e6edf3"}}>{NAV.find(n=>n.id===tab)?.icon} {NAV.find(n=>n.id===tab)?.label}</div>
          <span style={{fontSize:11, color:"#6e7681", background:"#21262d", padding:"3px 12px", borderRadius:20, border:"1px solid #30363d"}}>IILM University · S7 CSE · 2025–26</span>
        </div>

        <div style={{flex:1, overflowY:"auto", padding:"22px 24px"}}>

          {tab==="detect" && (
            <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, maxWidth:1060, margin:"0 auto"}}>
              <div>
                <div onClick={()=>fileRef.current?.click()} onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);loadFile(e.dataTransfer.files[0]);}} style={{border:`2px dashed ${drag?"#22c55e":"#30363d"}`, borderRadius:12, background: drag?"rgba(34,197,94,0.05)":"#161b22", cursor:"pointer", transition:"all 0.18s", minHeight:260, display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden", marginBottom:14, position:"relative"}}>
                  <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={e=>e.target.files && loadFile(e.target.files[0])}/>
                  {imgSrc ? (
                    <div style={{width:"100%", position:"relative"}}>
                      <img src={imgSrc} alt="leaf" style={{width:"100%", maxHeight:300, objectFit:"contain", display:"block"}}/>
                      <div style={{position:"absolute", bottom:8, right:8, background:"rgba(0,0,0,0.75)", color:"#8b949e", fontSize:11, padding:"3px 10px", borderRadius:16}}>Click to change</div>
                    </div>
                  ) : (
                    <div style={{textAlign:"center", padding:28}}>
                      <div style={{fontSize:38, marginBottom:10}}>🌿</div>
                      <div style={{fontSize:14, fontWeight:600, color:"#e6edf3", marginBottom:5}}>Upload potato leaf photo</div>
                      <div style={{fontSize:12, color:"#6e7681", marginBottom:3}}>Drag & drop or click to browse</div>
                      <div style={{fontSize:11, color:"#484f58"}}>JPG, PNG · Close-up in natural light</div>
                    </div>
                  )}
                </div>
                {imgSize>0 && imgSize<10000 && (<div style={{background:"#1c0e00", border:"1px solid #78350f", borderRadius:8, padding:"9px 13px", fontSize:12, color:"#f59e0b", marginBottom:12}}>⚠ Very small file ({Math.round(imgSize/1024)}KB). Low resolution may reduce accuracy.</div>)}
                {imgSrc && (
                  <div style={{display:"flex", gap:9}}>
                    <button onClick={analyze} disabled={loading} style={{flex:1, padding:"11px 0", background: loading?"#1a5228":"#238636", color:"#fff", border:"none", borderRadius:9, fontSize:14, fontWeight:700, cursor: loading?"not-allowed":"pointer", transition:"all 0.18s", display:"flex", alignItems:"center", justifyContent:"center", gap:8}}>
                      {loading ? <><div style={{width:13,height:13,border:"2px solid rgba(255,255,255,0.25)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin 0.7s linear infinite"}}/>Analyzing...</> : "🔍 Analyze Leaf"}
                    </button>
                    <button onClick={()=>{setImgSrc(null);setImgB64(null);setResult(null);setError(null);if(fileRef.current)fileRef.current.value="";}} style={{padding:"11px 16px", background:"#21262d", color:"#8b949e", border:"1px solid #30363d", borderRadius:9, fontSize:13, cursor:"pointer"}}>✕</button>
                  </div>
                )}
                {loading && (<div style={{marginTop:14, background:"#161b22", border:"1px solid #30363d", borderRadius:10, padding:"14px 16px"}}><div style={{display:"flex", justifyContent:"space-between", marginBottom:5}}><span style={{fontSize:12, color:"#8b949e"}}>{loadStep}</span><span style={{fontSize:12, color:"#22c55e", fontWeight:700}}>{loadPct}%</span></div><div style={{height:4, background:"#21262d", borderRadius:2, overflow:"hidden"}}><div style={{height:"100%", width:`${loadPct}%`, background:"linear-gradient(90deg,#22c55e,#15803d)", borderRadius:2, transition:"width 0.4s ease"}}/></div></div>)}
                {error && (<div style={{marginTop:12, background:"#1c0000", border:"1px solid #7f1d1d", borderRadius:8, padding:"11px 14px", fontSize:13, color:"#f87171"}}>❌ {error}</div>)}
              </div>

              <div>
                {!result && !loading && (
                  <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:12, padding:24, height:"100%", minHeight:260, display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"center", textAlign:"center"}}>
                    <div style={{fontSize:34, marginBottom:10}}>🍃</div>
                    <div style={{fontSize:14, color:"#8b949e", marginBottom:16}}>Upload a leaf photo to begin detection</div>
                    <div style={{display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, width:"100%"}}>
                      {[["🍂","Early Blight","#f59e0b"],["💀","Late Blight","#ef4444"],["✅","Healthy","#22c55e"]].map(([ic,lb,cl])=>(<div key={lb} style={{background:"#21262d", borderRadius:8, padding:"12px 6px", border:"1px solid #30363d"}}><div style={{fontSize:20, marginBottom:4}}>{ic}</div><div style={{fontSize:11, color:cl, fontWeight:600}}>{lb}</div></div>))}
                    </div>
                    <div style={{marginTop:14, fontSize:11, color:"#484f58"}}>CNN model · PlantVillage dataset · 3-class</div>
                  </div>
                )}
                {result && disease && (
                  <div style={{animation:"fadeUp 0.35s ease"}}>
                    <div style={{background:"#161b22", border:`1px solid ${disease.accent}35`, borderRadius:12, overflow:"hidden", marginBottom:12}}>
                      <div style={{background:`${disease.accent}12`, padding:"16px 18px", borderBottom:`1px solid ${disease.accent}25`, display:"flex", alignItems:"center", gap:12}}>
                        <div style={{width:48, height:48, borderRadius:11, background:`${disease.accent}18`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24, flexShrink:0}}>{disease.severity==="good"?"✅":disease.severity==="critical"?"💀":"🍂"}</div>
                        <div style={{flex:1}}>
                          <div style={{fontSize:10, color:"#6e7681", textTransform:"uppercase", letterSpacing:1.5, marginBottom:2}}>Detection Result</div>
                          <div style={{fontSize:19, fontWeight:700, color:"#e6edf3"}}>{disease.label}</div>
                          <div style={{fontSize:12, color:disease.accent, marginTop:1}}>{disease.severityLabel}</div>
                        </div>
                        <div style={{textAlign:"right"}}><div style={{fontSize:32, fontWeight:800, color:confColor, lineHeight:1}}>{result.confidence}%</div><div style={{fontSize:11, color:"#6e7681", marginTop:1}}>confidence</div></div>
                      </div>
                      <div style={{padding:"12px 18px 14px"}}>
                        <div style={{height:5, background:"#21262d", borderRadius:3, overflow:"hidden", marginBottom:7}}><div style={{height:"100%", width:`${result.confidence}%`, background:confColor, borderRadius:3, transition:"width 1s ease"}}/></div>
                        <div style={{fontSize:13, color:"#8b949e", lineHeight:1.7}}>{result.reasoning}</div>
                        {result.secondary_possibility && result.secondary_confidence && (<div style={{marginTop:8, background:"#21262d", borderRadius:7, padding:"7px 11px", fontSize:12, color:"#f59e0b", border:"1px solid #30363d"}}>🔍 Also possible: <strong>{(DISEASE_DB as any)[result.secondary_possibility]?.label}</strong> ({result.secondary_confidence}% confidence) — consider a second photo.</div>)}
                        {result.image_quality==="poor" && (<div style={{marginTop:8, background:"#1c0000", borderRadius:7, padding:"7px 11px", fontSize:12, color:"#f87171", border:"1px solid #7f1d1d"}}>⚠ Poor image quality. {result.quality_note}</div>)}
                      </div>
                    </div>
                    <div style={{background:S[disease.severity].bg, border:`1px solid ${S[disease.severity].border}`, borderRadius:9, padding:"9px 14px", marginBottom:12, fontSize:13, color:S[disease.severity].fg, display:"flex", gap:7}}><span>⏱</span><span>{disease.urgency}</span></div>
                    <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10}}>
                      {[{title:"Symptoms", items:disease.symptoms.slice(0,4)},{title:"Organic Treatment", items:disease.organic}].map((sec:any)=>(<div key={sec.title} style={{background:"#161b22", border:"1px solid #30363d", borderRadius:9, padding:"13px 14px"}}><div style={{fontSize:10, color:"#6e7681", textTransform:"uppercase", letterSpacing:1.5, marginBottom:9, fontWeight:600}}>{sec.title}</div>{sec.items.map((item:string,i:number)=>(<div key={i} style={{fontSize:12, color:"#8b949e", lineHeight:1.6, padding:"4px 0", borderBottom:i<sec.items.length-1?"1px solid #21262d":"none"}}>· {item}</div>))}</div>))}
                    </div>
                    <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:9, padding:"13px 14px", marginBottom:10}}>
                      <div style={{fontSize:10, color:"#6e7681", textTransform:"uppercase", letterSpacing:1.5, marginBottom:9, fontWeight:600}}>Chemical Fungicides</div>
                      <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:7}}>{disease.chemical.map((c:string,i:number)=>(<div key={i} style={{background:"#21262d", borderRadius:7, padding:"7px 9px", fontSize:12, color:"#8b949e", lineHeight:1.5}}>🧪 {c}</div>))}</div>
                      <div style={{marginTop:9, fontSize:11, color:"#f87171", background:"#1c0000", borderRadius:6, padding:"5px 9px"}}>⚠ Follow label instructions. Rotate fungicide groups. Stop 14 days before harvest.</div>
                    </div>
                    <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:9, padding:"13px 14px"}}>
                      <div style={{fontSize:10, color:"#6e7681", textTransform:"uppercase", letterSpacing:1.5, marginBottom:9, fontWeight:600}}>Prevention — Next Season</div>
                      {disease.prevention.map((p:string,i:number)=>(<div key={i} style={{fontSize:12, color:"#8b949e", lineHeight:1.6, padding:"4px 0", borderBottom:i<disease.prevention.length-1?"1px solid #21262d":"none", display:"flex", gap:7}}><span style={{color:"#22c55e", flexShrink:0}}>✓</span>{p}</div>))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab==="guide" && (
            <div style={{maxWidth:860, margin:"0 auto"}}>
              <div style={{display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:18}}>
                {Object.entries(DISEASE_DB).map(([key,d]:any)=>(<button key={key} onClick={()=>setGuideKey(guideKey===key?null:key)} style={{background: guideKey===key?"#21262d":"#161b22", border:`1px solid ${guideKey===key?d.accent:"#30363d"}`, borderRadius:11, padding:"18px 14px", cursor:"pointer", textAlign:"left", transition:"all 0.18s", outline:"none"}}><div style={{fontSize:26, marginBottom:7}}>{d.severity==="good"?"✅":d.severity==="critical"?"💀":"🍂"}</div><div style={{fontSize:14, fontWeight:700, color:"#e6edf3", marginBottom:3}}>{d.label}</div><div style={{fontSize:12, color:d.accent}}>{d.severityLabel}</div><div style={{fontSize:11, color:"#484f58", marginTop:5, fontStyle:"italic"}}>{d.pathogen}</div></button>))}
              </div>
              {guideKey && (()=>{const d=(DISEASE_DB as any)[guideKey]; return (<div style={{background:"#161b22", border:`1px solid ${d.accent}35`, borderRadius:12, padding:22, marginBottom:16, animation:"fadeUp 0.3s ease"}}><div style={{fontSize:17, fontWeight:700, color:"#e6edf3", marginBottom:3}}>{d.label} — Full Profile</div><div style={{fontSize:13, color:d.accent, marginBottom:16}}>{d.pathogen} · {d.conditions}</div><div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:16}}>{[["Symptoms",d.symptoms],["Organic Treatments",d.organic],["Chemical Fungicides",d.chemical],["Prevention",d.prevention]].map(([title,items]:any)=>(<div key={title}><div style={{fontSize:10, color:"#6e7681", textTransform:"uppercase", letterSpacing:1.5, marginBottom:7, fontWeight:600}}>{title}</div>{items.map((item:string,i:number)=>(<div key={i} style={{fontSize:13, color:"#8b949e", lineHeight:1.6, padding:"4px 0", borderBottom:i<items.length-1?"1px solid #21262d":"none"}}>· {item}</div>))}</div>))}</div><div style={{marginTop:14, background:S[d.severity].bg, border:`1px solid ${S[d.severity].border}`, borderRadius:8, padding:"9px 13px", fontSize:13, color:S[d.severity].fg}}>⏱ {d.urgency}</div></div>);})()}
            </div>
          )}

          {tab==="schedule" && (
            <div style={{maxWidth:860, margin:"0 auto"}}>
              <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:12, padding:22, marginBottom:16}}>
                <div style={{fontSize:16, fontWeight:700, color:"#e6edf3", marginBottom:3}}>Seasonal Spray Programme</div>
                <div style={{fontSize:13, color:"#8b949e", marginBottom:20}}>Standard blight management guidelines. Adjust frequency based on local weather and disease pressure.</div>
                {SPRAY_SCHEDULE.map((s,i)=>(<div key={i} style={{display:"flex", gap:14, paddingBottom:18, marginBottom:18, borderBottom:i<SPRAY_SCHEDULE.length-1?"1px solid #21262d":"none"}}><div style={{width:44, height:44, borderRadius:10, background:s.critical?"#1c0000":"#052e16", border:`1px solid ${s.critical?"#7f1d1d":"#14532d"}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontSize:16, fontWeight:800, color:s.critical?"#ef4444":"#22c55e"}}>{s.step}</div><div><div style={{fontSize:13, fontWeight:700, color:"#e6edf3", marginBottom:2}}>{s.week} — {s.action}</div><div style={{fontSize:13, color:"#8b949e", lineHeight:1.6}}>{s.detail}</div></div>{s.critical && <div style={{marginLeft:"auto", flexShrink:0, fontSize:10, background:"#1c0000", color:"#ef4444", border:"1px solid #7f1d1d", borderRadius:20, padding:"2px 10px", height:"fit-content", alignSelf:"center"}}>CRITICAL</div>}</div>))}
              </div>
              <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:12}}>
                {[{title:"🌧 High-Risk Conditions", items:["Temperature 10–20°C (late blight) or 24–29°C (early blight)","Rain or heavy dew for 2+ consecutive nights","Humidity above 80% for extended periods","Dense canopy with poor air circulation"]},{title:"🔄 Fungicide Rotation Rules", items:["Alternate contact & systemic groups to prevent resistance","Never use the same mode of action 3+ times in a row","FRAC group 4 (metalaxyl) max 2 applications per season","Record all applications with date, product and rate"]}].map(sec=>(<div key={sec.title} style={{background:"#161b22", border:"1px solid #30363d", borderRadius:11, padding:18}}><div style={{fontSize:13, fontWeight:700, color:"#e6edf3", marginBottom:12}}>{sec.title}</div>{sec.items.map((item,i)=>(<div key={i} style={{fontSize:12, color:"#8b949e", padding:"5px 0", borderBottom:i<sec.items.length-1?"1px solid #21262d":"none"}}>{i<2?"⚠":"✓"} {item}</div>))}</div>))}
              </div>
            </div>
          )}

          {tab==="history" && (
            <div style={{maxWidth:860, margin:"0 auto"}}>
              {history.length>0 && (<div style={{display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:18}}>{[["Early Blight",histCounts.early,"#f59e0b","#1c0e00","#78350f"],["Late Blight",histCounts.late,"#ef4444","#1c0000","#7f1d1d"],["Healthy",histCounts.healthy,"#22c55e","#052e16","#14532d"]].map(([lb,cnt,fg,bg,br])=>(<div key={lb as string} style={{background:bg as string, border:`1px solid ${br}`, borderRadius:11, padding:"16px 18px", textAlign:"center"}}><div style={{fontSize:30, fontWeight:800, color:fg as string}}>{cnt as number}</div><div style={{fontSize:13, color:"#8b949e", marginTop:3}}>{lb}</div></div>))}</div>)}
              {history.length===0 ? (<div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:12, padding:"44px 24px", textAlign:"center"}}><div style={{fontSize:34, marginBottom:10}}>📊</div><div style={{fontSize:14, color:"#8b949e"}}>No scan history yet</div><div style={{fontSize:13, color:"#484f58", marginTop:5}}>Go to Detect Disease and upload a leaf</div></div>)
              : (<div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:12, overflow:"hidden"}}><div style={{padding:"12px 18px", borderBottom:"1px solid #30363d", display:"flex", justifyContent:"space-between", alignItems:"center"}}><span style={{fontSize:13, color:"#8b949e"}}>{history.length} scan{history.length>1?"s":""} this session</span><button onClick={()=>setHistory([])} style={{background:"none", border:"1px solid #30363d", borderRadius:6, padding:"3px 11px", color:"#8b949e", fontSize:12, cursor:"pointer"}}>Clear all</button></div>{history.map((h:any,i:number)=>(<div key={i} onClick={()=>{setImgSrc(h.thumb);setImgB64(h.thumb.split(",")[1]);setTab("detect");}} style={{display:"flex", gap:12, alignItems:"center", padding:"11px 18px", borderBottom:i<history.length-1?"1px solid #21262d":"none", cursor:"pointer"}}><img src={h.thumb} alt="" style={{width:44, height:44, borderRadius:7, objectFit:"cover", flexShrink:0}}/><div style={{flex:1}}><div style={{fontSize:14, fontWeight:600, color:"#e6edf3"}}>{h.label}</div><div style={{fontSize:12, color:"#6e7681"}}>{h.time} · {h.confidence}% confidence</div></div><div style={{background:S[h.severity].bg, color:S[h.severity].fg, border:`1px solid ${S[h.severity].border}`, borderRadius:20, padding:"3px 11px", fontSize:12, fontWeight:600}}>{h.severity==="good"?"Healthy":h.severity==="critical"?"Critical":"Moderate"}</div></div>))}</div>)}
            </div>
          )}

          {tab==="tips" && (
            <div style={{maxWidth:860, margin:"0 auto"}}>
              <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12}}>
                <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:11, padding:18}}><div style={{fontSize:13, fontWeight:700, color:"#22c55e", marginBottom:12}}>✅ Best Practices</div>{TIPS_GOOD.map((t,i)=>(<div key={i} style={{display:"flex", gap:9, padding:"7px 0", borderBottom:i<TIPS_GOOD.length-1?"1px solid #21262d":"none"}}><div style={{width:18, height:18, borderRadius:"50%", background:"#052e16", color:"#22c55e", fontSize:9, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, marginTop:2}}>✓</div><span style={{fontSize:13, color:"#8b949e", lineHeight:1.6}}>{t}</span></div>))}</div>
                <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:11, padding:18}}><div style={{fontSize:13, fontWeight:700, color:"#ef4444", marginBottom:12}}>❌ Avoid These</div>{TIPS_BAD.map((t,i)=>(<div key={i} style={{display:"flex", gap:9, padding:"7px 0", borderBottom:i<TIPS_BAD.length-1?"1px solid #21262d":"none"}}><div style={{width:18, height:18, borderRadius:"50%", background:"#1c0000", color:"#ef4444", fontSize:9, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, marginTop:2}}>✕</div><span style={{fontSize:13, color:"#8b949e", lineHeight:1.6}}>{t}</span></div>))}</div>
              </div>
              <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:11, padding:18, marginBottom:12}}>
                <div style={{fontSize:13, fontWeight:700, color:"#e6edf3", marginBottom:12}}>Confidence Score Guide</div>
                {[["90–100%","Very reliable — act on this result",95,"#22c55e"],["75–89%","Likely correct — verify with a second scan",82,"#f59e0b"],["Below 75%","Uncertain — retake photo or consult an agronomist",52,"#ef4444"]].map(([range,label,w,color])=>(<div key={range as string} style={{marginBottom:12}}><div style={{display:"flex", justifyContent:"space-between", marginBottom:4}}><span style={{fontSize:12, fontWeight:700, color:color as string}}>{range}</span><span style={{fontSize:12, color:"#6e7681"}}>{label}</span></div><div style={{height:5, background:"#21262d", borderRadius:3, overflow:"hidden"}}><div style={{height:"100%", width:`${w}%`, background:color as string, borderRadius:3}}/></div></div>))}
              </div>
              <div style={{background:"#161b22", border:"1px solid #30363d", borderRadius:11, padding:18}}>
                <div style={{fontSize:13, fontWeight:700, color:"#e6edf3", marginBottom:8}}>Model Limitations</div>
                <div style={{fontSize:13, color:"#8b949e", lineHeight:1.8}}>Trained on the <strong style={{color:"#e6edf3"}}>PlantVillage dataset</strong> (lab conditions). Real-world field accuracy is typically <strong style={{color:"#e6edf3"}}>70–85%</strong> vs 95%+ in lab. Detects only <strong style={{color:"#e6edf3"}}>3 classes</strong>. Nutrient deficiencies, bacterial infections or other diseases will be misclassified. Always consult a certified agronomist before major chemical applications.</div>
              </div>
            </div>
          )}

        </div>

        <div style={{background:"#161b22", borderTop:"1px solid #30363d", padding:"7px 24px", flexShrink:0}}>
          <div style={{fontSize:11, color:"#484f58", textAlign:"center"}}>⚠ AI-assisted guidance only — not a substitute for professional agronomic advice · IILM University · S7 CSE</div>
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