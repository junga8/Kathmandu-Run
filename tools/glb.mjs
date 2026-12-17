import {readFileSync,writeFileSync,rmSync} from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import zlib from 'node:zlib'; import {execFileSync} from 'node:child_process';
export function png(b){ // decode
  let o=8,idat=[],w,h,bd,ct,plte,trns; while(o<b.length){const l=b.readUInt32BE(o),t=b.toString('latin1',o+4,o+8),d=b.subarray(o+8,o+8+l);o+=12+l;
    if(t==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);bd=d[8];ct=d[9];if(d[12])throw 'interlaced'}else if(t==='PLTE')plte=d;else if(t==='tRNS')trns=d;else if(t==='IDAT')idat.push(d)}
  if(bd!==8)throw 'bitdepth '+bd; const ch={0:1,2:3,3:1,4:2,6:4}[ct],r=zlib.inflateSync(Buffer.concat(idat)),st=w*ch,px=Buffer.alloc(st*h);
  for(let y=0;y<h;y++){const f=r[y*(st+1)];for(let x=0;x<st;x++){const a=x>=ch?px[y*st+x-ch]:0,u=y?px[(y-1)*st+x]:0,c=x>=ch&&y?px[(y-1)*st+x-ch]:0;let v=r[y*(st+1)+1+x];
    if(f===1)v+=a;else if(f===2)v+=u;else if(f===3)v+=(a+u)>>1;else if(f===4){const p=a+u-c,pa=Math.abs(p-a),pb=Math.abs(p-u),pc=Math.abs(p-c);v+=pa<=pb&&pa<=pc?a:pb<=pc?u:c}px[y*st+x]=v&255}}
  const out=new Uint8Array(w*h*4);for(let i=0;i<w*h;i++){let q;if(ct===3){const k=px[i];q=[plte[k*3],plte[k*3+1],plte[k*3+2],trns&&k<trns.length?trns[k]:255]}else if(ct===2)q=[px[i*3],px[i*3+1],px[i*3+2],255];else if(ct===6)q=[...px.subarray(i*4,i*4+4)];else if(ct===0)q=[px[i],px[i],px[i],255];else q=[px[i*2],px[i*2],px[i*2],px[i*2+1]];out.set(q,i*4)}
  return {w,h,d:out}}
const crcT=[...Array(256)].map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc=b=>{let c=~0;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return(~c)>>>0};
export function writePNG(f,w,h,rgb){const raw=Buffer.alloc((w*3+1)*h);for(let y=0;y<h;y++)for(let x=0;x<w*3;x++)raw[y*(w*3+1)+1+x]=rgb[y*w*3+x];
  const ck=(t,d)=>{const b=Buffer.alloc(12+d.length);b.writeUInt32BE(d.length,0);b.write(t,4,'latin1');d.copy(b,8);b.writeUInt32BE(crc(b.subarray(4,8+d.length)),8+d.length);return b};
  const H=Buffer.alloc(13);H.writeUInt32BE(w,0);H.writeUInt32BE(h,4);H[8]=8;H[9]=2;writeFileSync(f,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ck('IHDR',H),ck('IDAT',zlib.deflateSync(raw)),ck('IEND',Buffer.alloc(0))]))}
export const mul=(a,b)=>{const r=new Array(16).fill(0);for(let c=0;c<4;c++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)r[c*4+i]+=a[k*4+i]*b[c*4+k];return r};
export const app=(m,p,w=1)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]*w);
const trs=n=>{if(n.matrix)return n.matrix;const t=n.translation||[0,0,0],[x,y,z,w]=n.rotation||[0,0,0,1],s=n.scale||[1,1,1];
  return[(1-2*(y*y+z*z))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,2*(x*y-z*w)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*w)*s[1],0,2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(x*x+y*y))*s[2],0,...t,1]};
/** Any picture (JPEG too), at most `max` pixels a side, as {w,h,d: RGBA bytes}: read by Python's PIL. Passed through files: a big picture through a pipe now and then hung both programs. */
let picN=0; const pic=(d,max)=>{const f=path.join(os.tmpdir(),`glbpic-${process.pid}-${picN++}`);writeFileSync(f,d);
  try{execFileSync('python3',['-c','import sys,struct\nfrom PIL import Image\nim=Image.open(sys.argv[2]).convert("RGBA")\nim.thumbnail((int(sys.argv[1]),)*2)\nopen(sys.argv[2]+".raw","wb").write(struct.pack("<II",*im.size)+im.tobytes())',String(max),f],{cwd:'/',timeout:60000});const o=readFileSync(f+'.raw');return{w:o.readUInt32LE(0),h:o.readUInt32LE(4),d:new Uint8Array(o.subarray(8))};}
  finally{rmSync(f,{force:true});rmSync(f+'.raw',{force:true});}};
