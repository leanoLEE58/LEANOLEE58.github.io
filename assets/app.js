/* =============================================================
   app.js — portfolio rendering, nav, cosmic canvases,
   command palette, workspace, growth UI. Fail-soft everywhere.
   ============================================================= */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const S=window.SITE||{};
const WS_KEY="jl_workspace_v3", FREQ_KEY="jl_ws_freq", THEME_KEY="jl_theme";
const esc=s=>(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const hostOf=u=>{try{return new URL(u).hostname.replace("www.","");}catch{return"";}};
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
const MONO=["#3fd0ff","#34e39b","#9b8cff","#ffcf5a","#ff7bd0"];
let toastT; function toast(m){const t=$("#toast");if(!t)return;t.textContent=m;t.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("show"),2200);}
function safe(fn){try{fn();}catch(e){console.error("[section]",e);}}

const ICONS={
  rod:'<svg viewBox="0 0 24 24"><path d="M2 14c3 0 3-8 6-8s3 8 6 8 3-8 6-8"/><circle cx="20" cy="6" r="1.4"/></svg>',
  robot:'<svg viewBox="0 0 24 24"><rect x="5" y="8" width="14" height="11" rx="2.5"/><path d="M12 8V4M9 4h6M3 12v4M21 12v4"/><circle cx="9.5" cy="13" r="1.1"/><circle cx="14.5" cy="13" r="1.1"/><path d="M10 16h4"/></svg>',
  neuron:'<svg viewBox="0 0 24 24"><circle cx="6" cy="7" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="16.5" cy="17" r="2"/><circle cx="7" cy="16.5" r="2"/><path d="M8 7.4l8-1M17.4 7.6l-1 7.6M15 17l-6.4-.4M7.2 14.6l.6-5.4"/></svg>',
  eye:'<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
};

/* theme */
function applyTheme(){ document.documentElement.setAttribute("data-theme", localStorage.getItem(THEME_KEY)||"dark"); }
function toggleTheme(){ const cur=document.documentElement.getAttribute("data-theme")==="light"?"dark":"light";
  localStorage.setItem(THEME_KEY,cur); document.documentElement.setAttribute("data-theme",cur);
  const m=$("meta[name=theme-color]"); if(m) m.content=cur==="light"?"#f4f7fe":"#05060b";
  if(window._cv) window._cv.forEach(c=>c.redraw()); }

/* nav + scroll */
function initNav(){
  const nav=$("#nav"), prog=$("#scroll-progress");
  const onScroll=()=>{ const y=scrollY; nav.classList.toggle("scrolled",y>24);
    const h=document.body.scrollHeight-innerHeight; prog.style.width=(h>0?y/h*100:0)+"%"; };
  onScroll(); addEventListener("scroll",onScroll,{passive:true});
  $("#nav-burger").onclick=()=>$("#nav-links").classList.toggle("open");
  $$("#nav-links a").forEach(a=>a.onclick=()=>$("#nav-links").classList.remove("open"));
  const links=$$("#nav-links a"), map={}; links.forEach(a=>map[a.getAttribute("href").slice(1)]=a);
  const spy=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ links.forEach(l=>l.classList.remove("active")); if(map[e.target.id]) map[e.target.id].classList.add("active"); } }),{rootMargin:"-45% 0px -50% 0px"});
  ["about","research","projects","publications","workspace","growth"].forEach(id=>{const el=$("#"+id);if(el)spy.observe(el);});
}
function initReveal(){ if(reduceMotion){$$(".reveal").forEach(e=>e.classList.add("in"));return;}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}}),{threshold:0.1});
  $$(".reveal").forEach(e=>io.observe(e)); }

