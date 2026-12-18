// Kathmandu Dash: Momo Run — ui. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   15. UI — screens, HUD, messages, missions, wardrobe, settings
   ===================================================================== */
const $=id=>document.getElementById(id);
const ui={hud:$('hud'),hudBtns:$('hudBtns'),dist:$('vDist'),momo:$('vMomo'),score:$('vScore'),best:$('vBest'),bank:$('vBank'),mult:$('hMult'),streak:$('streak'),streakV:$('vStreak'),lives:$('vLives'),
  danger:$('edge'),pw:$('pw'),say:$('say'),gain:$('gain'),toast:$('toast'),hint:$('hint'),skip:$('skip')};
const SCREENS={title:$('sTitle'),select:$('sSelect'),missions:$('sMissions'),settings:$('sSettings'),credits:$('sCredits'),pause:$('sPause'),results:$('sResults'),map:$('sMap')};
let screen='title';
/** Leaving the runner screen takes off any outfit you were only trying on. */
function endTryOn(){if(tryOn){tryOn=null;rebuildRunner();}}
function show(name){if(name!=='select')endTryOn();screen=name;for(const k in SCREENS)SCREENS[k].classList.toggle('on',k===name);
  const s=SCREENS[name], b=s&&s.querySelector('.body'); if(b) b.scrollTop=0;
  if(s&&state==='title'&&name!=='title'){const k=s.querySelector('.back'); if(k) k.focus({preventScroll:true});}   // keyboard and screen-reader users land on the new screen
  if(name==='pause')refreshPause(); if(name==='title')refreshTitle(); if(name==='select')refreshSelect(); if(name==='missions')refreshMissions(); if(name==='settings')refreshSettings(); if(name==='map')refreshMap(); if(name==='credits')refreshCredits();}
const escHtml=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function refreshCredits(){$('credList').innerHTML=MODEL_CREDITS.map(c=>`<div class="row cred"><span>“<a href="${escHtml(c.url)}" target="_blank" rel="noopener">${escHtml(c.title)}</a>” by ${escHtml(c.author)}${c.lic?` (${escHtml(c.lic)})`:''}</span></div>`).join('');}
function hideScreens(){endTryOn();screen=null;for(const k in SCREENS)SCREENS[k].classList.remove('on');}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-go]'); if(b){Snd.init();show(b.dataset.go);}});
/** One screen back: what Escape and the phone's own back button expect. */
function goBack(){const b=screen&&SCREENS[screen].querySelector('.back'); if(b) show(b.dataset.go);}
function refreshPurse(){document.querySelectorAll('.purse b').forEach(b=>b.textContent=fmt(SAVE.bank));}
function refreshTitle(){
  settleMissions();
  $('tBest').textContent=fmt(SAVE.best);$('tBank').textContent=fmt(SAVE.bank);$('tSights').textContent=`${fmt(SIGHTS.filter(L=>SAVE.sights.includes(L.id)).length)} of ${fmt(SIGHTS.length)}`;
  // the mission you are closest to finishing, as a reason to press Play
  const g=$('tGoal'), m=SAVE.tut&&activeMissions().sort((a,b)=>misValue(b)/b.goal-misValue(a)/a.goal)[0]; g.hidden=!m;
  if(m) g.innerHTML=misRow(m);
}

// --- what the game says during a run ---
/* One line under the top bar, one thing at a time, gone in about two seconds (owner's call, 16 Dec 2026: the big signs got in the
   way of the running). It says only what you cannot see for yourself: a new place, once; something you must act on; what a power
   does. Each tip is given the first few times it comes up in your game and then never again. Points show beside the score (gain). */
let sayT=0, sayNow=false, sayNext=null, gainT=0, toastT=0, toastQ=[], uiClock=0;
const SAY_STALE=4;
/** kind: 'place' (bigger) | ''; now: interrupts (you must act); keep: waits for its turn rather than being dropped. */
function say(text,{kind='',now=false,keep=false,dur=2.2}={}){
  if(sayT>0&&(sayNow||!now)){if(keep) sayNext={text,kind,dur,t:uiClock}; return;}
  const e=ui.say; e.textContent=text; e.className=kind; void e.offsetWidth; e.className=kind+' show'; sayT=dur; sayNow=now;}
