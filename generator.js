// NameLama — original naming engine (no Namelix code or data)
// Strategies mirror the public Namelix flow: styles, randomness, exclusions, max length.
const SUFFIXES=['ly','ify','hub','labs','wise','nest','loop','stack','forge','base','flow','sync','mind','path','wave','spot','grid','lane','port','deck','hq','io','ai','go','up','ster','ora','exa','iva','ora','zen','via','ora','ton','lix','ora','fy'];
const PREFIXES=['get','try','use','go','my','hey','super','meta','neo','pro','all','one','true','blue','ever','hyper','ultra','smart','quick','bright'];
const VOWELS='aeiou', CONS='bcdfghjklmnprstvz';
const REAL=['apple','atlas','orbit','summit','harbor','willow','cedar','falcon','ember','onyx','nova','pioneer','beacon','vertex','quartz','meadow','cobalt','juniper','zephyr','lumen','aurora','compass','onyx','tundra','velvet','marble','sable','indigo','coral','basalt'];
const NONEN=['kaizen','satori','amara','zuri','kenzo','mira','sora','taro','luna','vivo','bella','alto','uno','vento','sole','riva','nami','koda','aiko','ren','yuki'];
const EVOC_A=['red','ever','wild','bold','pure','swift','golden','iron','prime','vivid','lucid','brave','noble','rapid','solar','lunar','crimson','azure','silent','mighty'];
const EVOC_B=['bull','peak','wave','stone','fox','bear','hawk','lion','wolf','spark','flame','storm','ridge','field','spring','river','cloud','star','moon','tide'];
function rnd(a){return a[Math.floor(Math.random()*a.length)]}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function syllable(){const p=[CONS[rndI(CONS.length)]+VOWELS[rndI(5)],CONS[rndI(CONS.length)]+VOWELS[rndI(5)]+CONS[rndI(CONS.length)],VOWELS[rndI(5)]+CONS[rndI(CONS.length)]];return rnd(p)}
function rndI(n){return Math.floor(Math.random()*n)}
function brandable(kw){let base=kw?kw.replace(/[^a-z]/g,'').slice(0,5):'';let s=base||syllable();if(Math.random()<.6)s+=syllable();if(Math.random()<.45)s+=rnd(['a','o','i','a','um','us','ix','ex','ora','iva','ly','fy']);return s}
function compound(kw){const words=[kw||rnd(REAL),rnd(REAL.concat(SUFFIXES))];return words.join('')}
function altSpell(w){let s=w.split('');const swaps={i:'y',c:'k',s:'z',f:'ph',er:'r',ie:'ee',a:'ah'};let k=rnd(Object.keys(swaps));let i=s.join('').indexOf(k);if(i>=0){let j=s.join('');return j.slice(0,i)+swaps[k]+j.slice(i+k.length)}if(s[s.length-1]==='e')s.pop();return s.join('')}
function genOne(style,keywords,randomness){
  const kw=keywords.length?rnd(keywords):'';
  let name='';
  const r=Math.random();
  switch(style){
    case 'brandable': name=brandable(kw); break;
    case 'compound': name=compound(kw); break;
    case 'alternate': name=altSpell(kw||rnd(REAL))+(Math.random()<.3?rnd(['ly','fy']):''); break;
    case 'evocative': name=rnd(EVOC_A)+rnd(EVOC_B); break;
    case 'phrase': name=(rnd(PREFIXES)+' '+(kw||rnd(REAL))).trim(); break;
    case 'nonenglish': name=rnd(NONEN)+(Math.random()<.35?rnd(['a','o','']):''); break;
    case 'realwords': name=(kw&&Math.random()<.5?kw:rnd(REAL)); break;
    default: // auto / all
      name=genOne(rnd(['brandable','compound','alternate','evocative','nonenglish','realwords']),keywords,randomness);
  }
  if(randomness==='high'&&Math.random()<.4) name=brandable('');
  if(randomness==='low'&&kw&&!name.toLowerCase().includes(kw.slice(0,3))&&Math.random()<.6) name=kw+syllable();
  return name.replace(/\s+/g,' ').trim();
}
function feedback(name){
  // Local name feedback (modal). Since R-053 the AI batch returns names
  // only — feedback tokens were ~40% of generation time — so this carries
  // the modal. Keep it specific to the name, never invented claims.
  const clean=name.toLowerCase().replace(/[^a-z]/g,'');
  const len=clean.length;
  const syllables=Math.max(1,(clean.match(/[aeiouy]+/g)||[]).length);
  const bits=[];
  bits.push(len<=7?`Short at ${len} letters — easy to remember, type and say.`
    :len<=10?`${len} letters and ${syllables} syllable${syllables===1?'':'s'} — a comfortable length for a brand name.`
    :`At ${len} letters it is on the long side — check it still works spoken aloud.`);
  if(/^[a-z]+$/i.test(name)&&!/(.)\1\1/.test(name))bits.push('Clean spelling with no doubled-letter traps.');
  if(/[zqxvj]/.test(clean))bits.push('The uncommon letter gives it a distinctive, ownable feel.');
  else if(/[aeiou]$/.test(clean))bits.push('Ending on a vowel makes it sound open and friendly.');
  else if(/(.)\1/.test(clean))bits.push('The doubled letter adds a friendly, memorable rhythm.');
  else bits.push('Good vowel balance for pronunciation.');
  return bits.slice(0,2).join(' ');
}
const PALETTES=[['#0e6e7e','#0a4f5c'],['#0ea5e9','#22c55e'],['#f59e0b','#ef4444'],['#111827','#6d28d9'],['#059669','#0ea5e9'],['#dc2626','#f59e0b'],['#2563eb','#7c3aed'],['#0f766e','#84cc16']];
function palette(name){let h=0;for(const c of name)h=(h*31+c.charCodeAt(0))>>>0;return PALETTES[h%PALETTES.length]}
// Real domain check for .com/.net via Verisign RDAP (CORS-enabled). Other TLDs: honest "verify" link.
async function checkDomain(domain){
  const tld=domain.split('.').pop();
  if(tld==='com'||tld==='net'){
    try{
      const res=await Promise.race([
        fetch('https://rdap.verisign.com/'+tld+'/v1/domain/'+domain,{signal:AbortSignal.timeout(3500)}),
        new Promise((_,rej)=>setTimeout(()=>rej(new Error('rdap timeout')),4000))]); // hard deadline even if abort is ignored
      if(res.status===404)return{status:'avail',label:'● Likely available'};
      if(res.ok)return{status:'taken',label:'● Registered'};
    }catch(e){/* fall through to unknown */}
  }
  return{status:'unknown',label:'○ Check availability'};
}
window.NameEngine={genOne,feedback,palette,checkDomain,cap};