/* portfolio */
function renderPortfolio(){
  const p=S.profile||{};
  $("#hero-name").textContent=p.name||"";
  $("#hero-slogan").textContent=p.slogan||p.tagline||"";
  $("#hero-tags").innerHTML=(p.tags||[]).map(t=>`<span>${esc(t)}</span>`).join("");
  if($("#hero-github")) $("#hero-github").href=p.github||"#";
  $("#foot-name").textContent=p.name||"";
  $("#hero-meta").innerHTML=[`<a href="mailto:${p.email}">✉ ${esc(p.email||"")}</a>`,
    `<a href="${p.github}" target="_blank" rel="noopener">github.com/${esc(p.handle||"")}</a>`,
    `<span>${esc(p.location||"")}</span>`].join("");
  $("#foot-links").innerHTML=[`<a href="mailto:${p.email}">Email</a>`,`<a href="${p.github}" target="_blank" rel="noopener">GitHub</a>`,
    p.orcid?`<a href="${p.orcid}" target="_blank" rel="noopener">ORCID</a>`:"",`<a href="#top">↑ Top</a>`].filter(Boolean).join("");

  $("#about-slogan").textContent=p.slogan||"";
  $("#about-prose").innerHTML=(S.about||[]).map(t=>`<p>${esc(t)}</p>`).join("");
  $("#photo-cap").textContent=`${p.name} · ${p.nameZh||""}`;
  $("#interests").innerHTML=(S.researchInterests||[]).map(t=>`<span>${esc(t)}</span>`).join("")||`<span class="ph">add in data.js</span>`;
  $("#hobbies").innerHTML=(S.hobbies&&S.hobbies.length)?S.hobbies.map(t=>`<span>${esc(t)}</span>`).join("")
    :`<span class="ph">＋ tell me your hobbies</span>`;

  $("#research-grid").innerHTML=(S.research||[]).map(r=>`<article class="rcard ac-${r.accent}"><div class="r-ico">${ICONS[r.icon]||ICONS.rod}</div><h3>${esc(r.title)}</h3><p>${esc(r.desc)}</p></article>`).join("");
  $$(".rcard").forEach(c=>c.addEventListener("mousemove",e=>{const b=c.getBoundingClientRect();c.style.setProperty("--mx",(e.clientX-b.left)+"px");c.style.setProperty("--my",(e.clientY-b.top)+"px");}));

  renderProjects("all"); renderProjectFilters();

  if(p.orcid){ const card=$("#orcid-card"); card.href=p.orcid;
    $("#orcid-sub").textContent=S.publicationSummary||""; $("#orcid-id").textContent=p.orcid.replace(/^https?:\/\//,""); }
  $("#awards").innerHTML=(S.awards||[]).map(a=>`<div class="aw"><span class="y">${esc(a.year)}</span><span class="t">${esc(a.text)}</span></div>`).join("");
}
function renderProjectFilters(){ const tags=["all",...new Set((S.projects||[]).flatMap(p=>p.tags))];
  $("#project-filters").innerHTML=tags.map((t,i)=>`<button class="chip-f ${i===0?"on":""}" data-t="${esc(t)}">${t==="all"?"All":esc(t)}</button>`).join("");
  $$("#project-filters .chip-f").forEach(b=>b.onclick=()=>{$$("#project-filters .chip-f").forEach(x=>x.classList.remove("on"));b.classList.add("on");renderProjects(b.dataset.t);}); }
function renderProjects(tag){ const list=(S.projects||[]).filter(p=>tag==="all"||p.tags.includes(tag));
  $("#projects-grid").innerHTML=list.map(p=>`<a class="pcard ac-${p.accent}" style="--ac:var(--${p.accent})" href="${p.link}" target="_blank" rel="noopener">
    <div class="p-top"><h3>${esc(p.name)}</h3>${p.stars?`<span class="star">★ ${p.stars}</span>`:""}</div>
    <p>${esc(p.blurb)}</p><div class="p-tags">${p.tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div>
    <span class="p-go">GitHub <span class="a">↗</span></span></a>`).join(""); }

/* workspace */
function wsLoad(){ try{const v=JSON.parse(localStorage.getItem(WS_KEY));if(Array.isArray(v))return v;}catch{} return S.workspaceDefault||[]; }
function wsSave(g){ localStorage.setItem(WS_KEY,JSON.stringify(g)); }
function freqLoad(){ try{return JSON.parse(localStorage.getItem(FREQ_KEY))||{};}catch{return{};} }
function bumpFreq(u){ const f=freqLoad(); f[u]=(f[u]||0)+1; localStorage.setItem(FREQ_KEY,JSON.stringify(f)); }
function allLinks(){ return wsLoad().flatMap((g,gi)=>g.items.map(it=>({...it,group:g.group,gi}))); }
function monogram(label,gi){ return `<span class="mono" style="--c:${MONO[gi%MONO.length]}">${esc((label||"?")[0].toUpperCase())}</span>`; }
function renderWorkspace(){
  const h=new Date().getHours(); const hi=h<5?"Working late":h<12?"Good morning":h<18?"Good afternoon":"Good evening";
  $("#ws-greeting").textContent=`${hi}, ${(S.profile&&S.profile.name||"there").split(" ")[0]}.`;
  const f=freqLoad(), links=allLinks();
  const top=links.filter(l=>f[l.url]).sort((a,b)=>f[b.url]-f[a.url]).slice(0,6);
  $("#ws-frequent").innerHTML=top.map(l=>`<a class="freq" href="${l.url}" target="_blank" rel="noopener" data-u="${esc(l.url)}">${monogram(l.label,l.gi)}${esc(l.label)}</a>`).join("");
  const groups=wsLoad();
  $("#ws-groups").innerHTML=groups.map((g,gi)=>`<div class="ws-group"><h3>${esc(g.group)}<span class="open-all" data-g="${gi}">open all ↗</span></h3>
    <div class="ws-grid">${g.items.map((it,ii)=>`<a class="ws-link" href="${it.url}" target="_blank" rel="noopener" data-u="${esc(it.url)}">
      ${monogram(it.label,gi)}<span><span class="lab">${esc(it.label)}</span><br><span class="host">${hostOf(it.url)}</span></span>
      <button class="del" title="Remove" data-g="${gi}" data-i="${ii}">✕</button></a>`).join("")}</div></div>`).join("");
  $$("#ws-groups .ws-link, #ws-frequent .freq").forEach(a=>a.addEventListener("click",()=>bumpFreq(a.dataset.u)));
  $$("#ws-groups .del").forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();const g=+b.dataset.g,i=+b.dataset.i,gr=wsLoad();gr[g].items.splice(i,1);if(!gr[g].items.length)gr.splice(g,1);wsSave(gr);renderWorkspace();});
  $$("#ws-groups .open-all").forEach(s=>s.onclick=e=>{e.preventDefault();e.stopPropagation();const gr=wsLoad()[+s.dataset.g];if(gr)gr.items.forEach(it=>window.open(it.url,"_blank","noopener"));});
}
function wsAddModal(){ const groups=wsLoad();
  showModal(`<h3>Add a link</h3><div class="mb-m">Opens in a new tab · saved in this browser</div>
    <label class="f-lab">Label</label><input id="nl-label" class="f-in" placeholder="Google Scholar"/>
    <label class="f-lab">URL</label><input id="nl-url" class="f-in" placeholder="https://…"/>
    <label class="f-lab">Group</label><select id="nl-group" class="f-in">${groups.map((g,i)=>`<option value="${i}">${esc(g.group)}</option>`).join("")}<option value="__new">➕ New group…</option></select>
    <input id="nl-new" class="f-in" placeholder="New group name" style="display:none;margin-top:8px"/>
    <button class="btn btn-primary wide" id="nl-save" style="margin-top:16px">Add link</button>`);
  $("#nl-group").onchange=e=>$("#nl-new").style.display=e.target.value==="__new"?"block":"none";
  $("#nl-save").onclick=()=>{let url=$("#nl-url").value.trim(),label=$("#nl-label").value.trim();
    if(!label||!url){toast("Need a label and URL");return;} if(!/^https?:\/\//i.test(url))url="https://"+url;
    const item={label,url},gr=wsLoad(),sel=$("#nl-group").value;
    if(sel==="__new")gr.push({group:$("#nl-new").value.trim()||"My Links",items:[item]});else gr[+sel].items.push(item);
    wsSave(gr);hideModal();renderWorkspace();toast("Link added");};
}

/* palette */
let palSel=0;
function buildPalette(){
  const secs=[["About","about"],["Research","research"],["Projects","projects"],["Publications","publications"],["Workspace","workspace"],["Growth","growth"]]
    .map(([n,h])=>({label:n,sub:"section",mark:n[0],go:()=>{location.hash="#"+h;}}));
  const acts=[{label:"Toggle theme",sub:"action",mark:"◐",go:toggleTheme},
    {label:"Add a workspace link",sub:"action",mark:"+",go:wsAddModal},
    {label:"Plant an insight",sub:"action",mark:"✦",go:()=>{location.hash="#growth";setTimeout(()=>$("#e-title").focus(),300);}},
    {label:"Export growth logbook (.md)",sub:"action",mark:"↓",go:()=>download("growth-logbook.md",Growth.exportMarkdown())},
    {label:"Reset workspace",sub:"action",mark:"↺",go:()=>{localStorage.removeItem(WS_KEY);renderWorkspace();toast("Workspace reset");}}];
  const links=allLinks().map(l=>({label:l.label,sub:hostOf(l.url),mark:(l.label[0]||"?").toUpperCase(),go:()=>{bumpFreq(l.url);window.open(l.url,"_blank","noopener");}}));
  return [...acts,...secs,...links];
}
let palAll=[];
function openPalette(){ palAll=buildPalette(); $("#palette").hidden=false; $("#palette-input").value=""; filterPalette(""); $("#palette-input").focus(); }
function closePalette(){ $("#palette").hidden=true; }
function filterPalette(q){ q=q.toLowerCase(); const list=q?palAll.filter(i=>(i.label+" "+i.sub).toLowerCase().includes(q)):palAll; palSel=0;
  $("#palette-list").innerHTML=list.map((i,k)=>`<div class="p-item ${k===0?"sel":""}" data-k="${k}"><span class="pi-ico">${esc(i.mark)}</span><span>${esc(i.label)}</span><span class="pi-sub">${esc(i.sub)}</span></div>`).join("")||`<div class="p-item">No matches</div>`;
  $("#palette-list")._list=list; $$("#palette-list .p-item").forEach(el=>el.onclick=()=>{const it=list[+el.dataset.k];if(it){closePalette();it.go();}}); }
function movePal(d){ const items=$$("#palette-list .p-item");if(!items.length)return;palSel=(palSel+d+items.length)%items.length;items.forEach((el,i)=>el.classList.toggle("sel",i===palSel));items[palSel].scrollIntoView({block:"nearest"}); }
function execPal(){ const list=$("#palette-list")._list||[];const it=list[palSel];if(it){closePalette();it.go();} }
function initPalette(){
  $("#open-palette").onclick=openPalette; const o2=$("#open-palette-2"); if(o2)o2.onclick=openPalette;
  $("#palette").addEventListener("click",e=>{if(e.target.id==="palette")closePalette();});
  $("#palette-input").addEventListener("input",e=>filterPalette(e.target.value));
  addEventListener("keydown",e=>{ if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("#palette").hidden?openPalette():closePalette();return;}
    if($("#palette").hidden)return; if(e.key==="Escape")closePalette(); else if(e.key==="ArrowDown"){e.preventDefault();movePal(1);} else if(e.key==="ArrowUp"){e.preventDefault();movePal(-1);} else if(e.key==="Enter"){e.preventDefault();execPal();} });
}

