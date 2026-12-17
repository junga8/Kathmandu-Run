// Kathmandu Dash: Momo Run — kit. Loaded in order by js/boot.js; scripts share one global scope.
'use strict';
/* =====================================================================
   4. GEOMETRY KIT — merge low-poly primitives into 1 draw call per model
   ===================================================================== */
const GC={};
const geo=(key,make)=>GC[key]||(GC[key]=make());
const G_BOX=geo('box',()=>new THREE.BoxGeometry(1,1,1));
const G_PLANE=geo('plane',()=>new THREE.PlaneGeometry(1,1));
const gCyl=(rt,rb,seg)=>geo(`cy${rt}_${rb}_${seg}`,()=>new THREE.CylinderGeometry(rt,rb,1,seg));
const gSph=seg=>geo('sp'+seg,()=>new THREE.SphereGeometry(1,seg,Math.max(4,Math.round(seg*0.7))));
const gCone=seg=>geo('co'+seg,()=>new THREE.ConeGeometry(1,1,seg));
const gTor=(r,t)=>geo(`to${r}_${t}`,()=>new THREE.TorusGeometry(r,t,6,18));
/** Clumps of leaves: balls pulled about so that their outline is ragged, mapped to take the sheet's 'leaf' picture. */
const [G_LEAF,G_BUSH]=[true,false].map(big=>[0,1,2].map(n=>{const g=new THREE.SphereGeometry(1,7,5), S=g.attributes.position, J=g.index.array, h=(a,b,c)=>{const s=Math.sin(a*12.9898+b*78.233+c*37.719+n*4.1)*43758.5453; return s-Math.floor(s);}, P=[],N=[],U=[],I=[],seen={};
  for(let t=0;t<J.length;t+=3){const v=[0,1,2].map(q=>[S.getX(J[t+q]),S.getY(J[t+q]),S.getZ(J[t+q])]), m=[0,1,2].map(k=>Math.abs(v[0][k]+v[1][k]+v[2][k])), ax=m[1]>=m[0]*.9&&m[1]>=m[2]*.9?1:m[0]>m[2]?0:2;   // each face is mapped flat from the side it looks to, so no leaf is stretched
    for(const [x,y,z] of v){const r=c=>Math.round(c*50), key=[r(x),r(y),r(z),ax].join(); if(seen[key]===undefined){seen[key]=P.length/3; const k=.8+.42*h(r(x),r(y),r(z)); P.push(x*k,y*k,z*k); N.push(x,y,z); const [p,q]=ax===1?[x,z]:ax===0?[z,y]:[x,y]; U.push(.5+.46*p,.5+.46*q);} I.push(seen[key]);}}
  if(big) for(let i=0;i<48;i++){   // sprigs standing out all over it, so that the outline is leaves and not a ball
    const y=1-2*(i+.5)/48, a=i*2.39996+n, q=Math.sqrt(1-y*y), x=Math.cos(a)*q, z=Math.sin(a)*q, r=.8+.42*h(Math.round(x*50),Math.round(y*50),Math.round(z*50))*.6, t=h(i,n,3)*6.283, e=Math.abs(y)<.9?[-z/q,0,x/q]:[1,0,0], f=[y*e[2]-z*e[1],z*e[0]-x*e[2],x*e[1]-y*e[0]];
    const d=[0,1,2].map(k=>e[k]*Math.cos(t)+f[k]*Math.sin(t)), w=.14+.07*h(i,n,5), L=.2+.16*h(i,n,7), s=(h(i,n,9)-.5)*.3, u0=.08+.6*h(i,n,11), v0=.08+.6*h(i,n,13), b=P.length/3, c=[x,y,z];
    for(const [p,o,u,v] of [[-w,-.1,0,0],[w,-.1,.2,0],[s,L,.1,.22]]){for(let k=0;k<3;k++) P.push(c[k]*(r+o)+d[k]*p); N.push(x,y,z); U.push(u0+u,v0+v);} I.push(b,b+1,b+2,b,b+2,b+1);}
  const out=new THREE.BufferGeometry(); out.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); out.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); out.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); out.setIndex(I); return out;}));
