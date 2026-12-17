// chillibasket printable assembly, with GUNOBAE's vented back and separate storage cradle.
// Coordinates use the assembly's millimetre scale, Y up and Z towards the front.
import * as T from 'three'
import { makeOptic } from './wall-optics'

type Point = [number, number, number]
function paint(kind:'body'|'hatch') {
  const n=512, pixels=new Uint8Array(n*n*4)
  let seed=187
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const grain=Float32Array.from({length:n*n},random)
  function noise(x:number,y:number,d:number) {
    const i=x%d/d,j=y%d/d,a=x-x%d,b=y-y%d
    const v=(u:number,w:number)=>grain[(u%n)+(w%n)*n]
    return (1-i)*((1-j)*v(a,b)+j*v(a,b+d))+i*((1-j)*v(a+d,b)+j*v(a+d,b+d))
  }
  const sat=(x:number)=>Math.min(1,Math.max(0,x))
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=x+n*y
    const grainy=.39*noise(x,y,64)+.28*noise(x,y,16)+.2*noise(x,y,8)+.13*grain[k]
    const X=2*(x+.5)/n-1,Y=2*(y+.5)/n-1
    // Dark bronze wear along the edges and vertical recesses.
    const grooves=Math.min(Math.abs(X),Math.abs(Math.abs(X)-.689))
    const edge=Math.max(sat((Math.abs(X)-.84)*8),sat((Math.abs(Y)-.78)*6))
    const recess=sat((.083-grooves)*20)*sat((Y+.47)*28)*sat((.82-Y)*28)
    const wear=kind==='hatch'?edge*.52+recess*.92:0
    const stain=sat((grainy-.48)*1.07+wear*(.55+grainy*.7))
    const base=247+8*grain[k]-(y%4===0?5:0)
    pixels[4*k]=base-143*stain
    pixels[4*k+1]=base-181*stain
    pixels[4*k+2]=base-182*stain
    pixels[4*k+3]=255
  }
  const map=new T.DataTexture(pixels,n,n)
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  if(kind==='body')map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=8
  map.generateMipmaps=true
  map.colorSpace=T.SRGBColorSpace
  map.needsUpdate=true
  return map
}

