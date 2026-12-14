// Kathmandu Dash: Momo Run — ui. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   15. UI — screens, HUD, quips, missions, wardrobe, settings
   ===================================================================== */
const $=id=>document.getElementById(id);
const ui={hud:$('hud'),hudBtns:$('hudBtns'),dist:$('vDist'),momo:$('vMomo'),score:$('vScore'),mult:$('hMult'),lives:$('vLives'),streak:$('streak'),streakV:$('vStreak'),
  danger:$('edge'),pw:$('pw'),evt:$('evt'),banner:$('banner'),quip:$('quip'),toast:$('toast'),hint:$('hint'),skip:$('skip'),splat:$('splat')};
const SCREENS={title:$('sTitle'),select:$('sSelect'),missions:$('sMissions'),settings:$('sSettings'),credits:$('sCredits'),pause:$('sPause'),results:$('sResults'),map:$('sMap')};
let screen='title';
/** Leaving the runner screen takes off any outfit you were only trying on. */
function endTryOn(){if(tryOn){tryOn=null;rebuildRunner();}}
function show(name){if(name!=='select')endTryOn();screen=name;for(const k in SCREENS)SCREENS[k].classList.toggle('on',k===name);
  if(name==='title')refreshTitle(); if(name==='select')refreshSelect(); if(name==='missions')refreshMissions(); if(name==='settings')refreshSettings(); if(name==='map')refreshMap(); if(name==='credits')refreshCredits();}
const escHtml=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function refreshCredits(){$('credList').innerHTML=MODEL_CREDITS.map(c=>`<div class="row cred"><span>“<a href="${escHtml(c.url)}" target="_blank" rel="noopener">${escHtml(c.title)}</a>” by ${escHtml(c.author)}${c.lic?` (${escHtml(c.lic)})`:''}</span></div>`).join('');}
function hideScreens(){endTryOn();screen=null;for(const k in SCREENS)SCREENS[k].classList.remove('on');}
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{Snd.init();show(b.dataset.go);}));
function refreshTitle(){$('tBest').textContent=fmt(SAVE.best);$('tBank').textContent=fmt(SAVE.bank);}

// --- banners, quips, toasts ---
/* One line of text in the sky at a time: a place banner clears any quip, and a quip that comes while a banner is up waits
   its turn (dropped if it's gone stale, since quips are about what's happening now). Bottom toasts wait for a tutorial hint. */
