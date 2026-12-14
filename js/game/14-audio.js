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
const NO_MEL=[];
// Om Mani Padme Hum, twice a bar of 16 half-beats: [syllable, half-beats, onset, vowel F1 & F2, nasal tail]
const MANI=[['om',2,'',450,800,true],['ma',1,'m',700,1150,false],['ni',1,'n',300,2100,false],['pe',1,'p',450,1800,false],['me',1,'m',420,1900,false],['hum',2,'h',330,850,true]];
const TRACKS={
  main:{bpm:BPM,low:LOW,slap:SLAP,mel:()=>MEL,tickEvery:2},
  dalbhat:{bpm:150,low:[1,0,1,0,1,0,0,1,1,0,1,0,1,0,1,0],slap:[0,1,0,1,0,1,1,0,0,1,0,1,0,1,1,1],mel:()=>MEL_DB,tickEvery:1},
  // the prayer wheel: a low monks' chant of Om Mani Padme Hum over a drone, a slow drum and a singing bowl (synthesised, no recording)
  mani:{bpm:84,low:[1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0],slap:new Array(16).fill(0),mel:()=>NO_MEL,tickEvery:99,drone:98,bell:true,chant:true},
};
const Snd={
  ctx:null,master:null,mus:null,sfx:null,noise:null,rainG:null,step:0,nextT:0,last:{},track:'main',base:'main',bpmMul:1,
  /** Switches the music; the new track starts on its next bar. */
  setTrack(name){if(this.track===name)return;this.track=name;this.bpmMul=1;this.step=Math.ceil(this.step/16)*16;},
  init(){
    if(this.ctx){if(this.ctx.state!=='running'&&this.ctx.state!=='closed')this.ctx.resume().catch(()=>{});return;}
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
    try{this.ctx=new AC();}catch(e){this.ctx=null;return;}
    const c=this.ctx; this.master=c.createGain(); this.master.gain.value=SAVE.set.volMaster;
    // master limiter: nothing (stacked horns, smashes, music) can clip, whatever the volume sliders say
    const comp=c.createDynamicsCompressor(); comp.threshold.value=-8; comp.knee.value=2; comp.ratio.value=20; comp.attack.value=0.003; comp.release.value=0.2;
    this.master.connect(comp); comp.connect(c.destination);
    this.mus=c.createGain(); this.mus.gain.value=SAVE.set.music?this.musLvl*this.mv():0; this.mus.connect(this.master);
    this.sfx=c.createGain(); this.sfx.gain.value=SAVE.set.sfx?this.sv():0; this.sfx.connect(this.master);
    this.initAmb();
    const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0); for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1; this.noise=b;
    // looping rain bed
    const rs=c.createBufferSource(); rs.buffer=b; rs.loop=true; const rf=c.createBiquadFilter(); rf.type='lowpass'; rf.frequency.value=1400;
    this.rainG=c.createGain(); this.rainG.gain.value=0; rs.connect(rf); rf.connect(this.rainG); this.rainG.connect(this.sfx); rs.start();
    try{const u=c.createBufferSource();u.buffer=c.createBuffer(1,1,22050);u.connect(c.destination);u.start(0);}catch(e){/* iOS unlock */}
    if(c.state!=='running') c.resume().catch(()=>{});
    this.nextT=c.currentTime+0.1; setInterval(()=>this.schedule(),25);
  },
  ok(){return !!this.ctx&&this.ctx.state==='running';},
  mv(){return SAVE.set.volMusic/0.7;}, sv(){return 0.75*SAVE.set.volSfx/0.9;},   // the slider defaults (70%, 90%) match the old fixed mix
  apply(){if(!this.ctx)return;const n=this.ctx.currentTime;this.master.gain.setTargetAtTime(SAVE.set.volMaster,n,0.05);
    this.mus.gain.setTargetAtTime(SAVE.set.music?this.musLvl*this.mv():0,n,0.1);this.sfx.gain.setTargetAtTime(SAVE.set.sfx?this.sv():0,n,0.05);},
  musLvl:0.22,
  musicLevel(v){this.musLvl=v;if(this.mus&&SAVE.set.music)this.mus.gain.setTargetAtTime(v*this.mv(),this.ctx.currentTime,0.3);},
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
    if(tr.drone&&i===0)this.drone(t,tr.drone,sd*16);
    if(tr.bell&&s%64===0)this.templeBell(t);
    if(tr.chant){let at=0;for(const syl of MANI){if(at===s%8){this.voice(t,syl,syl[1]*sd);break;}at+=syl[1];}}
    const m=tr.mel()[s%64];if(m)this.flute(t,m.f,m.l*sd);},
  /** One chanted syllable in a deep monk's voice: two buzzing oscillators through the vowel's two formants, a short
   *  consonant at the start (m/n hum, p puff, h breath) and, for Om and Hum, a long closing hum. */
  voice(t,[,,on,f1,f2,hum],dur){
    const f=98, vEnd=hum?t+dur*0.5:t+dur*0.92;
    const vg=this.g(this.mus); vg.gain.setValueAtTime(0.0001,t); vg.gain.exponentialRampToValueAtTime(0.09,t+(on==='m'||on==='n'?0.09:0.04)); vg.gain.setValueAtTime(0.09,vEnd-0.05); vg.gain.exponentialRampToValueAtTime(0.0001,vEnd+0.08);
    const a=this.flt('bandpass',f1,6,vg), b=this.flt('bandpass',f2,9,vg), b2=this.ctx.createGain(); b2.gain.value=0.5; b2.connect(b);
    for(const d of [1,1.006]){const o=this.osc('sawtooth',f*d,t,dur+0.1,a); o.connect(b2); if(hum) o.frequency.setValueAtTime(f*d,vEnd); o.frequency.linearRampToValueAtTime(f*d*(hum?0.97:1),t+dur);}
    if(on==='m'||on==='n'||hum){const ng=this.g(this.mus), s0=hum?vEnd-0.06:t, s1=hum?t+dur:t+0.1;   // the nasal hum
      ng.gain.setValueAtTime(0.0001,s0); ng.gain.exponentialRampToValueAtTime(0.11,s0+0.06); ng.gain.setValueAtTime(0.11,Math.max(s0+0.06,s1-0.12)); ng.gain.exponentialRampToValueAtTime(0.0001,s1+0.05);
      this.osc('sawtooth',f*(hum?0.97:1),s0,s1-s0+0.1,this.flt('lowpass',320,0.8,ng));}
    if(on==='p'||on==='h'){const pg=this.g(this.mus); this.env(pg,t,0.004,on==='p'?0.05:0.03,on==='p'?0.04:0.1); this.nz(t,0.12,this.flt('bandpass',on==='p'?900:1600,1,pg));}
  },
  /** Tanpura-style drone under a level's track: the root and fifth, swelling once a bar. */
  drone(t,f,dur){for(const [r,a] of [[0.5,0.05],[0.75,0.03],[1,0.025]]){const g=this.g(this.mus);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(a,t+dur*0.3);g.gain.exponentialRampToValueAtTime(0.0001,t+dur*1.02);
    const o=this.osc('triangle',f*r,t,dur*1.05,this.flt('lowpass',900,0.7,g));this.lfo(o.frequency,0.3,0.6,t,dur*1.05);}},
  templeBell(t){const b=rand(520,560);[[1,0.06],[2.76,0.03],[5.4,0.012]].forEach(([r,a])=>{const g=this.g(this.mus);this.env(g,t,0.004,a,3/Math.pow(r,0.35));this.osc('sine',b*r,t,3.2,g);});},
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
  /** A horn somewhere down the street: quieter and duller than one right beside you, each a different pitch and length. */
  farHonk(){if(!this.can('farhonk',0.35))return;const t=this.now(),p=rand(0.8,1.35),n=Math.random()<0.4?1:randi(2,3),len=Math.random()<0.25?0.5:0.14,v=rand(0.04,0.08);
    for(let k=0;k<n;k++){const tt=t+k*(len+0.08),g=this.g();g.gain.setValueAtTime(0.0001,tt);g.gain.exponentialRampToValueAtTime(v,tt+0.02);g.gain.setValueAtTime(v,tt+len-0.04);g.gain.exponentialRampToValueAtTime(0.0001,tt+len);
      const f=this.flt('lowpass',900,1,g);this.osc('square',370*p,tt,len,f);this.osc('square',446*p,tt,len,f);}},
  busTune(){if(!this.can('bustune',3))return;const t=this.now();[659,784,880,784,659,587,659].forEach((f,i)=>{const tt=t+i*0.13,g=this.g();this.env(g,tt,0.01,0.13,0.11);this.osc('square',f,tt,0.12,this.flt('lowpass',2200,1,g));});},
  putter(){if(!this.can('putter',2))return;const t=this.now(),g=this.g();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.18,t+0.1);g.gain.setValueAtTime(0.18,t+1.2);g.gain.exponentialRampToValueAtTime(0.0001,t+1.6);
    const am=this.ctx.createGain();am.gain.value=0.5;am.connect(g);this.lfo(am.gain,11,0.5,t,1.6,'square');this.osc('sawtooth',58,t,1.6,this.flt('lowpass',320,2,am));},
  bikeHorn(){if(!this.can('bike',1.2))return;const t=this.now();for(let k=0;k<3;k++){const tt=t+k*0.15,g=this.g();this.env(g,tt,0.01,0.14,0.09);const f=this.flt('lowpass',2600,1,g);this.osc('square',640,tt,0.1,f);this.osc('square',780,tt,0.1,f);}},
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
  hiccup(){if(!this.can('hiccup',1.5))return;const t=this.now();for(let i=0;i<2;i++){const s=t+i*0.55,g=this.g();this.env(g,s,0.005,0.12,0.1);const o=this.osc('triangle',260,s,0.12,this.flt('lowpass',1400,1,g));o.frequency.setValueAtTime(260,s);o.frequency.exponentialRampToValueAtTime(520,s+0.05);}},
  stamp(){if(!this.can('stamp',0.4))return;const t=this.now(),g=this.g();this.env(g,t,0.002,0.25,0.12);this.nz(t,0.14,this.flt('lowpass',380,1,g));},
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
  /** The Lucky Chit's reel ticking past each picture. */
  reel(){if(!this.can('reel',0.055))return;const t=this.now(),g=this.g();this.env(g,t,0.002,0.05,0.03);this.osc('square',1500+Math.random()*300,t,0.04,this.flt('lowpass',3500,1,g));},
  /** A madal roll under the spinning reel: slaps speeding up from 9 to 22 a second, the bass swelling, over dur seconds. */
  roll(dur){if(!this.can('roll',0.5))return;const t0=this.now();let t=0,i=0;
    while(t<dur){const k=t/dur,tt=t0+t;const g=this.g();this.env(g,tt,0.002,0.12+0.2*k,0.06);this.nz(tt,0.08,this.flt('bandpass',i%2?1300:900,1.4,g));
      if(i%4===0){const g2=this.g();this.env(g2,tt,0.004,0.25+0.35*k,0.2);const o=this.osc('sine',140,tt,0.25,g2);o.frequency.exponentialRampToValueAtTime(60,tt+0.18);}
      t+=1/(9+13*k*k);i++;}},
  /** A window of the reel clunking to a stop. */
  thunk(){if(!this.can('thunk',0.08))return;const t=this.now(),g=this.g();this.env(g,t,0.003,0.5,0.14);const o=this.osc('triangle',300,t,0.16,g);o.frequency.exponentialRampToValueAtTime(140,t+0.1);
    const g2=this.g();this.env(g2,t,0.002,0.25,0.05);this.nz(t,0.06,this.flt('bandpass',1800,1,g2));},
  /** The prize: a jhyali (cymbal) crash and the temple bell; louder and with a rising flourish for the jackpot. */
  win(big){const t=this.now(),g=this.g();this.env(g,t,0.003,big?0.4:0.26,big?1.4:0.9);this.nz(t,big?1.5:1,this.flt('highpass',5200,0.7,g));
    const g2=this.g();this.env(g2,t,0.002,0.2,0.25);this.nz(t,0.3,this.flt('bandpass',3200,2,g2));this.last.bell=-9;this.bell();
    if(big)[587,740,880,1175].forEach((f,i)=>{const g3=this.g();this.env(g3,t+0.08+i*0.09,0.005,0.13,0.3);this.osc('triangle',f,t+0.08+i*0.09,0.35,g3);});},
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