/* modal */
function showModal(h){$("#modal-body").innerHTML=h;$("#modal").hidden=false;}
function hideModal(){$("#modal").hidden=true;}
function initModal(){$("#modal-x").onclick=hideModal;$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")hideModal();});addEventListener("keydown",e=>{if(e.key==="Escape")hideModal();});}
function download(n,t){const b=new Blob([t],{type:"text/plain"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}

/* growth UI */
let curCat="Research", curMood="🙂";
function refreshGrowth(){
  const st=Growth.stage(), s=Growth.stats(), prog=Growth.levelProgress();
  $("#stage-name").textContent=`${st.name} · ${st.zh}`; $("#stage-sub").textContent=st.sub;
  $("#level-num").textContent=st.idx; $("#level-ring").style.setProperty("--p",prog+"%");
  $("#xp-fill").style.width=prog+"%";
  $("#xp-label").textContent=st.next?`${st.gp} GP · ${st.next.min-st.gp} to ${st.next.name}`:`${st.gp} GP · max 🎉`;
  $("#stat-grid").innerHTML=[["GP",s.gp],["Insights",s.entries],["Streak",s.streak+"🔥"],["Active days",s.days]].map(c=>`<div class="stat"><div class="n">${c[1]}</div><div class="l">${c[0]}</div></div>`).join("");
  renderHeat(); renderJournal($("#journal-search").value);
  if(window._galaxy) window._galaxy.redraw();
  updateGp();
}
function renderHeat(){ const cells=Growth.heatmap(20), total=cells.reduce((a,c)=>a+c.count,0);
  $("#heat-sub").textContent=`${total} insight${total===1?"":"s"} · last 20 weeks`;
  $("#heatmap").innerHTML=cells.map(c=>`<i data-l="${c.level}" title="${c.date}: ${c.count}"></i>`).join(""); }
function renderJournal(filter){ const q=(filter||"").trim().toLowerCase(); let list=Growth.entries;
  if(q)list=list.filter(e=>(e.title+" "+e.body+" "+e.cat).toLowerCase().includes(q));
  $("#journal-count").textContent=`(${Growth.entries.length})`;
  if(!list.length){$("#journal").innerHTML=`<div class="empty">${Growth.entries.length?"No match.":"No insights yet — ignite your first star above ✦"}</div>`;return;}
  $("#journal").innerHTML=list.map(e=>`<div class="jentry" data-id="${e.id}" style="--ac:${CAT_COLOR[e.cat]||"var(--brand)"}">
    <div class="je-top"><span class="je-t"><span class="je-dot"></span>${esc(e.title)}</span><span class="je-d">${e.date}</span></div>
    <div class="je-b">${esc(e.body)||"<i>(no text)</i>"}</div>
    <div class="je-foot"><span class="je-cat">${esc(e.cat)}</span><span>${e.mood}</span><span class="je-gp">+${e.gp} GP</span></div>
    <button class="je-del" title="Delete" data-id="${e.id}">🗑</button></div>`).join("");
  $$("#journal .jentry").forEach(el=>el.onclick=ev=>{if(ev.target.classList.contains("je-del"))return;const e=Growth.entries.find(x=>x.id===el.dataset.id);if(!e)return;
    showModal(`<h3>${esc(e.title)}</h3><div class="mb-m"><span>${e.date}</span><span>${esc(e.cat)}</span><span>${e.mood}</span><span>+${e.gp} GP</span></div><div class="mb-text">${esc(e.body)||"(no text)"}</div>`);});
  $$("#journal .je-del").forEach(b=>b.onclick=ev=>{ev.stopPropagation();if(!confirm("Delete this insight?"))return;Growth.remove(b.dataset.id);refreshGrowth();toast("Deleted");});
}
function updateGp(){ $("#add-gp-preview").textContent=`+${Growth.gpPreview($("#e-body").value,curMood)} GP`; }
function initGrowthUI(){
  $("#e-cat").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;$$("#e-cat button").forEach(x=>x.classList.remove("on"));b.classList.add("on");curCat=b.dataset.v;});
  $("#e-mood").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;$$("#e-mood button").forEach(x=>x.classList.remove("on"));b.classList.add("on");curMood=b.dataset.m;updateGp();});
  $("#e-body").addEventListener("input",updateGp);
  $("#e-save").onclick=()=>{const title=$("#e-title").value,body=$("#e-body").value;
    if(!title.trim()&&!body.trim()){toast("Write a title or a note first");return;}
    const before=Growth.stage().idx; const {gp}=Growth.add({title,body,cat:curCat,mood:curMood});
    $("#e-title").value="";$("#e-body").value="";refreshGrowth();
    const after=Growth.stage(); if(after.idx>before)setTimeout(()=>toast(`✦ Stage up — ${after.name}!`),450);else toast(`+${gp} GP · star ignited ✦`);};
  $("#journal-search").oninput=e=>renderJournal(e.target.value);
  $("#export-json").onclick=()=>download("growth-backup-"+new Date().toISOString().slice(0,10)+".json",Growth.exportJSON());
  $("#export-md").onclick=()=>download("growth-logbook-"+new Date().toISOString().slice(0,10)+".md",Growth.exportMarkdown());
  $("#import-json").onclick=()=>$("#import-file").click();
  $("#import-file").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
    r.onload=()=>{try{const n=Growth.importJSON(r.result);refreshGrowth();toast(`Imported · ${n} total`);}catch{toast("Could not read that file");}};r.readAsText(f);e.target.value="";};
}