let bannerT=0,quipT=0,toastT=0,toastQ=[],quipQ=[],uiClock=0;
const QUIP_STALE=4;
function banner(title,sub,dur=2.6){quipT=0;ui.quip.className='';ui.banner.querySelector('.t').textContent=title;ui.banner.querySelector('.s').textContent=sub||'';ui.banner.className='show';bannerT=dur;}
const QUIPS={
  ls:['Batti gayo!','Power cut! Load-shedding for a few seconds'],
  caught:['Oho! Bandar le samatyo!','The monkeys caught you!'],
  caughtDog:['Oho! Bandar ra kukur dubai!','The monkeys and the street dogs got you!'],
  panic:['Kukur pani aayo!','Last heart! The street dogs have joined the monkeys'],
  streak:['Sasto ra mitho!','Cheap and tasty: momo streak bonus!'],
  rush:['Gaadi nai gaadi!','Rush hour: vehicles everywhere'],
  conductor:['Kalanki! Kalanki!','A bus conductor shouts his route'],
  stumble:['Ke garne…','Oops! What to do?'],
  best:['Dherai ramro!','New best score!'],
  intro:['Momo chor!','Momo thief! Run!'],
  dog:['Kukur!','A street dog is on your tail!'],
  matwala:['Maateko dai!','An uncle weaving home from Thamel. Go round him'],
  hero:['Hero dai aaipuge!','The hero has arrived. The monkeys are in trouble'],
  police:['Roknus!','Traffic police! Follow his hand signal'],
  rain:['Paani paryo!','Monsoon rain: puddles slow you down'],
  fog:['Hussu!','Thick morning fog'],
  dashain:['Dashain aayo!','Dashain: kites fill the sky'],
  tihar:['Shubha Deepawali!','Tihar: grab the marigold garlands'],
  holi:['Fagu Purnima!','Holi: watch out for colour!'],
  indra:['Indra Jatra!','The chariot is rolling through!'],
  shivaratri:['Maha Shivaratri!','Bonfires tonight: kids want firewood money'],
  losar:['Losar Tashi Delek!','New year at Boudha and Swayambhu: new prayer flags go up'],
  newyear:['Naya Barsha ko Shubhakamana!','Happy Nepali New Year: the party is in Basantapur'],
  rope:['Daura ko paisa!','Firewood money for the bonfire: slide under the rope'],
  ring:['Dhulo!','Dusty Ring Road: grab a mask!'],
  golden:['Sun ko momo!','Golden momo: +100'],
  folk:['Resham firiri ♪','Easter egg: folk tune unlocked'],
  kalanki:['Kalanki! Kalanki!','Jam ahead: take the ramp onto the bus roofs'],
  swayjam:['Swayambhu! Swayambhu!','Buses jammed at the foot of the hill: take the ramp onto the roofs'],
  dhungedhara:['Balaju! Balaju!','The bus stop at Dhungedhara is jammed: take the ramp onto the roofs'],
  ukalo:['Ukalo lagyo!','Uphill now, all the way to the forest'],
  tindhara:['Tin Dhara!','Three stone spouts: run through the water for a life back'],
  thief:['Bandar!','A monkey is stealing your momos: run into it!'],
  rooftops:['Up the steps!','Run along the rooftops'],
  dalbhat:['Dal bhat power, 24 hour!','Hulk strength + 2 extra lives'],
  life:['Bachiyo!','Saved! You used one life'],
  andolan:['Andolan!','Protest ahead: find the gap, jump the burning tyres'],
  jam:['Jam chha, dai!','Total jam! Take the ramp and run across the bus roofs'],
};
/** A call-out: the line in big letters, what it means underneath. On-screen text is in English letters only (Devanagari stays on the street's signs). */
function quip(key,dur=2.0){const q=QUIPS[key];if(!q)return;
  if(bannerT>0){if(!quipQ.some(e=>e.key===key)){quipQ.push({key,dur,t:uiClock}); if(quipQ.length>2) quipQ.shift();} return;}
  ui.quip.querySelector('.np').textContent=q[0];ui.quip.querySelector('.rom').textContent='';
  ui.quip.querySelector('.en').textContent=q[1];ui.quip.className='show';quipT=dur;}
function toast(msg){if(toastQ[toastQ.length-1]===msg||(toastT>0&&ui.toast.textContent===msg))return;toastQ.push(msg);}
function hint(msg){if(msg){ui.hint.textContent=msg;ui.hint.className='show';}else ui.hint.className='';}

// --- HUD ---
const svgI=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const PU_ICONS={
  shield:svgI('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 4v6M12 14v6M4 12h6M14 12h6"/>'),
  chiya:svgI('<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3"/>'),
  magnet:svgI('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>'),
  kite:svgI('<path d="M12 2 19 10 12 18 5 10z"/><path d="M12 2v16M5 10h14M12 18c1 2 -1 3 0 4"/>'),
  mask:svgI('<path d="M4 9c3-1 13-1 16 0v4c0 3-4 5-8 5s-8-2-8-5z"/><path d="M4 10 1 8M20 10l3-2M8 12h8"/>'),
};
// ---- Lucky Chit reel: three windows spin and stop; the middle one is yours ----
const CHIT_ICON={...PU_ICONS,
  juju:svgI('<path d="M4 10h16l-2 7a3 3 0 0 1-3 2H9a3 3 0 0 1-3-2z"/><path d="M6 10c2-3 10-3 12 0"/>'),
  topi:svgI('<path d="M4 18 5 9c4-3 10-3 15 1v8z"/><path d="M8 13l2 2 2-2 2 2 2-2"/>'),
  achar:svgI('<rect x="6" y="8" width="12" height="12" rx="2"/><path d="M7 4h10v4H7zM9 14h6"/>'),
  dalbhat:svgI('<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="3"/><circle cx="15.5" cy="9" r="1.8"/><circle cx="15" cy="15" r="1.8"/><circle cx="9.5" cy="16" r="1.4"/>')};
