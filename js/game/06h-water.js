// Kathmandu Dash: Momo Run — water. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   6h. WATER: the surface of every river, stream and pond, and what their banks are made of
   A landmark that has water adds it to LM_WATER while it is being built (pool, river); buildLandmark joins it into one
   more mesh. The ripples come from two baked maps (tools/water-maps.mjs). It mirrors the sky's own colours, glints where
   the sun stands, runs the way the river runs and foams along stones and drops. What lies under it shows near the banks,
   and a pond marked `still` shows the upside-down copy of its temple (mirrored) through the surface.
   Water is only ever beside or under the road, never on it.
   ===================================================================== */
const LM_WATER={P:[],A:[],C:[],I:[]};
const rippleTex=src=>{const t=new THREE.DataTexture(new Uint8Array([128,128,0,255]),1,1,THREE.RGBAFormat); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.needsUpdate=true;
  const im=new Image(); im.onload=()=>{const u=new THREE.Texture(im); u.wrapS=u.wrapT=THREE.RepeatWrapping; u.generateMipmaps=true; u.minFilter=THREE.LinearMipmapLinearFilter; u.anisotropy=MAX_ANISO; u.needsUpdate=true; WATER_U[src==='river'?'tR':'tP'].value=u;}; im.src='assets/textures/water-'+src+'.jpg'; return t;};
const WATER_U=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{time:{value:0},sky:{value:new THREE.Color()},top:{value:new THREE.Color()},sun:{value:new THREE.Color()},amb:{value:new THREE.Color()},dir:{value:new THREE.Vector3(0,1,0)},glint:{value:1},rain:{value:0}}]);
WATER_U.tR={value:null}; WATER_U.tP={value:null}; WATER_U.tR.value=rippleTex('river'); WATER_U.tP.value=rippleTex('pond');
/** wa: how far from the bank (0 at the edge, 1 in the middle), which way it runs (x, z: metres a second), and foam (below 0: a still pond, seen through). wc: the water's own colour. */
const RIVER_MAT=new THREE.ShaderMaterial({uniforms:WATER_U,transparent:true,depthWrite:false,fog:true,
  vertexShader:`attribute vec4 wa; attribute vec3 wc; varying vec4 vA; varying vec3 vC,vW; varying vec2 vU;
    #include <common>
    #include <fog_pars_vertex>
    void main(){ vA=wa; vC=wc; vU=position.xz; vec3 transformed=position; vW=(modelMatrix*vec4(position,1.)).xyz;
      #include <project_vertex>
      #include <fog_vertex>
    }`,
  fragmentShader:`uniform sampler2D tR,tP; uniform float time,glint,rain; uniform vec3 sky,top,sun,amb,dir; varying vec4 vA; varying vec3 vC,vW; varying vec2 vU;
    #include <common>
    #include <fog_pars_fragment>
    void main(){
      vec2 f=vA.yz; float sp=length(f), run=step(.05,sp), still=step(vA.w,-.01), d=distance(cameraPosition,vW);
      vec3 a,b;
      if(run>.5){ vec2 q=f/sp, u=vec2(dot(vU,vec2(-q.y,q.x)),dot(vU,q)-time*sp); a=texture2D(tR,u*vec2(.31,.2)).rgb; b=texture2D(tR,(u+vec2(3.7,time*sp*.35))*vec2(.17,.13)+.37).rgb; }
      else { a=texture2D(tP,vU*.23+time*vec2(.016,.011)).rgb; b=texture2D(tP,vU.yx*.14-time*vec2(.009,.015)).rgb; }
      vec2 s=(a.rg+b.rg-1.)*(run>.5?.5:.2+.35*rain)/(1.+d*.035);
      vec3 n=normalize(vec3(-s.x,1.,-s.y)), V=normalize(cameraPosition-vW), R=reflect(-V,n); R.y=abs(R.y);
      float F=.05+.9*pow(1.-max(dot(n,V),0.),4.);
      vec3 rc=mix(sky,top,smoothstep(.02,.6,R.y))*mix(.72,1.,smoothstep(0.,.22,R.y+vA.x*.12));
      vec3 light=amb+sun*.5, col=mix(vC*light*(.82+.5*(b.r-.5+a.g-.5)),rc,F);
      float g=max(dot(R,dir),0.); col+=sun*(pow(g,220.)*2.6+pow(g,24.)*.22)*glint;
      float e=1.-smoothstep(.0,.3,vA.x), fo=run*smoothstep(.62-.34*e-.5*max(vA.w,0.),1.02-.3*max(vA.w,0.),(a.b+b.b)*.62+.1*e+.22*max(vA.w,0.));
      col=mix(col,light*.95,fo*.85);
      float al=mix(.3,mix(.95,.6,still),smoothstep(0.,.45,vA.x)); al=max(max(al,F),fo*.9);
      gl_FragColor=vec4(col,al);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      #include <fog_fragment>
    }`});
