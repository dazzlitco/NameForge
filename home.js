/* bubble-cluster brand logos (user-supplied files) */
if(window.LOGO_DATA){document.querySelectorAll('img[data-logo]').forEach(im=>{const d=window.LOGO_DATA[im.dataset.logo]; if(d) im.src=d;});}
/* NameLama homepage interactivity */
(function(){
"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

/* Scroll reveals */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.rv').forEach(el=>io.observe(el));

/* Gallery images (data-URI assets, injected when close) */
const gio=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return; gio.unobserve(e.target);
  $$('img[data-asset]').forEach(im=>{const k=im.dataset.asset; if(window.NAMELAMA_ASSETS&&NAMELAMA_ASSETS[k]) im.src=NAMELAMA_ASSETS[k];});
  const track=$('#track'); if(track) track.innerHTML+=track.innerHTML; /* duplicate for the loop */
}),{rootMargin:'600px'});
const gal=$('#concepts'); if(gal) gio.observe(gal);

/* ---------- shared card renderer ---------- */
function cardHTML(name,feedback){
  const [c1,c2]=NameEngine.palette(name);
  return `<div class="logoprev" style="background:linear-gradient(135deg,${c1},${c2})"><span class="mark">${name.trim()[0].toUpperCase()}</span>${NameEngine.cap(name)}</div>
  <div class="nm">${NameEngine.cap(name)}</div>
  <div class="dom" data-dom="${name.toLowerCase().replace(/[^a-z0-9]/g,'')}"></div>
  <div class="feedback"><b>AI feedback:</b> ${feedback||NameEngine.feedback(name)}</div>`;
}
function checkInto(el,name,tlds,preStatus){
  const dom=name.toLowerCase().replace(/[^a-z0-9]/g,'');
  const box=el.querySelector('.dom'); if(!box)return;
  box.innerHTML=tlds.map(t=>`<div>${dom}.${t} — <b class="unknown">checking…</b></div>`).join('');
  tlds.forEach(async t=>{
    const row=[...box.querySelectorAll('div')].find(d=>d.textContent.startsWith(dom+'.'+t)); if(!row)return;
    if(t==='com'&&preStatus){
      const lbl=preStatus==='avail'?'● Likely available':preStatus==='taken'?'● Registered':'○ Check availability';
      row.innerHTML=`${dom}.com — <b class="${preStatus}">${lbl}</b>`; return;
    }
    const r=await NameEngine.checkDomain(dom+'.'+t);
    row.innerHTML=`${dom}.${t} — <b class="${r.status}">${r.label}</b>`;
  });
}

/* ---------- 2 · LIVE DEMO ---------- */
let demoStyle='auto';
$$('#demo-styles .chip').forEach(c=>c.onclick=()=>{
  $$('#demo-styles .chip').forEach(x=>x.classList.remove('on')); c.classList.add('on'); demoStyle=c.dataset.v;
});
async function demoGenerate(){
  const kws=$('#demo-kw').value.toLowerCase().split(/[,\s]+/).map(s=>s.trim()).filter(Boolean);
  const box=$('#demo-results'), status=$('#demo-status');
  box.innerHTML=''; status.textContent='Generating…';
  let names=null, ai=false;
  try{
    const r=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({keywords:kws,description:'',style:demoStyle,randomness:'medium',exclude:[],maxLength:0,count:12,liked:[],avoid:[]})});
    if(r.ok){const d=await r.json(); if(d.names&&d.names.length){names=d.names; ai=true;
      status.textContent=`AI generated — ${d.stats?d.stats.available+' with .com available ('+d.stats.takenFiltered+' taken names filtered out)':'live results'}.`;}}
  }catch(e){/* fall through to local */}
  if(!names){
    const seen=new Set(), out=[];
    let guard=0;
    while(out.length<12&&guard++<500){
      const n=NameEngine.genOne(demoStyle,kws,'medium');
      const clean=n.replace(/\s/g,'');
      if(clean.length<3||seen.has(n.toLowerCase()))continue;
      seen.add(n.toLowerCase()); out.push({name:n});
    }
    names=out; status.textContent='Showing locally generated ideas — open the full generator for live AI + registry-checked batches.';
  }
  names.slice(0,12).forEach(n=>{
    const el=document.createElement('div'); el.className='namecard';
    el.innerHTML=cardHTML(n.name,n.feedback);
    box.appendChild(el);
    checkInto(el,n.name,['com'],n.domainStatus);
  });
}
$('#demo-go').onclick=demoGenerate;
demoGenerate();