/** The crown of a chir pine 1 m tall to its fork and about 2.6 m across: whorls of branches, each ending in a star of long needles. Three of them. */
const G_PINE=[0,1,2].map(n=>{const P=[],N=[],U=[],I=[]; let s=n*977+11; const R=()=>{s=(s*16807)%2147483647; return s/2147483647;};
  const tri=(a,b,c,m,u,v)=>{const k=P.length/3; for(const [p,x,y] of [[a,0,0],[b,.06,0],[c,.03,.3]]){P.push(...p); N.push(...m); U.push(u+x,v+y);} I.push(k,k+1,k+2,k,k+2,k+1);};
  const star=(x,y,z,dx,dy,dz,r)=>{for(let i=0;i<9;i++){const h=1-2*(i+.5)/9, a=i*2.39996+R()*.5, q=Math.sqrt(1-h*h); let vx=Math.cos(a)*q+dx*.75, vy=h+dy*.75+.12, vz=Math.sin(a)*q+dz*.75; const l=Math.hypot(vx,vy,vz)||1; vx/=l; vy/=l; vz/=l;
    const L=r*(.8+.45*R()), w=r*.17, e=Math.hypot(vx,vz)||1, px=-vz/e*w, pz=vx/e*w; tri([x-px,y,z-pz],[x+px,y,z+pz],[x+vx*L,y+vy*L-.06*L,z+vz*L],[vx*.6,Math.max(.15,vy*.6+.45),vz*.6],.05+.8*R(),.05+.6*R());}};
  for(let w=0;w<6;w++){const t=w/5, y=2.35+t*2.35, m=w<5?5-(w>>1):1, a0=R()*6.283, Lw=w<5?(.62+.5*Math.sin(Math.min(1,t*1.1+.35)*2.4))*(1.12-.6*t):0;
    for(let i=0;i<m;i++){const a=a0+i/m*6.283+(R()-.5)*.5, c=Math.cos(a), q=Math.sin(a), L=Lw*(.8+.4*R()), up=.12+.3*t; if(w<5){star(c*L,y+L*up,q*L,c,.25,q,.5-.1*t); if(w<4) star(c*L*.5,y+L*up*.5+.08,q*L*.5,c*.4,.5,q*.4,.4);} else star(0,y+.12,0,0,1,0,.5);}}
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); return g;});
/** The cover of Kit.awning, 1 x 1: eight strips of cloth, every other one in G_AWN[0] and G_AWN[1], seen from above and from below. */
const G_AWN=[0,1].map(odd=>{const P=[],N=[],U=[],I=[], n=8, sag=(x,u)=>-.055*Math.sin(x*Math.PI)-.02*Math.abs(Math.sin(u*n*Math.PI/2));
  const q=(a,b,c,d,nx,ny)=>{for(const s of [1,-1]){const k=P.length/3; for(const [v,uu,vv] of [[a,0,0],[b,1,0],[c,1,1],[d,0,1]]){P.push(...v); N.push(nx*s,ny*s,0); U.push(.02+.96*uu,.02+.96*vv);} I.push(...(s>0?[k,k+1,k+2,k,k+2,k+3]:[k,k+2,k+1,k,k+3,k+2]));}};
  for(let i=odd;i<n;i+=2){const a=i/n, b=(i+1)/n, A=.5-a, B=.5-b; for(const [x,y] of [[0,.5],[.5,1]]) q([x,sag(x,a),A],[y,sag(y,a),A],[y,sag(y,b),B],[x,sag(x,b),B],.1,1);
    const t=sag(1,a), v=sag(1,b); q([1,t-.17,A],[1.01,t-.22,(A+B)/2],[1.01,(t+v)/2,(A+B)/2],[1,t,A],1,.15); q([1.01,t-.22,(A+B)/2],[1,v-.17,B],[1,v,B],[1.01,(t+v)/2,(A+B)/2],1,.15);}
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); return g;});
const gHemi=geo('hemi',()=>new THREE.SphereGeometry(1,24,10,0,Math.PI*2,0,Math.PI/2));
const _e=new THREE.Euler(),_q=new THREE.Quaternion(),_v=new THREE.Vector3(),_s=new THREE.Vector3(),_t=new THREE.Vector3();
const X_AXIS=new THREE.Vector3(1,0,0);
function mergeParts(parts){
  let nv=0,ni=0; for(const p of parts){const c=p.g.attributes.position.count;nv+=c;ni+=p.g.index?p.g.index.count:c;}
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
  const c=new THREE.Color(),nm=new THREE.Matrix3(),v=new THREE.Vector3(); let vo=0,io=0;
  for(const p of parts){
    const P=p.g.attributes.position,N=p.g.attributes.normal,C=p.c===null?p.g.attributes.color:null; nm.getNormalMatrix(p.m); if(!C)c.set(p.c);
    for(let i=0;i<P.count;i++){const o=(vo+i)*3;
      v.fromBufferAttribute(P,i).applyMatrix4(p.m); pos[o]=v.x;pos[o+1]=v.y;pos[o+2]=v.z;
      v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize(); nor[o]=v.x;nor[o+1]=v.y;nor[o+2]=v.z;
      if(C){col[o]=C.getX(i);col[o+1]=C.getY(i);col[o+2]=C.getZ(i);}else{col[o]=c.r;col[o+1]=c.g;col[o+2]=c.b;}}
    if(p.g.index){const I=p.g.index;for(let i=0;i<I.count;i++)idx[io+i]=I.getX(i)+vo;io+=I.count;}else{for(let i=0;i<P.count;i++)idx[io+i]=vo+i;io+=P.count;}
    vo+=P.count;
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.BufferAttribute(nor,3)); g.setAttribute('color',new THREE.BufferAttribute(col,3));
  g.setIndex(new THREE.BufferAttribute(idx,1)); g.computeBoundingSphere(); return g;
}
class Kit{
  constructor(){this.parts=[]; this.parts.shades=[];}
  /** A soft shadow on the ground at (x,y,z), w across the pavement and l along it: drawn with all the others in one go (updateShadows). */
  shade(x,y,z,w,l=w){this.parts.shades.push([x,y+.025,z,w,l]); return this;}
  add(g,c,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){const m=new THREE.Matrix4();_e.set(rx,ry,rz);_q.setFromEuler(_e);m.compose(_v.set(x,y,z),_q,_s.set(sx,sy,sz));this.parts.push({g,c,m});return this;}
  box(w,h,d,c,x,y,z,rx,ry,rz){return this.add(G_BOX,c,x,y,z,w,h,d,rx,ry,rz);}
  cyl(r,h,c,x,y,z,seg=10,rx,ry,rz,rb=1){return this.add(gCyl(1,rb,seg),c,x,y,z,r,h,r,rx,ry,rz);}
  sph(r,c,x,y,z,seg=8,sx=1,sy=1,sz=1){return this.add(gSph(seg),c,x,y,z,r*sx,r*sy,r*sz);}
  /** Leaves: as sph, but a ragged clump with leaves painted on it. */
  leaf(r,c,x,y,z,seg=0,sx=1,sy=1,sz=1){const n=this.parts.length; this.add((r*sx>.3?G_LEAF:G_BUSH)[n%3],c,x,y,z,r*1.1*sx,r*1.1*sy,r*1.1*sz,0,n*2.4,0); this.parts[n].cell='leaf'; return this;}
  /** Gives the part just added a picture from the house sheet (a cell's name): k.box(...).as('planks'). Seen only in meshes of the street's own material. */
  as(cell){this.parts[this.parts.length-1].cell=cell; return this;}
  /** A cloth cover over a stall or a shop: striped (col and col2) or plain, sagging between its ribs, with a hanging edge. From x0 (the wall) to x1, w wide, dropping by `fall`. */
  awning(x0,x1,y,z,w,col,col2,fall=.22){const m=new THREE.Matrix4().set(x1-x0,0,0,x0, -fall,1,0,y, 0,0,w,z, 0,0,0,1), f=x1<x0; for(let i=0;i<2;i++) this.parts.push({g:G_AWN[i],c:i?col2||col:col,m,cell:'tarp',turn:f}); return this;}
  cone(r,h,c,x,y,z,seg=8,rx,ry,rz){return this.add(gCone(seg),c,x,y,z,r,h,r,rx,ry,rz);}
  tor(r,t,c,x,y,z,rx,ry,rz){return this.add(gTor(r,t),c,x,y,z,1,1,1,rx,ry,rz);}
  // a Sketchfab model (see 04b-models.js) merged in with its own colours; false when it is not available
  model(id,fit,x,y,z,ry=0,sc=1){const g=modelGeo(id,fit);if(!g)return false;const m=new THREE.Matrix4();_e.set(0,ry,0);_q.setFromEuler(_e);m.compose(_v.set(x,y,z),_q,_s.set(sc,sc,sc));this.parts.push({g,c:null,m,cell:MODEL_CELL[id]});
    if(!g.boundingBox) g.computeBoundingBox(); const a=g.boundingBox.min, b=g.boundingBox.max, c=Math.abs(Math.cos(ry)), s=Math.abs(Math.sin(ry)), W=(b.x-a.x)*sc, D=(b.z-a.z)*sc, w=W*c+D*s, l=W*s+D*c, H=(b.y-a.y)*sc; if(a.y<.1&&H>.35&&H<3.4&&w<3.4&&l<5&&w>.3){const X=(a.x+b.x)/2*sc, Z=(a.z+b.z)/2*sc; this.shade(x+X*Math.cos(ry)+Z*Math.sin(ry),y,z-X*Math.sin(ry)+Z*Math.cos(ry),w*1.35+.15,l*1.35+.15);} return true;}
  // the same for a geometry of your own (a model in other colours: modelPaint)
  copy(g,x,y,z,ry=0,sc=1){if(!g)return false;const m=new THREE.Matrix4();_e.set(0,ry,0);_q.setFromEuler(_e);m.compose(_v.set(x,y,z),_q,_s.set(sc,sc,sc));this.parts.push({g,c:null,m});return true;}
  build(mat){return new THREE.Mesh(mergeParts(this.parts),mat||VC);}
}
const VC=new THREE.MeshLambertMaterial({vertexColors:true});
const VC_GLOW=new THREE.MeshBasicMaterial({vertexColors:true});
const VC_FAR=new THREE.MeshLambertMaterial({vertexColors:true,fog:false});
const VC_FAR_DS=new THREE.MeshLambertMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide});
const FLAG_MAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
const matCache={};
const lam=c=>matCache[c]||(matCache[c]=new THREE.MeshLambertMaterial({color:c}));
function mkModel(fn){const k=new Kit(),gk=new Kit();fn(k,gk);const g=new THREE.Group();if(k.parts.length)g.add(k.build());if(gk.parts.length)g.add(gk.build(VC_GLOW));return g;}
const BRIGHT=[0xb8322a,0xd9a43a,0x3e7d4f,0x2f5f8f,0xb04a6a,0xc8642a,0x3d8a8a,0x6a3d7a];   // shop paint and cloth, sun-faded
const CLOTH=[0xa83a5a,0x6a3a7a,0xc8643a,0x3f7a42,0x2f5f9a,0xd0a032,0xa8452a,0x6d4c41,0x8a2f4f];
const SKIN=[0xc68a5a,0xb07850,0xd9a77a,0x9a6640];
const FLAG_COLS=[0x2a6fdb,0xffffff,0xe8202a,0x1fa34a,0xffd400];
function catPts(p0,p1,sag,n){const pts=[];for(let i=0;i<=n;i++){const tt=i/n;pts.push(new THREE.Vector3().lerpVectors(p0,p1,tt).add(_t.set(0,-sag*4*tt*(1-tt),0)));}return pts;}
function flagStringParts(k,p0,p1,n,sag,size,cord=true,cols=FLAG_COLS,ball=false){
  const pts=catPts(p0,p1,sag,n+1);
  for(let i=1;i<=n;i++){
    const p=pts[i].clone();
    if(ball){p.y-=size*0.45;k.parts.push({g:gSph(6),c:cols[i%cols.length],m:new THREE.Matrix4().compose(p,_q.identity(),new THREE.Vector3(size*0.45,size*0.55,size*0.45))});continue;}
    const dir=new THREE.Vector3().subVectors(pts[i+1],pts[i-1]).normalize(); const q=new THREE.Quaternion().setFromUnitVectors(X_AXIS,dir);
    p.y-=size*0.6; k.parts.push({g:G_BOX,c:cols[i%cols.length],m:new THREE.Matrix4().compose(p,q,new THREE.Vector3(size*0.88,size*1.15,0.02))});
  }
  if(cord) k.parts.push({g:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),pts.length*2,Math.max(0.015,size*0.035),3,false),c:0xe8e0d0,m:new THREE.Matrix4()});
}
function cableParts(k,p0,p1,sag,r,c){k.parts.push({g:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(catPts(p0,p1,sag,12)),20,r,4,false),c,m:new THREE.Matrix4()});}
/* People: polyone's "Free Pack - Lowpoly People" (CC BY 4.0, see MODEL_CREDITS), its 6 standing figures dressed per
   person in Kathmandu street clothes. The model's vertex colours are labels, not colours: red = clothing region
   (1 skin, 2 hair, 3 top, 4 bottom, 5 shoes, 6 right sleeve, 7 right hand), green = figure (0 kurta, 1 sari, 2-5 men). */