/* ----- Per-level music: original tunes in a different raga scale and tempo for each place -----
   The melodies are generated once from a fixed seed (so they never change between visits) with simple rules:
   mostly stepwise motion, phrases of 16 steps in the form A A' B A'', each phrase ending on a long note. */
const RAGA={bhairavi:[0,1,3,5,7,8,10,12,13],bhairav:[0,1,4,5,7,8,11,12,13],kafi:[0,2,3,5,7,9,10,12,14],bilawal:[0,2,4,5,7,9,11,12,14],
  yaman:[0,2,4,6,7,9,11,12,14],desh:[0,2,5,7,9,10,12,14,17],bhupali:[0,2,4,7,9,12,14,16,19],malkauns:[0,3,5,8,10,12,15,17,20]};
function genMel(seed,raga,root,busy){
  const R=KDCore.makeRand(KDCore.mulberry32(seed)),sc=RAGA[raga].map(s=>root*Math.pow(2,s/12)),m=new Array(64).fill(null);
  const phrase=(start,deg0)=>{const out=[];let d=deg0,s=0;while(s<16){const l=s>=12?16-s:R.r()<busy?1:R.r()<0.75?2:4;const len=Math.min(l,16-s);
      out.push([d,len]);s+=len;d=Math.min(8,Math.max(0,d+R.pick([-2,-1,-1,1,1,2,0])));}
    out[out.length-1][0]=start===48?0:R.pick([2,3,4]);return out;};
  const A=phrase(0,R.randi(3,5)),B=phrase(32,R.randi(5,7)),A2=A.map(([d,l],i)=>[i===A.length-1?R.pick([4,5]):d,l]),A3=A.map(([d,l],i)=>[i===A.length-1?0:d,l]);
  let s=0;for(const ph of [A,A2,B,A3]){let t=0;for(const [d,l] of ph){if(R.r()<0.08&&t>0){t+=l;continue;}m[s+t]={f:sc[d],l};t+=l;}s+=16;}
  return m;
}
const BEATS={
  dadra:{low:[1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0],slap:[0,0,1,0,1,0,0,0,1,0,0,0,1,0,1,0]},
  keherwa:{low:[1,0,0,0,1,0,1,0,1,0,0,0,1,0,0,1],slap:[0,0,1,0,0,1,0,1,0,0,1,0,0,1,1,0]},
  jhyaure:{low:[1,0,0,1,0,0,1,0,1,0,0,1,0,0,1,0],slap:[0,1,1,0,1,1,0,1,0,1,1,0,1,1,0,1]},
  march:{low:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,1,0],slap:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,1]},
  slow:{low:[1,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0],slap:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0]},
};
const LEVEL_MUSIC={
  thamel:{bpm:118,beat:'keherwa',raga:'bhairavi',root:277.18,seed:11,busy:0.35},
  asan:{bpm:122,beat:'jhyaure',raga:'bhairav',root:293.66,seed:23,busy:0.45},
  putali:{bpm:126,beat:'keherwa',raga:'kafi',root:311.13,seed:37,busy:0.5},
  kalanki:{bpm:134,beat:'march',raga:'bilawal',root:293.66,seed:41,busy:0.55},
  patan:{bpm:100,beat:'dadra',raga:'yaman',root:261.63,seed:53,busy:0.25,bell:true},
  dharahara:{bpm:116,beat:'jhyaure',raga:'desh',root:293.66,seed:67,busy:0.4},
  samakhusi:{bpm:128,beat:'jhyaure',raga:'bhupali',root:329.63,seed:71,busy:0.5},
  swayambhu:{bpm:96,beat:'slow',raga:'malkauns',root:277.18,seed:89,busy:0.2,bell:true},
  raniban:{bpm:112,beat:'jhyaure',raga:'yaman',root:246.94,seed:97,busy:0.35},   // jhyaure, the hill folk rhythm, for the climb
};
for(const id in LEVEL_MUSIC){const L=LEVEL_MUSIC[id],mel=genMel(L.seed,L.raga,L.root,L.busy);
  TRACKS[id]={bpm:L.bpm,low:BEATS[L.beat].low,slap:BEATS[L.beat].slap,mel:()=>mel,tickEvery:2,drone:L.root,bell:!!L.bell};}