/* =============== canvases =============== */
window._cv=[];
function makeCanvas(canvas,drawFn,host){
  const ctx=canvas.getContext("2d"); let raf=0,t=0,vis=false,mouse=0,mouseT=0,cw=0,ch=0; const dpr=Math.min(devicePixelRatio||1,2);
  function resize(){cw=canvas.clientWidth;ch=canvas.clientHeight;if(!cw||!ch)return;canvas.width=cw*dpr;canvas.height=ch*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);drawFn(ctx,cw,ch,t,mouse);}
  function frame(){if(!cw||!ch){resize();if(!cw||!ch){raf=requestAnimationFrame(frame);return;}}t+=0.016;mouse+=(mouseT-mouse)*0.05;drawFn(ctx,cw,ch,t,mouse);if(vis&&!reduceMotion)raf=requestAnimationFrame(frame);else raf=0;}
  const io=new IntersectionObserver(es=>es.forEach(e=>{vis=e.isIntersecting;if(vis&&!reduceMotion){if(!raf)raf=requestAnimationFrame(frame);}else if(vis){resize();}else if(raf){cancelAnimationFrame(raf);raf=0;}}),{threshold:0.02});
  io.observe(canvas);
  addEventListener("resize",()=>{clearTimeout(resize._t);resize._t=setTimeout(resize,150);});
  if(host){host.addEventListener("mousemove",e=>{const b=host.getBoundingClientRect();mouseT=((e.clientX-b.left)/b.width-0.5)*2;});host.addEventListener("mouseleave",()=>mouseT=0);}
  setTimeout(resize,0);
  const api={redraw:()=>{if(cw&&ch)drawFn(ctx,cw,ch,t,mouse);},resize};window._cv.push(api);return api;
}
// hero constellation (rotating node sphere)
function fibSphere(n){const pts=[],gr=Math.PI*(3-Math.sqrt(5));for(let i=0;i<n;i++){const y=1-(i/(n-1))*2,r=Math.sqrt(1-y*y),th=gr*i;pts.push({x:Math.cos(th)*r,y,z:Math.sin(th)*r});}return pts;}
const HERO_PTS=fibSphere(56);
const hero={ax:0.4,ay:0.28,vx:0,vy:0,lx:null,ly:null};
function heroStep(){ hero.vx*=0.94; hero.vy*=0.94; hero.ax+=hero.vx+0.0016; hero.ay+=hero.vy;
  if(hero.ay>1.15){hero.ay=1.15;hero.vy*=-0.3;} if(hero.ay<-1.15){hero.ay=-1.15;hero.vy*=-0.3;} }