const CHIT_COL={shield:'#b8860b',chiya:'#8a5a2b',magnet:'#c0651c',kite:'#2f6fd6',mask:'#5a7f9a',juju:'#9c4a24',topi:'#a8321f',achar:'#d84315',dalbhat:'#2f7d4f'};
const CHIT_NAME={juju:'Juju Dhau: +1 life',topi:'Dhaka Topi: +1 life',achar:'Achar: +150',dalbhat:'Dal Bhat Power!'};
const CHIT_POOL=['shield','chiya','magnet','kite','juju','topi','achar','dalbhat'], CELL=58;
// timeline, in game seconds: the chit flies in and unfolds, then the windows spin; the middle one stops last and pays out
const CHIT_OPEN=0.42, CHIT_SPIN=[0.62,1.12,0.88].map(s=>s+CHIT_OPEN), CHIT_PAY=CHIT_SPIN[1], CHIT_HOLD=1.5;
const PETAL_COL=['#ff8f00','#ffb300','#ff6f00','#ffd54f','#e65100','#c8102e'];
const chit={on:false,t:0,prize:null,done:false,strips:[],n:0,stopped:[false,false,false]};
function chitCell(k){return `<div class="cell" style="color:${CHIT_COL[k]}">${CHIT_ICON[k]}</div>`;}
/** Grabbed a chit at screen point (sx,sy) in pixels: it flies up, unfolds and spins; the prize pays out when the middle window stops. */
function openChit(prize,sx,sy){
  if(chit.on&&!chit.done) payChit();   // a second chit mid-spin: the first pays out at once
  const el=$('chit'), wins=el.querySelectorAll('.strip'), rm=reducedMotion();
  Object.assign(chit,{on:true,t:rm?CHIT_OPEN:0,prize,done:false,n:rm?1:18,stopped:[false,false,false]});
  const others=CHIT_POOL.filter(k=>k!==prize), any=()=>CHIT_POOL[Math.random()*CHIT_POOL.length|0];
  wins.forEach((st,i)=>{let h='';for(let j=0;j<chit.n-1;j++)h+=chitCell(any());h+=chitCell(i===1?prize:others[Math.random()*others.length|0]);st.innerHTML=h;st.style.transform='translateY(0)';});
  chit.strips=wins; $('chitName').textContent=''; $('chitName').classList.remove('on');
  // fly in from where it was grabbed (the top centre is the resting place)
  const sxv=sx===undefined?innerWidth/2:sx, syv=sy===undefined?innerHeight*0.6:sy;
  el.style.setProperty('--fx',(sxv-innerWidth/2)+'px'); el.style.setProperty('--fy',(syv-60)+'px');
  el.className=''; void el.offsetWidth; el.className=rm?'on open':'on';
  if(!rm){requestAnimationFrame(()=>el.classList.add('open')); Snd.roll(CHIT_PAY-0.1);} Snd.pop(3); buzz(20);
}
function payChit(){
  if(chit.done) return; chit.done=true; const k=chit.prize, el=$('chit'), big=k==='dalbhat', rm=reducedMotion();
  $('chitName').textContent=CHIT_NAME[k]||PU_INFO[k].label; $('chitName').classList.add('on');
  el.classList.remove('spin'); el.classList.add('won'); if(big) el.classList.add('jackpot');
  Snd.win(big); buzz(big?[30,40,60]:40);
  if(!rm){
    // marigold petals burst out of the slip
    const pe=el.querySelector('.petals'); if(!pe.children.length) pe.innerHTML='<i></i>'.repeat(26);
    [...pe.children].forEach((p,i)=>{const a=Math.random()*Math.PI*2,r=rand(60,big?190:140);p.style.background=PETAL_COL[i%PETAL_COL.length];
      p.style.setProperty('--x',Math.cos(a)*r+'px');p.style.setProperty('--y',Math.sin(a)*r*0.75+rand(10,60)+'px');p.style.setProperty('--r',rand(-400,400)+'deg');p.style.setProperty('--d',rand(0.7,1.2)+'s');});
    pe.classList.remove('go'); void pe.offsetWidth; pe.classList.add('go');
    // the prize flies to where it applies: the lives for a life, the power bar for a power, the score for achar
    const from=el.querySelector('.win.mid').getBoundingClientRect(), to=(k==='juju'||k==='topi'?$('vLives'):k==='achar'?$('vScore'):$('pw')).getBoundingClientRect();
    const f=$('chitFly'); f.innerHTML=CHIT_ICON[k]; f.style.color=CHIT_COL[k]; f.className=''; f.style.opacity='1';
    f.style.transform=`translate(${from.left+from.width/2}px,${from.top+from.height/2}px) scale(1.1)`;
    setTimeout(()=>{f.className='go'; f.style.opacity='0'; f.style.transform=`translate(${to.left+Math.min(to.width,40)/2}px,${to.top+to.height/2}px) scale(.5)`;},380);
  }
  if(big){hitStop(0.08); shake(0.25);}
  activatePower(k);
}
function updateChit(dt){
  if(!chit.on) return; chit.t+=dt;
  const total=(chit.n-1)*CELL, rm=reducedMotion(), el=$('chit');
  if(!rm&&chit.t>=CHIT_OPEN&&!chit.done&&!el.classList.contains('spin')) el.classList.add('spin');
  chit.strips.forEach((st,i)=>{
    const k=rm?1:clamp((chit.t-CHIT_OPEN)/(CHIT_SPIN[i]-CHIT_OPEN),0,1), e=1-Math.pow(1-k,3);
    st.style.transform=`translateY(${-total*e}px)`; st.classList.toggle('fast',k>0&&k<0.75);
    if(k>=1&&!chit.stopped[i]){chit.stopped[i]=true; if(i!==1&&!rm) Snd.thunk();}
  });
  if(!chit.done&&chit.t>CHIT_OPEN&&chit.t<CHIT_PAY&&!rm) Snd.reel();
  if(!chit.done&&chit.t>=CHIT_PAY) payChit();
  if(chit.t>CHIT_PAY+CHIT_HOLD) closeChit();
}
function closeChit(){chit.on=false; const el=$('chit'); if(el){el.classList.remove('on','spin','won','jackpot','open');} const f=$('chitFly'); if(f){f.className='';f.style.opacity='0';}}
const SOUND_ON=svgI('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>'), SOUND_OFF=svgI('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="m17 9 5 6M22 9l-5 6"/>');
const MOMO_I='<i class="ic momo"></i>', LOCK_I='<i class="ic lock"></i>';
const pwEls={};
for(const k in PU_INFO){const el=document.createElement('div');el.className='pwb hidden'+(k==='dalbhat'?' thali':'');el.title=PU_INFO[k].label;
  el.innerHTML=k==='dalbhat'?'<canvas width="96" height="96"></canvas>':`<i>${PU_ICONS[k]||PU_INFO[k].icon}</i>`;ui.pw.appendChild(el);pwEls[k]={el,cv:el.querySelector('canvas')};}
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
const EVT_LABEL={andolan:'Andolan',jam:'Traffic jam',rush:'Rush hour',police:'Traffic police',dog:'Dog pack',rain:'Monsoon rain',dashain:'Dashain',tihar:'Tihar',holi:'Holi',indra:'Indra Jatra',shivaratri:'Shivaratri',losar:'Losar',newyear:'New Year'};
function updateHUD(dt){
  setText(ui.dist,'dist',fmt(dist-runStart)); setText(ui.momo,'momo',fmt(momos)); setText(ui.score,'score',fmt(score));
  ui.mult.classList.toggle('on',mult()>1);
  setText(ui.lives,'lives','♥'.repeat(lives));
  if(streakMsgT>0){streakMsgT-=dt;setText(ui.streakV,'streak','Sasto ra mitho! +100');} else setText(ui.streakV,'streak',fmt(streak));
  ui.streak.classList.toggle('on',streak>=5||streakMsgT>0);
  ui.danger.classList.toggle('on',state==='play'&&(chaseClose>0.05||(ev&&ev.type==='dog')));
  for(const k in PW){const e=pwEls[k],on=PW[k]>0&&state==='play';if(e.on!==on){e.on=on;e.el.classList.toggle('hidden',!on);}
    if(on&&e.cv){drawThali(e.cv,PW[k]/PU_INFO[k].dur,PW[k]<2&&Math.floor(PW[k]*5)%2===0);continue;}
    if(on){const pc=Math.ceil(20*PW[k]/PU_INFO[k].dur)*5,warn=PW[k]<2;
      if(pc!==e.pc||warn!==e.warn){e.pc=pc;e.warn=warn;e.el.style.background=`conic-gradient(${warn?'#e8705a':'#ffffff'} ${pc}%, rgba(255,255,255,.2) 0)`;}}}
  const evs=[]; if(ev&&EVT_LABEL[ev.type])evs.push(EVT_LABEL[ev.type]); if(fest)evs.push(EVT_LABEL[fest.type]);
  const ek=evs.join('|'); if(hudCache.evt!==ek){hudCache.evt=ek;ui.evt.innerHTML=evs.map(s=>`<div class="evp">${s}</div>`).join('');}
}
function updateOverlays(dt){
  uiClock+=dt;
  if(bannerT>0){bannerT-=dt;if(bannerT<=0)ui.banner.className='';}
  else if(quipQ.length&&quipT<=0){const e=quipQ.shift(); if(uiClock-e.t<QUIP_STALE) quip(e.key,e.dur);}
  if(quipT>0){quipT-=dt;if(quipT<=0)ui.quip.className='';}
  if(toastT>0){toastT-=dt;if(toastT<=0)ui.toast.className='';}
  else if(toastQ.length&&ui.hint.className!=='show'){ui.toast.textContent=toastQ.shift();ui.toast.className='show';toastT=2.6;}
}

