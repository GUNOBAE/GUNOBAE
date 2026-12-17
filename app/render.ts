import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import type {Rig,Joint,StageState} from './stage';

type Renderer={render:(scene:T.Scene,camera:T.Camera)=>void,setSize:(w:number,h:number)=>void,dispose:()=>void};

const clamp=T.MathUtils.clamp;
const release=(root:T.Object3D)=>{
 const mats=new Set<T.Material>();
 root.traverse(n=>{
  if(n instanceof T.Mesh){
   n.geometry.dispose();
   if(n instanceof T.InstancedMesh)n.dispose();
   for(const mat of Array.isArray(n.material)?n.material:[n.material])mats.add(mat)
  }
 });
 for(const mat of mats){
  for(const v of Object.values(mat))if(v instanceof T.Texture)v.dispose();
  mat.dispose()
 }
};
async function expressions(){
 const names=['neutral','happy','surprised','happy','neutral','happy'];
 const moods=await Promise.all([...new Set(names)].map(async name=>{
  const t=await new T.TextureLoader().loadAsync('./faces/'+name+'.svg');
  t.colorSpace=T.SRGBColorSpace;t.flipY=true;t.anisotropy=8;
  return [name,t] as const
 }));
 const map=new Map(moods);
 return {get:(time:number)=>map.get(time<.55?'neutral':time<4.1?'happy':names[Math.floor(((time-4.1)%14)/14*names.length)])!,dispose:()=>moods.forEach(([,m])=>m.dispose())}
}
export async function mount(id:Rig,holder:HTMLDivElement,c:StageState,readout:(n:number[],g:number)=>void,cancel:()=>boolean,mark?:(index:number,x:number,y:number,visible:boolean)=>void,greet?:(show:boolean)=>void){
 const canvas=document.createElement('canvas');
 const camera=id==='wall'?new T.PerspectiveCamera(20,1,1,4200):new T.OrthographicCamera(-2,2,2,-2,.01,10000);
 const scene=new T.Scene();
 const src=id==='tendon'?'inmoov':id;
 const model=(await new GLTFLoader().loadAsync('./models/'+src+'.glb')).scene;
 if(cancel()){release(model);return}
 scene.add(model);
 let axes:readonly Joint[]=[];
 let update:(t:number,amount:number)=>void=()=>{};
 let cleanup=()=>{};
 let optics:ReturnType<typeof import('./wall-rig').rigWall>|undefined;
 let anchors:T.Object3D[]=[];
 if(id==='so'){
  const {rigSo,soJoints,soWave,soSequence}=await import('./so-rig');
  const {update:pose}=rigSo(model);
  axes=soJoints;c.joints=axes.map(a=>a.initial);
  let last=0;
  update=(t,amount)=>{
   if(c.focus)c.joints[5]=c.grip;
   else if(c.program!=='pose'){
    c.joints=c.program==='wave'?soWave(t):soSequence(t);
    if(t-last>.045||t<=last){last=t;readout(c.joints,0)}
   }
   pose(c.joints,c.program==='cube'?t:undefined,amount,c.focus)
  }
 }else if(id==='bmo'){
  const {rigBmo}=await import('./bmo-rig');
  const bmo=rigBmo(model);
  const faces=await expressions(),lcd=bmo.screen.material;
  lcd.color.set(0xffffff);
  cleanup=faces.dispose;
  update=(t,amount)=>{
   bmo.update(t,amount);
   const tex=faces.get(t);
   if(lcd.map!==tex){lcd.map=tex;lcd.needsUpdate=true}
  }
 }else if(id==='wall'){
  optics=(await import('./wall-rig')).rigWall(model);update=optics.update
 }else if(id==='r3'){
  const dog=(await import('./r3-rig')).rigR3(model);
  update=dog.update;anchors=dog.anchors
 }else{
  const hand=(await import('./inmoov-rig')).rigInmoov(model);
  update=(_,amount)=>hand.update(c.grip/100,amount)
 }
 if(cancel()){cleanup();release(model);return}
 update(0,0);
 const sky=new T.HemisphereLight(0xfffaff,0xbbc9dc,1.68);
 scene.add(sky);
 const lamp=(color:number,power:number,x:number,y:number,z:number)=>{
  const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light);return light;
 };
 const keyLight=lamp(0xfff7ed,2.02,-4,6,4);
 lamp(0xcde5ff,1.7,3,3,-5);
 const fill=lamp(0xfffdfa,.69,4,2,6);
 model.traverse(n=>{
  if(n instanceof T.Mesh&&n.material instanceof T.MeshStandardMaterial){
   if(!optics)n.material.metalness=Math.min(n.material.metalness,.42);
   n.material.roughness=Math.max(n.material.roughness,.28)
  }
 });
 let renderer:Renderer;
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'default'});
 if(gl){
  const r=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  // Extra samples keep CAD edges crisp on ordinary 1x displays.
  const ratio=window.devicePixelRatio||1;
  if(optics){
    sky.intensity=.98;keyLight.intensity=2.45;fill.intensity=.53;
    keyLight.position.multiplyScalar(106);
    keyLight.shadow.mapSize.set(1536,1536);
    Object.assign(keyLight.shadow.camera,{left:-300,right:300,top:300,bottom:-300,near:90,far:1700});
    keyLight.shadow.camera.updateProjectionMatrix();
    keyLight.shadow.normalBias=.42;keyLight.shadow.bias=-.00012;
    keyLight.castShadow=true;
    r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
    // Provide broad studio reflection cards for the metal housings.
    const studio=new RoomEnvironment(),generator=new T.PMREMGenerator(r);
    const target=generator.fromScene(studio,.035);
    scene.environment=target.texture;scene.environmentIntensity=.53;
    generator.dispose();studio.dispose();
    cleanup=()=>{keyLight.shadow.dispose();target.dispose()}
  }
  r.setPixelRatio(optics?clamp(ratio,2.25,2.8):id==='bmo'?clamp(ratio,2,2.65):clamp(ratio,1.4,2));
  renderer={setSize:(w,h)=>r.setSize(w,h,false),render:(s,c)=>r.render(s,c),dispose:()=>{r.dispose();r.forceContextLoss()}}
 }else{
  renderer=(await import('./software')).software(canvas,optics?2.15:id==='bmo'?2:1.2)
 }
 if(cancel()){renderer.dispose();cleanup();release(model);return}
 // Track the visible silhouette in camera coordinates. Sparse samples keep moving
 // assemblies in frame without traversing the full CAD vertex buffer each frame.
 const geometry=new Map<T.BufferGeometry,Float32Array>();
 const probes:{obj:T.Mesh,pts:Float32Array,local?:T.Matrix4}[]=[];
 model.traverse(n=>{
  if(!(n instanceof T.Mesh))return;
  const geo=n.geometry as T.BufferGeometry;
  let pts=geometry.get(geo);
  if(!pts){
   const pos=geo.getAttribute('position');
   if(!pos)return;
   const data:number[]=[];
   const stride=Math.max(1,Math.ceil(pos.count/220));
   for(let i=0;i<pos.count;i+=stride)data.push(pos.getX(i),pos.getY(i),pos.getZ(i));
   pts=new Float32Array(data);
   geometry.set(geo,pts)
  }
  if(n instanceof T.InstancedMesh){
   for(let i=0;i<n.count;i++){
    const local=new T.Matrix4();n.getMatrixAt(i,local);
    probes.push({obj:n,pts,local})
   }
  }else probes.push({obj:n,pts})
 });
 const focus=new T.Vector3(),tmp=new T.Matrix4();
 const initial=new T.Box3().setFromObject(model);
 const size=initial.getSize(new T.Vector3()).length()||1;
 const distance=optics?1050:size*8;
 camera.near=distance*.001;camera.far=distance*2.5;
 const orbit=new T.Vector3();
 holder.appendChild(canvas);
 const shadow=document.createElement('span');
 shadow.className='contact-shadow';
 holder.insertBefore(shadow,canvas);
 let width=0,height=0,dirty=true;
 const resize=()=>{
  width=holder.clientWidth;height=holder.clientHeight;
  if(width&&height){renderer.setSize(width,height);dirty=true}
 };
 resize();
 const observer=new ResizeObserver(resize);
 observer.observe(holder);
 let visible=true;
 const visibility=new IntersectionObserver(([e])=>{visible=e.isIntersecting;dirty=true});
 visibility.observe(holder);
 let detail=0,handPhase=0,wasPlaying=c.playing;
 let frame=0,clock=0,last=0,amount=0,reset=0,program=c.program,prev='',span=0,centreX=0,centreY=0;
 const baseYaw={bmo:.46,so:0,wall:.31,tendon:-.40,r3:.57}[id];
 const basePitch={bmo:.265,so:.23,wall:.132,tendon:.14,r3:.245}[id];
 const anchorPoint=new T.Vector3();
 let previousFocus=c.focus,greeting=false;
 const isHero=!!holder.closest('.showcase');
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function tick(now:number){
  frame=requestAnimationFrame(tick);
  if(!visible||!width||!height||document.hidden||(isHero&&document.querySelector('dialog[open]'))){last=0;return}
  if(!dirty&&now-last<(gl?15:37))return;
  const dt=last?Math.min(.09,(now-last)/1000):0;
  last=now;
  if(program!==c.program||reset!==c.reset){
   program=c.program;clock=0;reset=c.reset;dirty=true
  }
  if(previousFocus!==c.focus){dirty=true;previousFocus=c.focus}
  const zoomTarget=optics&&c.focus?1:0;
  const movingLens=detail!==zoomTarget;
  detail=reduce?zoomTarget:T.MathUtils.damp(detail,zoomTarget,7.8,dt);
  if(Math.abs(detail-zoomTarget)<.002)detail=zoomTarget;
  const hand=id==='tendon'||(id==='so'&&c.focus);
  const goal=Number(c.explode);
  const active=c.playing&&goal===0&&amount===0;
  if(active)clock+=dt;
  const key=[c.program,c.grip,c.rotateX,c.rotateY,goal,c.playing,c.focus,...c.joints].join();
  if(!dirty&&!movingLens&&key===prev&&!active&&goal===amount)return;
  prev=key;
  if(hand&&active){
   if(!wasPlaying)handPhase=Math.acos(clamp(1-c.grip/50,-1,1));
   handPhase+=dt*1.4;
   c.grip=50*(1-Math.cos(handPhase));
   readout([],c.grip)
  }
  wasPlaying=active;
  amount=reduce?goal:T.MathUtils.damp(amount,goal,7.3,dt);
  if(Math.abs(amount-goal)<.003)amount=goal;
  update(clock,amount);
  model.updateMatrixWorld(true);
  const auto=c.rotateX===0&&c.rotateY===0;
  const drift=id==='wall'?.165*Math.sin(clock*.5):id==='bmo'?-.24*Math.sin(clock*.59):id==='r3'?.33*Math.sin(clock*.46):hand?.16*Math.sin(clock*.85):0;
  const yOffset={r3:.46,wall:.32,bmo:.29,tendon:-.1,so:0}[id];
  const yaw=baseYaw+c.rotateX+(auto?(drift*(1-amount)+amount*yOffset):0);
  const pitch=clamp(basePitch+c.rotateY-.105*detail+amount*(id==='r3'?.085:.115),-1.37,1.42);
  if(id==='bmo'&&greet){
   // Use the same clock as the servo and LCD. Pausing or hiding the viewer
   // freezes all three, while inspecting the rear or parts hides the caption.
   const show=clock>=.65&&clock<3.72&&goal===0&&amount===0&&Math.cos(yaw)>.52&&Math.abs(pitch)<.85;
   if(show!==greeting){greeting=show;greet(show)}
  }
  orbit.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  const workingDistance=distance+amount*660;
  camera.position.copy(orbit).multiplyScalar(workingDistance);camera.lookAt(0,0,0);camera.updateMatrixWorld();
  let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
  for(const {obj,pts,local} of probes){
   let n:T.Object3D|null=obj;
   while(n&&n.visible)n=n.parent;
   if(n)continue;
   tmp.multiplyMatrices(camera.matrixWorldInverse,obj.matrixWorld);
   if(local)tmp.multiply(local);
   const m=tmp.elements;
   for(let i=0;i<pts.length;i+=3){
    const a=pts[i],b=pts[i+1],d=pts[i+2];
    const q=optics?workingDistance/-(a*m[2]+b*m[6]+d*m[10]+m[14]):1;
    const x=(a*m[0]+b*m[4]+d*m[8]+m[12])*q,y=(a*m[1]+b*m[5]+d*m[9]+m[13])*q;
    xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);
   }
  }
  if(!Number.isFinite(xmin))return;
  const aspect=width/height;
  // Fixed framing over a full cycle keeps the wrist/base stationary as
  // the fingers close. Extents are measured from the complete pose tracks.
  const fixed=auto&&!c.focus&&amount===0&&goal===0?(
    id==='tendon'?[5,-5,184,342]:
    id==='so'&&program==='wave'?[.103,.113,2.315,1.78]:
    id==='so'&&program==='cube'?[-.074,-.106,1.96,1.9]:null):null;
  const cx=fixed?fixed[0]:(xmax+xmin)/2,cy=fixed?fixed[1]:(ymax+ymin)/2;
  const wanted=Math.max((fixed?fixed[2]:(xmax-xmin))/aspect,fixed?fixed[3]:(ymax-ymin))*(id==='so'?1.12:optics?1.115:1.15);
  const follow=dirty||!active||!auto?1:1-Math.exp(-dt*(id==='so'?12:6));
  centreX+=follow*(cx-centreX);centreY+=follow*(cy-centreY);
  span+=follow*(wanted-span);
  span=Math.max(span,2.06*Math.max((xmax-centreX)/aspect,(centreX-xmin)/aspect,ymax-centreY,centreY-ymin));
  if(camera instanceof T.PerspectiveCamera&&optics){
    const d=T.MathUtils.lerp(workingDistance,460,detail)
    const frameHeight=T.MathUtils.lerp(span,Math.max(103,187/aspect),detail)
    camera.position.copy(orbit).multiplyScalar(d).addScaledVector(optics.focalPoint(),detail)
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(frameHeight/(2*d)))
    camera.setViewOffset(width,height,centreX*(1-detail)*height/frameHeight,-centreY*(1-detail)*height/frameHeight,width,height)
    camera.updateMatrixWorld()
    optics.shade(camera)
  }else if(camera instanceof T.OrthographicCamera){
    focus.set(centreX,centreY,0).applyQuaternion(camera.quaternion);
    camera.position.add(focus);
    camera.left=-span*aspect*.5;camera.right=-camera.left;
    camera.bottom=-span*.5;camera.top=-camera.bottom;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  shadow.style.top=(50+(centreY-ymin)*100/span)+'%';
  shadow.style.width=Math.min(78,(xmax-xmin)*90/(span*aspect))+'%';
  shadow.style.opacity=String((1-detail)*(1-amount*.78)*(hand?.5:optics?1:.93));
  if(mark&&anchors.length){
   anchors.forEach((a,i)=>{
    a.getWorldPosition(anchorPoint).project(camera);
    mark(i,(1+anchorPoint.x)*50,(1-anchorPoint.y)*50,amount>=.84)
   })
  }
  renderer.render(scene,camera);
  dirty=false
 }
 frame=requestAnimationFrame(tick);
 return {axes,dispose:()=>{
  cancelAnimationFrame(frame);observer.disconnect();visibility.disconnect();
  canvas.remove();shadow.remove();cleanup();release(scene);renderer.dispose()
 }}
}