/* ----- Street ambience: a looping bed (traffic rumble, crowd murmur) plus scattered one-shots per place ----- */
const AMB={
  street:{rumble:0.11,murmur:0.04,one:['horn','horn','bird'],every:[3,7]},
  market:{rumble:0.05,murmur:0.1,one:['bell','call','horn'],every:[2.5,6]},
  temple:{rumble:0.02,murmur:0.03,one:['bell','bird','bird','pigeon'],every:[2,5]},
  night:{rumble:0.04,murmur:0.02,one:['cricket','cricket','dog'],every:[1.2,3.5]},
  ring:{rumble:0.16,murmur:0.01,one:['horn','horn','horn'],every:[1.5,4]},
  forest:{rumble:0.01,murmur:0.0,one:['bird','bird','bird','bell'],every:[1.2,3.2]},   // the Nagarjun forest edge: birds, a temple bell down the hill
};
Object.assign(Snd,{
  amb:null,ambKind:'',ambNext:3,rumbleG:null,murmurG:null,
  initAmb(){const c=this.ctx;this.amb=c.createGain();this.amb.gain.value=0;this.amb.connect(this.sfx);
    const mk=(f,type,q)=>{const s=c.createBufferSource();s.buffer=this.noise;s.loop=true;s.loopStart=0;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=c.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(this.amb);s.start();return g;};
    this.rumbleG=mk(160,'lowpass',0.7); this.murmurG=mk(650,'bandpass',1.6);
    this.lfo(this.murmurG.gain,0.7,0.02,c.currentTime,1e5);},
  /** kind: street | market | temple | night | ring, or '' for silence (menus). */
  setAmb(kind){if(!this.ctx||!this.amb||kind===this.ambKind)return;this.ambKind=kind;const n=this.ctx.currentTime,a=AMB[kind];
    this.amb.gain.setTargetAtTime(a?1:0,n,0.6);if(a){this.rumbleG.gain.setTargetAtTime(a.rumble,n,0.8);this.murmurG.gain.setTargetAtTime(a.murmur,n,0.8);}},
  ambTick(dt){const a=AMB[this.ambKind];if(!a||!this.ok())return;this.ambNext-=dt;if(this.ambNext>0)return;this.ambNext=rand(a.every[0],a.every[1]);
    const t=this.now(),kind=pick(a.one),pan=this.ctx.createStereoPanner?this.ctx.createStereoPanner():null,out=this.ctx.createGain();out.gain.value=0.5;
    if(pan){pan.pan.value=rand(-0.9,0.9);out.connect(pan);pan.connect(this.amb);}else out.connect(this.amb);
    const g=this.g(out);
    if(kind==='horn'){const f=rand(330,480);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.06,t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+rand(0.2,0.5));this.osc('square',f,t,0.5,this.flt('lowpass',900,1,g));}
    else if(kind==='bird'){for(let k=0;k<randi(2,4);k++){const tt=t+k*0.09,gg=this.g(out);this.env(gg,tt,0.005,0.05,0.06);const o=this.osc('sine',rand(2600,3600),tt,0.08,gg);o.frequency.exponentialRampToValueAtTime(rand(1800,4200),tt+0.06);}}
    else if(kind==='pigeon'){for(let k=0;k<2;k++){const tt=t+k*0.35,gg=this.g(out);this.env(gg,tt,0.05,0.05,0.25);const o=this.osc('sine',420,tt,0.32,this.flt('lowpass',700,2,gg));this.lfo(o.frequency,14,30,tt,0.32);}}
    else if(kind==='bell'){const b=rand(700,900);[[1,0.05],[2.76,0.02]].forEach(([r,v])=>{const gg=this.g(out);this.env(gg,t,0.003,v,1.8);this.osc('sine',b*r,t,2,gg);});}
    else if(kind==='call'){const f=rand(200,260);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.05,t+0.08);g.gain.exponentialRampToValueAtTime(0.0001,t+0.6);
      const o=this.osc('sawtooth',f,t,0.62,this.flt('bandpass',1000,3,g));o.frequency.linearRampToValueAtTime(f*1.25,t+0.25);o.frequency.linearRampToValueAtTime(f*0.9,t+0.55);}
    else if(kind==='cricket'){for(let k=0;k<6;k++){const tt=t+k*0.05,gg=this.g(out);this.env(gg,tt,0.003,0.025,0.025);this.osc('sine',rand(4300,4500),tt,0.035,gg);}}
    else if(kind==='dog'){for(let k=0;k<2;k++){const tt=t+k*0.22,gg=this.g(out);this.env(gg,tt,0.005,0.05,0.09);const o=this.osc('sawtooth',rand(300,380),tt,0.11,this.flt('bandpass',800,1.5,gg));o.frequency.exponentialRampToValueAtTime(200,tt+0.09);}}
  },
});