/** The game's 22 bones, and which of them a joint of a downloaded skeleton stands for (Mixamo and 3ds Max Biped names); null for fingers' ends and the like. */
export const BONES=['Hips','Spine','Spine1','Spine2','Neck','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightShoulder','RightArm','RightForeArm','RightHand','RightUpLeg','RightLeg','RightFoot','RightToeBase'];
export function gameBone(n){
  let m=/mixamorig:([A-Za-z]+\d?)/.exec(n); if(m){const b=m[1]; return BONES.includes(b)?b:/^(Left|Right)Hand/.test(b)?b.slice(0,b.indexOf('Hand')+4):/^Head/.test(b)?'Head':/^(Left|Right)Toe/.test(b)?/^(Left|Right)/.exec(b)[0]+'ToeBase':null;}
  m=/[_ ]([LR])[_ ]?(Thigh|Calf|Foot|Toe0|Clavicle|UpperArm|Forearm|Hand|Finger|ForeTwist|ThighTwist|Feather)/i.exec(n); const S=m&&(m[1]==='L'?'Left':'Right');
  if(m) return S+{thigh:'UpLeg',calf:'Leg',foot:'Foot',toe0:'ToeBase',clavicle:'Shoulder',upperarm:'Arm',forearm:'ForeArm',hand:'Hand',finger:'Hand',foretwist:'ForeArm',thightwist:'UpLeg',feather:'Shoulder'}[m[2].toLowerCase()];
  if(/Elbow_L/.test(n)) return 'LeftForeArm'; if(/Elbow_R/.test(n)) return 'RightForeArm'; if(/Breast|Necktie/.test(n)) return 'Spine2'; if(/Ponytail|Hair|Eye|(Bip001_|bip )Head/.test(n)) return 'Head'; if(/(Bip001_|bip )Neck/.test(n)) return 'Neck';
  m=/^(Left|Right)(Thigh|Shin|Foot|Toe|Shoulder|Arm|ForeArm|Hand|Finger)(?![A-Za-z])|^(Left|Right)(Finger)\d/.exec(n); if(m) return (m[1]||m[3])+{Thigh:'UpLeg',Shin:'Leg',Foot:'Foot',Toe:'ToeBase',Shoulder:'Shoulder',Arm:'Arm',ForeArm:'ForeArm',Hand:'Hand',Finger:'Hand'}[m[2]||m[4]];   // (Kinetix names)
  m=/^(?:(Hips|Neck|Head)|Spine([1-4]))_\d+$/.exec(n); if(m) return m[1]||['Spine','Spine1',null,'Spine2'][m[2]-1];
  return /Spine2/.test(n)?'Spine2':/Spine1/.test(n)?'Spine1':/(Bip001_|bip )Spine/.test(n)?'Spine':/Pelvis/.test(n)?'Hips':null;}
/** The joint that stands for each game bone (the bone itself, not a twist or a finger that moves with it). */
export const mainJoint=n=>!/Twist|Finger|Breast|Necktie|Hair|Pony|Eye|Feather|Elbow|Bone_|Thumb|Index|Middle|Ring|Pinky|End|_end/i.test(n);
const unskin=m=>{const s=m[0]**2+m[1]**2+m[2]**2,r=[m[0]/s,m[4]/s,m[8]/s,0,m[1]/s,m[5]/s,m[9]/s,0,m[2]/s,m[6]/s,m[10]/s,0,0,0,0,1];for(let i=0;i<3;i++)r[12+i]=-(r[i]*m[12]+r[4+i]*m[13]+r[8+i]*m[14]);return r};   // inverse of a turn, shift and even scale
/** bind: the skinned parts as they were modelled (the resting T-pose), for a file whose first frame is already moving. */
export function load(p,max=0,bind=false){const b=readFileSync(p),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n)),bo=28+n;
  const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],c={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],T={5121:[1,'readUInt8'],5123:[2,'readUInt16LE'],5125:[4,'readUInt32LE'],5126:[4,'readFloatLE']}[a.componentType],st=v.byteStride||c*T[0],o=bo+(v.byteOffset||0)+(a.byteOffset||0),r=new Float64Array(a.count*c);
    for(let k=0;k<a.count;k++)for(let q=0;q<c;q++)r[k*c+q]=b[T[1]](o+k*st+q*T[0]);return r};
  const W=[],par=[];const walk=(i,m,p)=>{par[i]=p;W[i]=mul(m,trs(j.nodes[i]));for(const c of j.nodes[i].children||[])walk(c,W[i],i)};for(const r of j.scenes[0].nodes)walk(r,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],-1);
  if(bind)for(const s of j.skins||[]){const ib=acc(s.inverseBindMatrices);s.joints.forEach((jn,k)=>W[jn]=unskin([...ib.subarray(k*16,k*16+16)]));}
  const img=(j.images||[]).map(im=>{const v=j.bufferViews[im.bufferView];const d=b.subarray(bo+(v.byteOffset||0),bo+(v.byteOffset||0)+v.byteLength);return max?pic(d,max):im.mimeType==='image/png'?png(d):null});
  const parts=[];j.nodes.forEach((nd,i)=>{if(nd.mesh==null)return;for(const pr of j.meshes[nd.mesh].primitives){const A=pr.attributes,P=acc(A.POSITION),N=A.NORMAL!=null?acc(A.NORMAL):null,n=P.length/3,mt=j.materials[pr.material],pb=mt.pbrMetallicRoughness||{};
    const sg=(mt.extensions||{}).KHR_materials_pbrSpecularGlossiness||{},tx=pb.baseColorTexture||sg.diffuseTexture||mt.emissiveTexture,o={name:mt.name,n,mt,P:new Float64Array(n*3),N:new Float64Array(n*3),uv:A.TEXCOORD_0!=null?acc(A.TEXCOORD_0):null,col:A.COLOR_0!=null?acc(A.COLOR_0):null,I:pr.indices!=null?acc(pr.indices):Float64Array.from({length:n},(_,k)=>k),f:pb.baseColorFactor||sg.diffuseFactor||[1,1,1,1],img:tx?img[j.textures[tx.index].source]:null,J:A.JOINTS_0!=null?acc(A.JOINTS_0):null,Wt:A.WEIGHTS_0!=null?acc(A.WEIGHTS_0):null};
    const sk=nd.skin!=null&&o.J?j.skins[nd.skin]:null,ib=sk?acc(sk.inverseBindMatrices):null,JM=sk?sk.joints.map((jn,k)=>mul(W[jn],[...ib.subarray(k*16,k*16+16)])):null; o.joints=sk?sk.joints:null;
    for(let k=0;k<n;k++){let m=W[i];if(JM){m=new Array(16).fill(0);for(let q=0;q<4;q++){const w=o.Wt[k*4+q];if(w)JM[o.J[k*4+q]].forEach((v,e)=>m[e]+=v*w)}}
      o.P.set(app(m,[P[k*3],P[k*3+1],P[k*3+2]]),k*3);if(N){const v=app(m,[N[k*3],N[k*3+1],N[k*3+2]],0),l=Math.hypot(...v)||1;o.N.set(v.map(x=>x/l),k*3)}}
    parts.push(o)}});return{j,W,par,parts,img}}
