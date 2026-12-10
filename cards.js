/* NameLama mosaic name cards — shared by the app and the homepage demo.
   Each name renders as a mini logo lockup: varied palette, typeface treatment,
   casing, and (on some cards) an icon mark from the Logo Maker glyph set.
   Chrome: availability badge top-right, plain name top-left on hover/tap,
   actions bottom-left, heart save bottom-right. Touch: first tap reveals. */
(function(){
"use strict";
/* Curated card palettes: [background, foreground]. Brand teal/amber/sand/ink
   lead; tasteful others follow. Light backgrounds get ink text. */
const PALETTES=[
  ['linear-gradient(135deg,#1593A8,#0A4F5C)','#FFFFFF'],
  ['linear-gradient(135deg,#F2A81D,#C47F0A)','#0F2226'],
  ['#F7F3EA','#0F2226'],
  ['linear-gradient(135deg,#0F2226,#1D363D)','#FFFFFF'],
  ['linear-gradient(135deg,#0E6E7E,#17B978)','#FFFFFF'],
  ['linear-gradient(135deg,#FF8A5C,#E4572E)','#FFFFFF'],
  ['linear-gradient(135deg,#38BDF8,#2563EB)','#FFFFFF'],
  ['#FDF3E0','#7A4A00'],
  ['linear-gradient(135deg,#8B5CF6,#6D28D9)','#FFFFFF'],
  ['linear-gradient(135deg,#34D399,#047857)','#FFFFFF'],
  ['#FFF1F2','#881337'],
  ['linear-gradient(135deg,#F97316,#9D174D)','#FFFFFF'],
  ['linear-gradient(135deg,#64748B,#0F172A)','#FFFFFF'],
  ['#EFF5F4','#0A4F5C'],
  ['linear-gradient(135deg,#FACC15,#F59E0B)','#0F2226'],
  ['linear-gradient(135deg,#EC4899,#BE185D)','#FFFFFF'],
];
/* Icon glyphs (24x24 grid) — subset of the Logo Maker library in logo.js. */
const ICONS=[
  {fill:1,body:'<polygon points="13 2 4.5 13.5 11 13.5 10 22 19.5 10.5 12.5 10.5"/>'},
  {fill:1,body:'<polygon points="12 2.5 14.9 8.6 21.5 9.3 16.4 13.7 17.9 20.2 12 16.9 6.1 20.2 7.6 13.7 2.5 9.3 9.1 8.6"/>'},
  {body:'<path d="M5 19C5 10 11 4.5 20 4c.5 9-5 15-13.5 15M5 19c3-6 7-9.5 11-11.5"/>'},
  {body:'<path d="M12 21a6 6 0 0 0 6-6c0-4-4-6.5-6-11-2 4.5-6 7-6 11a6 6 0 0 0 6 6z"/>'},
  {body:'<path d="M12 3.5s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>'},
  {body:'<path d="M3 19l5.5-9 4 6L15 12l6 7z"/>'},
  {body:'<path d="M3 8l4.5 3.5L12 5l4.5 6.5L21 8l-1.6 9.5H4.6z"/>'},
  {body:'<path d="M7 4h10l3.5 5L12 20 3.5 9zM3.5 9h17M12 20L8.5 9l2-5M12 20L15.5 9l-2-5"/>'},
  {body:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.7 2.6 4 5.7 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.7-4-9s1.3-6.4 4-9z"/>'},
  {body:'<path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.2 1.1 2.2h5c0-1 .4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>'},
  {body:'<path d="M12 2.8c2.8 2.2 4.2 5.6 4.2 9.2l-4.2 4.2L7.8 12C7.8 8.4 9.2 5 12 2.8z"/><circle cx="12" cy="9" r="1.8"/><path d="M7.8 12c-1.5.8-2.3 3-2.3 5.5L9 15.5M16.2 12c1.5.8 2.3 3 2.3 5.5L15 15.5"/>'},
  {fill:1,body:'<path d="M11 4l1.4 4.6L17 10l-4.6 1.4L11 16l-1.4-4.6L5 10l4.6-1.4z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>'},
  {body:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>'},
  {body:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>'},
  {body:'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>'},
  {body:'<circle cx="12" cy="12" r="2"/><circle cx="12" cy="7.4" r="3.1"/><circle cx="16.4" cy="10.6" r="3.1"/><circle cx="14.7" cy="15.7" r="3.1"/><circle cx="9.3" cy="15.7" r="3.1"/><circle cx="7.6" cy="10.6" r="3.1"/>'},
];
const IC={
  heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.7C6.4 17 3 13.6 3 9.7 3 7 5 5 7.5 5c1.7 0 3.4.9 4.5 2.4C13.1 5.9 14.8 5 16.5 5 19 5 21 7 21 9.7c0 3.9-3.4 7.3-9 11z"/></svg>',
  dislike:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2v11L12 21.5c-1.8 0-3-1.3-3-3L9.6 15H4a2 2 0 0 1-2-2.4L3.2 4.5A2 2 0 0 1 5.2 3H17z"/><path d="M17 13h3a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1h-3"/></svg>',
};
function hash(s){let h=0;for(const c of s)h=(h*33+c.charCodeAt(0))>>>0;return h}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function iconSVG(ic,size){
  return ic.fill
    ? `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">${ic.body}</svg>`
    : `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic.body}</svg>`;
}
/* Deterministic look per name, so a saved name always wears the same logo. */
function lookFor(name){
  const h=hash(name.toLowerCase());
  const [bg,fg]=PALETTES[h%PALETTES.length];
  return {bg,fg,treat:h%8,icon:ICONS[(h>>>4)%ICONS.length],markKind:(h>>>7)%10}; // >>> not >> : signed shift made the index negative for ~50% of names (R-052 hang) // 0-3 icon, 4-6 letter, 7-9 none
}
function lockupHTML(name){
  const look=lookFor(name);
  let mark='';
  if(look.markKind<4) mark=`<span class="m-mark">${iconSVG(look.icon,22)}</span>`;
  else if(look.markKind<7) mark=`<span class="m-mark letter">${esc(name.trim()[0].toUpperCase())}</span>`;
  const dot=look.treat===6?'<span class="m-dot">.</span>':'';
  return {look,html:`<span class="m-lockup lf-${look.treat}">${mark}<span class="m-word">${esc(cap(name))}${dot}</span></span>`};
}
function setStatus(el,status){
  el.dataset.status=status||'unknown';
  const badge=el.querySelector('.m-badge'); if(!badge)return;
  if(status==='avail'){badge.className='m-badge avail';badge.innerHTML='<span class="m-tick">✓</span><span class="m-badge-txt">.com</span>';badge.title='.com available'}
  else if(status==='taken'){badge.className='m-badge taken';badge.innerHTML='<span class="m-badge-txt always">taken</span>';badge.title='.com registered'}
  else{badge.className='m-badge unknown';badge.innerHTML='<span class="m-badge-txt always">check</span>';badge.title='Domain status unconfirmed'}
}
/* item: {name, feedback, domainStatus}
   opts: {isSaved(name), onToggleSave(name,el), onDislike(name,el),
          onInfo(name,item,el), onDomains(name,item,el), index} */
function create(item,opts){
  opts=opts||{};
  const name=item.name;
  const {look,html}=lockupHTML(name);
  const el=document.createElement('div');
  el.className='mcard';
  el.dataset.name=name;
  el.style.background=look.bg;
  el.style.color=look.fg;
  if(opts.index!=null) el.style.animationDelay=Math.min(opts.index,14)*0.045+'s';
  const saved=opts.isSaved?opts.isSaved(name):false;
  el.innerHTML=`
    <span class="m-plain">${esc(cap(name))}</span>
    <span class="m-badge"></span>
    ${html}
    <span class="m-actions">
      <button type="button" class="m-act m-dislike" title="Dislike — hide names like this" aria-label="Dislike ${esc(cap(name))}">${IC.dislike}</button>
      <button type="button" class="m-act m-info">More info</button>
      <button type="button" class="m-act m-domains">Domains</button>
    </span>
    <button type="button" class="m-save${saved?' saved':''}" title="${saved?'Saved':'Save'} ${esc(cap(name))}" aria-label="Save ${esc(cap(name))}">${IC.heart}<span class="m-save-txt">${saved?'Saved':'Save'}</span></button>`;
  setStatus(el,item.domainStatus);
  const stop=e=>e.stopPropagation();
  const saveBtn=el.querySelector('.m-save');
  saveBtn.addEventListener('click',e=>{stop(e); if(opts.onToggleSave)opts.onToggleSave(name,el);});
  el.querySelector('.m-dislike').addEventListener('click',e=>{stop(e); if(opts.onDislike)opts.onDislike(name,el);});
  el.querySelector('.m-info').addEventListener('click',e=>{stop(e); if(opts.onInfo)opts.onInfo(name,item,el);});
  el.querySelector('.m-domains').addEventListener('click',e=>{stop(e); if(opts.onDomains)opts.onDomains(name,item,el);});
  /* Touch: first tap reveals chrome, second tap (on card body) opens info.
     Mouse: hover reveals via CSS; click opens info. */
  el.addEventListener('click',()=>{
    const coarse=window.matchMedia&&window.matchMedia('(hover: none)').matches;
    if(coarse&&!el.classList.contains('show-actions')){el.classList.add('show-actions');return;}
    if(opts.onInfo)opts.onInfo(name,item,el);
  });
  return el;
}
function refreshSave(el,isSaved){
  const b=el.querySelector('.m-save'); if(!b)return;
  b.classList.toggle('saved',!!isSaved);
  b.querySelector('.m-save-txt').textContent=isSaved?'Saved':'Save';
}
window.NameCards={create,setStatus,refreshSave,lookFor,lockupHTML,PALETTES};
})();
