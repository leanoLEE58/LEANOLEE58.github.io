/* =============================================================
   growth.js — the Growth Universe
   Every insight becomes a star. Your logbook condenses into a
   living galaxy that brightens as you keep showing up.
   Data is stored in this browser (localStorage). Export to back up.
   ============================================================= */
const STORE_KEY = "jl_growth_v2";

const STAGES = [
  { name: "Stardust",     zh: "星尘",     min: 0,    sub: "A cold cloud, waiting. Ignite your first star." },
  { name: "Protostar",    zh: "原恒星",   min: 1,    sub: "The cloud collapses — a first light appears." },
  { name: "Star",         zh: "恒星",     min: 60,   sub: "A steady star burns. Keep the streak alive." },
  { name: "Star System",  zh: "恒星系",   min: 180,  sub: "Planets gather. A system takes shape." },
  { name: "Nebula",       zh: "星云",     min: 420,  sub: "Clouds of ideas light up across the field." },
  { name: "Galaxy",       zh: "星系",     min: 820,  sub: "A spiral of insight — bright arms, deep core." },
  { name: "Supercluster", zh: "超星系团", min: 1500, sub: "A web of galaxies. A mind at full brightness." },
];
const CAT_COLOR = { Research:"#34e39b", Robotics:"#3fd0ff", Reading:"#9b8cff", Idea:"#ffcf5a", Life:"#30d6c6" };