const lin=c=>c<=0.0031308?c*12.92:1.055*Math.pow(c,1/2.4)-0.055;
export function sample(o,u,v){let c=o.f.slice(0,3).map(x=>lin(x)*255),a=o.f[3];if(o.img&&u!=null){const{w,h,d}=o.img;u-=Math.floor(u);v-=Math.floor(v);const x=Math.min(w-1,u*w|0),y=Math.min(h-1,v*h|0),i=(y*w+x)*4;c=c.map((q,k)=>q*d[i+k]/255);a*=d[i+3]/255}return[...c,a]}
// tris: list of {p:[3x3], c:fn(bary)->rgb}; view yaw
export function render(file,tris,bb,yaws,H=700){const sc=H*0.94/(bb[1][1]-bb[0][1]),Wd=Math.ceil(Math.max(bb[1][0]-bb[0][0],bb[1][2]-bb[0][2])*sc*1.05),T=Wd*yaws.length,rgb=new Uint8Array(T*H*3).fill(200),zb=new Float32Array(T*H).fill(-1e9),cx=(bb[0][0]+bb[1][0])/2,cz=(bb[0][2]+bb[1][2])/2;
  yaws.forEach((a,vi)=>{const ca=Math.cos(a),sa=Math.sin(a);for(const t of tris){const q=t.p.map(p=>{const x=p[0]-cx,z=p[2]-cz;return[Wd/2+(x*ca+z*sa)*sc,H*0.97-(p[1]-bb[0][1])*sc,-x*sa+z*ca]});const[A,B,C]=q,ar=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);if(Math.abs(ar)<1e-9)continue;
    const e1=[0,1,2].map(i=>B[i]-A[i]),e2=[0,1,2].map(i=>C[i]-A[i]),nx=e1[1]*e2[2]/sc-e1[2]*e2[1]/sc,ny=e1[2]*e2[0]-e1[0]*e2[2],nz=ar/sc,l=Math.hypot(nx,ny/sc,nz)||1,sh=0.6+0.4*Math.abs(nz/l);
    for(let y=Math.max(0,Math.ceil(Math.min(A[1],B[1],C[1])));y<=Math.min(H-1,Math.max(A[1],B[1],C[1]));y++)for(let x=Math.max(0,Math.ceil(Math.min(A[0],B[0],C[0])));x<=Math.min(Wd-1,Math.max(A[0],B[0],C[0]));x++){
      const w1=((x-A[0])*(C[1]-A[1])-(C[0]-A[0])*(y-A[1]))/ar,w2=((B[0]-A[0])*(y-A[1])-(x-A[0])*(B[1]-A[1]))/ar,w0=1-w1-w2;if(w0<-1e-6||w1<-1e-6||w2<-1e-6)continue;const z=w0*A[2]+w1*B[2]+w2*C[2],k=y*T+vi*Wd+x;if(z<=zb[k])continue;const c=t.c(w0,w1,w2);if(c[3]!=null&&c[3]<0.5)continue;zb[k]=z;for(let i=0;i<3;i++)rgb[k*3+i]=Math.min(255,c[i]*sh)}}});writePNG(file,T,H,rgb)}
export const bbox=parts=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const o of parts)for(let k=0;k<o.P.length;k++){lo[k%3]=Math.min(lo[k%3],o.P[k]);hi[k%3]=Math.max(hi[k%3],o.P[k])}return[lo,hi]};
