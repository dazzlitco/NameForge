/* Zeonym Logo Maker — live SVG logo builder with SVG/PNG export */
(function(){
"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const PALETTES=[
  {name:'Zeonym Violet',c1:'#7A5CFF',c2:'#4A2BC0',accent:'#FF6B4A'},
  {name:'Ocean Deep',c1:'#0EA5E9',c2:'#0C4A6E',accent:'#FACC15'},
  {name:'Sunset Studio',c1:'#F97316',c2:'#9D174D',accent:'#FDE68A'},
  {name:'Forest Floor',c1:'#22C55E',c2:'#14532D',accent:'#FDE68A'},
  {name:'Berry Bold',c1:'#EC4899',c2:'#6D28D9',accent:'#FDE68A'},
  {name:'Ink Mono',c1:'#3F3F46',c2:'#09090B',accent:'#FF6B4A'},
];
const state={name:'Novaric',tag:'Payments, at the speed of thought.',pal:PALETTES[0],font:"'Space Grotesk',sans-serif",layout:'row',shape:'squircle',bg:'brand'};
const q=new URLSearchParams(location.search);
if(q.get('name')){state.name=q.get('name');}

function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function shapePath(shape,x,y,s){
  if(shape==='circle')return `<circle cx="${x+s/2}" cy="${y+s/2}" r="${s/2}"/>`;
  if(shape==='hex'){const cx=x+s/2,cy=y+s/2,r=s/2;let pts='';for(let i=0;i<6;i++){const a=Math.PI/3*i-Math.PI/6;pts+=`${(cx+r*Math.cos(a)).toFixed(1)},${(cy+r*Math.sin(a)).toFixed(1)} `}return `<polygon points="${pts}"/>`;}
  return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s*0.26}"/>`;
}
function buildSVG(st){
  const W=880,H=420,p=st.pal;
  const bgFill=st.bg==='brand'?`url(#lg)`:st.bg==='ink'?'#17131F':'#FFFFFF';
  const fg=st.bg==='light'?'#17131F':'#FFFFFF';
  const initial=esc((st.name.trim()[0]||'Z').toUpperCase());
  const name=esc(st.name.trim()||'YourBrand'), tag=esc(st.tag.trim());
  const mark=(x,y,s)=>`<g><defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.c1}"/><stop offset="1" stop-color="${p.c2}"/></linearGradient></defs>
    <g fill="url(#mg)">${shapePath(st.shape,x,y,s)}</g>
    <text x="${x+s/2}" y="${y+s*0.68}" text-anchor="middle" font-family="${st.font}" font-weight="700" font-size="${s*0.52}" fill="#FFFFFF">${initial}</text>
    <circle cx="${x+s*0.82}" cy="${y+s*0.18}" r="${s*0.055}" fill="${p.accent}"/></g>`;
  let body='';
  if(st.layout==='row'){
    body=mark(70,130,160)+`<text x="270" y="${tag?225:245}" font-family="${st.font}" font-weight="700" font-size="76" letter-spacing="-1" fill="${fg}">${name}</text>`+
      (tag?`<text x="272" y="272" font-family="'Inter',sans-serif" font-size="27" fill="${fg}" opacity="0.75">${tag}</text>`:'');
  }else if(st.layout==='stack'){
    body=mark(360,52,160)+`<text x="440" y="292" text-anchor="middle" font-family="${st.font}" font-weight="700" font-size="72" letter-spacing="-1" fill="${fg}">${name}</text>`+
      (tag?`<text x="440" y="338" text-anchor="middle" font-family="'Inter',sans-serif" font-size="25" fill="${fg}" opacity="0.75">${tag}</text>`:'');
  }else{
    body=`<circle cx="440" cy="195" r="150" fill="none" stroke="${st.bg==='light'?p.c2:fg}" stroke-width="3" opacity="0.9"/>`+mark(365,72,150)+
      `<text x="440" y="392" text-anchor="middle" font-family="${st.font}" font-weight="700" font-size="54" letter-spacing="2" fill="${fg}">${name.toUpperCase()}</text>`;
    if(st.layout==='badge'&&!tag) body=body.replace('y="392"','y="385"');
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.c1}"/><stop offset="1" stop-color="${p.c2}"/></linearGradient></defs>
<rect width="${W}" height="${H}" rx="18" fill="${bgFill}"/>${body}</svg>`;
}
function render(){
  $('#lm-stage').innerHTML=buildSVG(state);
  renderVars();
}
function renderVars(){
  const box=$('#lm-vars'); box.innerHTML='';
  const combos=[
    {...state,pal:PALETTES[0],layout:'row',bg:'brand'},
    {...state,pal:PALETTES[1],layout:'stack',bg:'ink'},
    {...state,pal:PALETTES[2],layout:'badge',bg:'light'},
    {...state,pal:PALETTES[3],layout:'row',bg:'ink'},
    {...state,pal:PALETTES[4],layout:'stack',bg:'brand'},
    {...state,pal:PALETTES[5],layout:'badge',bg:'brand'},
  ];
  combos.forEach(c=>{
    const b=document.createElement('button'); b.className='var-card'; b.type='button';
    b.innerHTML=buildSVG(c);
    b.onclick=()=>{Object.assign(state,{pal:c.pal,layout:c.layout,bg:c.bg});
      $$('#lm-palettes .pal-row').forEach(r=>r.classList.toggle('on',r.dataset.n===c.pal.name));
      syncChips('#lm-layouts','l',c.layout); syncChips('#lm-bgs','b',c.bg); render();};
    box.appendChild(b);
  });
}
function syncChips(sel,attr,val){$$(sel+' .chip').forEach(ch=>ch.classList.toggle('on',ch.dataset[attr]===val))}

/* controls */
const palBox=$('#lm-palettes');
PALETTES.forEach((p,i)=>{
  const b=document.createElement('button'); b.className='pal-row'+(i===0?' on':''); b.dataset.n=p.name; b.type='button';
  b.innerHTML=`<span class="pal-dots"><i style="background:${p.c1}"></i><i style="background:${p.c2}"></i><i style="background:${p.accent}"></i></span>${p.name}`;
  b.onclick=()=>{state.pal=p; $$('#lm-palettes .pal-row').forEach(r=>r.classList.toggle('on',r===b)); render();};
  palBox.appendChild(b);
});
/* reuse studio palette row styles */
const st=document.createElement('style'); st.textContent=`.pal-row{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:#fff;border:1.5px solid #E5E0F5;border-radius:12px;padding:9px 12px;margin-bottom:8px;cursor:pointer;font-family:inherit;font-size:14.5px;font-weight:600;color:#17131F}.pal-row.on{border-color:#6C4CF1;box-shadow:0 0 0 3px rgba(108,76,241,.15)}.pal-dots{display:flex}.pal-dots i{width:20px;height:20px;border-radius:50%;border:2px solid #fff;margin-left:-7px;display:block}.pal-dots i:first-child{margin-left:0}`; document.head.appendChild(st);

const nameInput=$('#lm-name'), tagInput=$('#lm-tag');
if(q.get('name')) nameInput.value=state.name;
nameInput.oninput=()=>{state.name=nameInput.value; render();};
tagInput.oninput=()=>{state.tag=tagInput.value; render();};
$$('#lm-fonts .chip').forEach(c=>c.onclick=()=>{state.font=c.dataset.f; syncChips('#lm-fonts','f',c.dataset.f); render();});
$$('#lm-layouts .chip').forEach(c=>c.onclick=()=>{state.layout=c.dataset.l; syncChips('#lm-layouts','l',c.dataset.l); render();});
$$('#lm-shapes .chip').forEach(c=>c.onclick=()=>{state.shape=c.dataset.s; syncChips('#lm-shapes','s',c.dataset.s); render();});
$$('#lm-bgs .chip').forEach(c=>c.onclick=()=>{state.bg=c.dataset.b; syncChips('#lm-bgs','b',c.dataset.b); render();});

/* downloads */
function download(url,filename){const a=document.createElement('a'); a.href=url; a.download=filename; a.click();}
$('#lm-dl-svg').onclick=()=>{
  const blob=new Blob([buildSVG(state)],{type:'image/svg+xml'});
  download(URL.createObjectURL(blob),(state.name||'logo').toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-logo.svg');
};
$('#lm-dl-png').onclick=()=>{
  const svg=buildSVG(state);
  const img=new Image();
  img.onload=()=>{
    const c=document.createElement('canvas'); c.width=1760; c.height=840;
    const ctx=c.getContext('2d'); ctx.drawImage(img,0,0,1760,840);
    c.toBlob(b=>download(URL.createObjectURL(b),(state.name||'logo').toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-logo.png'),'image/png');
  };
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
};
render();
})();