const PPL_WOMEN=[0,1], PPL_MEN=[2,3,4,5];
const TROUSERS=[0x2a2a33,0x3a3f4a,0x4a4038,0x23305e,0x5a5046,0x2f2f2f];
const SURUWAL=[0xefe6cf,0xe8dcc8,0x2a2a33,0xd9c9a8];          // under a kurta: light, or black leggings
const DAURA=0xefe6cf, LABEDA=0xe8dfc6;                          // daura suruwal, the men's national dress
let _ppl;
function pplFigs(){
  if(_ppl!==undefined) return _ppl; const m=MODELS.people; if(!m) return null;
  const G=m.geo,P=G.attributes.position,N=G.attributes.normal,C=G.userData.srgb||G.attributes.color.array,I=G.index;   // the colours are labels: read them as stored
  const out=[0,1,2,3,4,5].map(()=>({p:[],n:[],r:[],head:[0,0,0,0],top:0}));
  for(let t=0;t<I.count;t+=3){const a=I.getX(t), f=out[Math.round(C[a*3+1]*255/20)]; if(!f) continue;
    for(let j=0;j<3;j++){const v=I.getX(t+j), y=P.getY(v); f.p.push(P.getX(v),y,P.getZ(v)); f.n.push(N.getX(v),N.getY(v),N.getZ(v)); f.r.push(Math.round(C[v*3]*255/20));
      if(y>0.9){f.head[0]+=P.getX(v);f.head[1]+=P.getZ(v);f.head[3]++;} if(y>f.top) f.top=y;}}
  for(const f of out){const by=new Map(), K=i=>f.r[i]+':'+Math.round(f.p[i*3]*400)+','+Math.round(f.p[i*3+1]*400)+','+Math.round(f.p[i*3+2]*400), src=f.n.slice();   // round shoulders, backs and skirts: a corner takes the mean of the faces meeting there (not across a sharp edge)
    for(let i=0;i<f.r.length;i++){const k=K(i); if(!by.has(k)) by.set(k,[]); by.get(k).push(i);}
    for(const L of by.values()) for(const i of L){let x=0,y=0,z=0; for(const j of L) if(src[i*3]*src[j*3]+src[i*3+1]*src[j*3+1]+src[i*3+2]*src[j*3+2]>.35){x+=src[j*3]; y+=src[j*3+1]; z+=src[j*3+2];} const l=Math.hypot(x,y,z)||1; f.n[i*3]=x/l; f.n[i*3+1]=y/l; f.n[i*3+2]=z/l;}}
  _ppl=out.map(f=>{const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(f.p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(f.n,3));
    const r=new Uint8Array(f.r), keep=[]; for(let i=0;i<r.length;i+=3) if(r[i]<6) keep.push(i,i+1,i+2);
    return {g,r,noArm:new THREE.BufferAttribute(new Uint16Array(keep),1),hx:f.head[0]/f.head[3],hz:f.head[1]/f.head[3],top:f.top};});
  return _ppl;
}
const _pc=new THREE.Color();
/** One figure in the given colours [skin, hair, top, bottom, shoes]; noArm leaves out the right arm (wavers get a waving one). */
function personGeo(fig,cols,noArm){
  const f=_ppl[fig], n=f.r.length, col=new Float32Array(n*3), slot=[0,0,1,2,3,4,2,0];
  for(let i=0;i<n;i++){_pc.set(cols[slot[f.r[i]]]); col[i*3]=_pc.r; col[i*3+1]=_pc.g; col[i*3+2]=_pc.b;}
  const g=new THREE.BufferGeometry(); g.setAttribute('position',f.g.attributes.position); g.setAttribute('normal',f.g.attributes.normal); g.setAttribute('color',new THREE.BufferAttribute(col,3));
  if(noArm) g.setIndex(f.noArm); return g;
}
/** A standing person facing local -z, base at (x,y,z). Returns the colours used ({top, skin, h}) so callers can match a prop. */
/** How likely a passer-by is to wear a face mask: set per place while its street is built (buildDecor). */
let personMaskP=0.12; const MASK_R=[0.056,0.056,0.056,0.056,0.056,0.056], MASK_COLS=[0x9cc9e8,0xeeeeee,0xeeeeee,0x2a2a2a,0x5d8fc9];
/** The crowd at the holy places is the most mixed in the valley: Nepali families, devotees in red with puja plates,
 *  Buddhist monks and nuns in maroon, foreign tourists with backpacks, and children everywhere. */