function hush(){sayT=gainT=0; sayNext=null; ui.say.className=''; ui.gain.parentNode.className='ln';}
/* key: [the line, how many times it is ever said (0: every time), does it interrupt] */
const TELL={
  ls:['Batti gayo! Power cut',3,1],
  dog:['Kukur! Dogs on your tail',3,1],
  cow:['Gai! A cow is charging down your lane',3,1],
  panic:['The street dogs have joined the monkeys',2],
  police:['Traffic police: take the lane he shows',3,1],
  andolan:['Andolan ahead: find the gap',3,1],
  jam:['Jam ahead: take the ramp onto the roofs',3,1],
  thief:['Bandar! Run into the thief',3,1],
  shield:['Prayer Wheel Shield: takes one hit',3],
  life:['Extra life: a crash costs a heart, not the run',3],
  magnet:['Sel Roti Magnet: momos come to you',3],
  kite:['Kite Flight: steer along the momos in the sky',3],
  dalbhat:['Dal Bhat Power: run through anything',3],
  chiya:['Chiya Rush: double points, touch nothing!',0,1],   // always: forgetting it ends the run
  dashain:['Dashain aayo!',0], tihar:['Shubha Deepawali! Grab the marigolds',0], holi:['Fagu Purnima!',0], indra:['Indra Jatra!',0],
  shivaratri:['Maha Shivaratri!',0], losar:['Losar Tashi Delek!',0], newyear:['Naya Barsha ko Shubhakamana!',0],
};
function tell(key){const q=TELL[key]; if(!q||state!=='play') return; const n=SAVE.met[key]||0; if(q[1]&&n>=q[1]) return; if(q[1]) SAVE.met[key]=n+1; say(q[0],{now:!!q[2]});}
/** Points and finds, for a moment, where the distance stands. */
function gain(text,dur=1){const e=ui.gain; e.textContent=text; const l=e.parentNode; l.className='ln'; void l.offsetWidth; l.className='ln got'; gainT=dur;}
function toast(msg){if(toastQ[toastQ.length-1]===msg||(toastT>0&&ui.toast.textContent===msg))return;toastQ.push(msg);}
function hint(msg){if(msg){ui.hint.textContent=msg;ui.hint.className='show';}else ui.hint.className='';}