/** Each frame, after the sky: the water takes its light. */
function waterLight(t){landMesh.position.z=dist%60; const U=WATER_U; U.time.value=t%3600; U.sky.value.copy(skyCol); U.top.value.copy(SKY.top.value); U.sun.value.copy(sunLight.color).multiplyScalar(sunLight.intensity); U.amb.value.copy(hemi.color).multiplyScalar(hemi.intensity*.62+.05); U.dir.value.copy(sunMesh.position).normalize(); U.glint.value=1-.8*Math.max(rainF,cloudF,coverF); U.rain.value=rainF;}
/** One more mesh for the landmark being built: all the water it has asked for. */
function waterMesh(dz=0){
  const W=LM_WATER, g=new THREE.BufferGeometry(), P=Float32Array.from(W.P); if(dz) for(let i=2;i<P.length;i+=3) P[i]+=dz; g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('wa',new THREE.Float32BufferAttribute(W.A,4)); g.setAttribute('wc',new THREE.Float32BufferAttribute(W.C,3));
  g.setIndex(W.I.slice()); g.computeBoundingSphere(); W.P.length=W.A.length=W.C.length=W.I.length=0; const m=new THREE.Mesh(g,RIVER_MAT); m.renderOrder=1; return m;
}
const wPoint=(x,y,z,e,fx,fz,w,c)=>{const W=LM_WATER, n=W.P.length/3; W.P.push(x,y,z); W.A.push(e,fx,fz,w); W.C.push(c[0],c[1],c[2]); return n;};
/** A grid of points (rows of equal length) joined into a surface that faces up. */
function wGrid(rows){const I=LM_WATER.I; for(let i=0;i+1<rows.length;i++) for(let j=0;j+1<rows[i].length;j++){const a=rows[i][j], b=rows[i+1][j], c=rows[i+1][j+1], d=rows[i][j+1], P=LM_WATER.P, up=(P[b*3+2]-P[a*3+2])*(P[d*3]-P[a*3])-(P[b*3]-P[a*3])*(P[d*3+2]-P[a*3+2])>0; if(up) I.push(a,b,c,a,c,d); else I.push(a,c,b,a,d,c);}}
/** Still water: a rectangle (metres as everywhere: v out from the houses, z along the road). still: you see the mirrored copy of what stands in it. */
function pool(v0,v1,z0,z1,y,c=0x4f7a72,{still=false,soft=1.4,flow=0}={}){
  const C=hcol(c), n=Math.max(2,Math.ceil((v1-v0)/3)), m=Math.max(2,Math.ceil((z1-z0)/3)), at=(q,k,s)=>{const L=[0,s,...Array.from({length:k-1},(_,i)=>(i+1)/k).filter(x=>x>s*1.3&&x<1-s*1.3),1-s,1]; return L.map(x=>x*q);}, A=at(v1-v0,n,Math.min(.3,soft/(v1-v0))), B=at(z1-z0,m,Math.min(.3,soft/(z1-z0)));
  wGrid(B.map(b=>A.map(a=>wPoint(hX(v0+a),y,z0+b,Math.min(1,Math.min(a,v1-v0-a)/soft,Math.min(b,z1-z0-b)/soft),0,-flow,still?-1:0,C))));
}
/** Still water in a round basin. */
function roundPool(v,z,r,y,c=0x4f7a72,still=false){const C=hcol(c), x=hX(v), N=20, rows=[0,.55,.86,1].map(q=>Array.from({length:N+1},(_,i)=>wPoint(x+Math.cos(i/N*6.2832)*r*q,y,z+Math.sin(i/N*6.2832)*r*q,q<.6?1:q<.9?.5:0,0,0,still?-1:0,C))); wGrid(rows);}