/* ---------- 5 · STYLE EXPLORER ---------- */
const STYLES={
  auto:{label:'Auto',desc:'A mix of everything — NameLama picks the strongest direction for your keywords.',kw:['studio','bright']},
  brandable:{label:'Brandable',desc:'Invented words that sound like famous brands — like Google or Rolex. Short, ownable, trademark-friendly.',kw:['nova','peak']},
  evocative:{label:'Evocative',desc:'Names that stir a feeling or an image — like RedBull or Forever21. Story first, meaning second.',kw:['wild','ember']},
  phrase:{label:'Short phrase',desc:'Real words combined into a memorable phrase — like Dollar Shave Club. Instantly understood.',kw:['happy','daily']},
  compound:{label:'Compound words',desc:'Two real words fused into one — like FedEx or Microsoft. Clear, credible, corporate-ready.',kw:['swift','hub']},
  alternate:{label:'Alternate spelling',desc:'Familiar words with a twist — like Lyft or Fiverr. Catchy, and far more likely to be available.',kw:['quick','bold']},
  nonenglish:{label:'Non-English words',desc:'Borrowed beauty from other languages — like Toyota or Audi. Distinctive in any market.',kw:['sol','luna']},
  realwords:{label:'Real words',desc:'Dictionary words used boldly — like Apple or Amazon. One word, total confidence.',kw:['atlas','summit']},
};
const tabs=$('#style-tabs');
Object.entries(STYLES).forEach(([key,s],i)=>{
  const b=document.createElement('button'); b.className='chip'+(i===1?' on':''); b.textContent=s.label; b.dataset.v=key;
  b.onclick=()=>{$$('#style-tabs .chip').forEach(x=>x.classList.remove('on')); b.classList.add('on'); showStyle(key);};
  tabs.appendChild(b);
});
function showStyle(key){
  const s=STYLES[key]; $('#style-desc').textContent=s.desc;
  const box=$('#style-results'); box.innerHTML='';
  const seen=new Set(), out=[]; let guard=0;
  while(out.length<6&&guard++<400){
    const n=NameEngine.genOne(key==='auto'?'brandable':key,s.kw,'medium');
    if(n.replace(/\s/g,'').length<3||seen.has(n.toLowerCase()))continue;
    seen.add(n.toLowerCase()); out.push(n);
  }
  out.forEach(n=>{
    const el=document.createElement('div'); el.className='namecard';
    el.innerHTML=cardHTML(n); box.appendChild(el); checkInto(el,n,['com']);
  });
}
showStyle('brandable');

