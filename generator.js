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
    case 'phrase': name=rnd([cap(rnd(EVOC_A))+' '+cap(kw||rnd(REAL)),cap(rnd(['Swoon','Ever','Golden','Bright','Wild','Pure','True']))+' & '+cap(kw||rnd(REAL)),cap(rnd(['Meet','Find','Love','Say','Go']))+' '+cap(kw||rnd(REAL)),cap(kw||rnd(REAL))+' '+cap(rnd(EVOC_B))]); break;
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
  // Local name feedback (modal). R-057: lead with the actual brief
  // connection — every claimed root/benefit word is checked against the
  // name and the brief (Gentisafe must surface gentle + safe, not filler).
  const clean=name.toLowerCase().replace(/[^a-z]/g,'');
  const len=clean.length;
  let syllables=(clean.match(/[aeiouy]+/g)||[]).length;
  if(/[^aeiou]e$/.test(clean)&&syllables>1)syllables--;
  syllables=Math.max(1,syllables);
  const briefWords=[...(keywords||[]),...String(description||'').toLowerCase().replace(/[^a-z\s]/g,' ').split(/\s+/)]
    .map(w=>String(w).toLowerCase().replace(/[^a-z]/g,''))
    .filter((w,i,a)=>w.length>=3&&a.indexOf(w)===i&&!['the','and','for','with','that','this','from','your','business','service','services','online','app'].includes(w));
  const connections=[];
  const addConn=(label,meaning,score)=>{if(!connections.some(c=>c.label===label))connections.push({label,meaning,score});};
  // Exact benefit/brief words inside the name are the strongest signal.
  for(const w of briefWords){
    if(w.length>=4&&clean.includes(w))addConn(w,`“${w}” is right inside the name`,100+w.length);
  }
  // Stem echoes: gent~gentle, seren~serene, sooth~soothe, dent~dental.
  const STEMS={gent:'gentle',seren:'serene',sooth:'soothe',calm:'calm',safe:'safe',smile:'smile',molar:'molar',dent:'dental',groom:'grooming',brew:'brewing',caff:'coffee',koff:'coffee',volt:'voltage',charg:'charging',lingu:'language',habla:'speaking',chat:'conversation',book:'books',read:'reading',page:'pages',story:'stories',wed:'wedding',vow:'vows',swoon:'romance',marry:'marriage',fit:'fitness',flex:'strength',pulse:'energy',glow:'glow',skin:'skin',bake:'baking',crumb:'crumbs',paw:'paws',wag:'a wagging tail',nomad:'travel',roam:'roaming',zen:'calm',data:'data',metric:'metrics',signal:'signal',insight:'insight'};
  for(const [stem,meaning] of Object.entries(STEMS)){
    if(!clean.includes(stem))continue;
    const inBrief=briefWords.some(w=>w.startsWith(stem.slice(0,4))||stem.startsWith(w.slice(0,4))||meaning.split(' ').some(m=>briefWords.includes(m)));
    addConn(stem,`“${stem}” points at ${meaning}`,inBrief?90+stem.length:55+stem.length);
  }
  // Shared openings with brief words (brew~brewing, groom~grooming).
  for(const w of briefWords){
    let i=0;while(i<Math.min(w.length,clean.length)&&w[i]===clean[i])i++;
    if(i>=4)addConn(clean.slice(0,i),`it keeps the “${clean.slice(0,i)}” opening of “${w}”`,80+i);
    else{
      const wCons=w.replace(/[aeiou]/g,''),cCons=clean.replace(/[aeiou]/g,'');
      if(w.length>=4&&wCons.length>=3&&cCons.includes(wCons.slice(0,3)))
        addConn(w,`it echoes the sound of “${w}” without spelling it out`,60);
    }
  }
  connections.sort((a,b)=>b.score-a.score);
  const top=connections.slice(0,2);
  const facts=[];
  if(top.length===2)facts.push(`${cap(top[0].meaning)} and ${top[1].meaning}, so the fit for this brief reads instantly.`);
  else if(top.length===1)facts.push(`${cap(top[0].meaning)}, so the connection to this brief is clear without spelling the whole category out.`);
  facts.push(len<=6?`Just ${len} letters — short enough to remember after hearing it once, and easy to type.`
    :len<=11?`${len} letters, about ${syllables} syllable${syllables===1?'':'s'} — a comfortable, brandable length.`
    :`At ${len} letters it is on the long side — say it aloud and check it survives a phone call.`);
  const dbl=clean.match(/([a-z])\1/);
  const cluster=clean.match(/[bcdfghjklmnpqrstvwxz]{3,}/);
  if(dbl)facts.push(`The doubled “${dbl[1]}” gives it a friendly, memorable rhythm — just make sure people spell it right.`);
  else if(cluster)facts.push(`The “${cluster[0]}” consonant run is the one spot to test out loud for pronunciation.`);
  else{
    const vowelRatio=(clean.match(/[aeiou]/g)||[]).length/Math.max(1,len);
    if(vowelRatio>=0.35&&vowelRatio<=0.6)facts.push('Vowels and consonants alternate evenly, which usually makes a name easy to pronounce first try.');
    else if(/[aeiou]$/.test(clean))facts.push('Ending on a vowel makes it sound open and friendly.');
    else facts.push('No doubled letters, so the spelling is hard to get wrong.');
  }
  return facts.slice(0,3).join(' ');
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
