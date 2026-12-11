// Kathmandu Dash: Momo Run — audio. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   14. AUDIO — madal + bansuri loop and Kathmandu street sounds
   ===================================================================== */
const BPM=112;
const LOW=[1,0,0,0,1,0,1,0,1,0,0,0,1,0,0,1], SLAP=[0,0,1,0,0,1,0,1,0,0,1,0,0,1,1,0];
const SCALE=[0,2,4,7,9,12,14,16,19].map(s=>293.66*Math.pow(2,s/12));
function buildMel(phr){const m=new Array(64).fill(null);let s=0;for(const [n,l] of phr){if(n>=0&&s<64)m[s]={f:SCALE[n],l};s+=l;}return m;}
const MEL_MAIN=buildMel([[5,2],[4,1],[5,1],[6,4],[5,2],[4,2],[3,4],[2,2],[3,1],[4,1],[5,2],[3,2],[2,6],[-1,2],[3,2],[4,2],[5,2],[7,2],[6,4],[5,2],[4,2],[5,2],[3,2],[2,2],[1,2],[2,4],[0,2],[-1,2]]);
// easter egg: a folk tune in the spirit of "Resham Firiri" (played from memory, simplified)
const MEL_FOLK=buildMel([[3,2],[3,1],[3,1],[4,2],[3,2],[2,2],[1,2],[2,4],[3,2],[3,1],[3,1],[4,2],[5,2],[4,4],[-1,4],[5,2],[5,1],[5,1],[6,2],[5,2],[4,2],[3,2],[4,4],[3,2],[2,2],[1,2],[2,2],[0,6],[-1,2]]);
let MEL=MEL_MAIN;
// "24 Hour": the Dal Bhat Power track. Original: driving madal at 150 BPM and a bansuri hook in the same scale.
const MEL_DB=buildMel([[5,1],[5,1],[7,1],[5,1],[8,2],[7,1],[5,1],[6,1],[5,1],[3,2],[2,1],[3,1],[5,1],[-1,1],
  [3,1],[3,1],[5,1],[3,1],[2,2],[3,1],[2,1],[1,1],[2,1],[0,2],[1,1],[2,1],[3,1],[-1,1],
  [5,1],[5,1],[7,1],[5,1],[8,2],[7,1],[8,1],[7,1],[5,1],[6,2],[5,1],[3,1],[5,1],[-1,1],
  [6,1],[5,1],[3,1],[5,1],[6,2],[7,2],[5,2],[3,1],[2,1],[0,2],[-1,2]]);
