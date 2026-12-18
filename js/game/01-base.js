// Kathmandu Dash: Momo Run — base. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/** Colour as real (linear) light, drawn through filmic tone mapping, so colours stay rich and light falls off naturally.
 *  Every hex colour the game sets is read as sRGB and stored linear; getHex() gives sRGB back, so code that reads a colour
 *  and sets it again round-trips cleanly. Must run before any THREE.Color is made. ?debug&tone=old shows the old look. */
const LINEAR=!(/[?&]debug\b/.test(location.search)&&/[?&]tone=old/.test(location.search));
if(LINEAR){const C=THREE.Color.prototype,sh=C.setHex,gh=C.getHex,ss=C.setStyle;
  C.setHex=function(h){sh.call(this,h);return this.convertSRGBToLinear();};
  C.setStyle=function(s){ss.call(this,s);return this.convertSRGBToLinear();};
  C.getHex=function(){return gh.call(this.clone().convertLinearToSRGB());};}
/* =====================================================================
   0. UTILITIES & SAVE DATA
   ===================================================================== */
const rand=(a,b)=>a+Math.random()*(b-a);
const randi=(a,b)=>Math.floor(rand(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v, smooth=v=>v*v*(3-2*v);
const lerp=(a,b,t)=>a+(b-a)*t;
const damp=(k,dt)=>1-Math.exp(-k*dt);
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function weighted(obj){let s=0;for(const k in obj)s+=Math.max(0,obj[k]);let r=Math.random()*s;for(const k in obj){r-=Math.max(0,obj[k]);if(r<=0&&obj[k]>0)return k;}return Object.keys(obj)[0];}
const Store={
  get(k,d){try{const v=localStorage.getItem(k);return v===null?d:v;}catch(e){return d;}},
  set(k,v){try{localStorage.setItem(k,String(v));return true;}catch(e){return false;}}   // false: storage full or blocked
};
// Save data: defaults and v2 → v3 migration live in js/core/save.js (tested in tests/core.test.mjs).
const LOAD_INFO={}, SAVE=KDCore.loadSave(Store,LOAD_INFO);
if(!SAVE.owned.includes('pet')){SAVE.owned.push('pet'); SAVE.pet=true;}   // Puffy follows everyone, free (owner's call, 15 Dec 2026); switch him off on the runner screen
let saveWarned=false;
/** Saves, and tells the player once if the browser refuses (storage full, private mode limits). */
const save=()=>{const ok=KDCore.writeSave(Store,SAVE); if(!ok&&!saveWarned&&typeof toast==='function'){saveWarned=true;toast('Your phone storage is full, so progress may not be saved.');} return ok;};
const DEV_DIGITS='०१२३४५६७८९';
if(!SAVE.sights) SAVE.sights=[];   // a phone still holding the last release's save module doesn't know about sights
const fmt=n=>{const s=String(Math.max(0,Math.floor(n))).replace(/(\d)(?=(\d\d)+\d$)/g,'$1,');   // grouped the way Nepal writes them: 48,210 and 1,00,000
  return SAVE.set.dev?s.replace(/[0-9]/g,d=>DEV_DIGITS[d]):s;};
// phone vibration: only on touch screens, and only once the player has interacted (browsers block it otherwise)
const COARSE=window.matchMedia&&matchMedia('(pointer: coarse)').matches;
const buzz=p=>{if(!SAVE.set.haptics||!COARSE||!navigator.vibrate)return;if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;try{navigator.vibrate(p);}catch(e){/* not supported */}};

/* =====================================================================
   1. CONFIG
   ===================================================================== */
const LANE_W=2.2, LANES=[-LANE_W,0,LANE_W];
const TILE_LEN=21.6, N_TILES=8;
const SLOTS_PER_SIDE=22;
const SPAWN_AHEAD=150;
const GRAVITY=28, JUMP_V=9.4;
const BASE_SPEED=14, MAX_SPEED=34;
const DAY_LEN=200;
const STAND_H=1.6, SLIDE_H=0.7, KITE_Y=3.8;   // KITE_Y: how high a Kite Flight carries you, over the roofs of the traffic
// jump tuning (js/core/physics.js): 0.1 s coyote time, hold the jump key to rise higher (tap = 1.58 m, hold ≈ 2 m)
const JUMPCFG=Object.assign({},KDCore.JUMP,{gravity:GRAVITY,jumpV:JUMP_V,coyote:0.1,holdGravity:0.79});
const LANE_TIME=0.16;            // seconds for a lane change (ease-out)
const reducedMotion=()=>SAVE.set.reducedMotion;
const DEBUG=/[?&]debug\b/.test(location.search);                              // ?debug shows FPS & draw calls

// The look of each part of the city. The order you run through them is TOUR, below.
/** Festivals whose look is built. The calendar (js/core/festivals.js) may name others; they wait until built. */
const FEST_KINDS=['dashain','tihar','indra','shivaratri','losar','newyear'];   // no Holi now and then: its paint splats covered the road (removed 18 Dec 2026, owner's call)
/** ?debug&date=2027-03-21 plays as if it were that day. */
const FEST_DAY=DEBUG&&(location.search.match(/[?&]date=(\d{4})-(\d\d)-(\d\d)/)||0);
const festDate=()=>FEST_DAY?new Date(+FEST_DAY[1],FEST_DAY[2]-1,+FEST_DAY[3]):new Date();
function seasonFest(){const f=KDCore.festivalOn(festDate()); return f&&FEST_KINDS.includes(f)?f:null;}
/** The Bikram Sambat year a New Year banner wishes for: it starts in mid-April, so from April on it is the coming one. */
function bsYear(){const d=festDate(); return d.getFullYear()+(d.getMonth()>=3?57:56);}
const devaDigits=s=>String(s).replace(/\d/g,c=>'०१२३४५६७८९'[c]);
const ZONES=[
  {key:'thamel',name:'Thamel',sub:'Backpacker alleys & tangled wires',len:700,tint:0xffffff,road:0,roadTint:0xffffff,sw:0xffffff},
  {key:'asan',name:'Asan Bazaar',sub:'Spices, brass pots & crowds',len:650,tint:0xffc080,road:1,roadTint:0xffffff,sw:0xf0d8c0},
  {key:'newroad',name:'New Road & Ratna Park',sub:'Shops, buses, glorious chaos',len:650,tint:0xf2f2ff,road:0,roadTint:0xd0d0d0,sw:0xdedede},
  {key:'basantapur',name:'Basantapur Durbar Square',sub:'Pagodas & pigeons',len:650,tint:0xffd8b0,road:2,roadTint:0xffffff,sw:0xe6dccb,pigeons:true},
  {key:'patan',name:'Patan Durbar Square',sub:'Stone temples of Lalitpur',len:650,tint:0xffe2c4,road:5,roadTint:0xffffff,sw:0xe2d2bc,pigeons:true},
  {key:'pashupati',name:'Pashupatinath Ghats',sub:'Evening aarti by the Bagmati',len:600,tint:0xffb8a0,road:2,roadTint:0xd0c4b2,sw:0xd8cab6,dusk:true},
  {key:'boudha',name:'Boudhanath',sub:'Circle the great stupa',len:700,tint:0xe0ecff,road:3,roadTint:0xffffff,sw:0xf6f4f0,pigeons:true},   // the pigeons round the stupa
  {key:'swayambhu',name:'Swayambhu Stairs',sub:'365 steps to the top',len:650,tint:0xdcffd4,road:4,roadTint:0xffffff,sw:0xc8c4b8,uphill:true},
  {key:'ring',name:'Ring Road',sub:'Dust, horns and momos',len:450,tint:0xffd9a0,road:6,roadTint:0xffffff,sw:0xd8c8a8,bonus:true},
  // Raniban (owner's guide, 14 Dec 2026): the hill road from the Ring Road up to the Nagarjun forest. uphill: how steep the road looks (0-1).
  {key:'raniban',name:'Raniban',sub:'The hill road to the Queen\'s Forest',len:540,tint:0xf4fff0,road:7,roadTint:0xd8d2c8,sw:0xc8bca6,uphill:0.6},
  {key:'nagarjun',name:'Tin Dhara',sub:'Stone spouts at the forest edge',len:240,tint:0xdcf4d8,road:6,roadTint:0xe0d6c0,sw:0x8f7f60,uphill:1},
];
const Z={}; ZONES.forEach((z,i)=>{Z[z.key]=i;});
// A run is one continuous tour of the city: every stage is a place (a zone's look) and most have their own mechanic (lv: an
// id in LEVELS, 17b-levels.js). The order is new every run (KDCore.planRound): tod is the hour a place has in this list, and
// the same hours are dealt out in running order, so the day still goes from morning to night. like: places that resemble each
// other and should not follow one another; hard: not straight after the start. Thamel at night closes the round; then it is dawn again.
const TOUR=[
  {id:'start',zone:'thamel',len:650,tod:0.13},
  {id:'asan',zone:'asan',lv:'asan',len:750,tod:0.2,like:['old']},
  {id:'putali',zone:'newroad',lv:'putali',len:750,tod:0.28},
  {id:'bandh',zone:'newroad',lv:'bandh',len:800,tod:0.31},
  {id:'basantapur',zone:'basantapur',len:650,tod:0.34,like:['square']},
  {id:'patan',zone:'patan',lv:'patan',len:800,tod:0.4,like:['square','old'],foot:{zone:'newroad',len:66}},   // over the Bagmati first
  {id:'kalanki',zone:'ring',lv:'kalanki',len:800,tod:0.46,hard:true,like:['ring']},
  {id:'swayambhu',zone:'swayambhu',lv:'swayambhu',len:1000,tod:0.54,like:['hill'],foot:{zone:'newroad',len:400}},   // the busy road at the foot of the hill, then the stairs
  {id:'raniban',zone:'raniban',lv:'raniban',len:1120,tod:0.57,like:['hill','ring'],foot:{zone:'ring',len:240},top:{zone:'nagarjun',len:240}},   // Dhungedhara Chowk on the Ring Road, the climb, then Tin Dhara and the forest edge
  {id:'pashupati',zone:'pashupati',len:600,tod:0.625},
  {id:'dharahara',zone:'newroad',lv:'dharahara',len:800,tod:0.665},
  {id:'samakhusi',zone:'thamel',lv:'samakhusi',len:750,tod:0.7,hard:true},
  {id:'boudha',zone:'boudha',len:700,tod:0.76},
  {id:'thamel',zone:'thamel',lv:'thamel',len:800,tod:0.82},
];
const LAP=TOUR.reduce((n,s)=>n+s.len,0);   // one round of the whole city
let dist=0, zoneOrigin=0;
/** This run's way: one leg per place, {i (index in TOUR), start, end (m since zoneOrigin), tod, sky, round, qs}. More is planned as you near its end. */
const ROUTE=[]; let legC=0, lastSecond='';
const SKIES=['clear','clear','clear','haze','cloud'];
function addRound(first,classic){
  const n=ROUTE.length, round=n?ROUTE[n-1].round+1:0;
  for(const q of KDCore.planRound(TOUR,{first,classic,avoid:round?'':lastSecond})){const at=ROUTE.length?ROUTE[ROUTE.length-1].end:0; ROUTE.push({n:ROUTE.length,i:q.i,start:at,end:at+TOUR[q.i].len,tod:q.tod,sky:classic?'clear':pick(SKIES),round,qs:null});}
  if(!round&&!classic&&ROUTE[1]) lastSecond=TOUR[ROUTE[1].i].id;
}
function planRun(first,classic){ROUTE.length=0; legC=0; addRound(TOUR[first||0].id,classic);}
planRun(0,true);
let levelZone=-1;   // ≥0 pins the whole run to one zone (unused by the tour; kept for tests and debugging)
/** The leg of this run's way that the road is on at distance d (before the start: the first). */
function legAt(d){const r=d-zoneOrigin; while(r>=ROUTE[ROUTE.length-1].end) addRound(); let q=ROUTE[legC]; if(q&&r>=q.start&&r<q.end) return q; let k=0; while(r>=ROUTE[k].end) k++; legC=k; return ROUTE[k];}
/** The leg that comes after it. */
function legAfter(q){while(q.n+1>=ROUTE.length) addRound(); return ROUTE[q.n+1];}
/** Which place (index in TOUR) the road is in at distance d. */
const stageAt=d=>legAt(d).i;
/** Where the stage that contains d begins. */
const stageStartD=d=>zoneOrigin+legAt(d).start;
/** The first leg through place i (for jumping about: ?debug, the tests). */
function legOf(i){for(let n=0;n<3;n++){const q=ROUTE.find(q=>q.i===i); if(q) return q; addRound();} return ROUTE[0];}
/** True on the stretch of road before a stage's own place begins (TOUR foot: the road at the foot of Swayambhu's hill). */
function atFoot(d){const S=TOUR[stageAt(d)]; return !!S.foot&&d-stageStartD(d)<S.foot.len;}
/** True on the last stretch of a stage that ends somewhere else (TOUR top: Raniban's forest edge at Tin Dhara). */
function atTop(d){const S=TOUR[stageAt(d)]; return !!S.top&&d-stageStartD(d)>=S.len-S.top.len;}
function zoneAt(d){if(levelZone>=0)return levelZone;const S=TOUR[stageAt(d)];return Z[atFoot(d)?S.foot.zone:atTop(d)?S.top.zone:S.zone];}
