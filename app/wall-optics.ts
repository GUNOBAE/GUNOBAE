import * as T from 'three'

const clamp = (v:number) => Math.min(1, Math.max(0, v))
const sq = (n:number) => n*n
const radial = (r:number, centre:number, width:number) => Math.exp(-sq((r-centre)/width))
const axis = new T.Vector3(.000145,.02786,.99961).normalize()
const up = new T.Vector3().crossVectors(axis,new T.Vector3(1,0,0)).normalize()
const right = new T.Vector3().crossVectors(up,axis)

// Shade the glass in its own optical frame. A ray refracted at the curved
// front element lands on the recessed stop. The studio reflections instead
// depend on the world-space normal of each point on the dome. Updating the
// surface colours serves WebGL and the software viewer with the same optics.
export function makeOptic(mesh:T.Mesh,positive:boolean) {
 const centre=positive?new T.Vector3(32.23,143.03,78.20):new T.Vector3(-32.184,144.13,78.18)
 const position=mesh.geometry.getAttribute('position')
 const samples=new Float32Array(position.count*6)
 const p=new T.Vector3()
 const radius=18.1, sphere=37
 const color=new T.BufferAttribute(new Float32Array(position.count*3),3).setUsage(T.DynamicDrawUsage)
 mesh.geometry.setAttribute('color',color)
 mesh.material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i).multiplyScalar(.01).sub(centre)
   const u=p.dot(right)/radius, v=p.dot(up)/radius
   const k=i*6
   samples[k]=u;samples[k+1]=v;samples[k+2]=p.dot(axis)/radius
   samples[k+3]=u*radius/sphere;samples[k+4]=v*radius/sphere
   samples[k+5]=Math.sqrt(Math.max(0,1-sq(samples[k+3])-sq(samples[k+4])))
 }
 const orient=new T.Matrix4(),basis=new T.Matrix4().makeBasis(right,up,axis)
 const point=new T.Vector3(),view=new T.Vector3()
 return {
   centre:()=>point.copy(centre).multiplyScalar(100).applyMatrix4(mesh.matrixWorld),
   shade(camera:T.Camera){
     orient.extractRotation(mesh.matrixWorld).multiply(basis)
     const b=orient.elements
     point.copy(centre).multiplyScalar(100).applyMatrix4(mesh.matrixWorld)
     view.subVectors(camera.position,point).normalize()
     const vx=b[0]*view.x+b[1]*view.y+b[2]*view.z
     const vy=b[4]*view.x+b[5]*view.y+b[6]*view.z
     const vz=b[8]*view.x+b[9]*view.y+b[10]*view.z
     const eta=1/1.51
     for(let i=0,k=0;i<position.count;i++,k+=6){
       const u=samples[k],v=samples[k+1],z=samples[k+2]
       const nx=samples[k+3],ny=samples[k+4],nz=samples[k+5]
       const incidence=clamp(nx*vx+ny*vy+nz*vz)
       const bend=Math.sqrt(1-eta*eta*(1-incidence*incidence))-eta*incidence
       const depth=(.32+z)/Math.max(.19,eta*vz+bend*nz)
       const x=u-(eta*vx+bend*nx)*depth, y=v-(eta*vy+bend*ny)*depth
       const r=Math.sqrt(x*x+y*y), edge=Math.sqrt(u*u+v*v)
       const iris=clamp((r-.47)*62)*clamp((.794-r)*48)
       const ring=radial(r,.501,.016)*.075+radial(r,.736,.015)*.064+radial(r,.78,.013)*.09+radial(edge,.94,.014)*.125
       const ribs=.85+.09*Math.cos(50*Math.atan2(y,x))+.06*Math.sin(75*r)
       const blue=iris*ribs*(.037+.135*clamp(-y+.28*x)) + ring
       const rx=2*incidence*nx-vx,ry=2*incidence*ny-vy,rz=2*incidence*nz-vz
       const X=rx*b[0]+ry*b[4]+rz*b[8]
       const Y=rx*b[1]+ry*b[5]+rz*b[9]
       const Z=rx*b[2]+ry*b[6]+rz*b[10]
       const fresnel=.04+.96*(1-incidence)**5
       // Key softbox, right-hand strip light, ceiling and a small return.
       const panelX=X+.515-(Y-.36)*.29, panelY=Y-.478-.27*X
       const key=clamp((.219-Math.abs(panelX))*29)*clamp((.156-Math.abs(panelY))*30)
             *clamp((Math.abs(panelX-.074)-.025)*38)*clamp(Z*5)
       const strip=Math.exp(-sq((X-.68)/.039)-sq((Y+.26)/.34))*clamp(Z*5)
       const dot=Math.exp(-sq((X+.097)/.055)-sq((Y-.46)/.049))*clamp(Z*4)
       const sheen=(.16*clamp(Y+.32)+.36*radial(Y,.56,.32)+.049)*fresnel
       const white=(key*.93+strip*.245+dot*1.18)*(.9+fresnel*2.5)
       const internal=.15*Math.exp(-sq((x-.39)/.21)-sq((y+.47)/.075))
       color.setXYZ(i,.002+blue*.24+white+sheen*.63+internal*.49,
                    .005+blue*.58+white+sheen*.88+internal*.88,
                    .011+blue*.94+white+.001+sheen*1.27+internal)
     }
     color.needsUpdate=true
   }
 }
}
