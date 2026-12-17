// Takes the little pictures on the runner screen's tiles, in the game itself: every jacket, pair of jeans, hat, thing to carry,
// move, puppy, and each runner's own outfits (runners with more than one). Run it again after any of them changes.
// Usage: node tools/wearpics.mjs [id ...]   → assets/wear/<id>.webp (things that stay on this computer: local/wear/pics/)
import { mkdirSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import { serve, launch, boot, ROOT } from '../tests/lib/browser.mjs';
const only = process.argv.slice(2), W = 264, H = 222; setTimeout(() => { console.log('timed out'); process.exit(2); }, 240000);
// how far into a move its picture is taken, and from where
const MOVE_AT = { hiphop: 0.36, taunt: 0.45, gesture: 0.4, neener: 0.4, shoulder: 0.5, boxer: 0.45, cutit: 0.5, cantsee: 0.45 };
const { server, port } = await serve(), b = await launch({ debugPort: 9300 + Math.floor(Math.random() * 600), size: '900,600' });
try {
  await b.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false }); await boot(b, port);
  await b.ev('(async()=>{for(let i=0;i<300&&!lateModelsDone;i++) await new Promise(r=>setTimeout(r,100))})()');
  await b.ev(`window.PIC=(()=>{const s=new THREE.Scene(); s.add(new THREE.HemisphereLight(0xffffff,0xb89a6a,1.15)); const L=new THREE.DirectionalLight(0xfff2dd,1.15); L.position.set(-2,3.5,-4); s.add(L); const c=new THREE.PerspectiveCamera(24,${W}/${H},.05,50);
    const wait=async f=>{for(let i=0;i<120&&!f();i++) await new Promise(r=>setTimeout(r,60)); if(!f()) throw new Error('not loaded');};
    /** Frames an object (seen from the front and a little to the side) so it fills the picture, and returns it. */
    const shoot=(o,{yaw=.35,pitch=.08,fill=.86,box}={})=>{renderer.setClearColor(0xfcebc1,1);
      while(s.children.length>2) s.remove(s.children[2]); s.add(o); o.updateMatrixWorld(true); const B=box||new THREE.Box3().setFromObject(o), m=B.getCenter(new THREE.Vector3()), z=B.getSize(new THREE.Vector3()), th=Math.tan(12*Math.PI/180), wide=Math.abs(Math.cos(yaw))*z.x+Math.abs(Math.sin(yaw))*z.z, D=Math.max(z.y,wide/(${W}/${H}))/2/th/fill+Math.min(0.2,z.z/2);
      c.position.set(m.x-Math.sin(yaw)*D*Math.cos(pitch),m.y+Math.sin(pitch)*D,m.z-Math.cos(yaw)*D*Math.cos(pitch)); c.lookAt(m); renderer.setPixelRatio(1); renderer.setSize(${W},${H}); renderer.toneMappingExposure=1; renderer.render(s,c); return renderer.domElement.toDataURL('image/webp',.86);};
    /** The box round a set of points of a skinned mesh, where they are now. */
    const skinBox=(m,keep)=>{const B=new THREE.Box3(), v=new THREE.Vector3(), P=m.geometry.attributes.position, I=m.geometry.index.array; m.updateMatrixWorld(true); m.skeleton.update(); for(let k=0;k<I.length;k+=3){const i=I[k]; v.fromBufferAttribute(P,i); m.boneTransform(i,v); v.multiplyScalar(1/255); v.applyMatrix4(m.matrixWorld); if(!keep||keep(v)) B.expandByPoint(v);} return B;};
    const bodyOf=R=>{let m=null; R.root.traverse(o=>{if(o.isSkinnedMesh&&o.visible&&(!m||o.geometry.index.count>m.geometry.index.count)) m=o;}); return m;};
    const make=async(who,fit,wear)=>{fetchRig(who); await wait(()=>rigReady(who)); const mid=RIG_OF(who); for(const k of ['top','legs']) if(wear[k]) fetchWear(wearFile(wear[k],mid)); const shoe=wear.feet&&SHOES[wear.feet].model; if(shoe&&!MODELS[shoe]){fetchWear(shoe); await wait(()=>MODELS[shoe]);} await wait(()=>['top','legs'].every(k=>!wear[k]||MODELS[wearFile(wear[k],mid)])); const R=buildRaju(fit,who,wear); R.who=who; R.root.rotation.y=0; return R;};
    return {shoot,skinBox,bodyOf,make,wait};})(); 1`);
  const jobs = await b.ev(`(()=>{const C=KDCore.CLOTHES, o=Object.keys(C).filter(c=>!C[c].local||haveLocal).map(c=>({id:c,slot:C[c].slot,local:!!C[c].local})); for(const r of RUN_KEYS) if(Object.keys(WARDROBE[r]).length>1) for(const k of Object.keys(WARDROBE[r])) o.push({id:r+'-'+k,slot:'fit',who:r,fit:k}); o.push({id:'pet',slot:'pup'},{id:'lab',slot:'pup'},{id:'trot',slot:'pup'}); return o;})()`);
  for (const j of jobs) {
    if (only.length && !only.includes(j.id)) continue;
    const d = await b.ev(`(async()=>{const j=${JSON.stringify(j)}, G=PIC; try{
      const on=KDCore.FOR_WOMEN.includes(j.id)?'biralo':'majid';   // who models it
      if(j.slot==='top'||j.slot==='legs'){   // the garment alone, as it hangs on Pablo (women's things: on Biralo Didi)
        const R=await G.make(on,'classic',{[j.slot]:j.id}); R.arms[0].sh.rotation.z=-.3; R.arms[1].sh.rotation.z=.3; R.sync&&R.sync(); const f=MODELS[wearFile(j.id,on)], n=f.geo.attributes.position.count; let g=null; R.root.traverse(o=>{if(o.isSkinnedMesh){ if(o.geometry.attributes.position.count===n) g=o; else o.visible=false;} else if(o.isMesh) o.visible=false;}); return G.shoot(R.root,{box:G.skinBox(g),yaw:j.slot==='legs'?.5:.3,fill:j.slot==='legs'?.92:KDCore.FOR_WOMEN.includes(j.id)?.98:1.3}); }
      if(j.slot==='head'){const R=await G.make('majid','classic',{head:j.id}); R.arms.forEach(a=>{a.sh.rotation.x=.05;a.el.rotation.x=.2;}); R.sync&&R.sync(); const b=G.skinBox(G.bodyOf(R),v=>v.y>1.2); b.max.y+=.1; return G.shoot(R.root,{box:b,yaw:.45,fill:1.5});}
      if(j.slot==='feet'){const R=await G.make(on==='biralo'?'shila':on,'classic',{feet:j.id}); R.sync&&R.sync(); const g0=modelGeo(SHOES[j.id].model,SHOES[j.id].fit), B=new THREE.Box3(); R.root.updateMatrixWorld(true); R.root.traverse(o=>{if(o.geometry===g0) B.expandByObject(o);}); B.max.y+=.04; return G.shoot(R.root,{box:B,yaw:.9,pitch:.2,fill:.92});}   // the pair, on Pablo's feet
      if(j.slot==='belt'){const m=modelMesh('khukuri',{h:.42}), g=new THREE.Group(); m.material=RUNNER_MAT_DS; m.rotation.z=-.9; g.add(m); return G.shoot(g,{yaw:0,pitch:0,fill:.85});}
      if(j.slot==='hand'){const R=await G.make('majid','classic',{hand:'selfie'}); R.arms[0].sh.rotation.x=.05; R.arms[0].el.rotation.x=.2; R.arms[1].sh.rotation.x=2.2; R.arms[1].el.rotation.x=.3; R.sync&&R.sync(); const b=G.skinBox(G.bodyOf(R),v=>v.y>.95); const tip=new THREE.Vector3(0,-.84,0); R.root.updateMatrixWorld(true); R.selfie.localToWorld(tip); b.expandByPoint(tip); tip.x-=.08; tip.y+=.05; b.expandByPoint(tip); return G.shoot(R.root,{box:b,yaw:.7,fill:.8});}
      if(j.slot==='move'){emoteClip(j.id); await G.wait(()=>EMOTES[j.id]); const R=await G.make('majid','classic',{}); R.sync([{w:R.rig.wear(EMOTES[j.id],[]),p:${JSON.stringify(MOVE_AT)}[j.id]||.4,mix:1}]); return G.shoot(R.root,{box:G.skinBox(G.bodyOf(R),j.id==='hiphop'?null:v=>v.y>.62),yaw:.35,fill:j.id==='hiphop'?.96:1.16});}
      if(j.slot==='fit'){const R=await G.make(j.who,j.fit,{}); if(j.who==='biralo'&&j.fit==='jacket') await G.wait(()=>MODELS.biralo_jacket); R.arms.forEach(a=>{a.sh.rotation.x=.05;a.el.rotation.x=.2;}); R.sync&&R.sync(); return G.shoot(R.root,{box:G.skinBox(G.bodyOf(R),v=>v.y>.85&&Math.abs(v.x)<.3),yaw:.35,fill:1});}
      if(j.id==='trot'){await G.wait(()=>trotPup()); trot.g.visible=true; trot.g.position.set(0,0,0); trot.g.rotation.set(0,0,0); trot.mix=0; trot.st=0.2; poseTrot(0,0); trot.g.updateMatrixWorld(true); let m=null; trot.g.traverse(o=>{if(o.isSkinnedMesh) m=o;}); return G.shoot(trot.g,{box:G.skinBox(m,v=>v.y>.25&&v.z<.05),yaw:.6,fill:.92});}
      if(j.id==='lab'){await G.wait(()=>labPup()); lab.g.visible=true; lab.g.position.set(0,0,0); lab.g.rotation.set(0,0,0); lab.mix=0; poseLab(0,.3,0); let m=null; lab.g.traverse(o=>{if(o.isSkinnedMesh) m=o;}); return G.shoot(lab.g,{box:G.skinBox(m,v=>v.y>.2&&v.z<.1),yaw:.6,fill:.92});}
      pup.g.visible=true; pup.g.position.set(0,0,0); pup.g.rotation.set(0,0,0); pup.mix=0; poseDog(pup,0,2.6,0,false); pup.g.updateMatrixWorld(true); let m=null; pup.g.traverse(o=>{if(o.isSkinnedMesh) m=o;}); return G.shoot(pup.g,{box:G.skinBox(m,v=>v.z<-.12&&v.y>.2),yaw:.6,fill:.95});
    }catch(e){return 'ERR '+e.stack;} })()`);
    if (!d || d.startsWith('ERR')) { console.log(j.id, d); continue; }
    const f = path.join(ROOT, j.local ? 'local/wear/pics' : 'assets/wear', j.id + '.webp'), B = Buffer.from(d.split(',')[1], 'base64'); mkdirSync(path.dirname(f), { recursive: true }); writeFileSync(f, B); console.log(path.relative(ROOT, f), (B.length / 1024).toFixed(1) + ' KB');
  }
} finally { if (b.errors.length) console.log(b.errors.slice(0, 4)); b.close(); server.close(); process.exit(0); }