const todayStr = (d = new Date()) => { const z = new Date(d.getTime() - d.getTimezoneOffset()*60000); return z.toISOString().slice(0,10); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
function mulberry32(a){return function(){a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}

const Growth = {
  entries: [],
  load(){ try{ this.entries = JSON.parse(localStorage.getItem(STORE_KEY)) || []; }catch{ this.entries=[]; }
    if(!this.entries.length){ try{ const o=JSON.parse(localStorage.getItem("jl_growth_v1")); if(Array.isArray(o)) this.entries=o; }catch{} }
    this.entries.sort((a,b)=>b.ts-a.ts); return this; },
  save(){ localStorage.setItem(STORE_KEY, JSON.stringify(this.entries)); },
  totalGP(){ return this.entries.reduce((s,e)=>s+(e.gp||0),0); },
  activeDays(){ return [...new Set(this.entries.map(e=>e.date))].sort(); },
  currentStreak(){ const d=this.activeDays(); if(!d.length) return 0;
    const t=todayStr(), y=todayStr(new Date(Date.now()-864e5));
    if(d[d.length-1]!==t && d[d.length-1]!==y) return 0;
    let s=1; for(let i=d.length-1;i>0;i--){ if(Math.round((new Date(d[i])-new Date(d[i-1]))/864e5)===1) s++; else break; } return s; },
  longestStreak(){ const d=this.activeDays(); if(!d.length) return 0; let b=1,r=1;
    for(let i=1;i<d.length;i++){ r=Math.round((new Date(d[i])-new Date(d[i-1]))/864e5)===1?r+1:1; b=Math.max(b,r); } return b; },
  thisWeek(){ const w=Date.now()-7*864e5; return this.entries.filter(e=>e.ts>=w).length; },
  stage(){ const gp=this.totalGP(); let s=STAGES[0],i=0; STAGES.forEach((st,k)=>{ if(gp>=st.min){s=st;i=k;} }); return {...s, idx:i, next:STAGES[i+1]||null, gp}; },
  levelProgress(){ const st=this.stage(); if(!st.next) return 100; return Math.min(100, Math.round((st.gp-st.min)/(st.next.min-st.min)*100)); },
  stats(){ return { gp:this.totalGP(), entries:this.entries.length, streak:this.currentStreak(), longest:this.longestStreak(), days:this.activeDays().length, week:this.thisWeek() }; },
  gpPreview(body, mood){ const streak=this.currentStreak(); return 10 + Math.min(Math.floor((body||"").length/25),15) + Math.min(streak*2,20) + (mood==="🤯"?5:0); },
  add({title, body, cat, mood}){ const gp=this.gpPreview(body, mood);
    const e={ id:uid(), ts:Date.now(), date:todayStr(), title:(title||"").trim()||"Untitled", body:(body||"").trim(), cat:cat||"Research", mood:mood||"🙂", gp };
    this.entries.unshift(e); this.save(); return { entry:e, gp }; },
  remove(id){ this.entries=this.entries.filter(e=>e.id!==id); this.save(); },
  heatmap(weeks=20){ const per={}; this.entries.forEach(e=>{ per[e.date]=(per[e.date]||0)+1; });
    const end=new Date(todayStr()+"T00:00:00"); const start=new Date(end); start.setDate(start.getDate()-(weeks*7-1)); start.setDate(start.getDate()-start.getDay());
    const cells=[]; const cur=new Date(start);
    while(cur<=end){ const ds=todayStr(cur); const c=per[ds]||0; cells.push({date:ds,count:c,level:c===0?0:c===1?1:c===2?2:c===3?3:4}); cur.setDate(cur.getDate()+1); }
    return cells; },
  exportJSON(){ return JSON.stringify({ app:"jl_growth", version:2, exported:new Date().toISOString(), entries:this.entries }, null, 2); },
  importJSON(text){ const d=JSON.parse(text); const list=Array.isArray(d)?d:d.entries; if(!Array.isArray(list)) throw new Error("bad");
    const by={}; [...this.entries,...list].forEach(e=>{ if(e&&e.id) by[e.id]=e; }); this.entries=Object.values(by).sort((a,b)=>b.ts-a.ts); this.save(); return this.entries.length; },
  exportMarkdown(){ const s=this.stats(), st=this.stage(); let md=`# Jiayi Li — Growth Logbook\n\n`;
    md+=`**Stage:** ${st.name} (${st.zh}) · **GP:** ${s.gp} · **Insights:** ${s.entries} · **Streak:** ${s.streak}d (best ${s.longest}d) · **Active days:** ${s.days}\n\n---\n\n`;
    [...this.entries].sort((a,b)=>b.ts-a.ts).forEach(e=>{ md+=`## ${e.title}\n*${e.date} · ${e.cat} · ${e.mood} · +${e.gp} GP*\n\n${e.body||"_(no text)_"}\n\n`; });
    return md; },
};

/* =============================================================
   drawGalaxy — a growing spiral galaxy of insights.
   Core brightness = level; stars = insights (colored by category);
   arms & size grow with the logbook; the core pulses with streak.
   opts: { level, gp, count, cats[], streak, seed, t }
   ============================================================= */
function drawGalaxy(ctx, W, H, o){
  const cx=W/2, cy=H/2, t=o.t||0;
  const CY="#3fd0ff", VI="#9b8cff", GR="#34e39b";
  const level=o.level||0, gp=o.gp||0, count=o.count||0;
  const maxR=Math.min(W,H)*0.46;
  ctx.clearRect(0,0,W,H);

  // nebula haze
  let hz=ctx.createRadialGradient(cx,cy,0,cx,cy,maxR*1.15);
  hz.addColorStop(0,"rgba(63,208,255,0.10)"); hz.addColorStop(.45,"rgba(155,140,255,0.07)"); hz.addColorStop(1,"rgba(5,8,20,0)");
  ctx.fillStyle=hz; ctx.fillRect(0,0,W,H);

  if(count===0){
    const r=7+2*Math.sin(t*1.6);
    const g=ctx.createRadialGradient(cx,cy,0,cx,cy,70); g.addColorStop(0,"rgba(63,208,255,.5)"); g.addColorStop(1,"rgba(63,208,255,0)");
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,70,0,7); ctx.fill();
    ctx.fillStyle="rgba(200,230,255,.85)"; ctx.beginPath(); ctx.arc(cx,cy,r,0,7); ctx.fill();
    ctx.fillStyle="rgba(159,178,214,.8)"; ctx.font="13px ui-monospace,Menlo,monospace"; ctx.textAlign="center";
    ctx.fillText("a quiet void — ignite your first star", cx, cy+maxR*0.78);
    return;
  }

  const rnd=mulberry32(o.seed||9);
  const coreR=(6+level*2.4+Math.sqrt(gp)*0.5)*(1+0.06*Math.sin(t*2)*Math.min(o.streak||0,10)/10);

  // spiral arms (faint)
  const arms=2+Math.floor(level/2);
  ctx.lineWidth=1;
  for(let a=0;a<arms;a++){
    ctx.beginPath();
    for(let k=0;k<=60;k++){ const rr=coreR+ (maxR-coreR)*(k/60); const th=a*(2*Math.PI/arms)+ (k/60)*2.4 + t*0.05;
      const x=cx+Math.cos(th)*rr, y=cy+Math.sin(th)*rr; k?ctx.lineTo(x,y):ctx.moveTo(x,y); }
    ctx.strokeStyle=a%2?"rgba(155,140,255,0.10)":"rgba(63,208,255,0.10)"; ctx.stroke();
  }

  // stars (insights)
  const N=Math.min(count,260); const golden=2.3999632;
  const spacing=(maxR-coreR-6)/Math.sqrt(N+6);
  for(let i=0;i<N;i++){
    const ang=i*golden + t*0.06;
    const rad=coreR+8+Math.sqrt(i+1)*spacing + (rnd()-0.5)*4;
    const x=cx+Math.cos(ang)*rad, y=cy+Math.sin(ang)*rad;
    const col=CAT_COLOR[o.cats&&o.cats[i]]||CY;
    const tw=0.5+0.5*Math.sin(t*2.2+i*0.7);
    const r=(1.4+ (rad/maxR)*1.8)*(0.7+0.3*tw);
    ctx.globalAlpha=0.55+0.45*tw; ctx.fillStyle=col; ctx.shadowColor=col; ctx.shadowBlur=8;
    ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill();
  }
  ctx.globalAlpha=1; ctx.shadowBlur=0;

  // core glow + core
  const cg=ctx.createRadialGradient(cx,cy,0,cx,cy,coreR*3.2);
  cg.addColorStop(0,"rgba(234,251,255,.95)"); cg.addColorStop(.25,"rgba(63,208,255,.7)"); cg.addColorStop(.6,"rgba(155,140,255,.25)"); cg.addColorStop(1,"rgba(63,208,255,0)");
  ctx.fillStyle=cg; ctx.beginPath(); ctx.arc(cx,cy,coreR*3.2,0,7); ctx.fill();
  ctx.fillStyle="#f2fbff"; ctx.shadowColor=CY; ctx.shadowBlur=26; ctx.beginPath(); ctx.arc(cx,cy,coreR,0,7); ctx.fill(); ctx.shadowBlur=0;
}