// --- missions ---
const MISSIONS=[
  {id:'run500',text:'Run 500 m in one run',goal:500,reward:40,scope:'best'},
  {id:'dogs10',text:'Jump over 10 street dogs',goal:10,reward:80,scope:'total'},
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
  {id:'ring',text:'Reach the Kalanki jam',goal:1,reward:200,scope:'total'},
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
  if(misValue(m)>=m.goal){SAVE.missions.done.push(id);SAVE.bank+=m.reward;runMisDone.push(m);save();toast(`Mission complete: ${m.text} · +${m.reward} momos`);Snd.cheer();buzz(40);}
}
function refreshMissions(){
  $('misCount').textContent=`${SAVE.missions.done.length} of ${MISSIONS.length} complete`;
  const act=activeMissions();
  $('misList').innerHTML=act.length?act.map(m=>{const v=Math.min(m.goal,misValue(m));return `<div class="mis"><div class="top"><span>${m.text}</span><span class="rw">+${m.reward} ${MOMO_I}</span></div>
    <div class="prog"><i style="width:${(100*v/m.goal).toFixed(0)}%"></i></div><div class="sub">${fmt(v)} / ${fmt(m.goal)}${m.scope==='run'?' · in a single run':''}</div></div>`;}).join('')
    :'<div class="mis">All missions complete. You are a true Kathmandu dasher.</div>';
}