function initHero(){ const host=$("#orb-stage"); if(!host)return;
  const move=(px,py)=>{ if(hero.lx!=null){ hero.vx+=(px-hero.lx)*0.00045; hero.vy+=(py-hero.ly)*0.00045;
    hero.vx=Math.max(-0.12,Math.min(0.12,hero.vx)); hero.vy=Math.max(-0.12,Math.min(0.12,hero.vy)); } hero.lx=px; hero.ly=py; };
  host.addEventListener("mousemove",e=>move(e.clientX,e.clientY));
  host.addEventListener("mouseleave",()=>{hero.lx=hero.ly=null;});
  host.addEventListener("touchmove",e=>{const tt=e.touches[0]; if(tt)move(tt.clientX,tt.clientY);},{passive:true});
  host.addEventListener("touchend",()=>{hero.lx=hero.ly=null;});
  host.style.cursor="grab";
}
function drawNetwork(ctx,W,H){
  heroStep(); ctx.clearRect(0,0,W,H); const cx=W/2,cy=H/2,R=Math.min(W,H)*0.33;
  const yaw=hero.ax,pitch=hero.ay; const cyY=Math.cos(yaw),syY=Math.sin(yaw),cP=Math.cos(pitch),sP=Math.sin(pitch);
  const proj=HERO_PTS.map(p=>{let x=p.x*cyY-p.z*syY, z=p.x*syY+p.z*cyY, y=p.y; const y2=y*cP-z*sP; z=y*sP+z*cP; y=y2;
    const f=1.9/(1.9+z); return {x:cx+x*R*f, y:cy+y*R*f, z, f};});
  for(let i=0;i<HERO_PTS.length;i++)for(let j=i+1;j<HERO_PTS.length;j++){
    const a=HERO_PTS[i],b=HERO_PTS[j]; const d=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
    if(d<0.62){ const al=(1-d/0.62)*0.5*((proj[i].f+proj[j].f)/2); ctx.strokeStyle=`rgba(63,208,255,${al.toFixed(3)})`; ctx.lineWidth=0.7;
      ctx.beginPath();ctx.moveTo(proj[i].x,proj[i].y);ctx.lineTo(proj[j].x,proj[j].y);ctx.stroke(); } }
  proj.map((p,i)=>({p,i})).sort((a,b)=>a.p.z-b.p.z).forEach(({p})=>{ const dep=(p.z+1)/2;
    const col=dep>0.5?`rgba(155,140,255,`:`rgba(63,208,255,`; const a=0.5+dep*0.5; const r=(1.1+p.f*2.1);
    ctx.fillStyle=col+a.toFixed(2)+")"; ctx.shadowColor=dep>0.5?"#9b8cff":"#3fd0ff"; ctx.shadowBlur=8*p.f; ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.fill(); });
  ctx.shadowBlur=0;
  const g=ctx.createRadialGradient(cx,cy,0,cx,cy,R*0.6);g.addColorStop(0,"rgba(234,251,255,.9)");g.addColorStop(.3,"rgba(63,208,255,.35)");g.addColorStop(1,"rgba(63,208,255,0)");
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R*0.6,0,7);ctx.fill();
  ctx.fillStyle="#eafbff";ctx.shadowColor="#3fd0ff";ctx.shadowBlur=18;ctx.beginPath();ctx.arc(cx,cy,3.2,0,7);ctx.fill();ctx.shadowBlur=0;
}
function growthState(){return {level:Growth.stage().idx,gp:Growth.totalGP(),count:Growth.entries.length,cats:Growth.entries.map(e=>e.cat).reverse(),streak:Growth.currentStreak(),seed:1337+Growth.entries.length*5};}

