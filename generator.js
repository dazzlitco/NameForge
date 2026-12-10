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
function feedback(name,keywords,description){
  // Local name feedback (modal). Since R-053 the AI batch returns names
  // only, so this carries the modal. Every sentence is checked against the
  // actual name (R-054): length, doubled letters, clusters, keyword root.
  // Never assert a property the name does not have.
  const clean=name.toLowerCase().replace(/[^a-z]/g,'');
  const len=clean.length;
  let syllables=(clean.match(/[aeiouy]+/g)||[]).length;
  if(/[^aeiou]e$/.test(clean)&&syllables>1)syllables--; // silent final e
  syllables=Math.max(1,syllables);
  const facts=[];
  // Keyword root: only claimed on a real shared opening of 4+ letters.
  let rootNote=null;
  const descWords=String(description||'').toLowerCase().replace(/[^a-z\s]/g,' ').split(/\s+/)
    .filter(w=>w.length>=4&&!['the','and','for','with','that','this','from','your','business','service','services'].includes(w));
  for(const kw of [...(keywords||[]),...descWords]){
    const k=String(kw).toLowerCase().replace(/[^a-z]/g,'');
    let i=0; while(i<Math.min(k.length,clean.length)&&k[i]===clean[i])i++;
    if(i>=4){rootNote=`It keeps the “${clean.slice(0,i)}” opening of “${k}”, so the category cue is there without spelling the word out.`;break;}
    if(k.length>=4&&clean.includes(k)){rootNote=`“${k}” sits right inside it, so what you do is clear at a glance.`;break;}
    // Phonetic root: same opening consonant skeleton (Caffiqa ~ coffee).
    const kCons=k.replace(/[aeiou]/g,''), cCons=clean.replace(/[aeiou]/g,'');
    if(k.length>=4&&kCons.length>=3&&cCons.includes(kCons.slice(0,3))){
      rootNote=`It echoes the sound of “${k}” without spelling it out, so the category cue is there but ownable.`;break;}
  }
  if(!rootNote){
    // Industry-root lexicon: only claimed when the root is literally in
    // the name, so the fit explanation stays factual (R-056).
    const ROOTS={paw:'the pet connection',wag:'a happy dog',brew:'brewing',bean:'coffee beans',roast:'roasting',caff:'coffee',koff:'coffee',mug:'the cup in hand',sip:'the first sip',fit:'fitness',flex:'strength and movement',pulse:'energy and heart-rate',gym:'the workout',data:'data',metric:'measurement',insight:'insight from numbers',signal:'finding the signal',groom:'grooming',calm:'calm',gentle:'gentleness',nomad:'travel',voyage:'the journey',roam:'roaming',glow:'radiant skin',skin:'skincare',bake:'baking',crumb:'fresh baking',oven:'the oven',dent:'dentistry',smile:'the smile',book:'books',page:'the page',chapter:'a chapter',story:'stories',volt:'electric power',charge:'charging',zap:'a fast charge',lane:'the highway',wed:'the wedding',marry:'marriage',swoon:'romance',vow:'the vows',lingua:'language',hola:'Spanish conversation',habla:'speaking Spanish',chat:'conversation',learn:'learning',calm:'calm',zen:'calm'};
    for(const r of Object.keys(ROOTS)) if(clean.includes(r)){rootNote=`“${cap(r)}” inside it points straight at ${ROOTS[r]}, so the fit reads instantly.`;break;}
  }
  if(rootNote)facts.push(rootNote);
  facts.push(len<=6?`Just ${len} letters — short enough to remember after hearing it once, and easy to type.`
    :len<=8?`${len} letters, about ${syllables} syllable${syllables===1?'':'s'} — a comfortable, brandable length.`
    :len<=11?`${len} letters and about ${syllables} syllables — longer, so check it still works spoken aloud and in a logo.`
    :`At ${len} letters it is on the long side — say it aloud and check it survives a phone call.`);
  const dbl=clean.match(/([a-z])\1/);
  const cluster=clean.match(/[bcdfghjklmnpqrstvwxz]{3,}/);
  const uncommon=[...new Set(clean.match(/[zqxvj]/g)||[])];
  const vowelRatio=(clean.match(/[aeiou]/g)||[]).length/Math.max(1,len);
  if(dbl)facts.push(`The doubled “${dbl[1]}” gives it a friendly, memorable rhythm — just make sure people spell it right.`);
  else facts.push('No doubled letters, so the spelling is hard to get wrong.');
  if(cluster)facts.push(`The “${cluster[0]}” consonant run is the one spot to test out loud for pronunciation.`);
  else if(vowelRatio>=0.35&&vowelRatio<=0.6)facts.push('Vowels and consonants alternate evenly, which usually makes a name easy to pronounce first try.');
  if(uncommon.length)facts.push(`The ${uncommon.map(c=>'“'+c+'”').join(' and ')} give${uncommon.length===1?'s':''} it a distinctive, ownable edge.`);
  else if(/[aeiou]$/.test(clean))facts.push('Ending on a vowel makes it sound open and friendly.');
  else if(/(ly|fy|io|ai|ora|iva|zen|via)$/.test(clean))facts.push('The soft ending gives it a modern, startup feel.');
  // Deterministic pick of two supporting facts so names don't all read alike.
  let h=0; for(const c of clean)h=(h*31+c.charCodeAt(0))>>>0;
  const head=facts.slice(0,rootNote?2:1), rest=facts.slice(head.length);
  const picked=[];
  while(rest.length&&picked.length<Math.max(1,3-head.length))picked.push(rest.splice(h%rest.length,1)[0]);
  return head.concat(picked).join(' ');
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