// --- runner select & wardrobe ---
const RUN_KEYS=Object.keys(RUNNERS);
let fitsFor='';
const outfitChip=(who,k,cls)=>{const o=WARDROBE[who][k],own=KDCore.ownsOutfit(SAVE,who,k);
  return `<button class="chip ${own?'':'lock'} ${cls}" data-of="${k}">${own?'':LOCK_I}${o.name}${own?'':` · ${o.price}${MOMO_I}`}</button>`;};
/** Every runner gets the room the biggest wardrobe needs, so the card (and the camera that frames the runner above it) never jumps. */
function steadyCard(){
  const key=innerWidth+'|'+innerHeight+'|'+SAVE.owned.join(); if(fitsFor===key||!$('outfits').offsetWidth) return; fitsFor=key; const el=$('outfits'); let h=0; el.style.minHeight='';
  for(const r of RUN_KEYS){el.innerHTML=Object.keys(WARDROBE[r]).map(k=>outfitChip(r,k,'')).join(''); h=Math.max(h,el.offsetHeight);}
  el.style.minHeight=h+'px';
}
function refreshSelect(){
  steadyCard();
  const r=RUNNERS[SAVE.runner]; $('rName').textContent=r.name;
  // this runner's own wardrobe (js/core/wardrobe.js)
  const W=WARDROBE[SAVE.runner]||{}, wearing=KDCore.outfitOf(SAVE,SAVE.runner);
  const trying=tryOn&&tryOn.runner===SAVE.runner&&W[tryOn.outfit]?tryOn.outfit:null, shown=trying||wearing;
  $('outfits').innerHTML=Object.keys(W).map(k=>outfitChip(SAVE.runner,k,`${shown===k?'on':''} ${trying===k?'try':''}`)).join('');
  // trying on a locked outfit: buy it here, or see how many more momos it needs
  const tw=trying&&W[trying], short=tw?tw.price-SAVE.bank:0;
  $('tryBar').hidden=!tw; $('bankLine').hidden=!!tw;
  if(tw){$('tryTxt').innerHTML=`You have <b>${fmt(SAVE.bank)}</b>${MOMO_I}`+(short>0?` · <b>${fmt(short)}</b> more to buy this: run to earn them`:'');
    $('btnBuy').hidden=short>0; $('btnBuy').innerHTML=`Buy · ${tw.price}${MOMO_I}`;
    $('btnBuy').onclick=()=>{if(SAVE.bank<tw.price)return; SAVE.bank-=tw.price; SAVE.owned.push(KDCore.outfitKey(SAVE.runner,trying)); SAVE.outfits[SAVE.runner]=trying; tryOn=null; save(); Snd.cheer(); rebuildRunner(); refreshSelect();};}
  const look=W[wearing]&&W[wearing].look||{};   // the Selfie Stick goes with a tourist look only (selfie:true in the wardrobe)
  $('extras').innerHTML=Object.keys(EXTRAS).filter(k=>k!=='selfie'||look.selfie).map(k=>{const e=EXTRAS[k],own=SAVE.owned.includes(k),on=SAVE[k];
    return `<button class="chip ${on?'on':''} ${own?'':'lock'}" data-ex="${k}">${own?'':LOCK_I}${e.name}${own?(on?' · on':' · off'):` · ${e.price}${MOMO_I}`}</button>`;}).join('');
  $('bankLine').innerHTML=`You have <b>${fmt(SAVE.bank)}</b>${MOMO_I} to spend`;
  $('outfits').querySelectorAll('[data-of]').forEach(b=>b.onclick=()=>{const k=b.dataset.of,key=KDCore.outfitKey(SAVE.runner,k);
    if(!SAVE.owned.includes(key)){tryOn={runner:SAVE.runner,outfit:k};Snd.whoosh();rebuildRunner();refreshSelect();return;}   // locked: try it on first
    tryOn=null;SAVE.outfits[SAVE.runner]=k;save();rebuildRunner();refreshSelect();});
  $('extras').querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{const k=b.dataset.ex,e=EXTRAS[k];
    if(!SAVE.owned.includes(k)){if(SAVE.bank<e.price){toast(`Need ${e.price-SAVE.bank} more momos for the ${e.name}`);Snd.thud();return;}SAVE.bank-=e.price;SAVE.owned.push(k);SAVE[k]=true;Snd.cheer();}
    else SAVE[k]=!SAVE[k];
    save();rebuildRunner();refreshSelect();});
}
function cycleRunner(dir){tryOn=null;const i=(RUN_KEYS.indexOf(SAVE.runner)+dir+RUN_KEYS.length)%RUN_KEYS.length;SAVE.runner=RUN_KEYS[i];save();rebuildRunner(dir);refreshSelect();Snd.whoosh();
  // the slide-in runs on a fresh element each time: animating #rName itself left it stuck invisible once the screen had been closed and opened again (Chrome keeps its old style)
  if($('rName').animate&&!reducedMotion()){const n=document.createElement('span'); n.style.display='inline-block'; n.textContent=RUNNERS[SAVE.runner].name; $('rName').textContent=''; $('rName').appendChild(n);
    n.animate([{opacity:0,transform:`translateX(${dir*16}px)`},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});}}