// --- HUD ---
const svgI=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const PU_ICONS={
  shield:svgI('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 4v6M12 14v6M4 12h6M14 12h6"/>'),
  chiya:svgI('<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3"/>'),
  magnet:svgI('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>'),
  kite:svgI('<path d="M12 2 19 10 12 18 5 10z"/><path d="M12 2v16M5 10h14M12 18c1 2 -1 3 0 4"/>'),
};
const SOUND_ON=svgI('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>'), SOUND_OFF=svgI('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="m17 9 5 6M22 9l-5 6"/>');
const MOMO_I='<i class="ic momo"></i>';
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
function setText(el,key,val){if(hudCache[key]!==val){hudCache[key]=val;el.textContent=val;if(key==='momo'||key==='mult'){el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');}}}
/** The saved best (it climbs as you pass it) and every momo you have, this run's included: on screen the whole run, from the first frame. */
function hudRecords(){setText(ui.best,'best',fmt(Math.max(SAVE.best,mode==='endless'?Math.floor(score):0))); setText(ui.bank,'bank',fmt(SAVE.bank+momos));}
function updateHUD(dt){
  setText(ui.dist,'dist',fmt(dist-runStart)); setText(ui.momo,'momo',fmt(momos)); setText(ui.score,'score',fmt(score));
  setText(ui.lives,'lives','♥'.repeat(lives));   // extra lives: none for most runners until a stone spout gives one
  hudRecords();
  {const m=mult(); ui.mult.classList.toggle('on',m>1); if(m>1) setText(ui.mult,'mult','x'+m);}
  if(streakMsgT>0){streakMsgT-=dt;setText(ui.streakV,'streak','Streak bonus +100');} else setText(ui.streakV,'streak','Streak '+fmt(streak));
  ui.streak.classList.toggle('on',streak>=5||streakMsgT>0);
  ui.danger.classList.toggle('on',state==='play'&&(chaseClose>0.05||(ev&&ev.type==='dog')));
  for(const k in PW){const e=pwEls[k],on=PW[k]>0&&state==='play';if(e.on!==on){e.on=on;e.el.classList.toggle('hidden',!on);}
    if(on&&e.cv){drawThali(e.cv,PW[k]/PU_INFO[k].dur,PW[k]<2&&Math.floor(PW[k]*5)%2===0);continue;}
    if(on){const pc=PW[k]===Infinity?100:Math.ceil(20*PW[k]/PU_INFO[k].dur)*5,warn=PW[k]<2;
      if(pc!==e.pc||warn!==e.warn){e.pc=pc;e.warn=warn;e.el.style.background=`conic-gradient(${warn?'#e8705a':'#ffffff'} ${pc}%, rgba(255,255,255,.2) 0)`;}}}
}
function updateOverlays(dt){
  uiClock+=dt;
  if(sayT>0&&(sayT-=dt)<=0){ui.say.classList.remove('show'); sayNow=false;}
  else if(sayT<=0&&sayNext){const q=sayNext; sayNext=null; if(uiClock-q.t<SAY_STALE) say(q.text,q);}
  if(gainT>0&&(gainT-=dt)<=0) ui.gain.parentNode.className='ln';
  if(toastT>0){toastT-=dt;if(toastT<=0)ui.toast.classList.remove('show');}
  else if(toastQ.length&&ui.hint.className!=='show'){ui.toast.textContent=toastQ.shift();ui.toast.className=state==='title'||state==='over'||state==='paused'?'top':''; void ui.toast.offsetWidth; ui.toast.classList.add('show');toastT=2.6;}
}

// --- missions ---
const MISSIONS=[
  {id:'run500',text:'Run 500 m in one run',goal:500,reward:40,scope:'best'},   // scope: best = the most in any run, run = within one run, total = added up over all runs
  {id:'dogs10',text:'Jump over 10 street dogs',goal:10,reward:80,scope:'total'},
  {id:'asan50',text:'Collect 50 momos in Asan Bazaar',goal:50,reward:60,scope:'run'},
  {id:'cut',text:'Survive a power cut without stumbling',goal:1,reward:60,scope:'total',tip:'The lights go out now and then, most of all in Thamel at night.'},
  {id:'gold3',text:'Find 3 golden momos',goal:3,reward:100,scope:'total',tip:'One in a while hides in an ordinary line of momos.'},
  {id:'bus5',text:'Run across 5 microbus roofs',goal:5,reward:90,scope:'total',tip:'In a traffic jam, take the ramp up.'},
  {id:'chiya3',text:'Finish 3 chiya rushes without crashing',goal:3,reward:80,scope:'total',tip:'Chiya comes out of Mystery Boxes. While it lasts, one touch ends the run.'},
  {id:'police',text:'Get past the traffic police without stumbling',goal:1,reward:80,scope:'total',tip:'He stands on the big roads, Thamel first. Take the lane he waves you into.'},
  {id:'dalbhat2',text:'Eat dal bhat twice',goal:2,reward:80,scope:'total',tip:'Look for the steaming plate. It makes you strong enough to run through anything.'},
  {id:'cmomo15',text:'Eat 15 spicy C-momos',goal:15,reward:70,scope:'total'},
  {id:'streak40',text:'Make a 40-momo streak',goal:40,reward:90,scope:'best'},
  {id:'marigold20',text:'Collect 20 Tihar marigolds',goal:20,reward:100,scope:'total',tip:'Orange garlands float over the road while the Tihar lights are on.'},
  {id:'boudha',text:'Reach Boudhanath',goal:1,reward:120,scope:'total'},
  {id:'run2k',on:'run500',text:'Run 2,000 m in one run',goal:2000,reward:150,scope:'best'},
  {id:'ring',text:'Reach the Kalanki jam',goal:1,reward:200,scope:'total'},
  {id:'sights12',on:'sights',text:'See 12 sights of the city',goal:12,reward:120,scope:'best',now:()=>sightsSeen(),tip:'Temples, squares and stupas count when you run past them. The Places screen remembers them.'},
  {id:'far4',on:'far',text:'Run through 4 places in one run',goal:4,reward:140,scope:'best',unit:'places'},
  {id:'near10',on:'near',text:'Have 10 close calls',goal:10,reward:90,scope:'total',tip:'Change lanes at the last moment, without touching.'},
  {id:'momo150',on:'momo',text:'Eat 150 momos in one run',goal:150,reward:120,scope:'run'},
  {id:'thief5',on:'thief',text:'Catch 5 momo thieves',goal:5,reward:110,scope:'total',tip:'The monkeys on the Swayambhu stairs. Run into them.'},
  {id:'far7',on:'far',text:'Run through 7 places in one run',goal:7,reward:200,scope:'best',unit:'places'},
  {id:'smash20',on:'smash',text:'Smash 20 things on dal bhat power',goal:20,reward:110,scope:'total'},
  {id:'dhara4',on:'dhara',text:'Drink from 4 stone spouts',goal:4,reward:120,scope:'total',tip:'At Tin Dhara above Raniban and at Sundhara, by Dharahara.'},
  {id:'sights30',on:'sights',text:'See 30 sights of the city',goal:30,reward:250,scope:'best',now:()=>sightsSeen()},
  {id:'far12',on:'far',text:'Run through 12 places in one run',goal:12,reward:400,scope:'best',unit:'places'},
  {id:'sightsall',on:'sights',text:'See every sight of the city',goal:SIGHTS.length,reward:500,scope:'best',now:()=>sightsSeen()},
];
const sightsSeen=()=>SIGHTS.filter(L=>SAVE.sights.includes(L.id)).length;
/** When the list is done the goals go on, a step harder each time round. */
const MORE=[n=>({on:'run500',text:`Run ${fmt(3000+500*n)} m in one run`,goal:3000+500*n,scope:'best'}), n=>({on:'momo',text:`Eat ${fmt(200+50*n)} momos in one run`,goal:200+50*n,scope:'run'}),
  n=>({on:'streak40',text:`Make a ${fmt(60+15*n)}-momo streak`,goal:60+15*n,scope:'best'}), n=>({on:'smash',text:`Smash ${fmt(25+5*n)} things on dal bhat power`,goal:25+5*n,scope:'total'}),
  n=>({on:'near',text:`Have ${fmt(15+5*n)} close calls`,goal:15+5*n,scope:'total'}), n=>({on:'gold3',text:`Find ${fmt(4+n)} golden momos`,goal:4+n,scope:'total'})];
function moreMission(i){const n=Math.floor(i/MORE.length); return Object.assign({id:'more'+i,reward:120+20*n},MORE[i%MORE.length](n));}
let runMis={}, runMisDone=[];
const misDone=id=>SAVE.missions.done.includes(id);
function activeMissions(){
  const a=MISSIONS.filter(m=>!misDone(m.id)).slice(0,3);
  for(let i=0;a.length<3;i++) if(!misDone('more'+i)) a.push(moreMission(i));
  return a;
}
/** True while one of the three missions is waiting for this event: the run then brings the traffic police or Tihar round sooner, as both are rare. */
const misWants=id=>activeMissions().some(m=>m.id===id);
function misValue(m){return m.now?m.now():m.scope==='run'?(runMis[m.id]||0):(SAVE.missions.prog[m.id]||0);}
const misPct=m=>Math.round(100*Math.min(1,misValue(m)/m.goal));
/** How far you are, in words: what is left when it adds up over runs, your best when it has to happen in one. */
function misSub(m,won){
  const v=Math.min(m.goal,misValue(m)), u=m.unit?' '+m.unit:/ m /.test(m.text)?' m':''; if(won) return 'Finished this run';
  if(m.scope==='total') return m.goal>1&&v>0?`${fmt(v)} done, ${fmt(m.goal-v)} to go`:''; if(m.now) return `${fmt(v)} seen, ${fmt(m.goal-v)} to go`;
  return v>0?(m.scope==='best'?`Your best so far: ${fmt(v)}${u}`:`${fmt(v)} so far`):'';
}
/** One mission, the same on every screen: the ring fills with what you have done, round what you win. */
function misRow(m,won,tip){
  const sub=[misSub(m,won),tip?m.tip:''].filter(Boolean), pc=won?100:misPct(m);
  return `<div class="mis${won?' won':''}"><span class="ring" style="--p:${pc}" role="img" aria-label="${pc}% done"><i>${won?TICK:`${MOMO_I}<b>${fmt(m.reward)}</b>`}</i></span><span class="mt"><b>${m.text}</b>${sub.map(t=>`<span>${t}</span>`).join('')}</span>${won?`<span class="rw">+${fmt(m.reward)}${MOMO_I}</span>`:''}</div>`;
}
function mission(id,amount=1,absolute=false){
  if(state!=='play'&&state!=='dying') return;
  for(const m of activeMissions()){
    if((m.on||m.id)!==id) continue;
    const P_=SAVE.missions.prog;
    if(m.scope==='run') runMis[m.id]=absolute?Math.max(runMis[m.id]||0,amount):(runMis[m.id]||0)+amount;
    else if(m.scope==='best') P_[m.id]=Math.max(P_[m.id]||0,amount);
    else P_[m.id]=(P_[m.id]||0)+amount;
  }
  settleMissions();
}
/** Pays out every mission that has reached its goal. The one that takes its place may already be there too (sights add up whether or not a mission is counting them). */
function settleMissions(){
  for(let m;(m=activeMissions().find(x=>misValue(x)>=x.goal));){SAVE.missions.done.push(m.id);SAVE.bank+=m.reward;runMisDone.push(m);save();if(state==='title') toast(`Mission finished! +${m.reward} momos`); else say(`Mission finished: +${m.reward} momos`,{keep:true});Snd.cheer();buzz(40);}
}
const TICK=svgI('<path d="m5 13 4.5 4.5L19 7"/>');
function refreshMissions(){
  refreshPurse();
  $('misList').innerHTML=activeMissions().map(m=>misRow(m,false,true)).join('');
  const old=MISSIONS.filter(m=>misDone(m.id)), more=SAVE.missions.done.filter(id=>/^more\d+$/.test(id)).map(id=>moreMission(+id.slice(4))), all=old.concat(more);
  $('misDone').hidden=!all.length; $('misCount').textContent=`${fmt(all.length)} finished`;
  $('misOld').innerHTML=all.map(m=>`<div class="dn">${TICK}<span>${m.text}</span></div>`).join('');
}
/** The pause screen says where you are, how far the next place is, and what you were working on. */
function refreshPause(){
  const i=stageAt(dist), h=stageInfo(i), nx=stageInfo(legAfter(legAt(dist)).i), left=Math.max(0,Math.round((stageStartD(dist)+TOUR[i].len-dist)/10)*10);
  $('pauseInfo').innerHTML=`<div class="pic" style="background-image:url(assets/places/${h.id}.webp)"><div class="figcap">${escHtml(h.name)}</div></div>
    <div class="txt"><div class="md">${escHtml(nx.name)} is ${fmt(left)} m away. You have run ${fmt(dist-runStart)} m and eaten ${fmt(momos)} momos.</div>
    <div class="h3">Missions</div>${runMisDone.map(m=>misRow(m,true)).join('')}${activeMissions().map(m=>misRow(m)).join('')}</div>`;
}

// --- runner select & wardrobe ---
const RUN_KEYS=Object.keys(RUNNERS);
/** The wardrobe's tabs: which things each one holds. A tab with nothing for this runner isn't shown. */
const W_TABS=[['fit','Outfits'],['top','Jackets'],['legs','Jeans'],['head','Hats'],['feet','Shoes'],['move','Moves'],['more','Extras']], W_MORE=['belt','hand'];
const haveLocal=Object.keys(LOCAL_RUNNERS).length>0;   // some things (the Grey Low-Tops) exist only on this computer
let wTab='top';
const wearPic=(c,local)=>`${local?'local/wear/pics':'assets/wear'}/${c}.webp`;
/** Everything in a tab for one runner: {key, name, price, pic, own, on, trying, put}. */
function wardrobeItems(tab,who){
  const fit=KDCore.outfitOf(SAVE,who), tr=tryOn&&tryOn.runner===who?tryOn:{}, on=KDCore.wearing(SAVE,who,tr.outfit||fit);
  if(tab==='fit'){const W=WARDROBE[who]||{}, ks=Object.keys(W); return ks.length<2?[]:ks.map(k=>({key:'fit:'+k,name:W[k].name,price:W[k].price,pic:wearPic(who+'-'+k),own:KDCore.ownsOutfit(SAVE,who,k),on:(tr.outfit||fit)===k,trying:tr.outfit===k,
    owned:KDCore.outfitKey(who,k),put:()=>{SAVE.outfits[who]=k;},attempt:{runner:who,outfit:k}}));}
  const C=KDCore.CLOTHES, out=Object.keys(C).filter(c=>(tab==='more'?W_MORE.includes(C[c].slot):C[c].slot===tab)&&(!C[c].local||haveLocal)&&KDCore.suits(who,fit,c)).map(c=>{const s=C[c].slot, worn=on[s]===c;
    return {key:c,name:C[c].name,price:C[c].price,pic:wearPic(c,C[c].local),own:SAVE.owned.includes(KDCore.clothesKey(c)),on:tr.wear&&C[tr.wear].slot===s?tr.wear===c:worn,trying:tr.wear===c,owned:KDCore.clothesKey(c),
      put:()=>{const w=SAVE.wear[who]=SAVE.wear[who]||{}; if(w[s]===c&&!tr.wear) delete w[s]; else{w[s]=c; if(C[c].whole) delete w.legs; else if(s==='legs'&&w.top&&C[w.top].whole) delete w.top;}},attempt:{runner:who,wear:c}};});
  if(tab==='top') out.sort((a,b)=>KDCore.FOR_WOMEN.includes(b.key)-KDCore.FOR_WOMEN.includes(a.key));   // the dresses first
  if(tab==='more') for(const k in EXTRAS) out.push({key:'pup:'+k,name:EXTRAS[k].name,price:0,pic:wearPic(k),own:true,on:!!SAVE[k],put:()=>{SAVE[k]=!SAVE[k];}});   // the dogs: an on and off switch each
  return out;
}
/** The row of faces: tap one to run as them. Pictures come from tools/photos.mjs; a runner without one shows their first letter. */
function refreshFaces(){
  const box=$('faces');
  if(!box.children.length){
    box.innerHTML=RUN_KEYS.map(id=>`<button class="face" data-run="${id}" aria-label="${escHtml(RUNNERS[id].name)}"><span>${escHtml(RUNNERS[id].name[0])}</span><img src="${LOCAL_RUNNERS[id]?'local':'assets/faces'}/${id}.webp" alt="" width="60" height="60"></button>`).join('');
    box.querySelectorAll('img').forEach(m=>m.onerror=()=>m.remove());
    box.querySelectorAll('button').forEach(b=>b.onclick=()=>{const i=RUN_KEYS.indexOf(b.dataset.run)-RUN_KEYS.indexOf(SAVE.runner); if(i) cycleRunner(i);});
  }
  for(const b of box.children){const on=b.dataset.run===SAVE.runner; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); if(on) box.scrollLeft=b.offsetLeft-(box.clientWidth-b.offsetWidth)/2;}
}
function refreshSelect(){
  refreshFaces(); refreshPurse();
  const who=SAVE.runner; if($('rName').textContent!==RUNNERS[who].name) $('rName').textContent=RUNNERS[who].name;
  const lists={}; for(const [k] of W_TABS) lists[k]=wardrobeItems(k,who);
  const tabs=W_TABS.filter(([k])=>lists[k].length); if(!lists[wTab].length) wTab=tabs[0][0];
  const T=$('wTabs'), wornIn=k=>k!=='fit'&&lists[k].some(i=>i.on&&i.own);
  T.innerHTML=tabs.map(([k,l])=>`<button class="tab ${k===wTab?'on':''} ${wornIn(k)?'worn':''}" role="tab" aria-selected="${k===wTab}" data-tab="${k}">${k==='top'&&KDCore.FOR_WOMEN.some(c=>lists.top.some(i=>i.key===c))?'Dresses':l}</button>`).join('');
  T.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{if(wTab===b.dataset.tab)return; wTab=b.dataset.tab; Snd.pop(1); refreshSelect(); $('wTiles').scrollLeft=0;});
  const cur=T.querySelector('.tab.on'); if(cur&&T.scrollWidth>T.clientWidth) T.scrollLeft=cur.offsetLeft-(T.clientWidth-cur.offsetWidth)/2;
  // the tiles: what you own goes on and off with a tap; anything else you try on first, and the Buy button appears next to Run
  const box=$('wTiles'), items=lists[wTab], keep=box.scrollLeft;
  box.innerHTML=items.map((i,n)=>`<button class="tile ${i.on?'on':''} ${i.trying?'try':''}" data-n="${n}" aria-pressed="${!!(i.on&&i.own)}" aria-label="${escHtml(i.name)}${i.own?'':`, ${i.price} momos`}"><i class="p" style="background-image:url(${i.pic})"></i><em>${i.own?(i.on?'<b>On</b>':''):`<b>${MOMO_I}${fmt(i.price)}</b>`}</em><span>${i.name}</span></button>`).join('');
  box.scrollLeft=keep;
  box.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{const i=items[b.dataset.n]; Snd.init();
    if(!i.own){tryOn=i.trying?null:i.attempt; Snd.whoosh();} else {i.put(); tryOn=null; save(); Snd.pop(i.on?0:1);}
    rebuildRunner(); refreshSelect(); const again=$('wTiles').querySelector(`[data-n="${b.dataset.n}"]`); if(again) again.focus({preventScroll:true});});
  // trying something on that isn't yours yet: buy it here, or see how many more momos it takes
  const want=[].concat(...W_TABS.map(([k])=>lists[k])).find(i=>i.trying), buy=$('btnBuy'); buy.hidden=!want;
  if(want){const short=want.price-SAVE.bank; buy.disabled=short>0; buy.innerHTML=short>0?`${fmt(short)}${MOMO_I} more to buy`:`Buy for ${fmt(want.price)}${MOMO_I}`;
    buy.onclick=()=>{if(SAVE.bank<want.price)return; SAVE.bank-=want.price; SAVE.owned.push(want.owned); want.put(); tryOn=null; save(); Snd.cheer(); rebuildRunner(); refreshSelect();};}
}
function cycleRunner(dir){tryOn=null;$('wTiles').scrollLeft=0;const i=(RUN_KEYS.indexOf(SAVE.runner)+dir+RUN_KEYS.length*2)%RUN_KEYS.length;SAVE.runner=RUN_KEYS[i];save();rebuildRunner(Math.sign(dir));refreshSelect();Snd.whoosh();
  // the slide-in runs on a fresh element each time: animating #rName itself left it stuck invisible once the screen had been closed and opened again (Chrome keeps its old style)
  if($('rName').animate&&!reducedMotion()){const n=document.createElement('span'); n.style.display='inline-block'; n.textContent=RUNNERS[SAVE.runner].name; $('rName').textContent=''; $('rName').appendChild(n);
    n.animate([{opacity:0,transform:`translateX(${Math.sign(dir)*16}px)`},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});}}