/* ----- banks ----- */
/** A flat piece between four corners ([x,y,z], the first two its lower edge), turned so that it faces up or towards (tx, tz). */
function face4(a,b,c,d,tx,tz,cell,col,v1=1,sb=1,st=1,v0=0){
  const ux=b[0]-a[0], uy=b[1]-a[1], uz=b[2]-a[2], wx=d[0]-a[0], wy=d[1]-a[1], wz=d[2]-a[2]; let nx=uy*wz-uz*wy, ny=uz*wx-ux*wz, nz=ux*wy-uy*wx; const L=Math.hypot(nx,ny,nz); if(L<1e-6) return; nx/=L;ny/=L;nz/=L;
  if(nx*tx+nz*tz+ny<0) hq(...b,...a,...d,...c,-nx,-ny,-nz,cell,col,null,0,1,v0,v1,sb,st); else hq(...a,...b,...c,...d,nx,ny,nz,cell,col,null,0,1,v0,v1,sb,st);
}
/** The line a river takes through some points [v, z], as places a couple of metres apart. */
function course(pts,step=2.4){
  const c=new THREE.CatmullRomCurve3(pts.map(([v,z])=>new THREE.Vector3(hX(v),0,z)),false,'centripetal'), n=Math.max(2,Math.round(c.getLength()/step)), p=c.getSpacedPoints(n);
  return p.map((q,i)=>{const a=p[Math.max(0,i-1)], b=p[Math.min(n,i+1)], L=Math.hypot(b.x-a.x,b.z-a.z)||1; return {x:q.x,z:q.z,tx:(b.x-a.x)/L,tz:(b.z-a.z)/L};});
}
const offRiver=(c,x,z)=>{let d=1e9; for(const p of c) d=Math.min(d,Math.hypot(p.x-x,p.z-z)); return d;};   // metres to the middle of the river
const PEBBLE=hcol(0xcfc6b4), WETSTONE=hcol(0x8d8878), GRASS=hcol(0x8fae5a), GRASS2=hcol(0x7f9d4e), EARTH=hcol(0xb39a74);
/** What a bank is made of, from under the water up and out: [metres from the middle, height, cell, colour]. e: where the water ends. */
const RIVERBANK={
  slope:(e,y,t)=>[[0,y-.75],[e-1.2,y-.5,'gravel',WETSTONE],[e+.35,y+.1,'gravel',WETSTONE],[e+1.5,y+.42,'gravel',PEBBLE],[e+2.9,t-.12,'grass',GRASS2],[e+4.6,t,'grass',GRASS],[e+7.4,t,'grass',GRASS]],
  beach:(e,y,t)=>[[0,y-.75],[e-1.4,y-.45,'gravel',WETSTONE],[e+.6,y+.08,'gravel',WETSTONE],[e+3,y+.3,'gravel',PEBBLE],[e+5.2,y+.55,'gravel',PEBBLE],[e+6.6,t,'grass',GRASS2]],
  wall:(e,y,t)=>[[0,y-.75],[e-.6,y-.5,'gravel',WETSTONE],[e+.05,y-.35,'gravel',WETSTONE],[e+.12,t+.04,'emb',hcol(0xd8d2c4)],[e+.55,t+.04,'concrete',STONE]],
  canal:(e,y,t)=>[[0,y-.4],[e+.02,y-.35,'gravel',WETSTONE],[e+.1,t+.5,'emb',hcol(0xc4beb0)],[e+.42,t+.5,'concrete',STONE]],
};
/** A river: water, bed and both banks along a course. w: its width; y: how high the water stands; near, far: the bank on the road's side and the other; foam 0-1. Returns where it runs. */
function river(pts,{w=7,y=-1.1,top=.2,near='slope',far='slope',flow=1.3,foam=0,c=0x5c7a68,step=2.4,dry=false}={}){
  const p=course(pts,step), e=w/2, o=HB.o, C=hcol(c), D=[-e-.35,-e+.45,-e*.4,e*.4,e-.45,e+.35], E=[0,.32,1,1,.32,0], N=p.length, lim=x=>o*Math.min(o*x,2.98);   // dry land never comes out from under the pavement
  if(!dry) wGrid(p.map((q,i)=>D.map((d,j)=>wPoint(q.x-q.tz*d,y,q.z+q.tx*d,E[j],q.tx*flow,q.tz*flow,typeof foam==='function'?foam(i/(N-1)):foam,C))));
  for(const s of [-1,1]){const B=RIVERBANK[s===o?near:far](e,y,top); for(let i=0;i+1<N;i++){const a=p[i], b=p[i+1], P=(q,[d,h])=>{const x=q.x-q.tz*d*s, l=h>-.3?lim(x):x; return [l,h-(d>e+4?(i%2)*.004:0),q.z+q.tx*d*s];}, sh=.94+.1*((i*7919%13)/13);
    for(let j=0;j+1<B.length;j++){const u=B[j], v=B[j+1], A=P(a,u), Q=P(b,u), R=P(b,v), S=P(a,v), len=Math.hypot(v[0]-u[0],v[1]-u[1]); face4(A,Q,R,S,a.tz*s,-a.tx*s,v[2],v[3],Math.min(1,len/2.5),(u[1]<y?.62:.9)*sh,(v[1]<y?.7:1)*sh);}}}
  return {p,e,y,off:(x,z)=>offRiver(p,x,z)};
}
/** Level ground in pieces small enough to keep the size of its picture and to follow the bend of the road. */
const TILE={cobble:1.9,paver:2.1,grass:3,gravel:2.6,crop:3};
function flat(v0,v1,z0,z1,y,cell,col,m=TILE[cell]||5){const a=Math.max(1,Math.round(Math.abs(v1-v0)/(TILE[cell]||14))), b=Math.max(1,Math.round(Math.abs(z1-z0)/m)); for(let i=0;i<a;i++) for(let j=0;j<b;j++) hUp(lerp(v0,v1,i/a),lerp(v0,v1,(i+1)/a),lerp(z0,z1,j/b),lerp(z0,z1,(j+1)/b),y,cell,col);}
/** A kerb, rail or coping along the road, in pieces that follow its bend. */
function kerb(k,w,h,z0,z1,c,x,y,cell){const n=Math.max(1,Math.round((z1-z0)/4)), l=(z1-z0)/n; for(let i=0;i<n;i++){k.box(w,h,l,c,x,y,z0+(i+.5)*l); if(cell) k.as(cell);}}
/** Level ground all round a river: left out where the river and its banks are (clear: metres from its middle). */
function groundRound(rs,v0,v1,z0,z1,y,cell,col,clear,m=2.5){
  rs=[].concat(rs); const a=Math.max(1,Math.round((v1-v0)/m)), b=Math.max(1,Math.round((z1-z0)/m)); for(let i=0;i<a;i++) for(let j=0;j<b;j++){const A=lerp(v0,v1,i/a), B=lerp(v0,v1,(i+1)/a), C=lerp(z0,z1,j/b), D=lerp(z0,z1,(j+1)/b); if(rs.some(r=>r&&[[A,C],[A,D],[B,C],[B,D],[(A+B)/2,(C+D)/2]].some(([v,z])=>r.off(hX(v),z)<(clear||r.e+2.8)))) continue; hUp(A,B,C,D,y,cell,col);}
}
/** A boulder, a heap of them, a tuft of grass or reeds. */
function rock(k,x,y,z,s=.4,c=0x9a9488){const n=k.parts.length; k.add(G_LEAF[n%3],c,x,y+s*.2,z,s*rand(.9,1.3),s*rand(.55,.8),s*rand(.85,1.2),0,n*1.7,0); return k.as('concrete');}
function tuft(k,x,y,z,s=.5,c=pick([0x7f9a4a,0x6b8a3e,0xa3a858])){for(let i=0;i<3;i++) k.cone(.07*s,s*rand(.8,1.3),c,x+rand(-.12,.12)*s,y+s*.5,z+rand(-.12,.12)*s,3,rand(-.35,.35),i,rand(-.35,.35));}
/** Stones and grass along both edges of a river; not under the road. */
function riverEdge(k,r,n=14,reeds=.5){for(let i=0;i<n;i++){const q=r.p[randi(0,r.p.length-1)], s=i%2?1:-1, d=(r.e+rand(-.3,1.3))*s, x=q.x-q.tz*d, z=q.z+q.tx*d; if(x*HB.o>2.2) continue; if(Math.random()<reeds) tuft(k,x,r.y+.05,z,rand(.4,.8)); else rock(k,x,r.y,z,rand(.2,.55),pick([0x9a9488,0x8a867c,0xb0a898,0x7c786e]));}}
/** Copies everything fn draws upside down under the water line y, for a pond that mirrors it. */
function mirrored(k,y,fn){
  const n0=HB.n, i0=HB.i, p0=k.parts.length; fn(); const n1=HB.n, i1=HB.i, p1=k.parts.length; if(n1*2-n0<=HMAX){const d=n1-n0; for(let i=n0;i<n1;i++){const q=i+d; for(let a=0;a<3;a++){HB.P[q*3+a]=a===1?2*y-HB.P[i*3+1]:HB.P[i*3+a]; HB.N[q*3+a]=HB.N[i*3+a]; HB.C[q*3+a]=HB.C[i*3+a]*.72; HB.L[q*3+a]=HB.L[i*3+a];} HB.U[q*2]=HB.U[i*2]; HB.U[q*2+1]=HB.U[i*2+1];}
    for(let i=i0;i<i1;i+=3){const o=i+i1-i0; HB.I[o]=HB.I[i]+d; HB.I[o+1]=HB.I[i+2]+d; HB.I[o+2]=HB.I[i+1]+d;} HB.n=n1+d; HB.i=i1+i1-i0;}
  for(let i=p0;i<p1;i++){const q=k.parts[i], m=new THREE.Matrix4().set(1,0,0,0, 0,-1,0,2*y, 0,0,1,0, 0,0,0,1).multiply(q.m); k.parts.push({g:q.g,c:q.c,m,cell:q.cell,flip:true});}
}