/* ---------- 6 · BRAND STUDIO ---------- */
const PALETTES=[
  {name:'NameLama Teal',c1:'#1593A8',c2:'#0A4F5C',accent:'#F2A81D'},
  {name:'Ocean Deep',c1:'#0EA5E9',c2:'#0C4A6E',accent:'#FACC15'},
  {name:'Sunset Studio',c1:'#F97316',c2:'#9D174D',accent:'#FDE68A'},
  {name:'Forest Floor',c1:'#22C55E',c2:'#14532D',accent:'#FDE68A'},
  {name:'Ink Mono',c1:'#3F3F46',c2:'#09090B',accent:'#FF6B4A'},
];
const palBox=$('#palettes');
function applyPalette(p){
  const card=$('#brand-card');
  card.style.background=`linear-gradient(135deg,${p.c1},${p.c2})`;
  $('#bc-mark').style.background=p.accent;
  $('#bc-swatches').innerHTML=[p.c1,p.c2,p.accent,'#FFFFFF'].map(c=>`<i style="background:${c}"></i>`).join('');
  $$('.pal-row').forEach(r=>r.classList.toggle('on',r.dataset.n===p.name));
}
PALETTES.forEach((p,i)=>{
  const b=document.createElement('button'); b.className='pal-row'+(i===0?' on':''); b.dataset.n=p.name;
  b.innerHTML=`<span class="pal-dots"><i style="background:${p.c1}"></i><i style="background:${p.c2}"></i><i style="background:${p.accent}"></i></span>${p.name}`;
  b.onclick=()=>applyPalette(p); palBox.appendChild(b);
});
applyPalette(PALETTES[0]);
$$('#fonts .chip').forEach(c=>c.onclick=()=>{
  $$('#fonts .chip').forEach(x=>x.classList.remove('on')); c.classList.add('on');
  $('#bc-name').style.fontFamily=c.dataset.f; $('#bc-tag').style.fontFamily=c.dataset.f;
});
})();

/* ---------- WHY A BRANDED NAME? — the shrink ray ---------- */
(function(){
  const go=document.getElementById('why-go'); if(!go) return;
  const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
  async function shrink(){
    const kw=(document.getElementById('why-kw').value||'coffee').toLowerCase().replace(/[^a-z0-9 ]/g,'').trim().split(/\s+/)[0]||'coffee';
    const generic='Best'+cap(kw)+'Services';
    document.getElementById('why-generic').textContent=generic+'.com';
    document.getElementById('why-generic-chars').textContent=(generic.length+4)+' characters';
    const gDom=document.getElementById('why-generic-dom'); gDom.textContent='checking…';
    document.getElementById('why-generic-bar').style.width='100%';
    const variants=['Quality'+cap(kw)+'Shop', cap(kw)+'DeliveryFast', 'The'+cap(kw)+'Company', 'Best'+cap(kw)+'Online'];
    document.getElementById('why-variants').innerHTML=variants.map(v=>`<span>${v}.com</span>`).join('');
    const list=document.getElementById('why-list');
    list.innerHTML='<p class="why-hint">Coined alternatives, checking the registry…</p>';
    NameEngine.checkDomain(generic.toLowerCase()+'.com').then(r=>{
      gDom.innerHTML=r.status==='avail'?'<span class="avail">● available — but forgettable</span>':'<span class="taken">● already registered</span>';
    });
    const seen=new Set(), out=[]; let guard=0;
    while(out.length<4&&guard++<300){
      const n=NameEngine.genOne('brandable',[kw],'high').replace(/\s/g,'');
      if(n.length<4||n.length>10||seen.has(n.toLowerCase()))continue;
      seen.add(n.toLowerCase()); out.push(n);
    }
    list.innerHTML='';
    let totalChars=0;
    out.forEach((n,i)=>{
      totalChars+=n.length+4;
      const row=document.createElement('div'); row.className='why-item'; row.style.animationDelay=(i*0.08)+'s';
      row.innerHTML=`<b>${cap(n)}</b><span class="unknown">${n.toLowerCase()}.com — checking…</span>`;
      list.appendChild(row);
      NameEngine.checkDomain(n.toLowerCase()+'.com').then(r=>{
        const s=row.querySelector('span');
        s.className=r.status; s.textContent=n.toLowerCase()+'.com — '+(r.status==='avail'?'● available':r.status==='taken'?'● taken':'○ check');
      });
    });
    const avg=out.length?totalChars/out.length:10;
    document.getElementById('why-branded-bar').style.width=Math.max(14,Math.round(avg/(generic.length+4)*100))+'%';
    document.getElementById('why-verdict').textContent=`${generic.length+4} characters → ${Math.round(avg)} on average. Same standard registration price — a fraction of the length, all of the brand.`;
  }
  go.onclick=shrink;
  const wio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){shrink();wio.disconnect()}}),{threshold:.3});
  wio.observe(document.getElementById('why'));
})();