$('rPrev').onclick=()=>cycleRunner(-1); $('rNext').onclick=()=>cycleRunner(1);

// --- settings ---
const SETTINGS=[
  ['music','Music','Madal & bansuri loop'],['sfx','Sound effects','Horns, dogs, monkeys, momos'],
  ['dev','Devanagari numerals','Show numbers as ०१२३ (off by default)'],['saver','Battery saver','Caps at 30 fps and lowers resolution'],
  ['haptics','Vibration','Buzz on bumps and power-ups (Android phones)'],
  ['shake','Screen shake','Subtle camera shake on crashes and smashes'],
  ['reducedMotion','Reduced motion','No flicker, flashing colours or paint splats'],
];
const VOLUMES=[['volMaster','Master volume'],['volMusic','Music volume'],['volSfx','Effects volume']];
function refreshSettings(){
  $('setList').innerHTML=VOLUMES.map(([k,l])=>`<div class="row vol"><label for="r_${k}"><b>${l}</b></label><input type="range" id="r_${k}" data-vol="${k}" min="0" max="100" step="5" value="${Math.round(SAVE.set[k]*100)}" aria-valuetext="${Math.round(SAVE.set[k]*100)}%"><span class="pct">${Math.round(SAVE.set[k]*100)}%</span></div>`).join('')
    +SETTINGS.map(([k,l,d])=>`<div class="row"><div><div><b>${l}</b></div><div class="sub">${d}</div></div><button class="toggle ${SAVE.set[k]?'on':''}" data-set="${k}" role="switch" aria-checked="${!!SAVE.set[k]}" aria-label="${l}">${SAVE.set[k]?'ON':'OFF'}</button></div>`).join('')
    +`<div class="row"><div><div><b>Tutorial</b></div><div class="sub">Show the how-to-play hints again</div></div><button class="toggle txt" id="tutReset">${SAVE.tut?'Replay':'Queued'}</button></div>`;
  $('setList').querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{const k=b.dataset.set;SAVE.set[k]=!SAVE.set[k];save();Snd.init();Snd.apply();
    if(k==='saver')renderer.setPixelRatio(SAVE.set.saver?1:DPR); if(k==='dev'){for(const x in hudCache)delete hudCache[x];refreshTitle();}
    if(k==='haptics'&&SAVE.set.haptics)buzz(30); refreshSettings(); refreshMuteBtn();});
  $('tutReset').onclick=()=>{SAVE.tut=false;save();refreshSettings();};
  $('setList').querySelectorAll('[data-vol]').forEach(r=>{
    r.oninput=()=>{const k=r.dataset.vol,v=r.value/100;SAVE.set[k]=v;r.setAttribute('aria-valuetext',r.value+'%');r.nextElementSibling.textContent=r.value+'%';Snd.init();Snd.apply();};
    r.onchange=()=>{save();if(r.dataset.vol!=='volMusic')Snd.pop(1);};});
}
function refreshMuteBtn(){$('btnMute').innerHTML=(SAVE.set.music||SAVE.set.sfx)?SOUND_ON:SOUND_OFF;}
$('btnMute').addEventListener('click',e=>{e.stopPropagation();Snd.init();const on=!(SAVE.set.music||SAVE.set.sfx);SAVE.set.music=SAVE.set.sfx=on;save();Snd.apply();refreshMuteBtn();});
$('btnPause').addEventListener('click',e=>{e.stopPropagation();togglePause();});
$('btnPlay').onclick=()=>startEndless(0); $('btnRunAs').onclick=()=>startEndless(0); $('btnAgain').onclick=()=>startGame();
$('mRunner').onclick=()=>{Snd.init();show('select');}; $('mMissions').onclick=()=>{Snd.init();show('missions');}; $('mSettings').onclick=()=>{Snd.init();show('settings');};
$('btnResume').onclick=()=>togglePause(); $('btnRestart').onclick=()=>startGame();
$('btnMenu1').onclick=()=>{const lv=mode==='level';toTitle();if(lv)show('map');}; $('btnMenu2').onclick=()=>{const lv=mode==='level';toTitle();if(lv)show('map');};
// easter egg: tap the logo 5 times (or type "resham") for the folk tune
let logoTaps=0,logoT=0,typed='';
function folkEgg(){if(MEL===MEL_FOLK)return;MEL=MEL_FOLK;Snd.init();quip('folk',2.6);Snd.cheer();}
$('logo').addEventListener('click',()=>{const n=performance.now();if(n-logoT>1200)logoTaps=0;logoT=n;if(++logoTaps>=5)folkEgg();});