/* ----- things that stand in or over it ----- */
/** Broad stone steps down to the water (a ghat): from (v0, y0) towards the water at v1, along z0-z1. */
function ghat(v0,v1,z0,z1,y0,y1,c=0xb0a590){const n=Math.max(2,Math.round((y0-y1)/.3)), T=[hcol(c),hcol(0xa3987f)]; for(let i=0;i<n;i++){const a=lerp(v0,v1,i/n), b=lerp(v0,v1,(i+1)/n), y=lerp(y0,y1,i/n), h=(y0-y1)/n, q=Math.max(1,Math.round((z1-z0)/3)); for(let j=0;j<q;j++){const s=lerp(z0,z1,j/q), e=lerp(z0,z1,(j+1)/q); hUp(Math.min(a,b),Math.max(a,b),s,e,y,'concrete',T[(i+j)%2]); if(v1<v0) continue; hFront(b,HB.o>0?e:s,HB.o>0?s:e,y-h,y,'emb',hcol(0xd0c8b8),null,0,1,0,.14);} }}
/** A footbridge hung from two pairs of towers across a river, from v0 to v1 at z, as over the Bishnumati at Kankeshwori. */
function suspensionBridge(k,v0,v1,z,y=.9,c=0x6f7f86){
  const a=hX(v0), b=hX(v1), L=b-a, n=Math.max(8,Math.round(Math.abs(L)/.8)), w=.72, H=3.0, deck=t=>y+.35*Math.sin(t*Math.PI), cab=t=>y+H-(H-.75)*Math.sin(t*Math.PI)**.9*(1-.0);
  for(const x of [a,b]){for(const s of [-1,1]){k.box(.22,H+y+1.2,.22,c,x,(H+y+1.2)/2-1.0,z+s*(w+.14)); k.box(.34,.3,.34,0xc9c2b2,x,y-.05,z+s*(w+.14));} k.box(.16,.16,w*2+.4,c,x,y+H+.1,z); k.box(.1,.1,w*2+.2,c,x,y+H*.62,z); k.box(1.1,1.5,w*2+.9,0xb4ada0,x,y-.85,z).as('emb');}
  for(let i=0;i<n;i++){const t=(i+.5)/n, x=lerp(a,b,t), sl=Math.atan2(deck((i+1)/n)-deck(i/n),Math.abs(L)/n)*Math.sign(L); k.box(Math.abs(L)/n+.01,.07,w*2,i%2?0xb59a78:0xa78b69,x,deck(t),z,0,0,sl).as('logs');
    for(const s of [-1,1]){const zz=z+s*(w+.06), y0=cab(i/n), y1=cab((i+1)/n); k.box(Math.hypot(Math.abs(L)/n,y1-y0)+.01,.055,.055,0x3c4448,x,(y0+y1)/2,zz,0,0,Math.atan2(y1-y0,Math.abs(L)/n)*Math.sign(L)); k.box(.022,cab(t)-deck(t),.022,0x4a5256,x,(cab(t)+deck(t))/2,zz); k.box(Math.abs(L)/n+.01,.03,.03,0x8a9498,x,deck(t)+.55,zz); k.box(Math.abs(L)/n+.01,.03,.03,0x8a9498,x,deck(t)+.95,zz);}}
  for(const [x,s] of [[a,-Math.sign(L)],[b,Math.sign(L)]]) for(const d of [-1,1]) k.box(Math.hypot(2.6,H),.05,.05,0x3c4448,x+s*1.3,y+H/2,z+d*(w+.06),0,0,-s*Math.atan2(H,2.6));
  return (t,dz=0)=>[lerp(a,b,t),deck(t)+.04,z+dz];
}
/** The scanned plank bridge, from bank to bank: len metres long, deck about at y. */
function plankBridge(k,v,z,len,y,across=true){return k.model('plankbridge',{len},hX(v),y-.3*len/9.5,z,across?Math.PI/2:0);}
/** Washing on a line between two bamboo poles: saris, shirts, trousers, a sheet or two, all a little askew in the wind. From (v0,z0) to (v1,z1). */
const SARI=[[0xc8202a,0xe9b83a],[0x1f6f8a,0xe8e2d2],[0x7a2f7a,0xe0a020],[0x2f7a4a,0xd8402a],[0xe07a2a,0x7a1f2a],[0xd8568a,0xf0e0c0]];
function clothesline(k,v0,z0,v1,z1,{y=2.0,g=.25,poles=true}={}){
  const a=[hX(v0),z0], b=[hX(v1),z1], L=Math.hypot(b[0]-a[0],b[1]-a[1]), ux=(b[0]-a[0])/L, uz=(b[1]-a[1])/L, sag=t=>y-.16*4*t*(1-t), at=(s,h,out=0)=>[a[0]+ux*s+uz*out,h,a[1]+uz*s-ux*out];
  const piece=(s0,s1,h0,h1,c,dn=0,k0=0,k1=0)=>{const col=hcol(c), p=at(s0+k0,h0,dn), q=at(s1+k0,h0,dn), r=at(s1,h1,k1), u=at(s0,h1,k1), nx=uz, nz=-ux; hq(...p,...q,...r,...u,nx,0,nz,'white',col,null,0,1,0,1,.84,1.02); hq(...q,...p,...u,...r,-nx,0,-nz,'white',col,null,0,1,0,1,.8,.96);};
  const n=Math.max(2,Math.round(L/2)); for(let i=0;i<n;i++){const p=at(L*i/n,sag(i/n)), q=at(L*(i+1)/n,sag((i+1)/n)); hq(p[0],p[1]-.012,p[2],q[0],q[1]-.012,q[2],q[0],q[1]+.012,q[2],p[0],p[1]+.012,p[2],uz,0,-ux,'white',DARK_T,null); hq(q[0],q[1]-.012,q[2],p[0],p[1]-.012,p[2],p[0],p[1]+.012,p[2],q[0],q[1]+.012,q[2],-uz,0,ux,'white',DARK_T,null);}
  if(poles) for(const [p,t] of [[a,-1],[b,1]]) k.cyl(.04,y-g+.3,0xb39a5c,p[0],(y+g+.2)/2,p[1],5,uz*t*.06,0,-ux*t*.06);
  let s=.25; while(s<L-.35){const r=Math.random(), h=sag(s/L), j=rand(-.14,.14), c=pick(WASH), left=L-s;
    if(r<.28&&left>1.25){const [m,e]=pick(SARI), w=rand(.95,1.2), d=rand(1.15,1.45); piece(s,s+w,h-d,h,m,j); piece(s,s+w,h-d-.02,h-d+.16,e,j+.012); piece(s,s+.12,h-d,h,e,j+.012,0,.012); s+=w+.1;}
    else if(r<.4&&left>1.5){const w=rand(1.2,1.4), d=rand(.9,1.1), q=pick([0xf2ede2,0xd9e4ea,0xf0d9c8]); piece(s,s+w,h-d,h,q,j); piece(s,s+w,h-d+.1,h-d+.2,pick(WASH),j+.01); s+=w+.1;}
    else if(r<.68&&left>.95){piece(s+.17,s+.62,h-.62,h,c,j); piece(s,s+.18,h-.3,h-.02,c,j*.5,.02); piece(s+.61,s+.79,h-.3,h-.02,c,j*.5,-.02); s+=.88;}
    else if(r<.88&&left>.6){const q=pick([0x2c3a56,0x4a4038,0x3a3c40,0x7a6a52,0x23305e]); piece(s,s+.23,h-.92,h-.1,q,j); piece(s+.21,s+.44,h-.92,h-.1,q,j*.6); piece(s,s+.44,h-.22,h,q,0); s+=.54;}
    else{const w=rand(.22,.4); piece(s,s+w,h-rand(.35,.6),h,c,j); s+=w+.1;}}
}
/** Lotus leaves and a few flowers on still water. */
function lotus(k,v0,v1,z0,z1,y,n){for(let i=0;i<n;i++){const r=rand(.3,.62), v=rand(v0,v1), z=rand(z0,z1), x=hX(v); k.cyl(r,.02,pick([0x5f8f4a,0x6f9c52,0x4f7f42,0x86a85a]),x,y+.03,z,7); if(i%4===0){const c=pick([0xf2a6c4,0xe878a8,0xf8e4ee]), q=r+.06; for(let j=0;j<5;j++){const a=j*1.257; k.cone(.1,.36,c,x+q+Math.cos(a)*.1,y+.26,z+Math.sin(a)*.1,4,Math.sin(a)*.5,0,-Math.cos(a)*.5);} k.sph(.06,0xf2c84a,x+q,y+.28,z,5);}}}
/** Ducks: a white pair, or brown ones. */
function ducks(k,x,y,z,n=3,r=1.2){for(let i=0;i<n;i++){const a=rand(0,6.28), X=x+rand(-r,r), Z=z+rand(-r,r), c=pick([0xf4f0e4,0xf4f0e4,0x8a6a48]), s=Math.sin(a), q=Math.cos(a); k.sph(.17,c,X,y+.1,Z,7,1,.7,1); k.sph(.12,c,X-s*.16,y+.14,Z-q*.16,6,1,.6,1); k.cyl(.045,.22,c,X+s*.15,y+.26,Z+q*.15,5); k.sph(.07,c,X+s*.17,y+.38,Z+q*.17,6); k.box(.05,.03,.1,0xe8962a,X+s*.26,y+.37,Z+q*.26,0,a,0);}}
/** Someone doing the washing on a stone by the water: a bundle, a bucket and a beaten wet cloth. */
function washerwoman(k,x,y,z,ry){const s=Math.sin(ry), c=Math.cos(ry); person(k,x,y-.62,z,pick(CLOTH),{woman:true,ry,mask:false,h:1.5}); k.box(.7,.5,.6,0x9a9488,x-s*.55,y+.02,z-c*.55,0,ry,0).as('concrete'); k.sph(.2,pick(WASH),x-s*.55,y+.34,z-c*.55,6,1.4,.5,1); k.cyl(.17,.26,pick([0x2f6fb0,0xc8302a,0xe0b030]),x+c*.6,y+.13,z-s*.6,9,0,0,0,1.2); k.sph(.22,pick(WASH),x+c*.6+.3,y+.12,z-s*.6+.2,6,1.3,.6,1);}

/* ----- the land beyond ----- fields far below the road's edge, so that the ground does not simply stop behind the last house. One mesh that slides along with the road and repeats every 60 m */
const landMesh=(()=>{const P=[],C=[],I=[],N=[], Q=60, M=6, c=new THREE.Color(), tones=[0x5d7a3c,0x688444,0x536f38,0x84803f,0x70894a,0x786c48,0x8a8058]; let n=0;
  for(const s of [-1,1]) for(let i=0;i<12;i++){const a=5.6+i*7, b=a+7; for(let z=16;z>-164;z-=M){const r=((i*31+s*7+((Math.round((16-z)/M))%(Q/M))*17)*2654435761>>>0)%tones.length, l=s>0?a:-b, q=s>0?b:-a, y=-3.3; c.set(tones[r]); P.push(l,y,z,q,y,z,q,y,z-M,l,y,z-M); for(let j=0;j<4;j++){C.push(c.r,c.g,c.b); N.push(0,1,0);} I.push(n,n+1,n+2,n,n+2,n+3); n+=4;}}
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setIndex(I); const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true})); m.frustumCulled=false; world.add(m); return m;})();