const TOURIST_SKIN=[0xf2d2b6,0xe9c09e,0xdcae8a,0x8a5a3a], TOURIST_HAIR=[0xd8b060,0x8a5a30,0x3a2a1a,0xb87040,0x1a1a1a];
const JACKETS=[0x2e86de,0xe74c3c,0x27ae60,0xf39c12,0x16a085,0xffffff], PACKS=[0x2c3e50,0xc0392b,0x16a085,0xd35400,0x34495e];
const BAKHU=[0x2a2230,0x3a2a22,0x5a1e22,0x23305e], PANGDEN=[0xe8202a,0x2f9a4a,0xf6c90e,0x2f5f9a,0xf0e6d8,0xd84315];
function visitor(k,x,y,z,ry,kind){
  kind=kind||weighted({local:3,devotee:2,monk:1.6,tourist:2.2,child:1.8});
  if(kind==='monk') return person(k,x,y,z,pick([0x7b1e2c,0x8a2433,0xd4a020]),{ry,fig:pick(PPL_MEN),shaved:true,bottom:0x7b1e2c,mask:false});
  if(kind==='tourist') return person(k,x,y,z,pick(JACKETS),{ry,skin:pick(TOURIST_SKIN),hair:pick(TOURIST_HAIR),bottom:pick([0x2a2a33,0x6b5b45,0x3a4a5a]),pack:pick(PACKS),mask:false,h:rand(1.62,1.8)});
  if(kind==='devotee') return person(k,x,y,z,pick([0xc8102e,0xb0182a,0xd84315]),{ry,fig:1,woman:true});
  if(kind==='bakhu'){const b=pick(BAKHU); return person(k,x,y,z,b,{ry,fig:1,woman:true,bottom:_pc.set(b).multiplyScalar(0.7).getHex(),apron:randi(0,5),mask:false});}   // Losar best: a dark bakhu and the striped apron
  if(kind==='chuba') return person(k,x,y,z,pick(BAKHU),{ry,fig:pick(PPL_MEN),bottom:0x2a2a33,mask:false});
  if(kind==='child') return person(k,x,y,z,pick([0x3d6fb5,0xe8e8f0,0xd84315,0x6ab04c,0xf6c90e]),{ry,h:rand(0.95,1.25),mask:false});
  return person(k,x,y,z,pick(CLOTH),{ry});
}
function person(k,x,y,z,cloth,opts){
  opts=opts||{}; const sk=opts.skin||pick(SKIN), hair=opts.shaved?sk:opts.hair||0x1a1a1a;
  if(pplFigs()){
    const woman=opts.fig!==undefined?opts.fig<2:opts.topi?false:opts.woman!==undefined?opts.woman:Math.random()<0.45;
    const fig=opts.fig!==undefined?opts.fig:pick(woman?PPL_WOMEN:PPL_MEN), h=opts.h||rand(1.5,1.66), topi=opts.topi&&!woman;
    let top=cloth,bottom;
    if(opts.bottom!==undefined) bottom=opts.bottom;
    else if(fig===0) bottom=pick(SURUWAL);
    else if(fig===1) bottom=_pc.set(cloth).multiplyScalar(0.62).getHex();             // a sari: the same cloth, darker border
    else if(topi&&!opts.noArm&&Math.random()<0.4){top=DAURA; bottom=LABEDA;}
    else bottom=pick(TROUSERS);
    const f=_ppl[fig], m=new THREE.Matrix4(); _e.set(0,opts.ry||0,0); _q.setFromEuler(_e); m.compose(_v.set(x,y,z),_q,_s.set(h,h,h)); if(k.shade) k.shade(x,y,z,.62*h,.62*h);
    k.parts.push({g:personGeo(fig,[sk,hair,top,bottom,0x2b2018],opts.noArm),c:null,m});
    if(opts.mask!==undefined?opts.mask:Math.random()<personMaskP){   // a cloth or surgical face mask against the dust
      const ry=opts.ry||0, lx=f.hx*h, lz=(f.hz-0.01)*h, cs=Math.cos(ry), sn=Math.sin(ry);   // a band round the lower face: reads from any side
      k.cyl(MASK_R[fig]*h,0.042*h,pick(MASK_COLS),x+lx*cs+lz*sn,y+(f.top-0.108)*h,z-lx*sn+lz*cs,8);}
    if(opts.pack){   // a trekker's backpack, on the back (+z, the figure faces -z)
      const ry=opts.ry||0, lx=f.hx*h, lz=(f.hz+0.085)*h, cs=Math.cos(ry), sn=Math.sin(ry);
      k.box(0.2*h,0.24*h,0.1*h,opts.pack,x+lx*cs+lz*sn,y+0.6*h,z-lx*sn+lz*cs,0,ry,0);}
    if(opts.apron){   // a pangden: the striped apron married women wear over the bakhu, waist to shin
      const ry=opts.ry||0, lx=-0.035*h, lz=-0.078*h, cs=Math.cos(ry), sn=Math.sin(ry);   // flush with the front of the dress (the figure faces -z)
      for(let i=0;i<5;i++) k.box(0.15*h,0.08*h,0.012*h,PANGDEN[(i+opts.apron)%PANGDEN.length],x+lx*cs+lz*sn,y+(0.53-i*0.08)*h,z-lx*sn+lz*cs,0,ry,0);}
    if(topi&&!k.model('topip',{len:0.2},x+f.hx*h,y+(f.top-0.06)*h,z+f.hz*h,0,h/1.6)) k.cyl(0.08*h,0.09*h,0x5a3a7a,x+f.hx*h,y+(f.top-0.01)*h,z+f.hz*h,8);
    return {top,skin:sk,h};
  }
  k.cyl(0.2,0.95,cloth,x,y+0.5,z,8,0,0,0,1.25); k.sph(0.14,sk,x,y+1.12,z,8);
  k.sph(0.145,hair,x,y+1.17,z+0.02,8,1,0.8,1);
  if(opts.topi) k.cyl(0.13,0.14,0x5a3a7a,x,y+1.28,z,8,0,0,0,1.1);
  return {top:cloth,skin:sk,h:1.3};
}
