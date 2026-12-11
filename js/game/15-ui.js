// Kathmandu Dash: Momo Run — ui. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   15. UI — screens, HUD, quips, missions, wardrobe, settings
   ===================================================================== */
const $=id=>document.getElementById(id);
const ui={hud:$('hud'),hudBtns:$('hudBtns'),dist:$('vDist'),momo:$('vMomo'),score:$('vScore'),mult:$('hMult'),lives:$('vLives'),streak:$('streak'),streakV:$('vStreak'),
  danger:$('edge'),pw:$('pw'),evt:$('evt'),banner:$('banner'),quip:$('quip'),toast:$('toast'),hint:$('hint'),skip:$('skip'),splat:$('splat')};
const SCREENS={title:$('sTitle'),select:$('sSelect'),missions:$('sMissions'),settings:$('sSettings'),credits:$('sCredits'),pause:$('sPause'),results:$('sResults'),map:$('sMap'),level:$('sLevel')};
let screen='title';
function show(name){screen=name;for(const k in SCREENS)SCREENS[k].classList.toggle('on',k===name);
  if(name==='title')refreshTitle(); if(name==='select')refreshSelect(); if(name==='missions')refreshMissions(); if(name==='settings')refreshSettings(); if(name==='map')refreshMap(); if(name==='credits')refreshCredits();}
const escHtml=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function refreshCredits(){$('credList').innerHTML=MODEL_CREDITS.map(c=>`<div class="row cred"><span>“<a href="${escHtml(c.url)}" target="_blank" rel="noopener">${escHtml(c.title)}</a>” by ${escHtml(c.author)}</span></div>`).join('');}
function hideScreens(){screen=null;for(const k in SCREENS)SCREENS[k].classList.remove('on');}
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{Snd.init();show(b.dataset.go);}));
function refreshTitle(){$('tBest').textContent=fmt(SAVE.best);$('tBank').textContent=fmt(SAVE.bank);}

// --- banners, quips, toasts ---
let bannerT=0,quipT=0,toastT=0,toastQ=[];
function banner(title,sub,dur=2.6){ui.banner.querySelector('.t').textContent=title;ui.banner.querySelector('.s').textContent=sub||'';ui.banner.className='show';bannerT=dur;}
const QUIPS={
  ls:['बत्ती गयो!','Batti gayo!','Power cut! Load-shedding for a few seconds'],
  caught:['ओहो! बाँदरले समात्यो!','Oho! Bandar le samatyo!','The monkeys caught you!'],
  streak:['सस्तो र मीठो!','Sasto ra mitho!','Cheap and tasty: momo streak bonus!'],
  rush:['गाडी नै गाडी!','Gaadi nai gaadi!','Rush hour: vehicles everywhere'],
  conductor:['','Kalanki! Kalanki!','A bus conductor shouts his route'],
  stumble:['के गर्ने…','Ke garne…','Oops! What to do?'],
  best:['धेरै राम्रो!','Dherai ramro!','New best score!'],
  intro:['मोमो चोर!','Momo chor!','Momo thief! Run!'],
  dog:['कुकुर!','Kukur!','A street dog is on your tail!'],
  police:['रोक्नुस्!','Roknus!','Traffic police! Follow his hand signal'],
  rain:['पानी पर्यो!','Paani paryo!','Monsoon rain: puddles slow you down'],
  fog:['हुस्सु!','Hussu!','Thick morning fog'],
  dashain:['दशैं आयो!','Dashain aayo!','Dashain: kites fill the sky'],
  tihar:['शुभ दीपावली!','Shubha Deepawali!','Tihar: grab the marigold garlands'],
  holi:['होली है!','Holi hai!','Holi: watch out for colour!'],
  indra:['इन्द्रजात्रा!','Indra Jatra!','The chariot is rolling through!'],
  ring:['धुलो!','Dhulo!','Dusty Ring Road: grab a mask!'],
  golden:['सुनको मोमो!','Sun ko momo!','Golden momo: +100'],
  folk:['रेशम फिरिरी','Resham firiri ♪','Easter egg: folk tune unlocked'],
  kalanki:['','Kalanki! Kalanki!','Jam ahead: take the ramp onto the bus roofs'],
  thief:['बाँदर!','Bandar!','A monkey is stealing your momos: run into it!'],
  rooftops:['','Up the steps!','Run along the rooftops'],
  dalbhat:['दाल भात पावर!','Dal bhat power, 24 hour!','Hulk strength + 2 extra lives'],
  life:['बाँचियो!','Bachiyo!','Saved! You used one life'],
  andolan:['आन्दोलन!','Andolan!','Protest ahead: find the gap, jump the burning tyres'],
  jam:['जाम छ, दाइ!','Jam chha, dai!','Total jam! Take the ramp and run across the bus roofs'],
};
function quip(key,dur=2.0){const q=QUIPS[key];if(!q)return;const np=ui.quip.querySelector('.np');np.textContent=q[0];np.style.display=q[0]?'':'none';
  ui.quip.querySelector('.rom').textContent=q[1];ui.quip.querySelector('.en').textContent=q[2];ui.quip.className='show';quipT=dur;}