const TRACKS={
  main:{bpm:BPM,low:LOW,slap:SLAP,mel:()=>MEL,tickEvery:2},
  dalbhat:{bpm:150,low:[1,0,1,0,1,0,0,1,1,0,1,0,1,0,1,0],slap:[0,1,0,1,0,1,1,0,0,1,0,1,0,1,1,1],mel:()=>MEL_DB,tickEvery:1},
};
const Snd={
  ctx:null,master:null,mus:null,sfx:null,noise:null,rainG:null,step:0,nextT:0,last:{},track:'main',bpmMul:1,
  /** Switches the music; the new track starts on its next bar. */
  setTrack(name){if(this.track===name)return;this.track=name;this.bpmMul=1;this.step=Math.ceil(this.step/16)*16;},
  init(){
    if(this.ctx){if(this.ctx.state!=='running'&&this.ctx.state!=='closed')this.ctx.resume().catch(()=>{});return;}
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
    try{this.ctx=new AC();}catch(e){this.ctx=null;return;}
    const c=this.ctx; this.master=c.createGain(); this.master.gain.value=0.9;
    const comp=c.createDynamicsCompressor(); this.master.connect(comp); comp.connect(c.destination);
    this.mus=c.createGain(); this.mus.gain.value=SAVE.set.music?0.22:0; this.mus.connect(this.master);
    this.sfx=c.createGain(); this.sfx.gain.value=SAVE.set.sfx?0.75:0; this.sfx.connect(this.master);
    const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0); for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1; this.noise=b;
    // looping rain bed
    const rs=c.createBufferSource(); rs.buffer=b; rs.loop=true; const rf=c.createBiquadFilter(); rf.type='lowpass'; rf.frequency.value=1400;
    this.rainG=c.createGain(); this.rainG.gain.value=0; rs.connect(rf); rf.connect(this.rainG); this.rainG.connect(this.sfx); rs.start();
    try{const u=c.createBufferSource();u.buffer=c.createBuffer(1,1,22050);u.connect(c.destination);u.start(0);}catch(e){/* iOS unlock */}
    if(c.state!=='running') c.resume().catch(()=>{});
    this.nextT=c.currentTime+0.1; setInterval(()=>this.schedule(),25);
  },
  ok(){return !!this.ctx&&this.ctx.state==='running';},
  apply(){if(!this.ctx)return;const n=this.ctx.currentTime;this.mus.gain.setTargetAtTime(SAVE.set.music?this.musLvl:0,n,0.1);this.sfx.gain.setTargetAtTime(SAVE.set.sfx?0.75:0,n,0.05);},
  musLvl:0.22,
  musicLevel(v){this.musLvl=v;if(this.mus&&SAVE.set.music)this.mus.gain.setTargetAtTime(v,this.ctx.currentTime,0.3);},
  setRain(v){if(this.rainG)this.rainG.gain.setTargetAtTime(v*0.12,this.ctx.currentTime,0.3);},
  g(dest){const g=this.ctx.createGain();g.connect(dest||this.sfx);return g;},
  env(g,t,a,pk,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec);},
  osc(type,f,t,dur,dest){const o=this.ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(dest);o.start(t);o.stop(t+dur+0.05);return o;},
  nz(t,dur,dest){const s=this.ctx.createBufferSource();s.buffer=this.noise;s.connect(dest);s.start(t,Math.random()*0.4);s.stop(t+dur);return s;},
  flt(type,f,q,dest){const x=this.ctx.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q||1;x.connect(dest);return x;},
  lfo(target,f,depth,t,dur,type){const l=this.ctx.createOscillator(),lg=this.ctx.createGain();l.type=type||'sine';l.frequency.value=f;lg.gain.value=depth;l.connect(lg);lg.connect(target);l.start(t);l.stop(t+dur);},
  can(name,cd){if(!this.ok())return false;const n=this.ctx.currentTime;if(this.last[name]!==undefined&&n-this.last[name]<cd)return false;this.last[name]=n;return true;},
  now(){return this.ctx.currentTime;},
  schedule(){if(!this.ok())return;const c=this.ctx,sd=60/(TRACKS[this.track].bpm*this.bpmMul)/2;if(this.nextT<c.currentTime-0.25)this.nextT=c.currentTime+0.05;
    while(this.nextT<c.currentTime+0.12){this.playStep(this.step,this.nextT);this.nextT+=sd;this.step++;}},
  playStep(s,t){const tr=TRACKS[this.track],i=s%16,sd=60/(tr.bpm*this.bpmMul)/2;if(tr.low[i])this.dhim(t);if(tr.slap[i])this.ta(t);if(i%tr.tickEvery===tr.tickEvery-1)this.tick(t);
    const m=tr.mel()[s%64];if(m)this.flute(t,m.f,m.l*sd);},
  dhim(t){const g=this.g(this.mus);this.env(g,t,0.004,0.9,0.32);const o=this.osc('sine',150,t,0.4,g);o.frequency.exponentialRampToValueAtTime(52,t+0.22);},
  ta(t){const g=this.g(this.mus);this.env(g,t,0.002,0.45,0.1);this.nz(t,0.14,this.flt('bandpass',1100,1.2,g));const g2=this.g(this.mus);this.env(g2,t,0.002,0.3,0.08);const o=this.osc('triangle',380,t,0.12,g2);o.frequency.exponentialRampToValueAtTime(240,t+0.08);},
  tick(t){const g=this.g(this.mus);this.env(g,t,0.001,0.1,0.035);this.nz(t,0.05,this.flt('highpass',5000,0.7,g));},
  flute(t,f,dur){
    const c=this.ctx,g=this.g(this.mus),pk=0.17,end=t+dur;
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+0.05);g.gain.setValueAtTime(pk,Math.max(t+0.05,end-0.1));g.gain.exponentialRampToValueAtTime(0.0001,end+0.06);
    const o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(f*0.985,t);o.frequency.exponentialRampToValueAtTime(f,t+0.06);o.connect(g);
    const o2=c.createOscillator();o2.type='triangle';o2.frequency.value=f*2;const g2=c.createGain();g2.gain.value=0.1;o2.connect(g2);g2.connect(g);
    const l=c.createOscillator();l.frequency.value=5.3;const lg=c.createGain();lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*0.012,t+Math.min(0.35,dur));l.connect(lg);lg.connect(o.frequency);
    const bg=this.g(this.mus);this.env(bg,t,0.03,0.025,Math.max(0.05,dur-0.03));this.nz(t,Math.min(0.9,dur+0.05),this.flt('bandpass',f*1.5,1,bg));
    [o,o2,l].forEach(x=>{x.start(t);x.stop(end+0.1);});
  },
  // ---- SFX ----
  pop(type){if(!this.can('pop',0.035))return;const t=this.now(),g=this.g();this.env(g,t,0.004,0.28,0.11);const f0=rand(520,660)*(type===3?1.5:type===2?0.8:1);const o=this.osc('sine',f0,t,0.14,g);o.frequency.exponentialRampToValueAtTime(f0*2.3,t+0.07);
    if(type===3){[1,1.5,2].forEach((r,i)=>{const gg=this.g();this.env(gg,t+i*0.07,0.005,0.15,0.25);this.osc('triangle',f0*r,t+i*0.07,0.3,gg);});}},
  honk(){if(!this.can('honk',1.4))return;const t=this.now();for(let k=0;k<2;k++){const tt=t+k*0.27,g=this.g();g.gain.setValueAtTime(0.0001,tt);g.gain.exponentialRampToValueAtTime(0.2,tt+0.02);g.gain.setValueAtTime(0.2,tt+0.17);g.gain.exponentialRampToValueAtTime(0.0001,tt+0.23);
    const f=this.flt('lowpass',1700,1,g);this.osc('square',370,tt,0.24,f);this.osc('square',446,tt,0.24,f);}},
  busTune(){if(!this.can('bustune',3))return;const t=this.now();[659,784,880,784,659,587,659].forEach((f,i)=>{const tt=t+i*0.13,g=this.g();this.env(g,tt,0.01,0.13,0.11);this.osc('square',f,tt,0.12,this.flt('lowpass',2200,1,g));});},
  putter(){if(!this.can('putter',2))return;const t=this.now(),g=this.g();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.18,t+0.1);g.gain.setValueAtTime(0.18,t+1.2);g.gain.exponentialRampToValueAtTime(0.0001,t+1.6);
    const am=this.ctx.createGain();am.gain.value=0.5;am.connect(g);this.lfo(am.gain,11,0.5,t,1.6,'square');this.osc('sawtooth',58,t,1.6,this.flt('lowpass',320,2,am));},
  bikeHorn(){if(!this.can('bike',1.2))return;const t=this.now();for(let k=0;k<3;k++){const tt=t+k*0.15,g=this.g();this.env(g,tt,0.01,0.14,0.09);const f=this.flt('lowpass',2600,1,g);this.osc('square',640,tt,0.1,f);this.osc('square',780,tt,0.1,f);}},
  moo(){if(!this.can('moo',3))return;const t=this.now(),g=this.g();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.3,t+0.15);g.gain.setValueAtTime(0.3,t+0.8);g.gain.exponentialRampToValueAtTime(0.0001,t+1.2);
    const f=this.flt('lowpass',400,5,g);f.frequency.setValueAtTime(350,t);f.frequency.linearRampToValueAtTime(950,t+0.45);f.frequency.linearRampToValueAtTime(420,t+1.1);
    const o=this.osc('sawtooth',165,t,1.2,f);o.frequency.linearRampToValueAtTime(118,t+1.1);this.lfo(o.frequency,6,4,t,1.25);},
  screech(){if(!this.can('screech',0.6))return;const t=this.now();for(let k=0;k<2;k++){const tt=t+k*0.17,g=this.g();this.env(g,tt,0.01,0.13,0.13);const o=this.osc('sawtooth',rand(1400,2000),tt,0.16,this.flt('bandpass',2200,2,g));o.frequency.linearRampToValueAtTime(rand(900,1300),tt+0.14);this.lfo(o.frequency,28,320,tt,0.18,'square');}},
  bell(){if(!this.can('bell',0.2))return;const t=this.now(),b=rand(640,700);[[1,0.3],[2,0.1],[2.76,0.14],[5.4,0.06],[8.93,0.03]].forEach(([r,a])=>{const g=this.g();this.env(g,t,0.003,a,2.4/Math.pow(r,0.35));this.osc('sine',b*r,t,2.6,g);});},
  crash(){if(!this.ok())return;const t=this.now(),g=this.g();this.env(g,t,0.005,0.6,0.45);this.nz(t,0.5,this.flt('lowpass',800,1,g));const g2=this.g();this.env(g2,t,0.005,0.7,0.4);const o=this.osc('sine',150,t,0.45,g2);o.frequency.exponentialRampToValueAtTime(40,t+0.4);},
  thud(){if(!this.can('thud',0.1))return;const t=this.now(),g=this.g();this.env(g,t,0.004,0.45,0.22);const o=this.osc('sine',190,t,0.25,g);o.frequency.exponentialRampToValueAtTime(60,t+0.2);},
  jump(){if(!this.can('jump',0.08))return;const t=this.now(),g=this.g();this.env(g,t,0.01,0.13,0.14);const o=this.osc('triangle',260,t,0.16,g);o.frequency.exponentialRampToValueAtTime(640,t+0.13);},
  slide(){if(!this.can('slide',0.1))return;const t=this.now(),g=this.g();this.env(g,t,0.01,0.2,0.24);const f=this.flt('bandpass',3000,1.2,g);f.frequency.exponentialRampToValueAtTime(500,t+0.25);this.nz(t,0.28,f);},
  whoosh(){if(!this.can('whoosh',0.06))return;const t=this.now(),g=this.g();this.env(g,t,0.01,0.07,0.09);this.nz(t,0.12,this.flt('bandpass',1800,1,g));},
  splash(){if(!this.can('splash',0.15))return;const t=this.now(),g=this.g();this.env(g,t,0.005,0.35,0.35);this.nz(t,0.4,this.flt('bandpass',900,0.8,g));},
  powerDown(){if(!this.ok())return;const t=this.now(),g=this.g();this.env(g,t,0.02,0.18,1.1);const o=this.osc('sawtooth',220,t,1.2,this.flt('lowpass',900,1,g));o.frequency.exponentialRampToValueAtTime(35,t+1.1);},
  cooker(){if(!this.can('cooker',8))return;const t=this.now(),g=this.g();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.07,t+0.5);g.gain.setValueAtTime(0.07,t+1.0);g.gain.exponentialRampToValueAtTime(0.0001,t+1.4);
    const o=this.osc('sine',2050,t,1.45,g);o.frequency.linearRampToValueAtTime(2450,t+1.0);this.lfo(o.frequency,9,25,t,1.45);this.nz(t,1.4,this.flt('bandpass',3200,4,g));},
  shutter(){if(!this.can('shutter',6))return;const t=this.now(),g=this.g();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.12,t+0.05);g.gain.setValueAtTime(0.12,t+0.8);g.gain.exponentialRampToValueAtTime(0.0001,t+1.0);
    const am=this.ctx.createGain();am.gain.value=0.5;am.connect(g);this.lfo(am.gain,22,0.5,t,1.05,'square');this.nz(t,1.05,this.flt('bandpass',1400,3,am));},
  bark(){if(!this.can('bark',0.45))return;const t=this.now();for(let k=0;k<2;k++){const tt=t+k*0.18,g=this.g();this.env(g,tt,0.005,0.3,0.1);const o=this.osc('sawtooth',rand(380,440),tt,0.12,this.flt('bandpass',900,1.5,g));o.frequency.exponentialRampToValueAtTime(220,tt+0.1);}},
  whistle(){if(!this.can('whistle',0.8))return;const t=this.now();for(let k=0;k<2;k++){const tt=t+k*0.32,g=this.g();this.env(g,tt,0.01,0.12,0.22);const o=this.osc('sine',2900,tt,0.25,g);this.lfo(o.frequency,32,120,tt,0.26);}},
  conductor(){if(!this.can('cond',2.5))return;const t=this.now();[[230,0],[270,0.17],[210,0.34],[230,0.62],[270,0.79],[210,0.96]].forEach(([f,dt])=>{const tt=t+dt,g=this.g();this.env(g,tt,0.01,0.22,0.13);
    const fl=this.flt('bandpass',900,3,g);fl.frequency.linearRampToValueAtTime(1300,tt+0.12);const o=this.osc('sawtooth',f,tt,0.15,fl);o.frequency.linearRampToValueAtTime(f*0.9,tt+0.14);});},
  cough(){if(!this.can('cough',2.5))return;const t=this.now();for(let k=0;k<2;k++){const tt=t+k*0.22,g=this.g();this.env(g,tt,0.005,0.22,0.12);this.nz(tt,0.15,this.flt('bandpass',650,1.2,g));}},
  flutter(){if(!this.can('flutter',1))return;const t=this.now(),g=this.g();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.15,t+0.05);g.gain.exponentialRampToValueAtTime(0.0001,t+0.7);
    const am=this.ctx.createGain();am.gain.value=0.5;am.connect(g);this.lfo(am.gain,18,0.5,t,0.75,'square');this.nz(t,0.75,this.flt('bandpass',2400,0.8,am));},
  drum(){if(!this.can('drum',3))return;const t=this.now();for(let k=0;k<6;k++){const tt=t+k*0.16,g=this.g();this.env(g,tt,0.004,0.5,0.25);const o=this.osc('sine',k%2?90:120,tt,0.3,g);o.frequency.exponentialRampToValueAtTime(50,tt+0.2);}},
  hulk(){if(!this.can('hulk',0.12))return;const t=this.now(),g=this.g();this.env(g,t,0.004,0.8,0.5);const o=this.osc('sine',110,t,0.55,g);o.frequency.exponentialRampToValueAtTime(32,t+0.45);
    const g2=this.g();this.env(g2,t,0.003,0.5,0.3);this.nz(t,0.35,this.flt('lowpass',500,1,g2));},
  oneUp(){if(!this.can('oneup',0.5))return;const t=this.now();[392,494,587,784,988,1175].forEach((f,i)=>{const g=this.g();this.env(g,t+i*0.07,0.005,0.16,0.12);this.osc('square',f,t+i*0.07,0.14,this.flt('lowpass',3000,1,g));});},
  chant(){if(!this.can('chant',1))return;const t=this.now();for(let k=0;k<3;k++){const tt=t+k*0.32;
    for(let v=0;v<4;v++){const g=this.g();this.env(g,tt+rand(0,0.03),0.03,0.05,0.2);const o=this.osc('sawtooth',rand(170,260),tt,0.26,this.flt('bandpass',rand(650,900),4,g));o.frequency.linearRampToValueAtTime(rand(140,200),tt+0.22);}
    const g3=this.g();this.env(g3,tt,0.02,0.04,0.18);this.nz(tt,0.22,this.flt('bandpass',1200,1,g3));}},
  warn(){if(!this.can('warn',0.3))return;const t=this.now();for(const [f,dt] of [[1320,0],[1760,0.09]]){const g=this.g();this.env(g,t+dt,0.004,0.14,0.08);this.osc('square',f,t+dt,0.1,this.flt('lowpass',4000,1,g));}},
  smash(m){if(!this.can('smash',0.04))return;const t=this.now(),f=330*Math.pow(1.12,Math.min(m,8)),g=this.g();this.env(g,t,0.003,0.3,0.16);
    const o=this.osc('square',f,t,0.18,this.flt('lowpass',2600,1,g));o.frequency.exponentialRampToValueAtTime(f*2,t+0.08);this.hulk();},
  /** Blackout cue: a short sound panned to the obstacle's lane; low = change lanes, high = jump, falling = slide. */
  cue(lane,pass){if(!this.ok())return;const t=this.now(),g=this.g(),pan=this.ctx.createStereoPanner?this.ctx.createStereoPanner():null;
    if(pan){pan.pan.value=(lane-1)*0.8;g.disconnect();g.connect(pan);pan.connect(this.sfx);}
    this.env(g,t,0.004,0.22,0.12);const o=this.osc(pass==='block'?'square':'sine',pass==='block'?220:pass==='slide'?700:900,t,0.16,this.flt('lowpass',2400,1,g));
    if(pass==='slide')o.frequency.exponentialRampToValueAtTime(330,t+0.14);},
  rev(){if(!this.can('rev',0.4))return;const t=this.now(),g=this.g();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.22,t+0.1);g.gain.exponentialRampToValueAtTime(0.0001,t+0.7);
    const o=this.osc('sawtooth',60,t,0.72,this.flt('lowpass',420,2,g));o.frequency.exponentialRampToValueAtTime(150,t+0.6);},
  boing(){if(!this.can('boing',0.15))return;const t=this.now(),g=this.g();this.env(g,t,0.005,0.3,0.35);const o=this.osc('sine',180,t,0.4,g);
    o.frequency.exponentialRampToValueAtTime(640,t+0.12);o.frequency.exponentialRampToValueAtTime(420,t+0.36);this.lfo(o.frequency,18,40,t,0.4);},
  cheer(){if(!this.can('cheer',1))return;const t=this.now();[523,659,784,1046].forEach((f,i)=>{const g=this.g();this.env(g,t+i*0.08,0.01,0.12,0.3);this.osc('triangle',f,t+i*0.08,0.35,g);});},
};
