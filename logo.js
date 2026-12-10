/* NameLama Logo Maker v2 — full-featured: icon library, custom colours,
   typography controls, 6 layouts, saved designs, faithful exports. */
(function(){
"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const PALETTES=[
  {name:'NameLama Green',c1:'#0E8563',c2:'#053228',accent:'#B5EA29'},
  {name:'Ocean Deep',c1:'#0EA5E9',c2:'#0C4A6E',accent:'#FACC15'},
  {name:'Sunset Studio',c1:'#F97316',c2:'#9D174D',accent:'#FDE68A'},
  {name:'Forest Floor',c1:'#22C55E',c2:'#14532D',accent:'#FDE68A'},
  {name:'Berry Bold',c1:'#EC4899',c2:'#6D28D9',accent:'#FDE68A'},
  {name:'Royal Gold',c1:'#B45309',c2:'#451A03',accent:'#FDE68A'},
  {name:'Rose Quartz',c1:'#FB7185',c2:'#9F1239',accent:'#FFF1F2'},
  {name:'Teal Lagoon',c1:'#2DD4BF',c2:'#134E4A',accent:'#FDE68A'},
  {name:'Indigo Night',c1:'#6366F1',c2:'#1E1B4B',accent:'#F472B6'},
  {name:'Citrus Pop',c1:'#A3E635',c2:'#3F6212',accent:'#F97316'},
  {name:'Slate Pro',c1:'#64748B',c2:'#0F172A',accent:'#38BDF8'},
  {name:'Ink Mono',c1:'#3F3F46',c2:'#09090B',accent:'#FF6B4A'},
];
const FONTS=[
  {label:'Space Grotesk',css:"'Space Grotesk',sans-serif",fam:'Space Grotesk'},
  {label:'Inter',css:"'Inter',sans-serif",fam:'Inter'},
  {label:'Montserrat',css:"'Montserrat',sans-serif",fam:'Montserrat'},
  {label:'Poppins',css:"'Poppins',sans-serif",fam:'Poppins'},
  {label:'Playfair Serif',css:"'Playfair Display',serif",fam:'Playfair Display'},
  {label:'Bebas',css:"'Bebas Neue',sans-serif",fam:'Bebas Neue'},
  {label:'Oswald',css:"'Oswald',sans-serif",fam:'Oswald'},
  {label:'Pacifico Script',css:"'Pacifico',cursive",fam:'Pacifico'},
  {label:'Georgia Serif',css:"Georgia,serif",fam:null},
  {label:'Mono',css:"ui-monospace,Menlo,monospace",fam:null},
];
/* Line/filled glyphs on a 24x24 grid, drawn in white inside the mark. */
const ICONS=[
  {id:'letter',label:'Letter',body:null},
  {id:'zap',label:'Bolt',fill:1,body:'<polygon points="13 2 4.5 13.5 11 13.5 10 22 19.5 10.5 12.5 10.5"/>'},
  {id:'star',label:'Star',fill:1,body:'<polygon points="12 2.5 14.9 8.6 21.5 9.3 16.4 13.7 17.9 20.2 12 16.9 6.1 20.2 7.6 13.7 2.5 9.3 9.1 8.6"/>'},
  {id:'heart',label:'Heart',fill:1,body:'<path d="M12 20.6C6.8 16.7 3.4 13.3 3.4 9.7 3.4 7.1 5.4 5.2 7.8 5.2c1.7 0 3.3.9 4.2 2.4.9-1.5 2.5-2.4 4.2-2.4 2.4 0 4.4 1.9 4.4 4.5 0 3.6-3.4 7-8.6 10.9z"/>'},
  {id:'sun',label:'Sun',body:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>'},
  {id:'moon',label:'Moon',body:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>'},
  {id:'leaf',label:'Leaf',body:'<path d="M5 19C5 10 11 4.5 20 4c.5 9-5 15-13.5 15M5 19c3-6 7-9.5 11-11.5"/>'},
  {id:'flame',label:'Flame',body:'<path d="M12 21a6 6 0 0 0 6-6c0-4-4-6.5-6-11-2 4.5-6 7-6 11a6 6 0 0 0 6 6z"/>'},
  {id:'drop',label:'Drop',body:'<path d="M12 3.5s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>'},
  {id:'mountain',label:'Mountain',body:'<path d="M3 19l5.5-9 4 6L15 12l6 7z"/>'},
  {id:'crown',label:'Crown',body:'<path d="M3 8l4.5 3.5L12 5l4.5 6.5L21 8l-1.6 9.5H4.6z"/>'},
  {id:'gem',label:'Gem',body:'<path d="M7 4h10l3.5 5L12 20 3.5 9zM3.5 9h17M12 20L8.5 9l2-5M12 20L15.5 9l-2-5"/>'},
  {id:'globe',label:'Globe',body:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.7 2.6 4 5.7 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.7-4-9s1.3-6.4 4-9z"/>'},
  {id:'shield',label:'Shield',body:'<path d="M12 3l7 2.6v5.6c0 4.6-3 7.7-7 9.3-4-1.6-7-4.7-7-9.3V5.6z"/><path d="M9 11.5l2.2 2.2L15.5 9"/>'},
  {id:'key',label:'Key',body:'<circle cx="8" cy="14" r="4.5"/><path d="M11.5 10.5L20 2M16 6l3.5 3.5M13.5 8.5L17 12"/>'},
  {id:'bulb',label:'Idea',body:'<path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.2 1.1 2.2h5c0-1 .4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>'},
  {id:'music',label:'Music',body:'<path d="M9 18.5V6l10-2v11.5"/><circle cx="6.5" cy="18.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>'},
  {id:'camera',label:'Camera',body:'<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8.5 7l1.5-2.5h4L15.5 7"/>'},
  {id:'bag',label:'Shopping bag',body:'<path d="M5.5 8h13l-1 12.5h-11z"/><path d="M8.5 10.5v-2a3.5 3.5 0 0 1 7 0v2"/>'},
  {id:'code',label:'Code',body:'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>'},
  {id:'rocket',label:'Rocket',body:'<path d="M12 2.8c2.8 2.2 4.2 5.6 4.2 9.2l-4.2 4.2L7.8 12C7.8 8.4 9.2 5 12 2.8z"/><circle cx="12" cy="9" r="1.8"/><path d="M7.8 12c-1.5.8-2.3 3-2.3 5.5L9 15.5M16.2 12c1.5.8 2.3 3 2.3 5.5L15 15.5"/>'},
  {id:'coffee',label:'Coffee',body:'<path d="M4.5 9.5h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M16.5 10.5h1.3a2.7 2.7 0 0 1 0 5.4h-1.6M8 3.5c0 1.2-1 1.6-1 2.8M12 3.5c0 1.2-1 1.6-1 2.8"/>'},
  {id:'paw',label:'Paw',fill:1,body:'<circle cx="12" cy="16.2" r="3.8"/><circle cx="6.3" cy="10.8" r="1.8"/><circle cx="9.8" cy="7.9" r="1.9"/><circle cx="14.2" cy="7.9" r="1.9"/><circle cx="17.7" cy="10.8" r="1.8"/>'},
  {id:'flower',label:'Flower',body:'<circle cx="12" cy="12" r="2"/><circle cx="12" cy="7.4" r="3.1"/><circle cx="16.4" cy="10.6" r="3.1"/><circle cx="14.7" cy="15.7" r="3.1"/><circle cx="9.3" cy="15.7" r="3.1"/><circle cx="7.6" cy="10.6" r="3.1"/>'},
  {id:'infinity',label:'Infinity',body:'<path d="M7 15.5c-2 0-3.5-1.5-3.5-3.5S5 8.5 7 8.5c3.5 0 6.5 7 10 7 2 0 3.5-1.5 3.5-3.5S19 8.5 17 8.5c-3.5 0-6.5 7-10 7z"/>'},
  {id:'anchor',label:'Anchor',body:'<circle cx="12" cy="5.5" r="2.3"/><path d="M12 7.8V21M5.5 13.5c0 4 3 6.5 6.5 7.5 3.5-1 6.5-3.5 6.5-7.5M3.8 11.5l1.7 2 1.7-2M16.8 11.5l1.7 2 1.7-2M8.5 10.5h7"/>'},
  {id:'sparkles',label:'Sparkles',fill:1,body:'<path d="M11 4l1.4 4.6L17 10l-4.6 1.4L11 16l-1.4-4.6L5 10l4.6-1.4z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>'},
  {id:'cube',label:'Cube',body:'<path d="M12 3l8.5 4.7v9.6L12 22l-8.5-4.7V7.7z"/><path d="M3.5 7.7L12 12.4l8.5-4.7M12 12.4V22"/>'},
  {id:'wave',label:'Wave',body:'<path d="M2.5 9.5c3-4 6-4 9 0s6 4 9 0M2.5 16c3-4 6-4 9 0s6 4 9 0"/>'},
  {id:'feather',label:'Feather',body:'<path d="M20 4C11 4.5 5.5 10 5 19l1.5.5C16 18.5 20 13 20 4z"/><path d="M5 19C7.5 14 11 10 16 7.5"/>'},
  {id:'play',label:'Play',fill:1,body:'<polygon points="8 5 8 19 19 12"/>'},
  {id:'hex',label:'Hexagon',body:'<polygon points="12 3 19.8 7.5 19.8 16.5 12 21 4.2 16.5 4.2 7.5"/>'},
  {id:'chat',label:'Chat',body:'<path d="M4 5.5h16v10.5H9.5L4 20z"/>'},
  {id:'cart',label:'Cart',body:'<path d="M3 4h2.2l2.4 11h10.5l2-8H7"/><circle cx="9.5" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>'},
  {id:'briefcase',label:'Briefcase',body:'<rect x="3.5" y="8" width="17" height="11.5" rx="2"/><path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3.5 13.5h17"/>'},
  {id:'home',label:'Home',body:'<path d="M4 11.5L12 4l8 7.5"/><path d="M6.5 9.8V20h11V9.8"/>'},
  {id:'target',label:'Target',body:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6" fill="#fff" stroke="none"/>'},
];
const state={name:'Novaric',tag:'Payments, at the speed of thought.',showTag:true,
  pal:{...PALETTES[0]},font:FONTS[0].css,fam:FONTS[0].fam,layout:'row',shape:'squircle',bg:'brand',
  icon:'letter',nameScale:100,spacing:-1,iconScale:100};
const q=new URLSearchParams(location.search);
if(q.get('name')) state.name=q.get('name');

function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
let __uid=0; /* unique gradient IDs — inline SVGs share one document ID space, so fixed ids like "lg"/"mg70" made variation & saved cards render with the stage's palette */
function shapePath(shape,x,y,s){
  if(shape==='circle')return `<circle cx="${x+s/2}" cy="${y+s/2}" r="${s/2}"/>`;
  if(shape==='hex'){const cx=x+s/2,cy=y+s/2,r=s/2;let pts='';for(let i=0;i<6;i++){const a=Math.PI/3*i-Math.PI/6;pts+=`${(cx+r*Math.cos(a)).toFixed(1)},${(cy+r*Math.sin(a)).toFixed(1)} `}return `<polygon points="${pts}"/>`;}
  if(shape==='square')return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s*0.06}"/>`;
  if(shape==='blob')return `<path d="M${x+s*0.5} ${y+s*0.04} C ${x+s*0.85} ${y} ${x+s*1.02} ${y+s*0.3} ${x+s*0.96} ${y+s*0.58} C ${x+s*0.9} ${y+s*0.88} ${x+s*0.62} ${y+s*1.02} ${x+s*0.38} ${y+s*0.96} C ${x+s*0.12} ${y+s*0.9} ${x-s*0.02} ${y+s*0.62} ${x+s*0.05} ${y+s*0.36} C ${x+s*0.11} ${y+s*0.13} ${x+s*0.28} ${y+s*0.07} ${x+s*0.5} ${y+s*0.04} Z"/>`;
  return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s*0.26}"/>`;
}
function glyph(st,x,y,s){
  const ic=ICONS.find(i=>i.id===st.icon);
  if(!ic||ic.id==='letter'){
    const initial=esc((st.name.trim()[0]||'Z').toUpperCase());
    return `<text x="${x+s/2}" y="${y+s*0.69}" text-anchor="middle" font-family="${st.font}" font-weight="700" font-size="${s*0.52}" fill="#FFFFFF">${initial}</text>`;
  }
  const gs=s*0.58*(st.iconScale/100), gx=x+(s-gs)/2, gy=y+(s-gs)/2, k=gs/24;
  const paint=ic.fill?'fill="#FFFFFF" stroke="none"':'fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  return `<g transform="translate(${gx.toFixed(1)},${gy.toFixed(1)}) scale(${k.toFixed(3)})" ${paint}>${ic.body}</g>`;
}
function markSVG(st,x,y,s){
  const p=st.pal, gid='mg'+(++__uid);
  return `<g><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.c1}"/><stop offset="1" stop-color="${p.c2}"/></linearGradient></defs>
  <g fill="url(#${gid})">${shapePath(st.shape,x,y,s)}</g>${glyph(st,x,y,s)}
  <circle cx="${x+s*0.83}" cy="${y+s*0.17}" r="${s*0.05}" fill="${p.accent}"/></g>`;
}
function buildSVG(st,styleBlock){
  const W=880,H=420,p=st.pal;
  const transparent=st.bg==='transparent';
  const lgid='lg'+(++__uid);
  const bgFill=st.bg==='brand'?('url(#'+lgid+')'):st.bg==='ink'?'#17131F':'#FFFFFF';
  const fg=(st.bg==='light'||transparent)?'#17131F':'#FFFFFF';
  const name=esc(st.name.trim()||'YourBrand'), rawName=st.name.trim()||'YourBrand';
  const tag=st.showTag?esc(st.tag.trim()):'';
  const fit=rawName.length>10?Math.max(.5,10.5/rawName.length):1;
  const fs=76*(st.nameScale/100)*fit, ls=st.spacing;
  const nameText=(x,y,anchor,size)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${st.font}" font-weight="700" font-size="${size||fs}" letter-spacing="${ls}" fill="${fg}">${name}</text>`;
  const tagText=(x,y,anchor,size)=>tag?`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="'Inter',sans-serif" font-size="${size||27}" fill="${fg}" opacity="0.75">${tag}</text>`:'';
  let body='';
  if(st.layout==='row'){
    body=markSVG(st,70,130,160)+nameText(272,tag?222:248,'start')+tagText(274,270,'start');
  }else if(st.layout==='rowrev'){
    body=markSVG(st,650,130,160)+nameText(608,tag?222:248,'end')+tagText(606,270,'end');
  }else if(st.layout==='stack'){
    body=markSVG(st,360,46,160)+nameText(440,290,'middle',72*(st.nameScale/100)*fit)+tagText(440,336,'middle',25);
  }else if(st.layout==='badge'){
    body=`<circle cx="440" cy="192" r="148" fill="none" stroke="${(st.bg==='light'||transparent)?p.c2:fg}" stroke-width="3" opacity="0.9"/>`+markSVG(st,365,66,150)+
      `<text x="440" y="398" text-anchor="middle" font-family="${st.font}" font-weight="700" font-size="52" letter-spacing="3" fill="${fg}">${esc(rawName.toUpperCase())}</text>`;
  }else if(st.layout==='wordmark'){
    body=nameText(440,tag?215:238,'middle',92*(st.nameScale/100)*fit)+tagText(440,268,'middle',28);
  }else{ /* markonly */
    body=markSVG(st,310,80,260);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs><linearGradient id="${lgid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.c1}"/><stop offset="1" stop-color="${p.c2}"/></linearGradient></defs>
${styleBlock||''}${transparent?'':`<rect width="${W}" height="${H}" rx="18" fill="${bgFill}"/>`}${body}</svg>`;
}
function markOnlySVG(st){
  const s=240;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${s}" height="${s}">${markSVG(st,0,0,s)}</svg>`;
}

/* ---------- render / variations ---------- */
function render(){
  $('#lm-stage').innerHTML=buildSVG(state);
  $('#lm-stage').classList.toggle('checker',state.bg==='transparent');
  renderVars();
}
function renderVars(){
  const box=$('#lm-vars'); box.innerHTML='';
  const combos=[];
  const used=new Set();
  while(combos.length<8){
    const c={...state,pal:PALETTES[Math.floor(Math.random()*PALETTES.length)],
      font:FONTS[Math.floor(Math.random()*FONTS.length)],
      layout:['row','stack','badge','rowrev','wordmark'][Math.floor(Math.random()*5)],
      shape:['squircle','circle','hex','square','blob'][Math.floor(Math.random()*5)],
      bg:['brand','ink','light'][Math.floor(Math.random()*3)],
      icon:ICONS[Math.floor(Math.random()*ICONS.length)].id};
    c.font=c.font.css;
    const key=c.pal.name+c.layout+c.shape+c.bg+c.icon+(c.font||'');
    if(used.has(key))continue; used.add(key); combos.push(c);
  }
  combos.forEach(c=>{
    const fnt=FONTS.find(f=>f.css===c.font);
    const cc={...c,font:c.font,fam:fnt?fnt.fam:null};
    const b=document.createElement('button'); b.className='var-card'; b.type='button';
    b.innerHTML=buildSVG(cc);
    b.onclick=()=>{pushHistory(); Object.assign(state,{pal:{...cc.pal},layout:cc.layout,bg:cc.bg,shape:cc.shape,icon:cc.icon,font:cc.font,fam:cc.fam}); syncAll(); render();};
    box.appendChild(b);
  });
}

/* ---------- history (undo) ---------- */
let history=[];
function pushHistory(){history.push(JSON.stringify(state)); if(history.length>40)history.shift();}
$('#lm-undo').onclick=()=>{const prev=history.pop(); if(prev){Object.assign(state,JSON.parse(prev)); syncAll(); render();}};

/* ---------- saved designs ---------- */
const LSKEY='zeonym_logos';
function savedList(){try{return JSON.parse(localStorage.getItem(LSKEY)||'[]')}catch{return[]}}
function renderSaved(){
  const box=$('#lm-saved'); const list=savedList();
  box.innerHTML=list.length?'':'<p class="saved-empty">No saved designs yet — make one you like and press “Save design”.</p>';
  list.forEach((d,i)=>{
    const wrap=document.createElement('div'); wrap.className='saved-card';
    wrap.innerHTML=buildSVG(d)+`<button class="saved-x" title="Delete">×</button>`;
    wrap.querySelector('svg').onclick=()=>{pushHistory(); Object.assign(state,JSON.parse(JSON.stringify(d))); syncAll(); render();};
    wrap.querySelector('.saved-x').onclick=()=>{const l=savedList(); l.splice(i,1); localStorage.setItem(LSKEY,JSON.stringify(l)); renderSaved();};
    box.appendChild(wrap);
  });
}
$('#lm-save').onclick=()=>{const l=savedList(); l.unshift(JSON.parse(JSON.stringify(state))); localStorage.setItem(LSKEY,JSON.stringify(l.slice(0,24))); renderSaved();};

/* ---------- controls ---------- */
function syncChips(sel,attr,val){$$(sel+' .chip').forEach(ch=>ch.classList.toggle('on',ch.dataset[attr]===String(val)))}
function syncAll(){
  $('#lm-name').value=state.name; $('#lm-tag').value=state.tag; $('#lm-showtag').checked=state.showTag;
  $$('#lm-palettes .pal-row').forEach(r=>r.classList.toggle('on',r.dataset.n===state.pal.name));
  $('#lm-c1').value=state.pal.c1; $('#lm-c2').value=state.pal.c2; $('#lm-ca').value=state.pal.accent;
  syncChips('#lm-fonts','f',state.font); syncChips('#lm-layouts','l',state.layout);
  syncChips('#lm-shapes','s',state.shape); syncChips('#lm-bgs','b',state.bg);
  $('#lm-namesize').value=state.nameScale; $('#lm-spacing').value=state.spacing; $('#lm-iconsize').value=state.iconScale;
  $$('#lm-icons .icon-cell').forEach(c=>c.classList.toggle('on',c.dataset.icon===state.icon));
}
const palBox=$('#lm-palettes');
PALETTES.forEach((p,i)=>{
  const b=document.createElement('button'); b.className='pal-row'+(i===0?' on':''); b.dataset.n=p.name; b.type='button';
  b.innerHTML=`<span class="pal-dots"><i style="background:${p.c1}"></i><i style="background:${p.c2}"></i><i style="background:${p.accent}"></i></span>${p.name}`;
  b.onclick=()=>{pushHistory(); state.pal={...p}; syncAll(); render();};
  palBox.appendChild(b);
});
[['lm-c1','c1'],['lm-c2','c2'],['lm-ca','accent']].forEach(([id,key])=>{
  $('#'+id).addEventListener('input',e=>{state.pal={...state.pal,[key]:e.target.value,name:'Custom'}; $$('#lm-palettes .pal-row').forEach(r=>r.classList.remove('on')); render();});
});
const fontBox=$('#lm-fonts');
FONTS.forEach(f=>{
  const b=document.createElement('button'); b.className='chip'+(f.css===state.font?' on':''); b.dataset.f=f.css; b.type='button'; b.textContent=f.label; b.style.fontFamily=f.css;
  b.onclick=()=>{pushHistory(); state.font=f.css; state.fam=f.fam; syncChips('#lm-fonts','f',f.css); render();};
  fontBox.appendChild(b);
});
const iconBox=$('#lm-icons');
function buildIcons(filter){
  iconBox.innerHTML='';
  ICONS.filter(ic=>!filter||ic.label.toLowerCase().includes(filter)).forEach(ic=>{
    const b=document.createElement('button'); b.className='icon-cell'+(ic.id===state.icon?' on':''); b.dataset.icon=ic.id; b.type='button'; b.title=ic.label;
    b.innerHTML=ic.id==='letter'?'<span class="icon-letter">Aa</span>':`<svg viewBox="0 0 24 24" ${ic.fill?'fill="#17131F"':'fill="none" stroke="#17131F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'}>${ic.body}</svg>`;
    b.onclick=()=>{pushHistory(); state.icon=ic.id; $$('#lm-icons .icon-cell').forEach(c=>c.classList.toggle('on',c===b)); render();};
    iconBox.appendChild(b);
  });
}
buildIcons('');
$('#lm-iconsearch').addEventListener('input',e=>buildIcons(e.target.value.trim().toLowerCase()));
$('#lm-name').addEventListener('input',e=>{state.name=e.target.value; render();});
$('#lm-tag').addEventListener('input',e=>{state.tag=e.target.value; render();});
$('#lm-showtag').addEventListener('change',e=>{pushHistory(); state.showTag=e.target.checked; render();});
$$('#lm-layouts .chip').forEach(c=>c.onclick=()=>{pushHistory(); state.layout=c.dataset.l; syncChips('#lm-layouts','l',c.dataset.l); render();});
$$('#lm-shapes .chip').forEach(c=>c.onclick=()=>{pushHistory(); state.shape=c.dataset.s; syncChips('#lm-shapes','s',c.dataset.s); render();});
$$('#lm-bgs .chip').forEach(c=>c.onclick=()=>{pushHistory(); state.bg=c.dataset.b; syncChips('#lm-bgs','b',c.dataset.b); render();});
[['lm-namesize','nameScale'],['lm-spacing','spacing'],['lm-iconsize','iconScale']].forEach(([id,key])=>{
  $('#'+id).addEventListener('input',e=>{state[key]=+e.target.value; render();});
});
$('#lm-shuffle').onclick=()=>{
  pushHistory();
  const p=PALETTES[Math.floor(Math.random()*PALETTES.length)], f=FONTS[Math.floor(Math.random()*FONTS.length)];
  Object.assign(state,{pal:{...p},font:f.css,fam:f.fam,
    layout:['row','stack','badge','rowrev','wordmark'][Math.floor(Math.random()*5)],
    shape:['squircle','circle','hex','square','blob'][Math.floor(Math.random()*5)],
    bg:['brand','ink','light'][Math.floor(Math.random()*3)],
    icon:ICONS[Math.floor(Math.random()*ICONS.length)].id});
  syncAll(); render();
};

/* ---------- exports (with embedded fonts so PNG matches the preview) ---------- */
const fontCssCache={};
async function fontStyleBlock(st){
  const fams=[...new Set([st.fam,'Inter'].filter(Boolean))];
  const blocks=[];
  for(const fam of fams){
    if(fontCssCache[fam]){blocks.push(fontCssCache[fam]); continue;}
    try{
      const css=await (await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(fam)}:wght@400;600;700;800&display=swap`)).text();
      const faces=css.match(/@font-face\s*{[^}]+}/g)||[];
      const out=[];
      for(const face of faces){
        const url=(face.match(/url\((https:[^)]+?\.woff2)\)/)||[])[1];
        if(!url)continue;
        const blob=await (await fetch(url)).blob();
        const data=await new Promise(r=>{const fr=new FileReader(); fr.onload=()=>r(fr.result); fr.readAsDataURL(blob);});
        out.push(face.replace(/url\([^)]+\)/,`url(${data})`));
      }
      fontCssCache[fam]=out.length?`<style>${out.join('\n')}</style>`:'';
      blocks.push(fontCssCache[fam]);
    }catch(e){fontCssCache[fam]='';}
  }
  return blocks.join('');
}
function download(url,filename){try{if(typeof gtag==='function')gtag('event','logo_export',{format:String(filename).split('.').pop()});}catch(e){} const a=document.createElement('a'); a.href=url; a.download=filename; a.click();}
const slug=()=> (state.name||'logo').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'logo';
async function exportSVGString(){return buildSVG(state,await fontStyleBlock(state));}
$('#lm-dl-svg').onclick=async()=>{
  const svg=await exportSVGString();
  download(URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'})),slug()+'-logo.svg');
};
async function rasterize(svgStr,width,height,filename){
  const img=new Image();
  await new Promise((res,rej)=>{img.onload=res; img.onerror=rej; img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgStr);});
  const c=document.createElement('canvas'); c.width=width; c.height=height;
  c.getContext('2d').drawImage(img,0,0,width,height);
  c.toBlob(b=>download(URL.createObjectURL(b),filename),'image/png');
}
$('#lm-dl-png').onclick=async()=>{
  const w=+$('#lm-pngsize').value;
  await rasterize(await exportSVGString(),w,Math.round(w*420/880),slug()+'-logo-'+w+'.png');
};
$('#lm-dl-fav').onclick=async()=>{
  const st={...state}; const svg=markOnlySVG(st);
  await rasterize(svg,64,64,slug()+'-favicon-64.png');
  await rasterize(svg,512,512,slug()+'-appicon-512.png');
};
$('#lm-copy-svg').onclick=async()=>{
  const svg=await exportSVGString();
  try{await navigator.clipboard.writeText(svg); $('#lm-copy-svg').textContent='Copied ✓'; setTimeout(()=>$('#lm-copy-svg').textContent='Copy SVG code',1600);}catch(e){}
};
if(q.get('name')) $('#lm-name').value=state.name;
render(); renderSaved();
})();