function toast(msg){if(toastQ[toastQ.length-1]===msg||(toastT>0&&ui.toast.textContent===msg))return;toastQ.push(msg);}
function hint(msg){if(msg){ui.hint.textContent=msg;ui.hint.className='show';}else ui.hint.className='';}

// --- HUD ---
const pwEls={};
for(const k in PU_INFO){const el=document.createElement('div');el.className='pwb hidden'+(k==='dalbhat'?' thali':'');el.title=PU_INFO[k].label;
  el.innerHTML=k==='dalbhat'?'<canvas width="96" height="96"></canvas>':`<i>${PU_INFO[k].icon}</i>`;ui.pw.appendChild(el);pwEls[k]={el,cv:el.querySelector('canvas')};}
/** Dal Bhat Power timer: a thali whose remaining food shrinks like a pie, flashing in the last 2 seconds. */
function drawThali(cv,f,dim){
  const g=cv.getContext('2d'),c=48;g.clearRect(0,0,96,96);
  const plate=()=>{g.fillStyle='#aab0b8';g.beginPath();g.arc(c,c,44,0,7);g.fill();g.fillStyle='#d9dde3';g.beginPath();g.arc(c,c,39,0,7);g.fill();
    for(const [x,y,r,col] of [[42,54,15,'#fbf8f0'],[66,36,10,'#e0a030'],[66,62,9,'#6b8e23'],[28,34,6,'#c62828'],[30,66,9,'#e6c27a']]){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();}};
  g.globalAlpha=0.22;plate();g.globalAlpha=dim?0.35:1;
  g.save();g.beginPath();g.moveTo(c,c);g.arc(c,c,46,-Math.PI/2,-Math.PI/2+Math.PI*2*f);g.closePath();g.clip();plate();g.restore();g.globalAlpha=1;
}
const hudCache={};
function setText(el,key,val){if(hudCache[key]!==val){hudCache[key]=val;el.textContent=val;if(key==='momo'){el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');}}}
const EVT_LABEL={andolan:'✊ Andolan',jam:'🚗 Traffic jam',rush:'🚌 Rush hour',police:'🚦 Traffic police',dog:'🐕 Dog pack',rain:'🌧 Monsoon rain',dashain:'🪁 Dashain',tihar:'🪔 Tihar',holi:'🎨 Holi',indra:'🛕 Indra Jatra'};
function updateHUD(dt){
  setText(ui.dist,'dist',fmt(dist-runStart)); setText(ui.momo,'momo',fmt(momos)); setText(ui.score,'score',fmt(score));
  ui.mult.classList.toggle('on',mult()>1);
  setText(ui.lives,'lives','❤'.repeat(lives));
  if(streakMsgT>0){streakMsgT-=dt;setText(ui.streakV,'streak','Sasto ra mitho! +100');} else setText(ui.streakV,'streak',fmt(streak));
  ui.streak.classList.toggle('on',streak>=5||streakMsgT>0);
  ui.danger.classList.toggle('on',state==='play'&&(chaseClose>0.05||(ev&&ev.type==='dog')));
  for(const k in PW){const e=pwEls[k],on=PW[k]>0&&state==='play';if(e.on!==on){e.on=on;e.el.classList.toggle('hidden',!on);}
    if(on&&e.cv){drawThali(e.cv,PW[k]/PU_INFO[k].dur,PW[k]<2&&Math.floor(PW[k]*5)%2===0);continue;}
    if(on){const pc=Math.ceil(20*PW[k]/PU_INFO[k].dur)*5,warn=PW[k]<2;
      if(pc!==e.pc||warn!==e.warn){e.pc=pc;e.warn=warn;e.el.style.background=`conic-gradient(${warn?'#ff5c7a':'#ffc928'} ${pc}%, rgba(255,255,255,.18) 0)`;}}}
  const evs=[]; if(ev&&EVT_LABEL[ev.type])evs.push(EVT_LABEL[ev.type]); if(fest)evs.push(EVT_LABEL[fest.type]);
  const ek=evs.join('|'); if(hudCache.evt!==ek){hudCache.evt=ek;ui.evt.innerHTML=evs.map(s=>`<div class="evp">${s}</div>`).join('');}
}
function updateOverlays(dt){
  if(bannerT>0){bannerT-=dt;if(bannerT<=0)ui.banner.className='';}
  if(quipT>0){quipT-=dt;if(quipT<=0)ui.quip.className='';}
  if(toastT>0){toastT-=dt;if(toastT<=0)ui.toast.className='';}
  else if(toastQ.length){ui.toast.textContent=toastQ.shift();ui.toast.className='show';toastT=2.6;}
}

// --- missions ---
const MISSIONS=[
  {id:'run500',text:'Run 500 m in one run',goal:500,reward:40,scope:'best'},
  {id:'dogs10',text:'Jump over 10 sleeping dogs',goal:10,reward:80,scope:'total'},
  {id:'asan50',text:'Collect 50 momos in Asan Bazaar',goal:50,reward:60,scope:'run'},
  {id:'cut',text:'Survive a power cut without stumbling',goal:1,reward:60,scope:'total'},
  {id:'gold3',text:'Find 3 golden momos',goal:3,reward:100,scope:'total'},
  {id:'bus5',text:'Run across 5 microbus roofs',goal:5,reward:90,scope:'total'},
  {id:'kite2',text:'Fly a kite twice in one run',goal:2,reward:80,scope:'run'},
  {id:'police',text:'Get past the traffic police without stumbling',goal:1,reward:80,scope:'total'},
  {id:'dalbhat2',text:'Eat dal bhat twice (Dal Bhat Power!)',goal:2,reward:80,scope:'total'},
  {id:'cmomo15',text:'Eat 15 spicy C-momos',goal:15,reward:70,scope:'total'},
  {id:'streak40',text:'Make a 40-momo streak',goal:40,reward:90,scope:'best'},
  {id:'marigold20',text:'Collect 20 Tihar marigolds',goal:20,reward:100,scope:'total'},
  {id:'boudha',text:'Reach Boudhanath',goal:1,reward:120,scope:'total'},
  {id:'run2k',text:'Run 2,000 m in one run',goal:2000,reward:150,scope:'best'},
  {id:'ring',text:'Reach the Ring Road bonus stage',goal:1,reward:200,scope:'total'},
];
let runMis={}, runMisDone=[];
const misDone=id=>SAVE.missions.done.includes(id);
const activeMissions=()=>MISSIONS.filter(m=>!misDone(m.id)).slice(0,3);
function misValue(m){return m.scope==='run'?(runMis[m.id]||0):(SAVE.missions.prog[m.id]||0);}
function mission(id,amount=1,absolute=false){
  if(state!=='play'&&state!=='dying') return;
  const m=activeMissions().find(x=>x.id===id); if(!m) return;
  const P_=SAVE.missions.prog;
  if(m.scope==='run') runMis[id]=absolute?Math.max(runMis[id]||0,amount):(runMis[id]||0)+amount;
  else if(m.scope==='best') P_[id]=Math.max(P_[id]||0,amount);
  else P_[id]=(P_[id]||0)+amount;
  if(misValue(m)>=m.goal){SAVE.missions.done.push(id);SAVE.bank+=m.reward;runMisDone.push(m);save();toast(`✔ Mission complete: ${m.text}  +${m.reward} 🥟`);Snd.cheer();buzz(40);}
}
function refreshMissions(){
  $('misCount').textContent=`${SAVE.missions.done.length} of ${MISSIONS.length} complete`;
  const act=activeMissions();
  $('misList').innerHTML=act.length?act.map(m=>{const v=Math.min(m.goal,misValue(m));return `<div class="mis"><div class="top"><span>${m.text}</span><span class="rw">+${m.reward} 🥟</span></div>
    <div class="prog"><i style="width:${(100*v/m.goal).toFixed(0)}%"></i></div><div class="sub">${fmt(v)} / ${fmt(m.goal)}${m.scope==='run'?' · in a single run':''}</div></div>`;}).join('')
    :'<div class="mis">All missions complete. You are a true Kathmandu dasher! 🏆</div>';
}

// --- runner select & wardrobe ---
const RUN_KEYS=Object.keys(RUNNERS);
function refreshSelect(){
  const r=RUNNERS[SAVE.runner]; $('rName').textContent=r.name; $('rTag').textContent=r.tag;
  $('outfits').innerHTML=Object.keys(OUTFITS).map(k=>{const o=OUTFITS[k],own=SAVE.owned.includes(k);
    return `<button class="chip ${SAVE.outfit===k?'on':''} ${own?'':'lock'}" data-of="${k}">${own?'':'🔒 '}${o.name}${own?'':` · ${o.price} 🥟`}</button>`;}).join('');
  $('extras').innerHTML=Object.keys(EXTRAS).map(k=>{const e=EXTRAS[k],own=SAVE.owned.includes(k),on=SAVE[k];
    return `<button class="chip ${on?'on':''} ${own?'':'lock'}" data-ex="${k}">${e.icon} ${own?'':'🔒 '}${e.name}${own?(on?' · ON':' · OFF'):` · ${e.price} 🥟`}</button>`;}).join('');
  $('bankLine').textContent=`Momo bank: ${fmt(SAVE.bank)} 🥟 · earn more by running and finishing missions`;
  $('outfits').querySelectorAll('[data-of]').forEach(b=>b.onclick=()=>{const k=b.dataset.of,o=OUTFITS[k];
    if(!SAVE.owned.includes(k)){if(SAVE.bank<o.price){toast(`Need ${o.price-SAVE.bank} more momos for ${o.name}`);Snd.thud();return;}SAVE.bank-=o.price;SAVE.owned.push(k);Snd.cheer();}
    SAVE.outfit=k;save();rebuildRunner();refreshSelect();});
  $('extras').querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{const k=b.dataset.ex,e=EXTRAS[k];
    if(!SAVE.owned.includes(k)){if(SAVE.bank<e.price){toast(`Need ${e.price-SAVE.bank} more momos for the ${e.name}`);Snd.thud();return;}SAVE.bank-=e.price;SAVE.owned.push(k);SAVE[k]=true;Snd.cheer();}
    else SAVE[k]=!SAVE[k];
    save();rebuildRunner();refreshSelect();});
}
function cycleRunner(dir){const i=(RUN_KEYS.indexOf(SAVE.runner)+dir+RUN_KEYS.length)%RUN_KEYS.length;SAVE.runner=RUN_KEYS[i];save();rebuildRunner();refreshSelect();Snd.whoosh();}
$('rPrev').onclick=()=>cycleRunner(-1); $('rNext').onclick=()=>cycleRunner(1);

// --- settings ---
const SETTINGS=[
  ['music','Music','Madal & bansuri loop'],['sfx','Sound effects','Horns, cows, monkeys, momos'],
  ['dev','Devanagari numerals','Show numbers as ०१२३ (off by default)'],['saver','Battery saver','Caps at 30 fps and lowers resolution'],
  ['haptics','Vibration','Buzz on bumps and power-ups (Android phones)'],
  ['shake','Screen shake','Subtle camera shake on crashes and smashes'],
  ['reducedMotion','Reduced motion','No flicker, flashing colours or paint splats'],
];
const VOLUMES=[['volMaster','Master volume'],['volMusic','Music volume'],['volSfx','Effects volume']];
function refreshSettings(){
  $('setList').innerHTML=VOLUMES.map(([k,l])=>`<div class="row vol"><label for="r_${k}"><b>${l}</b></label><input type="range" id="r_${k}" data-vol="${k}" min="0" max="100" step="5" value="${Math.round(SAVE.set[k]*100)}" aria-valuetext="${Math.round(SAVE.set[k]*100)}%"><span class="pct">${Math.round(SAVE.set[k]*100)}%</span></div>`).join('')
    +SETTINGS.map(([k,l,d])=>`<div class="row"><div><div><b>${l}</b></div><div class="sub">${d}</div></div><button class="toggle ${SAVE.set[k]?'on':''}" data-set="${k}">${SAVE.set[k]?'ON':'OFF'}</button></div>`).join('')
    +`<div class="row"><div><div><b>Tutorial</b></div><div class="sub">Show the how-to-play hints again</div></div><button class="toggle" id="tutReset">${SAVE.tut?'REPLAY':'QUEUED'}</button></div>`;
  $('setList').querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{const k=b.dataset.set;SAVE.set[k]=!SAVE.set[k];save();Snd.init();Snd.apply();
    if(k==='saver')renderer.setPixelRatio(SAVE.set.saver?1:DPR); if(k==='dev'){for(const x in hudCache)delete hudCache[x];refreshTitle();}
    if(k==='haptics'&&SAVE.set.haptics)buzz(30); if(k==='reducedMotion')$('skyline').classList.toggle('still',SAVE.set.reducedMotion); refreshSettings(); refreshMuteBtn();});
  $('tutReset').onclick=()=>{SAVE.tut=false;save();refreshSettings();};
  $('setList').querySelectorAll('[data-vol]').forEach(r=>{
    r.oninput=()=>{const k=r.dataset.vol,v=r.value/100;SAVE.set[k]=v;r.setAttribute('aria-valuetext',r.value+'%');r.nextElementSibling.textContent=r.value+'%';Snd.init();Snd.apply();};
    r.onchange=()=>{save();if(r.dataset.vol!=='volMusic')Snd.pop(1);};});
}
function refreshMuteBtn(){$('btnMute').textContent=(SAVE.set.music||SAVE.set.sfx)?'🔊':'🔇';}
$('btnMute').addEventListener('click',e=>{e.stopPropagation();Snd.init();const on=!(SAVE.set.music||SAVE.set.sfx);SAVE.set.music=SAVE.set.sfx=on;save();Snd.apply();refreshMuteBtn();});
$('btnPause').addEventListener('click',e=>{e.stopPropagation();togglePause();});
$('btnPlay').onclick=()=>startEndless(); $('btnRunAs').onclick=()=>startEndless(); $('btnAgain').onclick=()=>startGame();
$('mRunner').onclick=()=>{Snd.init();show('select');}; $('mMissions').onclick=()=>{Snd.init();show('missions');}; $('mSettings').onclick=()=>{Snd.init();show('settings');};
$('btnResume').onclick=()=>togglePause(); $('btnRestart').onclick=()=>startGame();
$('btnMenu1').onclick=()=>{const lv=mode==='level';toTitle();if(lv)show('map');}; $('btnMenu2').onclick=()=>{const lv=mode==='level';toTitle();if(lv)show('map');};
// easter egg: tap the logo 5 times (or type "resham") for the folk tune
let logoTaps=0,logoT=0,typed='';
function folkEgg(){if(MEL===MEL_FOLK)return;MEL=MEL_FOLK;Snd.init();quip('folk',2.6);Snd.cheer();}
$('logo').addEventListener('click',()=>{const n=performance.now();if(n-logoT>1200)logoTaps=0;logoT=n;if(++logoTaps>=5)folkEgg();});

// ----- animated title skyline (SVG, built once; three layers drift at different speeds) -----
function buildSkyline(){
  const R=KDCore.makeRand(KDCore.mulberry32(108)),W=800,Hh=200;
  const layer=(col,minH,maxH,extra)=>{let d=`M0 ${Hh}`,x=0;
    while(x<W){const w=R.rand(26,58),h=R.rand(minH,maxH);d+=` L${x.toFixed(0)} ${Hh-h} L${(x+w).toFixed(0)} ${Hh-h}`;
      if(R.r()<0.3)d+=` M${(x+w*0.3).toFixed(0)} ${Hh-h} h10 v-9 h-10 Z M${(x+w).toFixed(0)} ${Hh-h}`;  // water tank
      x+=w;}
    d+=` L${W} ${Hh} Z`; return `<svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none"><path d="${d}" fill="${col}"/>${extra||''}</svg>`;};
  const pagoda=(x,base,s,col)=>{let y=base,o='';for(let i=0;i<3;i++){const w=(46-i*11)*s;o+=`<rect x="${x-w*0.3}" y="${y-14*s}" width="${w*0.6}" height="${14*s}" fill="${col}"/><path d="M${x-w/2} ${y-14*s} L${x} ${y-26*s} L${x+w/2} ${y-14*s}Z" fill="${col}"/>`;y-=22*s;}
    return o+`<rect x="${x-1.5}" y="${y-8*s}" width="3" height="${10*s}" fill="${col}"/>`;};
  const far=`<path d="M560 200 L560 150 A40 40 0 0 1 640 150 L640 200Z M592 110 h16 v-22 h-16Z M594 88 L600 64 L606 88Z" fill="#3a3f6e"/>`
    +`<path d="M250 200 V80 Q256 60 262 80 V200Z M252 66 h8 v-6 h-8Z M255 60 L256 44 L257 60Z" fill="#3a3f6e"/>`;   // a stupa and the Dharahara tower
  const mid=pagoda(140,170,1.1,'#2a2c55')+pagoda(470,172,1.3,'#2a2c55')+pagoda(700,170,0.9,'#2a2c55');
  const flags=`<path d="M0 120 Q200 150 400 118 T800 122" fill="none" stroke="#ffffff55" stroke-width="1.5"/>`
    +Array.from({length:40},(_,i)=>{const x=i*20+4,y=124+Math.sin(i*0.32)*10;return `<rect x="${x}" y="${y}" width="10" height="9" fill="${['#2a6fdb','#fff','#e8202a','#1fa34a','#ffd400'][i%5]}" opacity=".8"/>`;}).join('');
  const L0=layer('#3a3f6e',40,90,far),L1=layer('#2a2c55',30,70,mid),L2=layer('#16163a',18,46,flags);
  const kites=[[12,18,'#ff2d8a'],[78,10,'#ffc928'],[58,30,'#19c37d']].map(([x,y,c],i)=>`<svg class="kite" style="left:${x}%;top:${y}%;animation-delay:${-i*1.1}s" viewBox="0 0 20 20"><path d="M10 0 L20 10 L10 20 L0 10Z" fill="${c}"/><path d="M10 20 q4 6 -2 12" stroke="#fff8" fill="none"/></svg>`).join('');
  const birds=[0,1,2].map(i=>`<svg class="bird" style="top:${8+i*6}%;animation-delay:${-i*7}s" viewBox="0 0 30 10"><path d="M0 6 Q7 0 15 6 Q23 0 30 6" stroke="#16163a" stroke-width="2" fill="none"/></svg>`).join('');
  $('skyline').innerHTML=[L0,L1,L2].map((svg,i)=>`<div class="ly l${i}">${svg}${svg}</div>`).join('')+kites+birds;
  $('skyline').classList.toggle('still',SAVE.set.reducedMotion);
}
buildSkyline();