// global starfield + solar system + meteors + parallax + click sparks
const PLANETS=[
  {o:0.10,s:2.0,c:"#b8a890",v:0.24,a:0.4},
  {o:0.15,s:3.0,c:"#e6c478",v:0.185,a:1.3},
  {o:0.21,s:3.3,c:"#4a90d9",v:0.15,a:2.1,moon:true},
  {o:0.27,s:2.7,c:"#d9603a",v:0.12,a:3.5},
  {o:0.37,s:6.2,c:"#d9a86a",v:0.082,a:0.7},
  {o:0.47,s:5.4,c:"#e8d19a",v:0.06,a:4.3,ring:true},
  {o:0.55,s:4.2,c:"#9fe0e6",v:0.046,a:2.7},
  {o:0.63,s:4.4,c:"#5a78e0",v:0.036,a:5.6},
];
function initStarfield(){
  const c=$("#starfield"); if(!c)return; const x=c.getContext("2d"); const dpr=Math.min(devicePixelRatio||1,2);
  let w,h,stars,meteors=[],sparks=[],pmx=0,pmy=0,tmx=0,tmy=0,nextMeteor=0.8;
  function resize(){ w=c.width=innerWidth*dpr;h=c.height=innerHeight*dpr;c.style.width=innerWidth+"px";c.style.height=innerHeight+"px";
    const n=Math.min(180,Math.floor(innerWidth*innerHeight/8500));
    stars=Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,z:Math.random()*0.85+0.15,r:Math.random()*1.3+0.2,p:Math.random()*6.28})); }
  resize(); addEventListener("resize",resize);
  if(!matchMedia("(pointer:coarse)").matches) addEventListener("mousemove",e=>{ tmx=e.clientX/innerWidth-0.5; tmy=e.clientY/innerHeight-0.5; });
  addEventListener("click",e=>{ if(reduceMotion)return;
    if(e.target.closest("a,button,input,textarea,select,label,.jentry,.ws-link,.pcard,.rcard,.orcid-card,.freq,.p-item,.seg,.mood,.icon-btn,.kbd-hint,.chip-f,.nav-links,.level-ring"))return;
    spawnSparks(e.clientX*dpr,e.clientY*dpr); });
  function spawnMeteor(){ if(meteors.length>4)return; const L2R=Math.random()<0.5; const big=Math.random()<0.3;
    const speed=(8+Math.random()*8)*dpr*(big?0.85:1);
    const ang=L2R?(0.26+Math.random()*0.18):(Math.PI-0.26-Math.random()*0.18);
    const x0=L2R?Math.random()*w*0.5:w*0.5+Math.random()*w*0.5, y0=Math.random()*h*0.45;
    meteors.push({x:x0,y:y0,vx:Math.cos(ang)*speed,vy:Math.sin(ang)*speed,len:((big?160:95)+Math.random()*150)*dpr,life:1,fade:big?0.008:0.014,lw:(big?3.4:2.4)*dpr,hr:(big?3.2:2.1)*dpr}); }
  function spawnSparks(px,py){ const cols=["#3fd0ff","#9b8cff","#34e39b","#eafbff"]; for(let i=0;i<10;i++){ const a=Math.random()*6.283,s=(1+Math.random()*3)*dpr;
    sparks.push({x:px,y:py,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,col:cols[i%cols.length],r:(1+Math.random()*1.5)*dpr}); } }
  function drawSolar(t){ const R=Math.min(w,h), sx=w*0.12, sy=h*0.9;
    for(const p of PLANETS){ x.strokeStyle="rgba(130,165,235,0.055)"; x.lineWidth=1; x.beginPath(); x.ellipse(sx,sy,p.o*R,p.o*R*0.62,0,0,7); x.stroke(); }
    const sr=R*0.075, sg=x.createRadialGradient(sx,sy,0,sx,sy,sr*2.6);
    sg.addColorStop(0,"rgba(255,246,210,0.6)"); sg.addColorStop(.35,"rgba(255,196,86,0.28)"); sg.addColorStop(1,"rgba(255,160,40,0)");
    x.fillStyle=sg; x.beginPath(); x.arc(sx,sy,sr*2.6,0,7); x.fill();
    x.fillStyle="#fff3c6"; x.shadowColor="#ffcf6a"; x.shadowBlur=22*dpr; x.beginPath(); x.arc(sx,sy,sr*0.46,0,7); x.fill(); x.shadowBlur=0;
    for(const p of PLANETS){ const ang=p.a+t*p.v, px=sx+Math.cos(ang)*p.o*R, py=sy+Math.sin(ang)*p.o*R*0.62;
      if(p.ring){ x.save(); x.translate(px,py); x.rotate(-0.5); x.strokeStyle="rgba(232,209,154,0.55)"; x.lineWidth=1.5*dpr; x.beginPath(); x.ellipse(0,0,p.s*dpr*2.1,p.s*dpr*0.8,0,0,7); x.stroke(); x.restore(); }
      x.fillStyle=p.c; x.shadowColor=p.c; x.shadowBlur=9*dpr; x.beginPath(); x.arc(px,py,p.s*dpr,0,7); x.fill(); x.shadowBlur=0;
      if(p.moon){ const ma=t*1.3, mx=px+Math.cos(ma)*p.s*dpr*2.6, my=py+Math.sin(ma)*p.s*dpr*2.6; x.fillStyle="#d2d8e2"; x.beginPath(); x.arc(mx,my,1.5*dpr,0,7); x.fill(); } } }
  function draw(now){ const t=now/1000; x.clearRect(0,0,w,h);
    pmx+=(tmx-pmx)*0.04; pmy+=(tmy-pmy)*0.04; const sy=scrollY*dpr*0.06;
    for(const s of stars){ const tw=0.5+0.5*Math.sin(t*1.5+s.p);
      const px=s.x+pmx*34*dpr*s.z; let yy=(s.y-sy*s.z)%h; if(yy<0)yy+=h; const y=yy+pmy*20*dpr*s.z;
      x.globalAlpha=(0.22+0.78*tw)*s.z; x.fillStyle=s.p%3<1?"#9fe0ff":"#dfe8ff"; x.beginPath();x.arc(px,y,s.r*dpr,0,7);x.fill(); }
    x.globalAlpha=1;
    drawSolar(t);
    for(let i=meteors.length-1;i>=0;i--){ const m=meteors[i]; m.x+=m.vx;m.y+=m.vy;m.life-=m.fade;
      const inv=1/Math.hypot(m.vx,m.vy), tx2=m.x-m.vx*inv*m.len, ty2=m.y-m.vy*inv*m.len;
      const g=x.createLinearGradient(m.x,m.y,tx2,ty2); const a=Math.max(m.life,0);
      g.addColorStop(0,`rgba(240,252,255,${a})`); g.addColorStop(.3,`rgba(120,220,255,${a*0.7})`); g.addColorStop(1,"rgba(63,208,255,0)");
      x.strokeStyle=g; x.lineWidth=m.lw; x.lineCap="round"; x.beginPath();x.moveTo(m.x,m.y);x.lineTo(tx2,ty2);x.stroke();
      x.shadowColor="#bfe9ff"; x.shadowBlur=14*dpr; x.fillStyle=`rgba(244,253,255,${a})`; x.beginPath();x.arc(m.x,m.y,m.hr,0,7);x.fill(); x.shadowBlur=0;
      if(m.life<=0||m.x<-240||m.x>w+240||m.y>h+240)meteors.splice(i,1); }
    if(t>nextMeteor&&!reduceMotion){ spawnMeteor(); if(Math.random()<0.25)spawnMeteor(); nextMeteor=t+0.5+Math.random()*1.8; }
    for(let i=sparks.length-1;i>=0;i--){ const s=sparks[i]; s.x+=s.vx;s.y+=s.vy;s.vx*=0.94;s.vy*=0.94;s.life-=0.03;
      x.globalAlpha=Math.max(s.life,0); x.fillStyle=s.col; x.shadowColor=s.col; x.shadowBlur=8; x.beginPath();x.arc(s.x,s.y,s.r,0,7);x.fill(); if(s.life<=0)sparks.splice(i,1); }
    x.globalAlpha=1; x.shadowBlur=0;
    if(!reduceMotion)requestAnimationFrame(draw); }
  if(reduceMotion)draw(0); else requestAnimationFrame(draw);
}
// soft light that follows the cursor
function initCursorGlow(){ if(reduceMotion||matchMedia("(pointer:coarse)").matches)return;
  const el=document.createElement("div"); el.className="cursor-glow"; document.body.appendChild(el);
  let x=innerWidth/2,y=innerHeight/2,tx=x,ty=y,raf=0,idle;
  addEventListener("mousemove",e=>{ tx=e.clientX;ty=e.clientY; el.style.opacity="1"; clearTimeout(idle); idle=setTimeout(()=>{el.style.opacity="0";},2600); if(!raf)raf=requestAnimationFrame(loop); });
  function loop(){ x+=(tx-x)*0.16;y+=(ty-y)*0.16; el.style.transform=`translate(${x}px,${y}px)`;
    if(Math.abs(tx-x)>0.4||Math.abs(ty-y)>0.4)raf=requestAnimationFrame(loop); else raf=0; }
}

/* boot */
function boot(){
  applyTheme();
  safe(renderPortfolio);
  safe(()=>{Growth.load();renderWorkspace();});
  safe(initNav);safe(initReveal);safe(initPalette);safe(initModal);safe(initGrowthUI);
  safe(()=>{$("#theme-toggle").onclick=toggleTheme;});
  safe(()=>{$("#ws-add").onclick=wsAddModal;$("#ws-reset").onclick=()=>{localStorage.removeItem(WS_KEY);renderWorkspace();toast("Workspace reset");};});
  safe(()=>refreshGrowth());
  safe(initStarfield); safe(initCursorGlow);
  safe(()=>{ makeCanvas($("#net-canvas"),drawNetwork,$("#orb-stage")); safe(initHero);
    window._galaxy=makeCanvas($("#galaxy-canvas"),(ctx,W,H,t)=>drawGalaxy(ctx,W,H,{...growthState(),t})); });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