$('rPrev').onclick=()=>cycleRunner(-1); $('rNext').onclick=()=>cycleRunner(1);

// --- settings ---
const VOLUMES=[['volMusic','Music','music'],['volSfx','Sounds','sfx'],['volMaster','Overall volume']];   // slider, label, and the on/off switch it shares a row with
const SETTINGS=[
  ['Playing',[['haptics','Vibration','Buzz on bumps and power-ups (Android phones)'],['shake','Screen shake','The camera shakes when you crash or smash']]],
  ['Display',[['reducedMotion','Reduced motion','No flicker or flashing colours'],['saver','Battery saver','Draws 30 frames a second, less sharply'],['dev','Nepali numbers','Show numbers as ०१२३']]],
];
const toggleBtn=(k,l)=>`<button class="toggle ${SAVE.set[k]?'on':''}" data-set="${k}" role="switch" aria-checked="${!!SAVE.set[k]}" aria-label="${l}"></button>`;
function refreshSettings(){
  const pct=k=>Math.round(SAVE.set[k]*100);
  $('setList').innerHTML='<div class="h3">Sound</div>'+VOLUMES.map(([k,l,sw])=>`<div class="vol${sw&&!SAVE.set[sw]?' off':''}"><label for="r_${k}">${l}</label>${sw?toggleBtn(sw,l):'<span></span>'}<div class="sld"><input type="range" id="r_${k}" data-vol="${k}" min="0" max="100" step="5" value="${pct(k)}" aria-valuetext="${pct(k)}%"><span class="pct">${pct(k)}%</span></div></div>`).join('')
    +SETTINGS.map(([h,list])=>`<div class="h3">${h}</div>`+list.map(([k,l,d])=>`<div class="row"><div><b>${l}</b><div class="sub">${d}</div></div>${toggleBtn(k,l)}</div>`).join('')).join('')
    +`<div class="h3">About</div><div class="row"><div><b>How to play</b><div class="sub">${SAVE.tut?'See the hints again on your next run':'The hints will show on your next run from Thamel'}</div></div><button class="pill" id="tutReset"${SAVE.tut?'':' disabled'}>${SAVE.tut?'Show hints':'Ready'}</button></div>
    <div class="row"><div><b>Credits</b><div class="sub">The people whose 3D models are in the game</div></div><button class="pill" data-go="credits">Open</button></div>`;
  $('setList').querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{const k=b.dataset.set;SAVE.set[k]=!SAVE.set[k];save();Snd.init();Snd.apply();
    if(k==='saver')renderer.setPixelRatio(SAVE.set.saver?1:DPR); if(k==='dev'){for(const x in hudCache)delete hudCache[x];refreshTitle();}
    if(k==='haptics'&&SAVE.set.haptics)buzz(30); b.classList.toggle('on',SAVE.set[k]); b.setAttribute('aria-checked',!!SAVE.set[k]); const v=b.closest('.vol'); if(v) v.classList.toggle('off',!SAVE.set[k]); refreshMuteBtn();});
  $('tutReset').onclick=()=>{SAVE.tut=false;save();refreshSettings();};
  $('setList').querySelectorAll('[data-vol]').forEach(r=>{
    r.oninput=()=>{const k=r.dataset.vol,v=r.value/100;SAVE.set[k]=v;r.setAttribute('aria-valuetext',r.value+'%');r.nextElementSibling.textContent=r.value+'%';Snd.init();Snd.apply();};
    r.onchange=()=>{save();if(r.dataset.vol!=='volMusic')Snd.pop(1);};});
}
function refreshMuteBtn(){$('btnMute').innerHTML=(SAVE.set.music||SAVE.set.sfx)?SOUND_ON:SOUND_OFF;}
$('btnMute').addEventListener('click',e=>{e.stopPropagation();Snd.init();const on=!(SAVE.set.music||SAVE.set.sfx);SAVE.set.music=SAVE.set.sfx=on;save();Snd.apply();refreshMuteBtn();});
$('btnPause').addEventListener('click',e=>{e.stopPropagation();togglePause();});
$('btnPlay').onclick=()=>startAnywhere(); $('btnRunAs').onclick=()=>startAnywhere(); $('btnAgain').onclick=()=>runAgain();
$('mRunner').onclick=()=>{Snd.init();show('select');}; $('mMissions').onclick=()=>{Snd.init();show('missions');}; $('mSettings').onclick=()=>{Snd.init();show('settings');}; $('tGoal').onclick=()=>{Snd.init();show('missions');};
$('btnResume').onclick=()=>togglePause(); $('btnRestart').onclick=()=>runAgain();
$('btnMenu1').onclick=()=>{const lv=mode==='level';toTitle();if(lv)show('map');}; $('btnMenu2').onclick=()=>{const lv=mode==='level';toTitle();if(lv)show('map');};
// easter egg: tap the logo 5 times (or type "resham") for the folk tune
let logoTaps=0,logoT=0,typed='';
function folkEgg(){if(MEL===MEL_FOLK)return;MEL=MEL_FOLK;Snd.init();toast('Resham firiri ♪ Folk tune unlocked');Snd.cheer();}
$('logo').addEventListener('click',()=>{const n=performance.now();if(n-logoT>1200)logoTaps=0;logoT=n;if(++logoTaps>=5)folkEgg();});