export function rigWall(model:T.Group) {
  const skin=paint('body'),hatch=paint('hatch')
  const optics:ReturnType<typeof makeOptic>[]=[]
  const moving:{node:T.Group, origin:T.Vector3, delta:T.Vector3}[]=[]
  const parts: Record<string,T.Group>={}
  const meshes:T.Mesh[]=[]
  model.traverse(n=>{if(n instanceof T.Mesh) meshes.push(n)})
  function joint(name:string,pivot:Point,delta:Point,parent=model) {
    const node=new T.Group()
    node.name=name
    node.position.set(...pivot)
    model.add(node)
    if(parent!==model) parent.attach(node)
    moving.push({node,origin:node.position.clone(),delta:new T.Vector3(...delta)})
    return parts[name]=node
  }
  const zero:Point=[0,0,0]
  joint('Hardware',zero,zero)
  joint('Base',zero,[0,-49,0])
  joint('Back',zero,[0,5,-135])
  joint('Top',zero,[0,64,-45])
  const front=joint('Front',zero,[0,0,94])
  const door=joint('Door',[0,-86.3,74.2],[0,-27,68],front)
  const lower=joint('Lower',[0,21.3,19.08],[0,113,0])
  const upper=joint('Upper',[0,53.2,5.38],[0,32,0],lower)
  const head=joint('Head',[0,114.2,3.08],[0,32,0],upper)
  const cradle=joint('Cradle',[0,-105,0],[0,-100,0])
  for(let k=0;k<5;k++) joint('House'+k,zero,[0,0,0],cradle)
  for(const s of [-1,1]) {
    const tag=s>0?'P':'N'
    joint('Side'+tag,zero,[69*s,0,-18])
    joint('Wheel'+tag,zero,[115*s,-38,0])
    joint('Track'+tag,zero,[211*s,-38,0])
    const arm=joint('Arm'+tag,[89.5*s,14.7,-35.75],[142*s,63,12])
    joint('Hand'+tag,s>0?[115,-.9,82.8]:[-107.1,4.8,86.8],[0,0,65],arm)
    const eye=joint('Eye'+tag,[0,141.1,15.78],[41*s,0,0],head)
    joint('Rim'+tag,zero,[0,0,48],eye)
    joint('Lens'+tag,zero,[0,0,81],eye)
  }
  for(const mesh of meshes) {
    const [key,material]=mesh.name.split('_')
    parts[key].attach(mesh)
    if(!(mesh.material instanceof T.MeshStandardMaterial))continue
    if(material==='glass'){
      optics.push(makeOptic(mesh,key==='LensP'))
      continue
    }
    const mat=mesh.material
    mesh.castShadow=mesh.receiveShadow=true
    if(['copper','graphite','titanium','bronze','silver'].includes(material)){
      mat.metalness=material==='titanium'?.68:.51
      mat.roughness=material==='graphite'?.46:.31
    }
    if(material==='gun'){mat.roughness=.39;mat.metalness=.34}
    if(material==='track'){mat.roughness=.59;mat.metalness=.2}
    if(['dark','silver','red','white','blue','titanium','graphite','copper'].includes(material))continue
    const p=mesh.geometry.getAttribute('position')
    const uv=new Float32Array(p.count*2)
    const isPanel=material==='panel'
    for(let i=0;i<p.count;i++){
      // Positions in the packed CAD file are quantized to hundredths of a mm.
      const x=p.getX(i)*.01,y=p.getY(i)*.01,z=p.getZ(i)*.01
      if(isPanel){
        uv[2*i]=.5+x/125
        uv[2*i+1]=.5+(y+52)/85
      }else{
        uv[2*i]=(x+.72*z)*.013
        uv[2*i+1]=(y+.18*z)*.013
      }
    }
    mesh.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
    mesh.material.map=isPanel?hatch:skin
    mesh.material.needsUpdate=true
  }
  const {sin,PI}=Math
  const ease=(t:number,start:number,end:number)=>T.MathUtils.smootherstep(t,start,end)
  const focalPoint=new T.Vector3()
  return {
   focalPoint:()=>focalPoint.addVectors(optics[0].centre(),optics[1].centre()).multiplyScalar(.5),
   shade:(camera:T.Camera)=>{for(const optic of optics)optic.shade(camera)},
   update(t:number,amount:number){
    for(const p of moving) p.node.position.copy(p.origin).addScaledVector(p.delta,amount)
    const a=1-amount
    cradle.visible=amount>.01
    cradle.scale.setScalar(Math.max(.001,amount))
    // Notice the visitor, nod, wave twice on the hand's pin and lower the arm.
    const phase=t%13
    const lift=ease(phase,.27,1.09)-ease(phase,2.82,3.86)
    const glance=ease(phase,0,.75)-ease(phase,3.2,4.3)
    const pulse=ease(phase,.86,1.18)-ease(phase,2.71,3.06)
    const wave=pulse*sin((phase-1.1)*2*PI/0.87)
    const nod=ease(phase,.65,1.05)-ease(phase,1.05,1.62)
    head.rotation.y=a*(.28*sin(t*.82)*(1-glance)+glance*(.29+.11*sin(t*.5)))
    lower.rotation.x=a*(.045*sin(t*1.3)+.14*nod)
    upper.rotation.x=a*(-.07*sin(t*1.3)-.10*glance+.13*nod)
    door.rotation.x=1.2*a*(ease(phase,6.3,7.65)-ease(phase,9.18,10.55))
    for(const s of [-1,1]){
      const tag=s>0?'P':'N'
      parts['Eye'+tag].rotation.z=-s*(.26+a*(.04*sin(t*1.24+s*.48)-.115*glance+.13*nod))
      parts['Arm'+tag].rotation.x=a*(.165+.038*sin(t*1.3+s*.89)-(s>0?1.54*lift+.092*wave:.06*glance))
      parts['Hand'+tag].rotation.y=s>0?a*(.5*lift+.38*wave):0
    }
  }}
}
